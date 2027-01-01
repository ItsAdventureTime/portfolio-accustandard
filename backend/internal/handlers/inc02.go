package handlers

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"os"
	"strings"
	"time"

	"accustandard-backend/internal/db"
	"accustandard-backend/internal/models"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const (
	roiShippingPct         = 0.30
	roiRepresentation      = 2000.0
	roiIncentiveCost       = 5000.0
	roiLandedCostCoeff     = 0.70
	threeWayMatchTolerance = 0.01
)

func requireRoles(w http.ResponseWriter, r *http.Request, allowed ...string) (Actor, bool) {
	actor, ok := actorFromRequest(r)
	if !ok || !required(actor.Role) {
		respondJSON(w, http.StatusUnauthorized, map[string]string{"error": "Authenticated actor is required"})
		return Actor{}, false
	}
	for _, role := range allowed {
		if actor.Role == role {
			return actor, true
		}
	}
	respondJSON(w, http.StatusForbidden, map[string]string{
		"error": fmt.Sprintf("Role [%s] cannot perform this action.", actor.Role),
	})
	return Actor{}, false
}

func respondWorkflowError(w http.ResponseWriter, err error) {
	var stateErr workflowError
	if errors.As(err, &stateErr) {
		respondJSON(w, stateErr.status, map[string]string{"error": stateErr.message})
		return
	}
	if errors.Is(err, gorm.ErrRecordNotFound) {
		respondJSON(w, http.StatusNotFound, map[string]string{"error": "Record not found"})
		return
	}
	respondDBError(w, err)
}

func writeAuditEntry(tx *gorm.DB, actor, action string) error {
	now := time.Now()
	return tx.Create(&models.AuditLog{
		ID:     uuid.New(),
		Time:   now.UTC().Format(time.RFC3339),
		User:   actor,
		Action: action,
	}).Error
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if trimmed := strings.TrimSpace(value); trimmed != "" {
			return trimmed
		}
	}
	return ""
}

func roundMoney(value float64) float64 {
	return math.Round(value*100) / 100
}

// --- Quotations ---

type quotationInput struct {
	QRN             string                 `json:"qrn"`
	RFQNo           string                 `json:"rfqNo"`
	QuotationDate   string                 `json:"quotationDate"`
	ClientName      string                 `json:"clientName"`
	ClientFacility  string                 `json:"clientFacility"`
	FacilityName    string                 `json:"facilityName"`
	ClientAddress   string                 `json:"clientAddress"`
	Address         string                 `json:"address"`
	ItemDescription string                 `json:"itemDescription"`
	Packaging       string                 `json:"packaging"`
	UnitPrice       float64                `json:"unitPrice"`
	Quantity        int                    `json:"quantity"`
	TotalPrice      float64                `json:"totalPrice"`
	TotalAmount     float64                `json:"totalAmount"`
	Items           []models.QuotationLine `json:"items"`
}

type quotationAcceptInput struct {
	ClientApprover         string `json:"clientApprover"`
	Signer                 string `json:"signer"`
	AttachmentName         string `json:"attachmentName"`
	FileName               string `json:"fileName"`
	ClientApprovalEvidence string `json:"clientApprovalEvidence"`
	ApprovalDate           string `json:"approvalDate"`
	ClientPONumber         string `json:"clientPONumber"`
	ClientPoReference      string `json:"clientPoReference"`
	Remarks                string `json:"remarks"`
}

func validateQuotationInput(in quotationInput) error {
	if !required(in.ClientName) || !required(firstNonEmpty(in.ClientFacility, in.FacilityName)) ||
		!required(in.ItemDescription) || in.UnitPrice <= 0 || !finite(in.UnitPrice) {
		return workflowError{status: http.StatusBadRequest, message: "Enter the client, facility, item description, and a positive unit price."}
	}
	if in.Quantity < 0 {
		return workflowError{status: http.StatusBadRequest, message: "Quotation quantity must be positive."}
	}
	return nil
}

// quotationLinesTotal adds quantity times unit price. ok is false when a line has no quantity,
// so that older clients that send only one price keep the previous total.
func quotationLinesTotal(items []models.QuotationLine) (total float64, ok bool, err error) {
	if len(items) == 0 {
		return 0, false, nil
	}
	for _, item := range items {
		if item.Quantity == 0 {
			return 0, false, nil
		}
		if item.Quantity < 0 || item.UnitPrice <= 0 || !finite(item.UnitPrice) {
			return 0, false, workflowError{status: http.StatusBadRequest, message: "Every quotation item needs a positive quantity and unit price."}
		}
		total += float64(item.Quantity) * roundMoney(item.UnitPrice)
	}
	return roundMoney(total), true, nil
}

func validateQuotationAcceptanceState(q models.Quotation) error {
	switch q.Status {
	case "AWAITING_CLIENT_APPROVAL", "PENDING_CLIENT_SIGNATURE", "CLIENT_APPROVAL_PENDING":
		return nil
	case "CLIENT_APPROVED":
		return workflowError{status: http.StatusConflict, message: "Quotation is already accepted by the client."}
	default:
		return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Quotation status %s cannot be accepted by the client.", q.Status)}
	}
}

func applyQuotationAcceptance(q *models.Quotation, in quotationAcceptInput) error {
	signer := firstNonEmpty(in.Signer, in.ClientApprover)
	attachment := firstNonEmpty(in.AttachmentName, in.FileName, in.ClientApprovalEvidence)
	if !required(signer) || !required(attachment) {
		return workflowError{status: http.StatusBadRequest, message: "Client signer and signed attachment name are required."}
	}
	if err := validateQuotationAcceptanceState(*q); err != nil {
		return err
	}
	poRef := firstNonEmpty(in.ClientPoReference, in.ClientPONumber)
	q.Status = "CLIENT_APPROVED"
	q.ClientApprovalEvidence = &attachment
	if approvalDate := strings.TrimSpace(in.ApprovalDate); approvalDate != "" {
		q.ClientApprovalDate = &approvalDate
	}
	if required(poRef) {
		q.ClientPoReference = &poRef
	}
	q.IsFulfillmentAllowed = true
	return nil
}

func populateQuotationView(q *models.Quotation) {
	q.Items = nil
	if strings.TrimSpace(q.ItemsJSON) != "" && strings.TrimSpace(q.ItemsJSON) != "[]" {
		_ = json.Unmarshal([]byte(q.ItemsJSON), &q.Items)
	}
	if len(q.Items) == 0 && required(q.ItemDescription) {
		q.Items = []models.QuotationLine{{
			ID:          "item-1",
			Description: q.ItemDescription,
			Packaging:   q.Packaging,
			Quantity:    q.Quantity,
			UnitPrice:   q.UnitPrice,
		}}
	}
}

func GetQuotations(w http.ResponseWriter, r *http.Request) {
	var quotations []models.Quotation
	if err := db.DB.Order("qrn asc").Find(&quotations).Error; err != nil {
		respondDBError(w, err)
		return
	}
	for i := range quotations {
		populateQuotationView(&quotations[i])
	}
	respondJSON(w, http.StatusOK, quotations)
}

func CreateQuotation(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Sales", "Marketing", "Admin", "General Manager")
	if !ok {
		return
	}
	var in quotationInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	if err := validateQuotationInput(in); err != nil {
		respondWorkflowError(w, err)
		return
	}
	quantity := in.Quantity
	if quantity <= 0 {
		quantity = 1
	}
	qrn := strings.TrimSpace(in.QRN)
	if qrn == "" {
		qrn = fmt.Sprintf("QTN-2026-%06d", time.Now().UnixNano()%900000+100000)
	}
	facility := firstNonEmpty(in.ClientFacility, in.FacilityName)
	address := firstNonEmpty(in.ClientAddress, in.Address, "Philippines")
	quotationDate := strings.TrimSpace(in.QuotationDate)
	if quotationDate == "" {
		quotationDate = time.Now().Format("January 2, 2006")
	}
	items := in.Items
	if len(items) == 0 {
		items = []models.QuotationLine{{
			ID:          "item-1",
			Description: in.ItemDescription,
			Packaging:   firstNonEmpty(in.Packaging, "1 Unit"),
			Quantity:    quantity,
			UnitPrice:   in.UnitPrice,
		}}
	}
	totalPrice := roundMoney(in.UnitPrice * float64(quantity))
	linesTotal, hasLinesTotal, err := quotationLinesTotal(in.Items)
	if err != nil {
		respondWorkflowError(w, err)
		return
	}
	if hasLinesTotal {
		totalPrice = linesTotal
	}
	itemsJSON, err := json.Marshal(items)
	if err != nil {
		respondJSON(w, http.StatusInternalServerError, map[string]string{"error": "Could not serialize quotation items"})
		return
	}
	quotation := models.Quotation{
		ID:              uuid.New(),
		QRN:             qrn,
		RFQNo:           strings.TrimSpace(in.RFQNo),
		QuotationDate:   quotationDate,
		ClientName:      strings.TrimSpace(in.ClientName),
		ClientFacility:  facility,
		ClientAddress:   address,
		ItemDescription: strings.TrimSpace(in.ItemDescription),
		Packaging:       firstNonEmpty(in.Packaging, "1 Unit"),
		UnitPrice:       roundMoney(in.UnitPrice),
		Quantity:        quantity,
		TotalPrice:      totalPrice,
		Status:          "DRAFT",
		ItemsJSON:       string(itemsJSON),
	}
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		var existing models.Quotation
		err := tx.Where("qrn = ?", quotation.QRN).First(&existing).Error
		if err == nil {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Quotation %s already exists.", quotation.QRN)}
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}
		if err := tx.Create(&quotation).Error; err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Created Sales Quotation %s", quotation.QRN))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	populateQuotationView(&quotation)
	respondJSON(w, http.StatusCreated, quotation)
}

// quotationPendingApproval marks a quotation that is with Marketing or the General Manager.
const quotationPendingApproval = "PENDING_APPROVAL"

func validateQuotationSubmission(q models.Quotation) error {
	if q.Status != "DRAFT" {
		return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Only a draft can be submitted. Quotation %s is %s.", q.QRN, q.Status)}
	}
	if q.TotalPrice <= 0 {
		return workflowError{status: http.StatusBadRequest, message: "Add a priced item before you submit this quotation."}
	}
	return nil
}

// advanceSubmittedQuotation moves a quotation on once its approval chain has decided.
func advanceSubmittedQuotation(tx *gorm.DB, qrn, status string) error {
	return tx.Model(&models.Quotation{}).
		Where("qrn = ? AND status = ?", qrn, quotationPendingApproval).
		Update("status", status).Error
}

// SubmitQuotation sends a draft quotation through the existing Marketing and General Manager stages.
// Marketing and the General Manager decide on it later, and a maker cannot decide, so they cannot submit.
func SubmitQuotation(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Sales", "Admin")
	if !ok {
		return
	}
	idStr := chi.URLParam(r, "id")
	var quotation models.Quotation
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		query := tx.Clauses(clause.Locking{Strength: "UPDATE"})
		if parsed, err := uuid.Parse(idStr); err == nil {
			query = query.Where("id = ? OR qrn = ?", parsed, idStr)
		} else {
			query = query.Where("qrn = ?", idStr)
		}
		if err := query.First(&quotation).Error; err != nil {
			return err
		}
		if err := validateQuotationSubmission(quotation); err != nil {
			return err
		}
		quotation.Status = quotationPendingApproval
		if err := tx.Save(&quotation).Error; err != nil {
			return err
		}
		if err := tx.Create(&models.ApprovalLog{
			ID:             uuid.New(),
			QRN:            quotation.QRN,
			DocType:        "Sales Quotation",
			Maker:          actor.Role,
			ReviewerStatus: "PENDING",
			GMStatus:       "PENDING",
			BoardStatus:    "NOT_REQUIRED",
			TotalAmount:    quotation.TotalPrice,
		}).Error; err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Submitted quotation %s for approval", quotation.QRN))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	populateQuotationView(&quotation)
	respondJSON(w, http.StatusOK, quotation)
}

func AcceptQuotation(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Sales", "Marketing", "Admin", "General Manager")
	if !ok {
		return
	}
	idStr := chi.URLParam(r, "id")
	var in quotationAcceptInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	var quotation models.Quotation
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		query := tx.Clauses(clause.Locking{Strength: "UPDATE"})
		if parsed, err := uuid.Parse(idStr); err == nil {
			query = query.Where("id = ? OR qrn = ?", parsed, idStr)
		} else {
			query = query.Where("qrn = ?", idStr)
		}
		if err := query.First(&quotation).Error; err != nil {
			return err
		}
		if err := applyQuotationAcceptance(&quotation, in); err != nil {
			return err
		}
		if err := tx.Save(&quotation).Error; err != nil {
			return err
		}
		action := fmt.Sprintf("Recorded client acceptance evidence for Quotation %s", quotation.QRN)
		if remarks := strings.TrimSpace(in.Remarks); remarks != "" {
			action = fmt.Sprintf("%s (%s)", action, remarks)
		}
		return writeAuditEntry(tx, actor.Role, action)
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	populateQuotationView(&quotation)
	respondJSON(w, http.StatusOK, quotation)
}

// --- ROI calculator ---

type roiInput struct {
	RFQNo                  string  `json:"rfqNo"`
	RFQID                  string  `json:"rfqId"`
	RoiNo                  string  `json:"roiNo"`
	MachineUSD             float64 `json:"machineUSD"`
	ExchangeRate           float64 `json:"exchangeRate"`
	LisConnectivity        float64 `json:"lisConnectivity"`
	AvrCost                float64 `json:"avrCost"`
	UpsCost                float64 `json:"upsCost"`
	DemoReagents           float64 `json:"demoReagents"`
	DailyVolume            int     `json:"dailyVolume"`
	TestsPerKit            int     `json:"testsPerKit"`
	PmsCost                float64 `json:"pmsCost"`
	TroubleshootingCost    float64 `json:"troubleshootingCost"`
	SponsorshipCost        float64 `json:"sponsorshipCost"`
	ChristmasPartyCost     float64 `json:"christmasPartyCost"`
	ClinicalConferenceCost float64 `json:"clinicalConferenceCost"`
	SalesCollectionCost    float64 `json:"salesCollectionCost"`
	TrainingCost           float64 `json:"trainingCost"`
	AccChro905OfferPrice   float64 `json:"accChro905OfferPrice"`
	AccChem204OfferPrice   float64 `json:"accChem204OfferPrice"`
}

type roiComputed struct {
	MachinePHP             float64
	ShippingFee            float64
	TotalMachineCost       float64
	AccessoriesTotal       float64
	PreInstallationTotal   float64
	TotalUpfrontInvestment float64
	MonthlyVolume          int
	KitsPerMonth           float64
	SparePartsCost         float64
	TotalPostInstallation  float64
	AccChro905Landed       float64
	AccChro905Tax          float64
	AccChro905Net          float64
	AccChro905UnitMargin   float64
	AccChro905TotalMargin  float64
	AccChem204Landed       float64
	AccChem204Tax          float64
	AccChem204Net          float64
	AccChem204UnitMargin   float64
	AccChem204TotalMargin  float64
	TotalReagentMargin     float64
	NetAnnualContribution  float64
	ROIYears               float64
}

func computeROI(in roiInput) (roiComputed, error) {
	values := []float64{
		in.MachineUSD, in.ExchangeRate, in.LisConnectivity, in.AvrCost, in.UpsCost,
		in.DemoReagents, in.PmsCost, in.TroubleshootingCost, in.SponsorshipCost,
		in.ChristmasPartyCost, in.ClinicalConferenceCost, in.SalesCollectionCost,
		in.TrainingCost, in.AccChro905OfferPrice, in.AccChem204OfferPrice,
	}
	for _, value := range values {
		if !finite(value) || value < 0 {
			return roiComputed{}, workflowError{status: http.StatusBadRequest, message: "ROI inputs must be finite, non-negative numbers."}
		}
	}
	if !required(in.RFQNo) && !required(in.RFQID) {
		return roiComputed{}, workflowError{status: http.StatusBadRequest, message: "An RFQ reference is required for the ROI calculation."}
	}
	if in.MachineUSD <= 0 || in.ExchangeRate <= 0 || in.DailyVolume <= 0 || in.TestsPerKit <= 0 {
		return roiComputed{}, workflowError{status: http.StatusBadRequest, message: "Machine cost, exchange rate, daily census, and tests per kit must be positive."}
	}

	machinePHP := in.MachineUSD * in.ExchangeRate
	shippingFee := machinePHP * roiShippingPct
	totalMachineCost := machinePHP + shippingFee
	accessoriesTotal := in.AvrCost + in.UpsCost + in.LisConnectivity
	preInstallationTotal := in.DemoReagents + roiRepresentation
	totalUpfront := totalMachineCost + accessoriesTotal + preInstallationTotal
	monthlyVolume := in.DailyVolume * 26
	kitsPerMonth := float64(monthlyVolume) / float64(in.TestsPerKit)
	sparePartsCost := machinePHP * 0.20
	totalPost := in.PmsCost + in.TroubleshootingCost + sparePartsCost + in.SponsorshipCost +
		in.ChristmasPartyCost + in.ClinicalConferenceCost + roiIncentiveCost +
		in.SalesCollectionCost + in.TrainingCost

	chroLanded := (150 * in.ExchangeRate) / roiLandedCostCoeff
	chroTax := in.AccChro905OfferPrice * 0.12
	chroNet := in.AccChro905OfferPrice - chroTax
	chroUnitMargin := chroNet - chroLanded
	chroTotalMargin := 36 * chroUnitMargin

	chemLanded := (15 * in.ExchangeRate) / roiLandedCostCoeff
	chemTax := in.AccChem204OfferPrice * 0.12
	chemNet := in.AccChem204OfferPrice - chemTax
	chemUnitMargin := chemNet - chemLanded
	chemTotalMargin := 36 * chemUnitMargin

	calLanded := (15 * in.ExchangeRate) / roiLandedCostCoeff
	calTotalMargin := 12 * -calLanded
	colTotalMargin := 4 * -18300.0
	cupsTotalMargin := 12 * -500.0

	totalReagentMargin := chroTotalMargin + chemTotalMargin + calTotalMargin + colTotalMargin + cupsTotalMargin
	netAnnual := totalReagentMargin - totalPost
	denominator := netAnnual
	if denominator == 0 {
		denominator = 1
	}
	roiYears := totalUpfront / denominator

	return roiComputed{
		MachinePHP:             machinePHP,
		ShippingFee:            shippingFee,
		TotalMachineCost:       totalMachineCost,
		AccessoriesTotal:       accessoriesTotal,
		PreInstallationTotal:   preInstallationTotal,
		TotalUpfrontInvestment: totalUpfront,
		MonthlyVolume:          monthlyVolume,
		KitsPerMonth:           kitsPerMonth,
		SparePartsCost:         sparePartsCost,
		TotalPostInstallation:  totalPost,
		AccChro905Landed:       chroLanded,
		AccChro905Tax:          chroTax,
		AccChro905Net:          chroNet,
		AccChro905UnitMargin:   chroUnitMargin,
		AccChro905TotalMargin:  chroTotalMargin,
		AccChem204Landed:       chemLanded,
		AccChem204Tax:          chemTax,
		AccChem204Net:          chemNet,
		AccChem204UnitMargin:   chemUnitMargin,
		AccChem204TotalMargin:  chemTotalMargin,
		TotalReagentMargin:     totalReagentMargin,
		NetAnnualContribution:  netAnnual,
		ROIYears:               roiYears,
	}, nil
}

func GetROICalculations(w http.ResponseWriter, r *http.Request) {
	query := db.DB.Order("created_at desc")
	if rfqNo := strings.TrimSpace(r.URL.Query().Get("rfqNo")); rfqNo != "" {
		query = query.Where("rfq_no = ?", rfqNo)
	}
	var rows []models.ROICalculation
	if err := query.Find(&rows).Error; err != nil {
		respondDBError(w, err)
		return
	}
	respondJSON(w, http.StatusOK, rows)
}

func CalculateROI(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Marketing", "Sales", "Admin", "General Manager")
	if !ok {
		return
	}
	var in roiInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	computed, err := computeROI(in)
	if err != nil {
		respondWorkflowError(w, err)
		return
	}

	var saved models.ROICalculation
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		var rfq models.RFQItem
		rfqQuery := tx.Clauses(clause.Locking{Strength: "UPDATE"})
		if !required(in.RFQNo) {
			parsed, parseErr := uuid.Parse(strings.TrimSpace(in.RFQID))
			if parseErr != nil {
				return workflowError{status: http.StatusBadRequest, message: "The RFQ reference is not valid."}
			}
			rfqQuery = rfqQuery.Where("id = ?", parsed)
		} else {
			rfqQuery = rfqQuery.Where("rfq_no = ?", strings.TrimSpace(in.RFQNo))
		}
		if err := rfqQuery.First(&rfq).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return workflowError{status: http.StatusNotFound, message: "RFQ not found for the ROI calculation."}
			}
			return err
		}
		var maxVersion int
		if err := tx.Model(&models.ROICalculation{}).
			Where("rfq_no = ?", rfq.RFQNo).
			Select("COALESCE(MAX(version), 0)").Scan(&maxVersion).Error; err != nil {
			return err
		}
		if err := tx.Model(&models.ROICalculation{}).
			Where("rfq_no = ?", rfq.RFQNo).
			Update("is_active", false).Error; err != nil {
			return err
		}
		roiNo := strings.TrimSpace(in.RoiNo)
		if roiNo == "" {
			roiNo = fmt.Sprintf("ROI-2026-%s-%02d", strings.TrimPrefix(rfq.RFQNo, "RFQ-2026-"), maxVersion+1)
		}
		saved = models.ROICalculation{
			ID:                     uuid.New(),
			RFQNo:                  rfq.RFQNo,
			RFQID:                  &rfq.ID,
			RoiNo:                  roiNo,
			Version:                maxVersion + 1,
			IsActive:               true,
			MachineUSD:             roundMoney(in.MachineUSD),
			ExchangeRate:           in.ExchangeRate,
			ShippingPct:            roiShippingPct,
			LisConnectivity:        roundMoney(in.LisConnectivity),
			AvrCost:                roundMoney(in.AvrCost),
			UpsCost:                roundMoney(in.UpsCost),
			DemoReagents:           roundMoney(in.DemoReagents),
			Representation:         roiRepresentation,
			DailyVolume:            in.DailyVolume,
			TestsPerKit:            in.TestsPerKit,
			PmsCost:                roundMoney(in.PmsCost),
			TroubleshootingCost:    roundMoney(in.TroubleshootingCost),
			SponsorshipCost:        roundMoney(in.SponsorshipCost),
			ChristmasPartyCost:     roundMoney(in.ChristmasPartyCost),
			ClinicalConferenceCost: roundMoney(in.ClinicalConferenceCost),
			IncentiveCost:          roiIncentiveCost,
			SalesCollectionCost:    roundMoney(in.SalesCollectionCost),
			TrainingCost:           roundMoney(in.TrainingCost),
			AccChro905OfferPrice:   roundMoney(in.AccChro905OfferPrice),
			AccChem204OfferPrice:   roundMoney(in.AccChem204OfferPrice),
			MachinePHP:             roundMoney(computed.MachinePHP),
			ShippingFee:            roundMoney(computed.ShippingFee),
			TotalMachineCost:       roundMoney(computed.TotalMachineCost),
			AccessoriesTotal:       roundMoney(computed.AccessoriesTotal),
			PreInstallationTotal:   roundMoney(computed.PreInstallationTotal),
			TotalUpfrontInvestment: roundMoney(computed.TotalUpfrontInvestment),
			MonthlyVolume:          computed.MonthlyVolume,
			KitsPerMonth:           computed.KitsPerMonth,
			SparePartsCost:         roundMoney(computed.SparePartsCost),
			TotalPostInstallation:  roundMoney(computed.TotalPostInstallation),
			AccChro905Landed:       roundMoney(computed.AccChro905Landed),
			AccChro905Tax:          roundMoney(computed.AccChro905Tax),
			AccChro905Net:          roundMoney(computed.AccChro905Net),
			AccChro905UnitMargin:   roundMoney(computed.AccChro905UnitMargin),
			AccChro905TotalMargin:  roundMoney(computed.AccChro905TotalMargin),
			AccChem204Landed:       roundMoney(computed.AccChem204Landed),
			AccChem204Tax:          roundMoney(computed.AccChem204Tax),
			AccChem204Net:          roundMoney(computed.AccChem204Net),
			AccChem204UnitMargin:   roundMoney(computed.AccChem204UnitMargin),
			AccChem204TotalMargin:  roundMoney(computed.AccChem204TotalMargin),
			TotalReagentMargin:     roundMoney(computed.TotalReagentMargin),
			NetAnnualContribution:  roundMoney(computed.NetAnnualContribution),
			ROIYears:               computed.ROIYears,
		}
		if err := tx.Create(&saved).Error; err != nil {
			return err
		}
		if err := tx.Model(&models.RFQItem{}).Where("id = ?", rfq.ID).Updates(map[string]interface{}{
			"marketing_roi_status": "ROI_COMPLETED",
			"active_roi_id":        saved.ID,
		}).Error; err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Saved ROI %s version %d for %s", saved.RoiNo, saved.Version, rfq.RFQNo))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusCreated, saved)
}

// --- Vendor invoices and 3-way match ---

type vendorInvoiceInput struct {
	InvoiceNumber  string  `json:"invoiceNumber"`
	InvoiceNo      string  `json:"invoiceNo"`
	PONumber       string  `json:"poNumber"`
	PoNo           string  `json:"poNo"`
	VendorName     string  `json:"vendorName"`
	InvoiceDate    string  `json:"invoiceDate"`
	TotalAmount    float64 `json:"totalAmount"`
	Amount         float64 `json:"amount"`
	TaxAmount      float64 `json:"taxAmount"`
	InvoicedQty    int     `json:"invoicedQty"`
	Quantity       int     `json:"quantity"`
	UnitPrice      float64 `json:"unitPrice"`
	AttachmentName string  `json:"attachmentName"`
	FileName       string  `json:"fileName"`
	AttachmentURL  string  `json:"attachmentUrl"`
	Remarks        string  `json:"remarks"`
}

type threeWayLine struct {
	SKU               string  `json:"sku"`
	Description       string  `json:"description"`
	POQty             int     `json:"poQty"`
	GRQty             int     `json:"grQty"`
	InvoicedQty       int     `json:"invoicedQty"`
	QtyDelta          int     `json:"qtyDelta"`
	GRQtyDelta        int     `json:"grQtyDelta"`
	POUnitPrice       float64 `json:"poUnitPrice"`
	InvoicedUnitPrice float64 `json:"invoicedUnitPrice"`
	UnitPriceDelta    float64 `json:"unitPriceDelta"`
	POLineTotal       float64 `json:"poLineTotal"`
	InvoiceLineTotal  float64 `json:"invoiceLineTotal"`
	AmountDelta       float64 `json:"amountDelta"`
}

type threeWayResult struct {
	Matched           bool           `json:"matched"`
	Result            string         `json:"result"`
	MatchStatus       string         `json:"matchStatus"`
	PONumber          string         `json:"poNumber"`
	InvoiceNumber     string         `json:"invoiceNumber"`
	POQty             int            `json:"poQty"`
	GRQty             int            `json:"grQty"`
	InvoicedQty       int            `json:"invoicedQty"`
	QtyDelta          int            `json:"qtyDelta"`
	GRQtyDelta        int            `json:"grQtyDelta"`
	POUnitPrice       float64        `json:"poUnitPrice"`
	InvoicedUnitPrice float64        `json:"invoicedUnitPrice"`
	UnitPriceDelta    float64        `json:"unitPriceDelta"`
	POAmount          float64        `json:"poAmount"`
	InvoiceAmount     float64        `json:"invoiceAmount"`
	AmountDelta       float64        `json:"amountDelta"`
	Lines             []threeWayLine `json:"lines"`
}

func computeThreeWayMatch(po models.PurchaseOrder, invoice models.VendorInvoice) threeWayResult {
	poUnitPrice := 0.0
	if po.POQty > 0 {
		poUnitPrice = po.TotalAmount / float64(po.POQty)
	}
	invoiceUnitPrice := invoice.UnitPrice
	if invoiceUnitPrice <= 0 && invoice.InvoicedQty > 0 {
		invoiceUnitPrice = invoice.TotalAmount / float64(invoice.InvoicedQty)
	}
	qtyDelta := invoice.InvoicedQty - po.POQty
	grQtyDelta := po.RRQtyReceived - po.POQty
	unitPriceDelta := roundMoney(invoiceUnitPrice - poUnitPrice)
	amountDelta := roundMoney(invoice.TotalAmount - po.TotalAmount)
	matched := qtyDelta == 0 && grQtyDelta == 0 &&
		math.Abs(unitPriceDelta) <= threeWayMatchTolerance &&
		math.Abs(amountDelta) <= threeWayMatchTolerance
	resultLabel := "VARIANCE"
	matchStatus := "VARIANCE"
	if matched {
		resultLabel = "MATCHED"
		matchStatus = "VERIFIED_3WAY"
	}
	line := threeWayLine{
		SKU:               po.SKU,
		Description:       po.ItemDescription,
		POQty:             po.POQty,
		GRQty:             po.RRQtyReceived,
		InvoicedQty:       invoice.InvoicedQty,
		QtyDelta:          qtyDelta,
		GRQtyDelta:        grQtyDelta,
		POUnitPrice:       roundMoney(poUnitPrice),
		InvoicedUnitPrice: roundMoney(invoiceUnitPrice),
		UnitPriceDelta:    unitPriceDelta,
		POLineTotal:       roundMoney(po.TotalAmount),
		InvoiceLineTotal:  roundMoney(invoice.TotalAmount),
		AmountDelta:       amountDelta,
	}
	return threeWayResult{
		Matched:           matched,
		Result:            resultLabel,
		MatchStatus:       matchStatus,
		PONumber:          po.PONumber,
		InvoiceNumber:     invoice.InvoiceNumber,
		POQty:             po.POQty,
		GRQty:             po.RRQtyReceived,
		InvoicedQty:       invoice.InvoicedQty,
		QtyDelta:          qtyDelta,
		GRQtyDelta:        grQtyDelta,
		POUnitPrice:       roundMoney(poUnitPrice),
		InvoicedUnitPrice: roundMoney(invoiceUnitPrice),
		UnitPriceDelta:    unitPriceDelta,
		POAmount:          roundMoney(po.TotalAmount),
		InvoiceAmount:     roundMoney(invoice.TotalAmount),
		AmountDelta:       amountDelta,
		Lines:             []threeWayLine{line},
	}
}

type vendorInvoiceValues struct {
	InvoiceNumber  string
	PONumber       string
	VendorName     string
	InvoiceDate    string
	TotalAmount    float64
	TaxAmount      float64
	InvoicedQty    int
	UnitPrice      float64
	AttachmentName string
	Remarks        string
}

func validateVendorInvoicePayload(in vendorInvoiceInput) (vendorInvoiceValues, error) {
	invoiceNumber := firstNonEmpty(in.InvoiceNumber, in.InvoiceNo)
	poNumber := firstNonEmpty(in.PONumber, in.PoNo)
	attachment := firstNonEmpty(in.AttachmentName, in.FileName, in.AttachmentURL)
	totalAmount := in.TotalAmount
	if totalAmount <= 0 {
		totalAmount = in.Amount
	}
	invoicedQty := in.InvoicedQty
	if invoicedQty <= 0 {
		invoicedQty = in.Quantity
	}
	if !required(invoiceNumber) || !required(poNumber) || !required(in.VendorName) ||
		!required(in.InvoiceDate) || !required(attachment) || totalAmount <= 0 ||
		!finite(totalAmount) || in.TaxAmount < 0 || in.TaxAmount > totalAmount ||
		in.UnitPrice < 0 || invoicedQty < 0 {
		return vendorInvoiceValues{}, workflowError{status: http.StatusBadRequest, message: "Enter the invoice number, purchase order, vendor, invoice date, attachment, and a positive amount."}
	}
	return vendorInvoiceValues{
		InvoiceNumber:  invoiceNumber,
		PONumber:       poNumber,
		VendorName:     strings.TrimSpace(in.VendorName),
		InvoiceDate:    strings.TrimSpace(in.InvoiceDate),
		TotalAmount:    roundMoney(totalAmount),
		TaxAmount:      roundMoney(in.TaxAmount),
		InvoicedQty:    invoicedQty,
		UnitPrice:      in.UnitPrice,
		AttachmentName: attachment,
		Remarks:        strings.TrimSpace(in.Remarks),
	}, nil
}

func normalizeVendorInvoiceView(inv *models.VendorInvoice) {
	inv.InvoiceNo = inv.InvoiceNumber
	inv.AttachmentURL = inv.AttachmentName
}

func GetVendorInvoices(w http.ResponseWriter, r *http.Request) {
	var invoices []models.VendorInvoice
	if err := db.DB.Order("invoice_number asc").Find(&invoices).Error; err != nil {
		respondDBError(w, err)
		return
	}
	for i := range invoices {
		normalizeVendorInvoiceView(&invoices[i])
	}
	respondJSON(w, http.StatusOK, invoices)
}

func CreateVendorInvoice(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Bookkeeper", "Admin", "General Manager")
	if !ok {
		return
	}
	var in vendorInvoiceInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	values, err := validateVendorInvoicePayload(in)
	if err != nil {
		respondWorkflowError(w, err)
		return
	}
	invoiceNumber := values.InvoiceNumber
	poNumber := values.PONumber

	var created models.VendorInvoice
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		var po models.PurchaseOrder
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("po_number = ?", poNumber).First(&po).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return workflowError{status: http.StatusNotFound, message: "Purchase order not found for the vendor invoice."}
			}
			return err
		}
		if po.Status == "VERIFIED_3WAY" {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Purchase order %s is already matched.", poNumber)}
		}
		// A corrected invoice replaces the one that did not match. The audit log keeps the old number.
		var replaced []models.VendorInvoice
		if err := tx.Where("po_number = ? AND match_status <> ?", poNumber, "VERIFIED_3WAY").Find(&replaced).Error; err != nil {
			return err
		}
		for _, old := range replaced {
			if err := tx.Delete(&old).Error; err != nil {
				return err
			}
			if err := writeAuditEntry(tx, actor.Role, fmt.Sprintf("Replaced vendor invoice %s (%d units, %.2f) for %s", old.InvoiceNumber, old.InvoicedQty, old.TotalAmount, poNumber)); err != nil {
				return err
			}
		}
		var existing models.VendorInvoice
		err := tx.Where("invoice_number = ?", invoiceNumber).First(&existing).Error
		if err == nil {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Vendor invoice %s already exists.", invoiceNumber)}
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}
		invoicedQty := values.InvoicedQty
		if invoicedQty <= 0 {
			invoicedQty = po.POQty
		}
		if invoicedQty <= 0 {
			return workflowError{status: http.StatusBadRequest, message: "Invoiced quantity must be positive."}
		}
		unitPrice := values.UnitPrice
		if unitPrice <= 0 {
			unitPrice = values.TotalAmount / float64(invoicedQty)
		}
		created = models.VendorInvoice{
			ID:             uuid.New(),
			InvoiceNumber:  invoiceNumber,
			PONumber:       poNumber,
			VendorName:     values.VendorName,
			InvoiceDate:    values.InvoiceDate,
			TotalAmount:    values.TotalAmount,
			TaxAmount:      values.TaxAmount,
			InvoicedQty:    invoicedQty,
			UnitPrice:      roundMoney(unitPrice),
			AttachmentName: values.AttachmentName,
			Remarks:        values.Remarks,
			MatchStatus:    "PENDING",
		}
		if err := tx.Create(&created).Error; err != nil {
			return err
		}
		if err := tx.Model(&models.PurchaseOrder{}).Where("id = ?", po.ID).Update("invoice_ref", created.InvoiceNumber).Error; err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Recorded vendor invoice %s for %s", created.InvoiceNumber, po.PONumber))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	normalizeVendorInvoiceView(&created)
	respondJSON(w, http.StatusCreated, created)
}

func MatchVendorInvoice(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Bookkeeper", "Admin", "General Manager")
	if !ok {
		return
	}
	idStr := chi.URLParam(r, "id")
	var result threeWayResult
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		var invoice models.VendorInvoice
		query := tx.Clauses(clause.Locking{Strength: "UPDATE"})
		if parsed, err := uuid.Parse(idStr); err == nil {
			query = query.Where("id = ? OR invoice_number = ?", parsed, idStr)
		} else {
			query = query.Where("invoice_number = ?", idStr)
		}
		if err := query.First(&invoice).Error; err != nil {
			return err
		}
		var po models.PurchaseOrder
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("po_number = ?", invoice.PONumber).First(&po).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return workflowError{status: http.StatusNotFound, message: "Purchase order not found for the vendor invoice."}
			}
			return err
		}
		result = computeThreeWayMatch(po, invoice)
		now := time.Now()
		invoice.MatchStatus = result.MatchStatus
		invoice.MatchedAt = &now
		if err := tx.Save(&invoice).Error; err != nil {
			return err
		}
		if result.Matched {
			po.Status = "VERIFIED_3WAY"
			po.InvoiceRef = invoice.InvoiceNumber
			if err := tx.Save(&po).Error; err != nil {
				return err
			}
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Ran 3-way match for %s against %s: %s", invoice.InvoiceNumber, po.PONumber, result.Result))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusOK, result)
}

func rfpInvoiceGate(invoiceNumber, matchStatus string) error {
	if !required(invoiceNumber) {
		return nil
	}
	switch matchStatus {
	case "VERIFIED_3WAY", "MATCHED":
		return nil
	default:
		return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Vendor invoice %s has not passed 3-way match.", invoiceNumber)}
	}
}

func enforceRFPInvoiceGate(tx *gorm.DB, rfp models.PaymentRequest) error {
	if invNo := strings.TrimSpace(rfp.VendorInvoiceNumber); invNo != "" {
		var invoice models.VendorInvoice
		if err := tx.Where("invoice_number = ?", invNo).First(&invoice).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Vendor invoice %s was not found.", invNo)}
			}
			return err
		}
		return rfpInvoiceGate(invoice.InvoiceNumber, invoice.MatchStatus)
	}
	if poNo := strings.TrimSpace(rfp.PONumber); poNo != "" {
		var invoice models.VendorInvoice
		err := tx.Where("po_number = ?", poNo).Order("created_at desc").First(&invoice).Error
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Purchase order %s has no matched vendor invoice yet.", poNo)}
		}
		if err != nil {
			return err
		}
		return rfpInvoiceGate(invoice.InvoiceNumber, invoice.MatchStatus)
	}

	description := strings.ToUpper(rfp.Description + " " + rfp.Payee + " " + rfp.GLAccount)
	var invoices []models.VendorInvoice
	if err := tx.Find(&invoices).Error; err != nil {
		return err
	}
	for _, invoice := range invoices {
		invoiceNo := strings.ToUpper(invoice.InvoiceNumber)
		poNo := strings.ToUpper(invoice.PONumber)
		if (invoiceNo != "" && strings.Contains(description, invoiceNo)) ||
			(poNo != "" && strings.Contains(description, poNo)) {
			if err := rfpInvoiceGate(invoice.InvoiceNumber, invoice.MatchStatus); err != nil {
				return err
			}
		}
	}
	var openPOs []models.PurchaseOrder
	if err := tx.Where("status <> ?", "VERIFIED_3WAY").Find(&openPOs).Error; err != nil {
		return err
	}
	for _, po := range openPOs {
		if poNo := strings.ToUpper(po.PONumber); poNo != "" && strings.Contains(description, poNo) {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Purchase order %s has not passed 3-way match yet.", po.PONumber)}
		}
	}
	return nil
}

// --- Add stock ---

type stockInput struct {
	SKU          string  `json:"sku"`
	Description  string  `json:"description"`
	LocationCode string  `json:"locationCode"`
	Location     string  `json:"location"`
	BatchNumber  string  `json:"batchNumber"`
	LotNumber    string  `json:"lotNumber"`
	ExpiryDate   *string `json:"expiryDate"`
	SerialNumber string  `json:"serialNumber"`
	Qty          int     `json:"qty"`
	QtyOnHand    int     `json:"qtyOnHand"`
}

func normalizeLocationCode(value string) string {
	switch strings.ToUpper(strings.TrimSpace(value)) {
	case "PH-NORTH", "NORTH HUB (PH)", "NORTH HUB":
		return "PH-NORTH"
	case "PH-CENTRAL", "CENTRAL DEPOT (PH)", "CENTRAL DEPOT":
		return "PH-CENTRAL"
	default:
		return strings.ToUpper(strings.TrimSpace(value))
	}
}

func validateStockInput(in stockInput) (string, int, error) {
	sku := strings.ToUpper(strings.TrimSpace(in.SKU))
	if !strings.HasPrefix(sku, "ACC-") || len(sku) <= 4 {
		return "", 0, workflowError{status: http.StatusBadRequest, message: "Use a canonical ACC-* SKU for stock intake."}
	}
	qty := in.Qty
	if qty <= 0 {
		qty = in.QtyOnHand
	}
	if qty <= 0 {
		return "", 0, workflowError{status: http.StatusBadRequest, message: "Enter a positive stock quantity."}
	}
	return sku, qty, nil
}

func inventoryViewFor(stock models.InventoryStock, item models.Item, loc models.Location) map[string]interface{} {
	avail := stock.QtyOnHand - stock.QtyReserved
	status := "NORMAL"
	if stock.ExpiryDate != nil && stock.ExpiryDate.Before(time.Now().AddDate(0, 3, 0)) {
		status = "NEAR_EXPIRY"
	}
	lotNo := "N/A"
	if stock.BatchNumber != nil {
		lotNo = *stock.BatchNumber
	}
	expDate := ""
	if stock.ExpiryDate != nil {
		expDate = stock.ExpiryDate.Format("2006-01-02")
	}
	locName := loc.Name
	switch loc.Code {
	case "PH-NORTH":
		locName = "North Hub (PH)"
	case "PH-CENTRAL":
		locName = "Central Depot (PH)"
	}
	return map[string]interface{}{
		"id":          stock.ID.String(),
		"sku":         item.SKU,
		"description": item.Description,
		"location":    locName,
		"lotNumber":   lotNo,
		"expiryDate":  expDate,
		"onHand":      stock.QtyOnHand,
		"reserved":    stock.QtyReserved,
		"available":   avail,
		"unit":        item.Unit,
		"status":      status,
	}
}

func AddStock(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Warehouse", "Admin", "General Manager")
	if !ok {
		return
	}
	var in stockInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	sku, qty, err := validateStockInput(in)
	if err != nil {
		respondWorkflowError(w, err)
		return
	}
	locationCode := normalizeLocationCode(firstNonEmpty(in.LocationCode, in.Location))
	if !required(locationCode) {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Enter a warehouse location."})
		return
	}
	expiryDate, err := parseOptionalDate(in.ExpiryDate)
	if err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		return
	}
	batch := firstNonEmpty(in.BatchNumber, in.LotNumber)

	var response map[string]interface{}
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		var item models.Item
		if err := tx.Where("sku = ?", sku).First(&item).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return workflowError{status: http.StatusNotFound, message: fmt.Sprintf("SKU %s is not in the canonical catalog.", sku)}
			}
			return err
		}
		var location models.Location
		if err := tx.Where("code = ?", locationCode).First(&location).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return workflowError{status: http.StatusNotFound, message: fmt.Sprintf("Warehouse location %s was not found.", locationCode)}
			}
			return err
		}
		if !location.IsActive {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Warehouse location %s is inactive.", locationCode)}
		}
		var stock models.InventoryStock
		stockQuery := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("item_id = ? AND location_id = ?", item.ID, location.ID)
		if required(batch) {
			stockQuery = stockQuery.Where("batch_number = ?", batch)
		}
		if required(in.SerialNumber) {
			stockQuery = stockQuery.Where("serial_number = ?", strings.TrimSpace(in.SerialNumber))
		}
		stockErr := stockQuery.Order("id").First(&stock).Error
		if stockErr != nil && !errors.Is(stockErr, gorm.ErrRecordNotFound) {
			return stockErr
		}
		if errors.Is(stockErr, gorm.ErrRecordNotFound) {
			stock = models.InventoryStock{
				ID:         uuid.New(),
				LocationID: location.ID,
				ItemID:     item.ID,
				QtyOnHand:  0,
			}
			if required(batch) {
				stock.BatchNumber = &batch
			}
			if required(in.SerialNumber) {
				serial := strings.TrimSpace(in.SerialNumber)
				stock.SerialNumber = &serial
			}
		}
		if stock.BatchNumber == nil && required(batch) {
			stock.BatchNumber = &batch
		}
		if expiryDate != nil {
			stock.ExpiryDate = expiryDate
		}
		stock.QtyOnHand += qty
		if errors.Is(stockErr, gorm.ErrRecordNotFound) {
			if err := tx.Create(&stock).Error; err != nil {
				return err
			}
		} else if err := tx.Save(&stock).Error; err != nil {
			return err
		}
		response = inventoryViewFor(stock, item, location)
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Added %d units of %s at %s (batch %s)", qty, sku, location.Code, firstNonEmpty(batch, "N/A")))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusCreated, response)
}

// --- SOA row mutations ---

type soaRowInput struct {
	SOANumber      string  `json:"soaNumber"`
	SOANo          string  `json:"soaNo"`
	SalesInvoiceNo string  `json:"salesInvoiceNo"`
	DRNo           string  `json:"drNo"`
	SIDate         string  `json:"siDate"`
	Date           string  `json:"date"`
	DueDate        string  `json:"dueDate"`
	AgeDays        int     `json:"ageDays"`
	Age            int     `json:"age"`
	InvoiceAmount  float64 `json:"invoiceAmount"`
	AmountPaid     float64 `json:"amountPaid"`
}

type soaTotals struct {
	TotalCurrentBalance float64
	AmountDue           float64
	NotYetDue           float64
}

func parseFlexibleDate(value string) (time.Time, error) {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return time.Time{}, fmt.Errorf("date is required")
	}
	layouts := []string{
		"2006-01-02",
		time.RFC3339,
		"02-Jan-2006",
		"2-Jan-2006",
		"02-Jan-06",
		"2-Jan-06",
		"Jan 2, 2006",
		"January 2, 2006",
		"1/2/2006",
		"01/02/2006",
		"1/2/06",
	}
	for _, layout := range layouts {
		if parsed, err := time.Parse(layout, trimmed); err == nil {
			return parsed.UTC(), nil
		}
	}
	return time.Time{}, fmt.Errorf("date %q must use YYYY-MM-DD or a supported display format", value)
}

func validateSOARowInput(in soaRowInput) (time.Time, time.Time, int, error) {
	if !required(in.SalesInvoiceNo) || !required(in.DRNo) {
		return time.Time{}, time.Time{}, 0, workflowError{status: http.StatusBadRequest, message: "Sales invoice and delivery receipt numbers are required."}
	}
	if in.InvoiceAmount < 0 || in.AmountPaid < 0 || !finite(in.InvoiceAmount) || !finite(in.AmountPaid) {
		return time.Time{}, time.Time{}, 0, workflowError{status: http.StatusBadRequest, message: "Invoice amounts must be non-negative numbers."}
	}
	if in.AmountPaid-in.InvoiceAmount > moneyTolerance {
		return time.Time{}, time.Time{}, 0, workflowError{status: http.StatusConflict, message: "Amount paid cannot exceed the invoice amount."}
	}
	siDate, err := parseFlexibleDate(firstNonEmpty(in.SIDate, in.Date))
	if err != nil {
		return time.Time{}, time.Time{}, 0, workflowError{status: http.StatusBadRequest, message: err.Error()}
	}
	dueDate, err := parseFlexibleDate(in.DueDate)
	if err != nil {
		return time.Time{}, time.Time{}, 0, workflowError{status: http.StatusBadRequest, message: err.Error()}
	}
	ageDays := in.AgeDays
	if ageDays <= 0 {
		ageDays = in.Age
	}
	if ageDays < 0 {
		return time.Time{}, time.Time{}, 0, workflowError{status: http.StatusBadRequest, message: "Age days cannot be negative."}
	}
	return siDate, dueDate, ageDays, nil
}

// soaRowIsDue reports whether the due date has passed. Rows without one fall back to 30 days of age.
func soaRowIsDue(row models.SOAItem, now time.Time) bool {
	if row.DueDate.IsZero() {
		return row.AgeDays > 30
	}
	return row.DueDate.Before(now.UTC().Truncate(24 * time.Hour))
}

func recomputeSOARows(rows []models.SOAItem) ([]models.SOAItem, soaTotals) {
	updated := make([]models.SOAItem, len(rows))
	copy(updated, rows)
	var running float64
	var due float64
	var notDue float64
	for i := range updated {
		balance := roundMoney(updated[i].InvoiceAmount - updated[i].AmountPaid)
		if balance < 0 {
			balance = 0
		}
		updated[i].InvoiceAmount = roundMoney(updated[i].InvoiceAmount)
		updated[i].AmountPaid = roundMoney(updated[i].AmountPaid)
		updated[i].InvoiceBalance = balance
		running = roundMoney(running + balance)
		updated[i].RunningBalance = running
		if soaRowIsDue(updated[i], time.Now()) {
			due = roundMoney(due + balance)
		} else {
			notDue = roundMoney(notDue + balance)
		}
	}
	return updated, soaTotals{
		TotalCurrentBalance: running,
		AmountDue:           due,
		NotYetDue:           notDue,
	}
}

func recomputeStatementTotals(tx *gorm.DB, soaID uuid.UUID) ([]models.SOAItem, error) {
	var rows []models.SOAItem
	if err := tx.Where("soa_id = ?", soaID).Order("si_date asc, id asc").Find(&rows).Error; err != nil {
		return nil, err
	}
	rows, totals := recomputeSOARows(rows)
	for i := range rows {
		if err := tx.Model(&models.SOAItem{}).Where("id = ?", rows[i].ID).UpdateColumns(map[string]interface{}{
			"invoice_balance": rows[i].InvoiceBalance,
			"running_balance": rows[i].RunningBalance,
		}).Error; err != nil {
			return nil, err
		}
	}
	if err := tx.Model(&models.StatementOfAccount{}).Where("id = ?", soaID).Updates(map[string]interface{}{
		"total_current_balance": totals.TotalCurrentBalance,
		"amount_due":            totals.AmountDue,
		"not_yet_due":           totals.NotYetDue,
	}).Error; err != nil {
		return nil, err
	}
	return rows, nil
}

func findStatement(tx *gorm.DB, requested string) (models.StatementOfAccount, error) {
	number := strings.TrimSpace(requested)
	if number == "" {
		number = "SOA-2026-0301"
	}
	var soa models.StatementOfAccount
	if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("soa_number = ?", number).First(&soa).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return soa, workflowError{status: http.StatusNotFound, message: fmt.Sprintf("Statement %s was not found.", number)}
		}
		return soa, err
	}
	return soa, nil
}

func findSOARow(tx *gorm.DB, idStr string) (models.SOAItem, error) {
	var row models.SOAItem
	query := tx.Clauses(clause.Locking{Strength: "UPDATE"})
	if parsed, err := uuid.Parse(idStr); err == nil {
		query = query.Where("id = ? OR sales_invoice_no = ?", parsed, idStr)
	} else {
		query = query.Where("sales_invoice_no = ?", idStr)
	}
	if err := query.First(&row).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return row, workflowError{status: http.StatusNotFound, message: "Statement row was not found."}
		}
		return row, err
	}
	return row, nil
}

func AddSOARow(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Bookkeeper", "Admin", "General Manager")
	if !ok {
		return
	}
	var in soaRowInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	siDate, dueDate, ageDays, err := validateSOARowInput(in)
	if err != nil {
		respondWorkflowError(w, err)
		return
	}
	var created models.SOAItem
	var rows []models.SOAItem
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		soa, err := findStatement(tx, firstNonEmpty(in.SOANumber, in.SOANo))
		if err != nil {
			return err
		}
		var duplicate models.SOAItem
		// Checks find invoices by number, so a number can exist only once.
		dupErr := tx.Where("sales_invoice_no = ?", strings.TrimSpace(in.SalesInvoiceNo)).First(&duplicate).Error
		if dupErr == nil {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Invoice %s already exists. Enter another number.", in.SalesInvoiceNo)}
		}
		if !errors.Is(dupErr, gorm.ErrRecordNotFound) {
			return dupErr
		}
		created = models.SOAItem{
			ID:             uuid.New(),
			SOAID:          soa.ID,
			SalesInvoiceNo: strings.TrimSpace(in.SalesInvoiceNo),
			DRNo:           strings.TrimSpace(in.DRNo),
			SIDate:         siDate,
			DueDate:        dueDate,
			AgeDays:        ageDays,
			InvoiceAmount:  roundMoney(in.InvoiceAmount),
			AmountPaid:     roundMoney(in.AmountPaid),
			InvoiceBalance: roundMoney(in.InvoiceAmount - in.AmountPaid),
			RunningBalance: 0,
		}
		if err := tx.Create(&created).Error; err != nil {
			return err
		}
		rows, err = recomputeStatementTotals(tx, soa.ID)
		if err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Added invoice %s to %s", created.SalesInvoiceNo, soa.SOANumber))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusCreated, map[string]interface{}{"row": created, "rows": rows})
}

func UpdateSOARow(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Bookkeeper", "Admin", "General Manager")
	if !ok {
		return
	}
	idStr := chi.URLParam(r, "id")
	var in soaRowInput
	if err := decodeJSON(r, &in); err != nil {
		respondJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}
	siDate, dueDate, ageDays, err := validateSOARowInput(in)
	if err != nil {
		respondWorkflowError(w, err)
		return
	}
	var updated models.SOAItem
	var rows []models.SOAItem
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		row, err := findSOARow(tx, idStr)
		if err != nil {
			return err
		}
		var duplicate models.SOAItem
		dupErr := tx.Where("sales_invoice_no = ? AND id <> ?", strings.TrimSpace(in.SalesInvoiceNo), row.ID).First(&duplicate).Error
		if dupErr == nil {
			return workflowError{status: http.StatusConflict, message: fmt.Sprintf("Invoice %s already exists. Enter another number.", in.SalesInvoiceNo)}
		}
		if !errors.Is(dupErr, gorm.ErrRecordNotFound) {
			return dupErr
		}
		row.SalesInvoiceNo = strings.TrimSpace(in.SalesInvoiceNo)
		row.DRNo = strings.TrimSpace(in.DRNo)
		row.SIDate = siDate
		row.DueDate = dueDate
		row.AgeDays = ageDays
		row.InvoiceAmount = roundMoney(in.InvoiceAmount)
		row.AmountPaid = roundMoney(in.AmountPaid)
		row.InvoiceBalance = roundMoney(in.InvoiceAmount - in.AmountPaid)
		if err := tx.Save(&row).Error; err != nil {
			return err
		}
		updated = row
		rows, err = recomputeStatementTotals(tx, row.SOAID)
		if err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Updated invoice %s on SOA ledger", row.SalesInvoiceNo))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusOK, map[string]interface{}{"row": updated, "rows": rows})
}

func DeleteSOARow(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Bookkeeper", "Admin", "General Manager")
	if !ok {
		return
	}
	idStr := chi.URLParam(r, "id")
	var deleted models.SOAItem
	var rows []models.SOAItem
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		row, err := findSOARow(tx, idStr)
		if err != nil {
			return err
		}
		deleted = row
		if err := tx.Delete(&models.SOAItem{}, "id = ?", row.ID).Error; err != nil {
			return err
		}
		rows, err = recomputeStatementTotals(tx, row.SOAID)
		if err != nil {
			return err
		}
		return writeAuditEntry(tx, actor.Role, fmt.Sprintf("Removed invoice %s from SOA ledger", row.SalesInvoiceNo))
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusOK, map[string]interface{}{"deleted": true, "id": deleted.ID, "salesInvoiceNo": deleted.SalesInvoiceNo, "rows": rows})
}

// --- Demo reset ---

func ResetDemoData(w http.ResponseWriter, r *http.Request) {
	actor, ok := requireRoles(w, r, "Admin")
	if !ok {
		return
	}
	if !strings.EqualFold(strings.TrimSpace(os.Getenv("APP_ENV")), "demo") {
		respondJSON(w, http.StatusForbidden, map[string]string{"error": "Demo reset is only available when APP_ENV=demo."})
		return
	}
	var counts map[string]int64
	txErr := db.DB.Transaction(func(tx *gorm.DB) error {
		if err := db.TruncateDemoData(tx); err != nil {
			return err
		}
		if err := db.SeedDemoData(tx); err != nil {
			return err
		}
		if err := writeAuditEntry(tx, actor.Role, "Reset demo data to the canonical synthetic dataset"); err != nil {
			return err
		}
		var err error
		counts, err = db.DemoCounts(tx)
		if err != nil {
			return err
		}
		return nil
	})
	if txErr != nil {
		respondWorkflowError(w, txErr)
		return
	}
	respondJSON(w, http.StatusOK, map[string]interface{}{
		"status": "RESET",
		"counts": counts,
	})
}

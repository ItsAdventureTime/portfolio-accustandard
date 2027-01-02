package handlers

import (
	"context"
	"errors"
	"math"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"accustandard-backend/internal/models"
)

func authedRequest(method, target, body, role string) *http.Request {
	req := httptest.NewRequest(method, target, strings.NewReader(body))
	ctx := context.WithValue(req.Context(), actorContextKey{}, Actor{ID: "demo:" + role, Role: role})
	return req.WithContext(ctx)
}

func expectWorkflowStatus(t *testing.T, err error, wantStatus int) {
	t.Helper()
	var stateErr workflowError
	if !errors.As(err, &stateErr) {
		t.Fatalf("error = %v, want workflowError status %d", err, wantStatus)
	}
	if stateErr.status != wantStatus {
		t.Fatalf("workflow status = %d, want %d (%s)", stateErr.status, wantStatus, stateErr.message)
	}
}

func TestQuotationAcceptanceStateMachine(t *testing.T) {
	for _, status := range []string{"AWAITING_CLIENT_APPROVAL", "CLIENT_APPROVAL_PENDING", "PENDING_CLIENT_SIGNATURE"} {
		t.Run("accepts "+status, func(t *testing.T) {
			quote := models.Quotation{QRN: "QTN-2026-0418", Status: status}
			err := applyQuotationAcceptance(&quote, quotationAcceptInput{
				ClientApprover: "Dr. Maricel Tolentino",
				FileName:       "Signed_QTN_2026_0418.pdf",
				ApprovalDate:   "2026-04-20",
				ClientPONumber: "CPO-2026-410",
			})
			if err != nil {
				t.Fatalf("applyQuotationAcceptance() error = %v", err)
			}
			if quote.Status != "CLIENT_APPROVED" || !quote.IsFulfillmentAllowed {
				t.Fatalf("quote status = %s fulfillment = %v, want accepted and allowed", quote.Status, quote.IsFulfillmentAllowed)
			}
			if quote.ClientApprovalEvidence == nil || *quote.ClientApprovalEvidence != "Signed_QTN_2026_0418.pdf" {
				t.Fatalf("evidence = %v, want signed attachment name", quote.ClientApprovalEvidence)
			}
			if quote.ClientPoReference == nil || *quote.ClientPoReference != "CPO-2026-410" {
				t.Fatalf("client PO = %v, want CPO-2026-410", quote.ClientPoReference)
			}
		})
	}

	missingSigner := models.Quotation{Status: "AWAITING_CLIENT_APPROVAL"}
	err := applyQuotationAcceptance(&missingSigner, quotationAcceptInput{AttachmentName: "signed.pdf"})
	expectWorkflowStatus(t, err, http.StatusBadRequest)

	missingAttachment := models.Quotation{Status: "AWAITING_CLIENT_APPROVAL"}
	err = applyQuotationAcceptance(&missingAttachment, quotationAcceptInput{Signer: "Dr. Maricel Tolentino"})
	expectWorkflowStatus(t, err, http.StatusBadRequest)

	for _, status := range []string{"DRAFT", "CLIENT_APPROVED", "CANCELLED", "REJECTED"} {
		t.Run("rejects "+status, func(t *testing.T) {
			quote := models.Quotation{Status: status}
			err := applyQuotationAcceptance(&quote, quotationAcceptInput{
				Signer: "Dr. Maricel Tolentino", AttachmentName: "signed.pdf",
			})
			expectWorkflowStatus(t, err, http.StatusConflict)
		})
	}
}

func TestQuotationInputValidation(t *testing.T) {
	tests := []struct {
		name    string
		input   quotationInput
		wantErr bool
	}{
		{
			name: "success canonical quotation",
			input: quotationInput{
				ClientName: "Dr. Maricel Tolentino", ClientFacility: "Santa Amihan Medical Center",
				ItemDescription: "Blood Culture Calibration Control Kit, 24 vials",
				UnitPrice:       48600, Quantity: 1,
			},
		},
		{
			name: "rejects missing facility",
			input: quotationInput{
				ClientName:      "Dr. Maricel Tolentino",
				ItemDescription: "Blood Culture Calibration Control Kit, 24 vials",
				UnitPrice:       48600,
			},
			wantErr: true,
		},
		{
			name: "rejects non-positive price",
			input: quotationInput{
				ClientName: "Dr. Maricel Tolentino", ClientFacility: "Santa Amihan Medical Center",
				ItemDescription: "Blood Culture Calibration Control Kit, 24 vials",
				UnitPrice:       0,
			},
			wantErr: true,
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := validateQuotationInput(tc.input)
			if (err != nil) != tc.wantErr {
				t.Fatalf("validateQuotationInput() error = %v, wantErr %v", err, tc.wantErr)
			}
		})
	}
}

func TestNewMutationHandlersEnforceRBAC(t *testing.T) {
	t.Setenv("APP_ENV", "demo")
	tests := []struct {
		name       string
		handler    http.HandlerFunc
		method     string
		target     string
		body       string
		role       string
		wantStatus int
	}{
		{"reset denies General Manager", ResetDemoData, "POST", "/api/v1/demo/reset", "", "General Manager", http.StatusForbidden},
		{"quotation create denies Warehouse", CreateQuotation, "POST", "/api/v1/quotations", "{}", "Warehouse", http.StatusForbidden},
		{"quotation accept denies Bookkeeper", AcceptQuotation, "POST", "/api/v1/quotations/QTN-1/accept", "{}", "Bookkeeper", http.StatusForbidden},
		{"ROI denies Warehouse", CalculateROI, "POST", "/api/v1/roi/calculate", "{}", "Warehouse", http.StatusForbidden},
		{"vendor invoice create denies Sales", CreateVendorInvoice, "POST", "/api/v1/vendor-invoices", "{}", "Sales", http.StatusForbidden},
		{"vendor invoice match denies Marketing", MatchVendorInvoice, "POST", "/api/v1/vendor-invoices/HAB-VI-2408/match", "", "Marketing", http.StatusForbidden},
		{"stock add denies Sales", AddStock, "POST", "/api/v1/inventory/stock", "{}", "Sales", http.StatusForbidden},
		{"SOA add denies Warehouse", AddSOARow, "POST", "/api/v1/soa/rows", "{}", "Warehouse", http.StatusForbidden},
		{"SOA edit denies Marketing", UpdateSOARow, "PUT", "/api/v1/soa/rows/INV-8410", "{}", "Marketing", http.StatusForbidden},
		{"SOA delete denies Sales", DeleteSOARow, "DELETE", "/api/v1/soa/rows/INV-8410", "", "Sales", http.StatusForbidden},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			recorder := httptest.NewRecorder()
			tc.handler(recorder, authedRequest(tc.method, tc.target, tc.body, tc.role))
			if recorder.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d (%s)", recorder.Code, tc.wantStatus, recorder.Body.String())
			}
		})
	}

	t.Setenv("APP_ENV", "production")
	recorder := httptest.NewRecorder()
	ResetDemoData(recorder, authedRequest("POST", "/api/v1/demo/reset", "", "Admin"))
	if recorder.Code != http.StatusForbidden {
		t.Fatalf("reset outside demo status = %d, want 403", recorder.Code)
	}
}

func TestNewMutationHandlersRejectInvalidPayloads(t *testing.T) {
	tests := []struct {
		name       string
		handler    http.HandlerFunc
		method     string
		target     string
		body       string
		role       string
		wantStatus int
	}{
		{"quotation malformed JSON", CreateQuotation, "POST", "/api/v1/quotations", `{"`, "Sales", http.StatusBadRequest},
		{"quotation missing fields", CreateQuotation, "POST", "/api/v1/quotations", `{}`, "Sales", http.StatusBadRequest},
		{"quotation accept malformed JSON", AcceptQuotation, "POST", "/api/v1/quotations/QTN-1/accept", `{`, "Sales", http.StatusBadRequest},
		{"ROI missing RFQ and invalid costs", CalculateROI, "POST", "/api/v1/roi/calculate", `{"machineUSD":-1}`, "Marketing", http.StatusBadRequest},
		{"vendor invoice missing attachment", CreateVendorInvoice, "POST", "/api/v1/vendor-invoices", `{"invoiceNo":"HAB-VI-2408","poNo":"PO-2026-1204","vendorName":"Habagat Biosciences Corp.","invoiceDate":"2026-07-28","amount":168000}`, "Bookkeeper", http.StatusBadRequest},
		{"stock non-canonical SKU", AddStock, "POST", "/api/v1/inventory/stock", `{"sku":"LEGACY-1","qty":5,"locationCode":"PH-NORTH"}`, "Warehouse", http.StatusBadRequest},
		{"stock zero quantity", AddStock, "POST", "/api/v1/inventory/stock", `{"sku":"ACC-CHEM-204","qty":0,"locationCode":"PH-NORTH"}`, "Warehouse", http.StatusBadRequest},
		{"stock missing location", AddStock, "POST", "/api/v1/inventory/stock", `{"sku":"ACC-CHEM-204","qty":5}`, "Warehouse", http.StatusBadRequest},
		{"stock bad expiry", AddStock, "POST", "/api/v1/inventory/stock", `{"sku":"ACC-CHEM-204","qty":5,"locationCode":"PH-NORTH","expiryDate":"not-a-date"}`, "Warehouse", http.StatusBadRequest},
		{"SOA over-payment", AddSOARow, "POST", "/api/v1/soa/rows", `{"salesInvoiceNo":"INV-9001","drNo":"DR-9001","siDate":"2026-07-01","dueDate":"2026-08-01","ageDays":10,"invoiceAmount":100,"amountPaid":150}`, "Bookkeeper", http.StatusConflict},
		{"SOA invalid date", AddSOARow, "POST", "/api/v1/soa/rows", `{"salesInvoiceNo":"INV-9001","drNo":"DR-9001","siDate":"bad","dueDate":"2026-08-01","ageDays":10,"invoiceAmount":100}`, "Bookkeeper", http.StatusBadRequest},
		{"SOA update malformed JSON", UpdateSOARow, "PUT", "/api/v1/soa/rows/INV-8410", `{`, "Bookkeeper", http.StatusBadRequest},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			recorder := httptest.NewRecorder()
			tc.handler(recorder, authedRequest(tc.method, tc.target, tc.body, tc.role))
			if recorder.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d (%s)", recorder.Code, tc.wantStatus, recorder.Body.String())
			}
		})
	}
}

func TestROICalculationMatchesClientModalModel(t *testing.T) {
	input := roiInput{
		RFQNo:                  "RFQ-2026-0115",
		MachineUSD:             6500,
		ExchangeRate:           65,
		LisConnectivity:        250000,
		AvrCost:                3500,
		UpsCost:                2590,
		DemoReagents:           10000,
		DailyVolume:            20,
		TestsPerKit:            200,
		PmsCost:                30000,
		TroubleshootingCost:    30000,
		SponsorshipCost:        15000,
		ChristmasPartyCost:     20000,
		ClinicalConferenceCost: 21000,
		SalesCollectionCost:    147420,
		TrainingCost:           5000,
		AccChro905OfferPrice:   62000,
		AccChem204OfferPrice:   3000,
	}
	result, err := computeROI(input)
	if err != nil {
		t.Fatalf("computeROI() error = %v", err)
	}
	expectClose := func(name string, got, want float64) {
		t.Helper()
		if math.Abs(got-want) > 0.02 {
			t.Errorf("%s = %.4f, want %.4f", name, got, want)
		}
	}
	expectClose("machinePHP", result.MachinePHP, 422500)
	expectClose("shippingFee", result.ShippingFee, 126750)
	expectClose("totalUpfrontInvestment", result.TotalUpfrontInvestment, 817340)
	expectClose("totalPostInstallation", result.TotalPostInstallation, 357920)
	expectClose("accChro905Landed", result.AccChro905Landed, 13928.5714)
	expectClose("accChro905TotalMargin", result.AccChro905TotalMargin, 1462731.4286)
	expectClose("accChem204TotalMargin", result.AccChem204TotalMargin, 44897.1429)
	expectClose("totalReagentMargin", result.TotalReagentMargin, 1411714.2857)
	expectClose("netAnnualContribution", result.NetAnnualContribution, 1053794.2857)
	expectClose("roiYears", result.ROIYears, 0.7756)
	if result.MonthlyVolume != 520 {
		t.Errorf("monthlyVolume = %d, want 520", result.MonthlyVolume)
	}
	expectClose("kitsPerMonth", result.KitsPerMonth, 2.6)

	_, err = computeROI(roiInput{RFQNo: "RFQ-2026-0115", MachineUSD: -1})
	expectWorkflowStatus(t, err, http.StatusBadRequest)
	_, err = computeROI(roiInput{RFQNo: "", MachineUSD: 6500, ExchangeRate: 65, DailyVolume: 20, TestsPerKit: 200})
	expectWorkflowStatus(t, err, http.StatusBadRequest)
}

func TestVendorInvoicePayloadValidation(t *testing.T) {
	tests := []struct {
		name    string
		input   vendorInvoiceInput
		wantErr bool
	}{
		{
			name: "success with frontend aliases",
			input: vendorInvoiceInput{
				InvoiceNo: "HAB-VI-2408", PoNo: "PO-2026-1204",
				VendorName: "Habagat Biosciences Corp.", InvoiceDate: "2026-07-28",
				Amount: 168000, TaxAmount: 20160, FileName: "Habagat_Biosciences_Vendor_Invoice_2408.pdf",
			},
		},
		{
			name: "missing attachment",
			input: vendorInvoiceInput{
				InvoiceNo: "HAB-VI-2408", PoNo: "PO-2026-1204",
				VendorName: "Habagat Biosciences Corp.", InvoiceDate: "2026-07-28", Amount: 168000,
			},
			wantErr: true,
		},
		{
			name: "tax exceeds total",
			input: vendorInvoiceInput{
				InvoiceNo: "HAB-VI-2408", PoNo: "PO-2026-1204",
				VendorName: "Habagat Biosciences Corp.", InvoiceDate: "2026-07-28",
				Amount: 100, TaxAmount: 120, FileName: "invoice.pdf",
			},
			wantErr: true,
		},
		{
			name: "zero amount",
			input: vendorInvoiceInput{
				InvoiceNo: "HAB-VI-2408", PoNo: "PO-2026-1204",
				VendorName: "Habagat Biosciences Corp.", InvoiceDate: "2026-07-28",
				Amount: 0, FileName: "invoice.pdf",
			},
			wantErr: true,
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			values, err := validateVendorInvoicePayload(tc.input)
			if (err != nil) != tc.wantErr {
				t.Fatalf("validateVendorInvoicePayload() error = %v, wantErr %v", err, tc.wantErr)
			}
			if !tc.wantErr && values.InvoiceNumber != "HAB-VI-2408" {
				t.Fatalf("invoice number = %q, want HAB-VI-2408", values.InvoiceNumber)
			}
		})
	}
}

func TestThreeWayMatchReturnsMatchedAndVarianceDeltas(t *testing.T) {
	po := models.PurchaseOrder{
		PONumber: "PO-2026-1204", VendorName: "Habagat Biosciences Corp.",
		SKU: "ACC-CULT-101", ItemDescription: "Blood Culture Calibration Control Kit, 24 vials",
		POQty: 336, RRQtyReceived: 336, TotalAmount: 168000,
	}
	baseInvoice := models.VendorInvoice{
		InvoiceNumber: "HAB-VI-2408", PONumber: "PO-2026-1204",
		InvoicedQty: 336, UnitPrice: 500, TotalAmount: 168000,
	}

	tests := []struct {
		name         string
		invoice      models.VendorInvoice
		wantMatched  bool
		wantResult   string
		wantQtyDelta int
		wantAmtDelta float64
	}{
		{name: "matched", invoice: baseInvoice, wantMatched: true, wantResult: "MATCHED", wantQtyDelta: 0, wantAmtDelta: 0},
		{
			name: "invoice qty variance",
			invoice: models.VendorInvoice{
				InvoicedQty: 330, UnitPrice: 500, TotalAmount: 168000,
			},
			wantMatched: false, wantResult: "VARIANCE", wantQtyDelta: -6, wantAmtDelta: 0,
		},
		{
			name: "invoice price variance",
			invoice: models.VendorInvoice{
				InvoicedQty: 336, UnitPrice: 510, TotalAmount: 171360,
			},
			wantMatched: false, wantResult: "VARIANCE", wantQtyDelta: 0, wantAmtDelta: 3360,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			result := computeThreeWayMatch(po, tc.invoice)
			if result.Matched != tc.wantMatched || result.Result != tc.wantResult {
				t.Fatalf("match = (%v, %s), want (%v, %s)", result.Matched, result.Result, tc.wantMatched, tc.wantResult)
			}
			if result.QtyDelta != tc.wantQtyDelta {
				t.Errorf("qtyDelta = %d, want %d", result.QtyDelta, tc.wantQtyDelta)
			}
			if math.Abs(result.AmountDelta-tc.wantAmtDelta) > 0.01 {
				t.Errorf("amountDelta = %.2f, want %.2f", result.AmountDelta, tc.wantAmtDelta)
			}
			if len(result.Lines) != 1 || result.Lines[0].InvoicedQty != tc.invoice.InvoicedQty {
				t.Errorf("lines = %+v, want one line with invoiced qty %d", result.Lines, tc.invoice.InvoicedQty)
			}
		})
	}

	partial := po
	partial.RRQtyReceived = 300
	result := computeThreeWayMatch(partial, baseInvoice)
	if result.Matched || result.GRQtyDelta != -36 || result.Lines[0].GRQtyDelta != -36 {
		t.Fatalf("goods receipt variance = %+v, want unmatched with GR delta -36", result)
	}
}

func TestRFPInvoiceGateBlocksUnmatchedInvoices(t *testing.T) {
	if err := rfpInvoiceGate("HAB-VI-2408", "PENDING"); err == nil {
		t.Fatal("pending invoice was accepted for RFP creation")
	} else {
		expectWorkflowStatus(t, err, http.StatusConflict)
	}
	if err := rfpInvoiceGate("HAB-VI-2408", "VARIANCE"); err == nil {
		t.Fatal("variance invoice was accepted for RFP creation")
	}
	if err := rfpInvoiceGate("HAB-VI-2408", "VERIFIED_3WAY"); err != nil {
		t.Fatalf("verified invoice was blocked: %v", err)
	}
	if err := rfpInvoiceGate("", "PENDING"); err != nil {
		t.Fatalf("empty invoice reference was blocked: %v", err)
	}
}

func TestSOARowValidationAndRecompute(t *testing.T) {
	siDate, dueDate, ageDays, err := validateSOARowInput(soaRowInput{
		SalesInvoiceNo: "INV-8455", DRNo: "DR-7341",
		SIDate: "30-Jun-2026", DueDate: "7/30/2026", AgeDays: 35,
		InvoiceAmount: 19500, AmountPaid: 0,
	})
	if err != nil || ageDays != 35 || siDate.Format("2006-01-02") != "2026-06-30" ||
		dueDate.Format("2006-01-02") != "2026-07-30" {
		t.Fatalf("validateSOARowInput() = (%v, %v, %d, %v), want parsed dates and age 35", siDate, dueDate, ageDays, err)
	}

	_, _, _, err = validateSOARowInput(soaRowInput{
		SalesInvoiceNo: "INV-9001", DRNo: "DR-9001", SIDate: "2026-07-01", DueDate: "2026-08-01",
		AgeDays: 10, InvoiceAmount: 100, AmountPaid: 101,
	})
	expectWorkflowStatus(t, err, http.StatusConflict)

	_, _, _, err = validateSOARowInput(soaRowInput{
		SalesInvoiceNo: "INV-9001", DRNo: "DR-9001", SIDate: "2026-07-01", DueDate: "2026-08-01",
		AgeDays: 10, InvoiceAmount: -5,
	})
	expectWorkflowStatus(t, err, http.StatusBadRequest)

	rows := []models.SOAItem{
		{SalesInvoiceNo: "INV-8410", DRNo: "DR-7302", AgeDays: 47, InvoiceAmount: 22400, AmountPaid: 0},
		{SalesInvoiceNo: "INV-8429", DRNo: "DR-7318", AgeDays: 39, InvoiceAmount: 6850, AmountPaid: 0},
		{SalesInvoiceNo: "INV-8455", DRNo: "DR-7341", AgeDays: 35, InvoiceAmount: 19500, AmountPaid: 0},
	}
	recomputed, totals := recomputeSOARows(rows)
	if totals.TotalCurrentBalance != 48750 || totals.AmountDue != 48750 || totals.NotYetDue != 0 {
		t.Fatalf("totals = %+v, want 48750 due and current", totals)
	}
	wantRunning := []float64{22400, 29250, 48750}
	for i, want := range wantRunning {
		if recomputed[i].RunningBalance != want {
			t.Errorf("row %d running balance = %.2f, want %.2f", i, recomputed[i].RunningBalance, want)
		}
	}

	withNew := append(recomputed, models.SOAItem{
		SalesInvoiceNo: "INV-9001", DRNo: "DR-9001", AgeDays: 10, InvoiceAmount: 15000, AmountPaid: 5000,
	})
	updated, totals := recomputeSOARows(withNew)
	if totals.TotalCurrentBalance != 58750 || totals.AmountDue != 48750 || totals.NotYetDue != 10000 {
		t.Fatalf("updated totals = %+v, want current 58750 due 48750 not due 10000", totals)
	}
	if updated[3].InvoiceBalance != 10000 || updated[3].RunningBalance != 58750 {
		t.Fatalf("new row balances = (%.2f, %.2f), want (10000, 58750)", updated[3].InvoiceBalance, updated[3].RunningBalance)
	}
}

func TestStockInputValidationAndLocationNormalization(t *testing.T) {
	tests := []struct {
		name    string
		input   stockInput
		wantSKU string
		wantQty int
		wantErr bool
	}{
		{"success canonical SKU", stockInput{SKU: "acc-chem-204", Qty: 10}, "ACC-CHEM-204", 10, false},
		{"success qtyOnHand alias", stockInput{SKU: "ACC-CULT-101", QtyOnHand: 25}, "ACC-CULT-101", 25, false},
		{"rejects legacy SKU", stockInput{SKU: "OLD-CHEM-1", Qty: 5}, "", 0, true},
		{"rejects zero quantity", stockInput{SKU: "ACC-HEMA-309", Qty: 0}, "", 0, true},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			sku, qty, err := validateStockInput(tc.input)
			if (err != nil) != tc.wantErr {
				t.Fatalf("validateStockInput() error = %v, wantErr %v", err, tc.wantErr)
			}
			if !tc.wantErr && (sku != tc.wantSKU || qty != tc.wantQty) {
				t.Fatalf("validateStockInput() = (%q, %d), want (%q, %d)", sku, qty, tc.wantSKU, tc.wantQty)
			}
		})
	}

	locations := map[string]string{
		"North Hub (PH)":     "PH-NORTH",
		"Central Depot (PH)": "PH-CENTRAL",
		"ph-central":         "PH-CENTRAL",
		"PH-NORTH":           "PH-NORTH",
	}
	for input, want := range locations {
		if got := normalizeLocationCode(input); got != want {
			t.Errorf("normalizeLocationCode(%q) = %q, want %q", input, got, want)
		}
	}
}

package models

import (
	"time"

	"github.com/google/uuid"
)

// QuotationLine is the line-item shape rendered by the quotation document.
type QuotationLine struct {
	ID          string  `json:"id"`
	Description string  `json:"description"`
	Packaging   string  `json:"packaging"`
	Quantity    int     `json:"quantity"`
	UnitPrice   float64 `json:"unitPrice"`
}

// Quotation stores a sales quotation and its client acceptance evidence.
type Quotation struct {
	ID                     uuid.UUID       `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	QRN                    string          `gorm:"column:qrn;unique;not null" json:"qrn"`
	RFQNo                  string          `gorm:"column:rfq_no;default:'';not null" json:"rfqNo"`
	ROIID                  *uuid.UUID      `gorm:"column:roi_id;type:uuid" json:"roiId"`
	QuotationDate          string          `gorm:"not null" json:"quotationDate"`
	ClientName             string          `gorm:"not null" json:"clientName"`
	ClientFacility         string          `gorm:"not null" json:"clientFacility"`
	ClientAddress          string          `gorm:"not null" json:"clientAddress"`
	ItemDescription        string          `gorm:"not null" json:"itemDescription"`
	Packaging              string          `gorm:"not null" json:"packaging"`
	UnitPrice              float64         `gorm:"type:numeric(12,2);not null" json:"unitPrice"`
	Quantity               int             `gorm:"default:1;not null" json:"quantity"`
	TotalPrice             float64         `gorm:"type:numeric(12,2);not null" json:"totalPrice"`
	Status                 string          `gorm:"default:'DRAFT';not null" json:"status"`
	ClientApprovalEvidence *string         `json:"clientApprovalEvidence"`
	ClientApprovalDate     *string         `json:"clientApprovalDate"`
	ClientPoReference      *string         `gorm:"column:client_po_reference" json:"clientPoReference"`
	IsFulfillmentAllowed   bool            `gorm:"default:false;not null" json:"isFulfillmentAllowed"`
	ItemsJSON              string          `gorm:"column:items_json;type:text;default:'[]';not null" json:"-"`
	Items                  []QuotationLine `gorm:"-" json:"items,omitempty"`
	CreatedAt              time.Time       `gorm:"autoCreateTime" json:"createdAt"`
}

// ROICalculation stores the server-calculated Client-Format ROI model for an RFQ.
type ROICalculation struct {
	ID                     uuid.UUID  `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	RFQNo                  string     `gorm:"column:rfq_no;index;not null" json:"rfqNo"`
	RFQID                  *uuid.UUID `gorm:"column:rfq_id;type:uuid" json:"rfqId,omitempty"`
	RoiNo                  string     `gorm:"column:roi_no;not null" json:"roiNo"`
	Version                int        `gorm:"default:1;not null" json:"version"`
	IsActive               bool       `gorm:"default:true;not null" json:"isActive"`
	MachineUSD             float64    `gorm:"column:machine_usd;type:numeric(14,2);not null" json:"machineUSD"`
	ExchangeRate           float64    `gorm:"column:exchange_rate;type:numeric(14,4);not null" json:"exchangeRate"`
	ShippingPct            float64    `gorm:"column:shipping_pct;type:numeric(8,4);not null" json:"shippingPct"`
	LisConnectivity        float64    `gorm:"column:lis_connectivity;type:numeric(14,2);not null" json:"lisConnectivity"`
	AvrCost                float64    `gorm:"column:avr_cost;type:numeric(14,2);not null" json:"avrCost"`
	UpsCost                float64    `gorm:"column:ups_cost;type:numeric(14,2);not null" json:"upsCost"`
	DemoReagents           float64    `gorm:"column:demo_reagents;type:numeric(14,2);not null" json:"demoReagents"`
	Representation         float64    `gorm:"column:representation;type:numeric(14,2);not null" json:"representation"`
	DailyVolume            int        `gorm:"column:daily_volume;not null" json:"dailyVolume"`
	TestsPerKit            int        `gorm:"column:tests_per_kit;not null" json:"testsPerKit"`
	PmsCost                float64    `gorm:"column:pms_cost;type:numeric(14,2);not null" json:"pmsCost"`
	TroubleshootingCost    float64    `gorm:"column:troubleshooting_cost;type:numeric(14,2);not null" json:"troubleshootingCost"`
	SponsorshipCost        float64    `gorm:"column:sponsorship_cost;type:numeric(14,2);not null" json:"sponsorshipCost"`
	ChristmasPartyCost     float64    `gorm:"column:christmas_party_cost;type:numeric(14,2);not null" json:"christmasPartyCost"`
	ClinicalConferenceCost float64    `gorm:"column:clinical_conference_cost;type:numeric(14,2);not null" json:"clinicalConferenceCost"`
	IncentiveCost          float64    `gorm:"column:incentive_cost;type:numeric(14,2);not null" json:"incentiveCost"`
	SalesCollectionCost    float64    `gorm:"column:sales_collection_cost;type:numeric(14,2);not null" json:"salesCollectionCost"`
	TrainingCost           float64    `gorm:"column:training_cost;type:numeric(14,2);not null" json:"trainingCost"`
	AccChro905OfferPrice   float64    `gorm:"column:acc_chro_905_offer_price;type:numeric(14,2);not null" json:"accChro905OfferPrice"`
	AccChem204OfferPrice   float64    `gorm:"column:acc_chem_204_offer_price;type:numeric(14,2);not null" json:"accChem204OfferPrice"`
	MachinePHP             float64    `gorm:"column:machine_php;type:numeric(14,2);not null" json:"machinePHP"`
	ShippingFee            float64    `gorm:"column:shipping_fee;type:numeric(14,2);not null" json:"shippingFee"`
	TotalMachineCost       float64    `gorm:"column:total_machine_cost;type:numeric(14,2);not null" json:"totalMachineCost"`
	AccessoriesTotal       float64    `gorm:"column:accessories_total;type:numeric(14,2);not null" json:"accessoriesTotal"`
	PreInstallationTotal   float64    `gorm:"column:pre_installation_total;type:numeric(14,2);not null" json:"preInstallationTotal"`
	TotalUpfrontInvestment float64    `gorm:"column:total_upfront_investment;type:numeric(14,2);not null" json:"totalUpfrontInvestment"`
	MonthlyVolume          int        `gorm:"column:monthly_volume;not null" json:"monthlyVolume"`
	KitsPerMonth           float64    `gorm:"column:kits_per_month;type:numeric(14,4);not null" json:"kitsPerMonth"`
	SparePartsCost         float64    `gorm:"column:spare_parts_cost;type:numeric(14,2);not null" json:"sparePartsCost"`
	TotalPostInstallation  float64    `gorm:"column:total_post_installation;type:numeric(14,2);not null" json:"totalPostInstallation"`
	AccChro905Landed       float64    `gorm:"column:acc_chro_905_landed;type:numeric(14,2);not null" json:"accChro905Landed"`
	AccChro905Tax          float64    `gorm:"column:acc_chro_905_tax;type:numeric(14,2);not null" json:"accChro905Tax"`
	AccChro905Net          float64    `gorm:"column:acc_chro_905_net;type:numeric(14,2);not null" json:"accChro905Net"`
	AccChro905UnitMargin   float64    `gorm:"column:acc_chro_905_unit_margin;type:numeric(14,2);not null" json:"accChro905UnitMargin"`
	AccChro905TotalMargin  float64    `gorm:"column:acc_chro_905_total_margin;type:numeric(14,2);not null" json:"accChro905TotalMargin"`
	AccChem204Landed       float64    `gorm:"column:acc_chem_204_landed;type:numeric(14,2);not null" json:"accChem204Landed"`
	AccChem204Tax          float64    `gorm:"column:acc_chem_204_tax;type:numeric(14,2);not null" json:"accChem204Tax"`
	AccChem204Net          float64    `gorm:"column:acc_chem_204_net;type:numeric(14,2);not null" json:"accChem204Net"`
	AccChem204UnitMargin   float64    `gorm:"column:acc_chem_204_unit_margin;type:numeric(14,2);not null" json:"accChem204UnitMargin"`
	AccChem204TotalMargin  float64    `gorm:"column:acc_chem_204_total_margin;type:numeric(14,2);not null" json:"accChem204TotalMargin"`
	TotalReagentMargin     float64    `gorm:"column:total_reagent_margin;type:numeric(14,2);not null" json:"totalReagentMargin"`
	NetAnnualContribution  float64    `gorm:"column:net_annual_contribution;type:numeric(14,2);not null" json:"netAnnualContribution"`
	ROIYears               float64    `gorm:"column:roi_years;type:numeric(14,4);not null" json:"roiYears"`
	CreatedAt              time.Time  `gorm:"autoCreateTime" json:"createdAt"`
}

// VendorInvoice stores vendor invoice evidence and its 3-way match status.
type VendorInvoice struct {
	ID             uuid.UUID  `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	InvoiceNumber  string     `gorm:"unique;not null" json:"invoiceNumber"`
	InvoiceNo      string     `gorm:"-" json:"invoiceNo,omitempty"`
	PONumber       string     `gorm:"column:po_number;index;not null" json:"poNumber"`
	VendorName     string     `gorm:"not null" json:"vendorName"`
	InvoiceDate    string     `gorm:"not null" json:"invoiceDate"`
	TotalAmount    float64    `gorm:"type:numeric(12,2);not null" json:"totalAmount"`
	TaxAmount      float64    `gorm:"type:numeric(12,2);default:0;not null" json:"taxAmount"`
	InvoicedQty    int        `gorm:"default:0;not null" json:"invoicedQty"`
	UnitPrice      float64    `gorm:"type:numeric(12,2);default:0;not null" json:"unitPrice"`
	AttachmentName string     `gorm:"not null" json:"attachmentName"`
	AttachmentURL  string     `gorm:"-" json:"attachmentUrl,omitempty"`
	Remarks        string     `gorm:"default:'';not null" json:"remarks"`
	MatchStatus    string     `gorm:"default:'PENDING';not null" json:"matchStatus"`
	MatchedAt      *time.Time `json:"matchedAt"`
	CreatedAt      time.Time  `gorm:"autoCreateTime" json:"createdAt"`
}

package handlers

import (
	"testing"
	"time"

	"accustandard-backend/internal/models"

	"github.com/google/uuid"
)

func TestValidateQuotationSubmission(t *testing.T) {
	draft := models.Quotation{QRN: "QTN-2026-0522", Status: "DRAFT", TotalPrice: 74250}
	if err := validateQuotationSubmission(draft); err != nil {
		t.Fatalf("a priced draft was refused: %v", err)
	}
	for _, status := range []string{"PENDING_APPROVAL", "AWAITING_CLIENT_APPROVAL", "CLIENT_APPROVED", "REJECTED"} {
		draft.Status = status
		if validateQuotationSubmission(draft) == nil {
			t.Fatalf("a %s quotation was accepted a second time", status)
		}
	}
	if validateQuotationSubmission(models.Quotation{Status: "DRAFT"}) == nil {
		t.Fatal("a draft without a price was accepted")
	}
}

func TestStatementRowsCarryTheirClient(t *testing.T) {
	first, second := uuid.New(), uuid.New()
	rows := []models.SOAItem{
		{SOAID: first, SIDate: time.Now().AddDate(0, 0, -12)},
		{SOAID: second},
	}
	attachStatementDetails(rows, []models.StatementOfAccount{
		{ID: first, SOANumber: "SOA-2026-0301", ClientName: "Santa Amihan Medical Center", Terms: "30 days"},
		{ID: second, SOANumber: "SOA-2026-0302", ClientName: "Tanglaw-Buhay Diagnostic Laboratory"},
	})
	if rows[0].ClientName != "Santa Amihan Medical Center" || rows[0].Terms != "30 days" || rows[1].SOANumber != "SOA-2026-0302" {
		t.Fatalf("rows kept the wrong statement: %+v", rows)
	}
	if rows[0].AgeDays < 11 || rows[0].AgeDays > 12 {
		t.Fatalf("age = %d, want 12 days", rows[0].AgeDays)
	}
}

func TestStatementTotalsFollowTheDueDate(t *testing.T) {
	now := time.Now()
	_, totals := recomputeSOARows([]models.SOAItem{
		{AgeDays: 45, DueDate: now.AddDate(0, 0, 15), InvoiceAmount: 100},
		{AgeDays: 20, DueDate: now.AddDate(0, 0, -5), InvoiceAmount: 40},
	})
	if totals.AmountDue != 40 || totals.NotYetDue != 100 {
		t.Fatalf("totals = %+v, want 40 due and 100 not yet due", totals)
	}
}

func TestQuotationLinesTotal(t *testing.T) {
	total, ok, err := quotationLinesTotal([]models.QuotationLine{
		{Quantity: 30, UnitPrice: 3200}, {Quantity: 6, UnitPrice: 6900},
	})
	if err != nil || !ok || total != 137400 {
		t.Fatalf("total = %v, %v, %v; want 137400", total, ok, err)
	}
	if _, ok, err := quotationLinesTotal([]models.QuotationLine{{UnitPrice: 100}}); ok || err != nil {
		t.Fatalf("a line without a quantity must keep the old total, got ok=%v err=%v", ok, err)
	}
	if _, _, err := quotationLinesTotal([]models.QuotationLine{{Quantity: 1, UnitPrice: -5}}); err == nil {
		t.Fatal("a negative price was accepted")
	}
}

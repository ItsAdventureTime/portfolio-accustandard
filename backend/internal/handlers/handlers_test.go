package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"accustandard-backend/internal/models"

	"github.com/google/uuid"
)

func TestValidateAllocationInput(t *testing.T) {
	tests := []struct {
		name  string
		want  error
		input collectionInput
	}{
		{
			name: "valid partial allocation",
			input: collectionInput{
				CheckNo: "CHK-1", Bank: "FICB", Amount: 100,
				Allocations: []allocationInput{{InvoiceNo: "SI-1", Amount: 40}},
			},
		},
		{
			name: "non-positive check",
			want: errInvalidPayload,
			input: collectionInput{
				CheckNo: "CHK-1", Bank: "FICB", Amount: 0,
				Allocations: []allocationInput{{InvoiceNo: "SI-1", Amount: 40}},
			},
		},
		{
			name: "over-allocated check",
			want: errAllocationOverrun,
			input: collectionInput{
				CheckNo: "CHK-1", Bank: "FICB", Amount: 100,
				Allocations: []allocationInput{{InvoiceNo: "SI-1", Amount: 101}},
			},
		},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			total, err := validateAllocationInput(test.input)
			if test.want != nil {
				if !errors.Is(err, test.want) {
					t.Fatalf("validateAllocationInput() error = %v, want %v", err, test.want)
				}
				return
			}
			if err != nil || total != 40 {
				t.Fatalf("validateAllocationInput() = (%v, %v), want (40, nil)", total, err)
			}
		})
	}
}

func TestValidateRejectionEnforcesPipeline(t *testing.T) {
	base := models.ApprovalLog{
		DocType: "Purchase Order", Maker: "Purchasing Officer",
		ReviewerStatus: "APPROVED", GMStatus: "APPROVED", BoardStatus: "PENDING",
	}
	if err := validateRejection(base, "Board Chairman"); err != nil {
		t.Fatalf("valid board rejection rejected: %v", err)
	}

	duplicate := base
	duplicate.BoardStatus = "REJECTED"
	if err := validateRejection(duplicate, "Board Chairman"); err == nil {
		t.Fatal("finalized board rejection was accepted")
	}

	quote := base
	quote.DocType = "Sales Quotation"
	if err := validateRejection(quote, "Board Chairman"); err == nil {
		t.Fatal("Sales Quotation board rejection was accepted")
	}

	outOfOrder := base
	outOfOrder.GMStatus = "PENDING"
	if err := validateRejection(outOfOrder, "Board Chairman"); err == nil {
		t.Fatal("out-of-order board rejection was accepted")
	}
}

func TestCanReceivePO(t *testing.T) {
	for _, status := range []string{"PENDING_RECEIVING", "PARTIALLY_RECEIVED", "APPROVED", "AWAITING_RECEIVING"} {
		if !canReceivePO(status) {
			t.Errorf("canReceivePO(%q) = false, want true", status)
		}
	}
	for _, status := range []string{"DRAFT", "AWAITING_VENDOR_INVOICE", "VERIFIED_3WAY", "CLOSED", "CANCELLED"} {
		if canReceivePO(status) {
			t.Errorf("canReceivePO(%q) = true, want false", status)
		}
	}
}

func TestApplyApprovalRestrictsDocumentStageRoles(t *testing.T) {
	po := models.ApprovalLog{
		DocType: "Purchase Order", Maker: "Purchasing Officer",
		ReviewerStatus: "PENDING", GMStatus: "PENDING", BoardStatus: "NOT_REQUIRED",
	}
	if err := applyApproval(&po, "Marketing"); err == nil {
		t.Fatal("Marketing approval was accepted for a Purchase Order")
	}
	if err := applyApproval(&po, "Accounting"); err != nil || po.ReviewerStatus != "APPROVED" {
		t.Fatalf("Accounting PO review = (%v, %s), want approved", err, po.ReviewerStatus)
	}
	if err := applyApproval(&po, "General Manager"); err != nil || po.GMStatus != "APPROVED" {
		t.Fatalf("GM PO approval = (%v, %s), want approved", err, po.GMStatus)
	}
}

func TestApplyApprovalRequiresBoardChairmanForBoardStage(t *testing.T) {
	log := models.ApprovalLog{
		DocType: "Purchase Order", Maker: "Purchasing Officer",
		ReviewerStatus: "APPROVED", GMStatus: "APPROVED", BoardStatus: "PENDING",
	}
	if err := applyApproval(&log, "Bookkeeper"); err == nil {
		t.Fatal("Bookkeeper approval was accepted for the board stage")
	}
	if err := applyApproval(&log, "Board Chairman"); err != nil || log.BoardStatus != "APPROVED" {
		t.Fatalf("Board Chairman approval = (%v, %s), want approved", err, log.BoardStatus)
	}
}

func TestApplyApprovalAdvancesGMStageWhileBoardIsPending(t *testing.T) {
	newLog := func() models.ApprovalLog {
		return models.ApprovalLog{
			DocType: "Purchase Order", Maker: "Purchasing Officer",
			ReviewerStatus: "APPROVED", GMStatus: "PENDING", BoardStatus: "PENDING",
		}
	}

	for _, role := range []string{"Board Chairman", "Accounting", "Marketing"} {
		log := newLog()
		if err := applyApproval(&log, role); err == nil {
			t.Fatalf("%s approval was accepted before the General Manager decided", role)
		}
		if log.GMStatus != "PENDING" || log.BoardStatus != "PENDING" {
			t.Fatalf("%s changed the stages to (%s, %s)", role, log.GMStatus, log.BoardStatus)
		}
	}

	for _, role := range []string{"General Manager", "Admin"} {
		log := newLog()
		if err := applyApproval(&log, role); err != nil || log.GMStatus != "APPROVED" || log.BoardStatus != "PENDING" {
			t.Fatalf("%s approval = (%v, %s, %s), want only the GM stage approved", role, err, log.GMStatus, log.BoardStatus)
		}
		if err := applyApproval(&log, "Board Chairman"); err != nil || log.BoardStatus != "APPROVED" {
			t.Fatalf("Board Chairman approval after %s = (%v, %s), want approved", role, err, log.BoardStatus)
		}
	}
}

func TestDecodeJSONRejectsMalformedPayload(t *testing.T) {
	req := httptest.NewRequest("POST", "/", strings.NewReader(`{"role":"Reviewer"} {"role":"GM"}`))
	var payload struct {
		Role string `json:"role"`
	}
	if err := decodeJSON(req, &payload); !errors.Is(err, errInvalidPayload) {
		t.Fatalf("decodeJSON() error = %v, want invalid payload", err)
	}
}

func TestRequireAuthenticatedActorEnforcesDemoBoundary(t *testing.T) {
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		actor, ok := actorFromRequest(r)
		if !ok || actor.Role != "General Manager" {
			t.Fatalf("actor = (%+v, %v), want General Manager", actor, ok)
		}
		w.WriteHeader(http.StatusNoContent)
	})

	t.Setenv("APP_ENV", "production")
	productionResponse := httptest.NewRecorder()
	RequireAuthenticatedActor(next).ServeHTTP(productionResponse, httptest.NewRequest("GET", "/", nil))
	if productionResponse.Code != http.StatusServiceUnavailable {
		t.Fatalf("non-demo status = %d, want %d", productionResponse.Code, http.StatusServiceUnavailable)
	}

	t.Setenv("APP_ENV", "demo")
	missingRoleResponse := httptest.NewRecorder()
	RequireAuthenticatedActor(next).ServeHTTP(missingRoleResponse, httptest.NewRequest("GET", "/", nil))
	if missingRoleResponse.Code != http.StatusUnauthorized {
		t.Fatalf("missing demo role status = %d, want %d", missingRoleResponse.Code, http.StatusUnauthorized)
	}

	demoRequest := httptest.NewRequest("GET", "/", nil)
	demoRequest.Header.Set(demoRoleHeader, "General Manager")
	demoResponse := httptest.NewRecorder()
	RequireAuthenticatedActor(next).ServeHTTP(demoResponse, demoRequest)
	if demoResponse.Code != http.StatusNoContent {
		t.Fatalf("valid demo role status = %d, want %d", demoResponse.Code, http.StatusNoContent)
	}
}

func TestSOAJSONUsesFrontendFieldNames(t *testing.T) {
	payload, err := json.Marshal(models.SOAItem{
		SalesInvoiceNo: "SI-1", InvoiceBalance: 12.50,
	})
	if err != nil {
		t.Fatal(err)
	}
	encoded := string(payload)
	if !strings.Contains(encoded, `"salesInvoiceNo":"SI-1"`) ||
		!strings.Contains(encoded, `"invoiceBalance":12.5`) {
		t.Fatalf("SOA JSON = %s, want frontend field names", encoded)
	}
}

func TestBuildInventoryRowIncludesItemClass(t *testing.T) {
	batch := "LOT-2026-B2"
	expiry := time.Date(2026, 9, 15, 0, 0, 0, 0, time.UTC)
	row := buildInventoryRow(
		models.InventoryStock{
			ID:          uuid.MustParse("c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02"),
			BatchNumber: &batch,
			ExpiryDate:  &expiry,
			QtyOnHand:   120,
			QtyReserved: 20,
		},
		models.Item{
			SKU:         "ACC-CHEM-204",
			Description: "Clinical Chemistry Metabolic Panel Kit",
			ItemClass:   "Class 2 (Controlled)",
			Unit:        "Boxes",
		},
		models.Location{
			Code: "PH-NORTH",
			Name: "North Distribution Hub (Philippines)",
		},
		time.Date(2026, 8, 1, 0, 0, 0, 0, time.UTC),
	)

	payload, err := json.Marshal(row)
	if err != nil {
		t.Fatal(err)
	}
	var decoded map[string]interface{}
	if err := json.Unmarshal(payload, &decoded); err != nil {
		t.Fatal(err)
	}
	if decoded["itemClass"] != "Class 2 (Controlled)" {
		t.Fatalf("itemClass = %v, want %q", decoded["itemClass"], "Class 2 (Controlled)")
	}
}

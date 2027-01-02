package db

import (
	"os"
	"path/filepath"
	"regexp"
	"sync"
	"testing"

	"accustandard-backend/internal/models"

	"github.com/google/uuid"
	"gorm.io/gorm/schema"
)

func TestSeedTargetsUseAutoMigrateTableNames(t *testing.T) {
	cache := &sync.Map{}
	expectedTables := map[string]string{
		"Location":           "locations",
		"Item":               "items",
		"InventoryStock":     "inventory_stocks",
		"ReplenishmentItem":  "replenishment_items",
		"RFQItem":            "rfq_items",
		"ApprovalLog":        "approval_logs",
		"StatementOfAccount": "statement_of_accounts",
		"SOAItem":            "soa_items",
		"CollectionPayment":  "collection_payments",
		"PurchaseOrder":      "purchase_orders",
		"PaymentRequest":     "payment_requests",
		"QBOQueueItem":       "qbo_queue_items",
		"AuditLog":           "audit_logs",
		"Quotation":          "quotations",
		"ROICalculation":     "roi_calculations",
		"VendorInvoice":      "vendor_invoices",
	}
	runtimeTables := make(map[string]struct{}, len(expectedTables))

	for _, model := range runtimeModels() {
		parsed, err := schema.Parse(model, cache, schema.NamingStrategy{})
		if err != nil {
			t.Fatalf("parse runtime model: %v", err)
		}

		want, ok := expectedTables[parsed.Name]
		if !ok {
			t.Fatalf("runtime model %q missing from expected table contract", parsed.Name)
		}
		if parsed.Table != want {
			t.Errorf("GORM table for %s = %q, want %q", parsed.Name, parsed.Table, want)
		}
		runtimeTables[parsed.Table] = struct{}{}
	}

	for _, seedName := range []string{"002_seed_data.sql", "006_inc02_seed_data.sql"} {
		seedPath := filepath.Join("..", "..", "migrations", seedName)
		seed, err := os.ReadFile(seedPath)
		if err != nil {
			t.Fatalf("read seed SQL %s: %v", seedName, err)
		}

		insertTargets := regexp.MustCompile(`(?im)^\s*INSERT\s+INTO\s+([a-z][a-z0-9_]*)\s*\(`).
			FindAllSubmatch(seed, -1)
		if len(insertTargets) == 0 {
			t.Fatalf("seed SQL %s has no INSERT targets", seedName)
		}
		for _, match := range insertTargets {
			target := string(match[1])
			if _, ok := runtimeTables[target]; !ok {
				t.Errorf("seed %s INSERT target %q is not a GORM AutoMigrate table", seedName, target)
			}
		}
	}
}

func TestRuntimeModelUsesCanonicalAcronymColumns(t *testing.T) {
	cache := &sync.Map{}
	cases := []struct {
		name      string
		model     interface{}
		fieldName string
		want      string
		wrong     string
	}{
		{name: "approval board status", model: &models.ApprovalLog{}, fieldName: "BoardStatus", want: "board_status", wrong: "dcs_status"},
		{name: "SOA invoice date", model: &models.SOAItem{}, fieldName: "SIDate", want: "si_date", wrong: "s_idate"},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			parsed, err := schema.Parse(tc.model, cache, schema.NamingStrategy{})
			if err != nil {
				t.Fatalf("parse runtime model: %v", err)
			}
			field, ok := parsed.FieldsByName[tc.fieldName]
			if !ok {
				t.Fatalf("field %s not found in parsed schema", tc.fieldName)
			}
			if field.DBName != tc.want {
				t.Fatalf("field %s maps to %q, want %q", tc.fieldName, field.DBName, tc.want)
			}
			if field.DBName == tc.wrong {
				t.Fatalf("field %s retained legacy alias %q", tc.fieldName, tc.wrong)
			}
		})
	}
}

func TestSeedUsesCanonicalAcronymColumns(t *testing.T) {
	seedPath := filepath.Join("..", "..", "migrations", "002_seed_data.sql")
	seed, err := os.ReadFile(seedPath)
	if err != nil {
		t.Fatalf("read seed SQL: %v", err)
	}
	seedText := string(seed)
	for _, column := range []string{"board_status", "si_date"} {
		if !regexp.MustCompile(`(?i)` + column).MatchString(seedText) {
			t.Errorf("seed SQL does not reference canonical column %q", column)
		}
	}
	for _, legacyColumn := range []string{"d_csstatus", "dcs_status", "s_idate"} {
		if regexp.MustCompile(`(?i)` + legacyColumn).MatchString(seedText) {
			t.Errorf("seed SQL still references legacy column %q", legacyColumn)
		}
	}
}

func TestCleanupMigrationPreservesCurrentSchemaTables(t *testing.T) {
	cleanupPath := filepath.Join("..", "..", "migrations", "003_cleanup_legacy_schema.sql")
	cleanup, err := os.ReadFile(cleanupPath)
	if err != nil {
		t.Fatalf("read cleanup migration: %v", err)
	}
	text := string(cleanup)

	obsolete := map[string]bool{
		"users":                 true,
		"inventory":             true,
		"costing_history":       true,
		"rfqs":                  true,
		"goods_receipts":        true,
		"requests_for_payment":  true,
		"statements_of_account": true,
	}

	triggerMatches := regexp.MustCompile(`to_regclass\('public\.([a-z0-9_]+)'\)`).FindAllStringSubmatch(text, -1)
	triggerTables := make(map[string]bool, len(triggerMatches))
	for _, match := range triggerMatches {
		triggerTables[match[1]] = true
		if !obsolete[match[1]] {
			t.Errorf("cleanup trigger references non-obsolete table %q", match[1])
		}
	}
	if len(triggerTables) != len(obsolete) {
		t.Errorf("cleanup trigger tables = %v, want %v", triggerTables, obsolete)
	}

	dropBlock := regexp.MustCompile(`(?s)DROP TABLE IF EXISTS(.*?)CASCADE;`).FindStringSubmatch(text)
	if len(dropBlock) < 2 {
		t.Fatal("cleanup migration has no DROP TABLE IF EXISTS block")
	}
	dropTables := make(map[string]bool)
	for _, match := range regexp.MustCompile(`[a-z][a-z0-9_]*`).FindAllString(dropBlock[1], -1) {
		dropTables[match] = true
		if !obsolete[match] {
			t.Errorf("cleanup DROP list references non-obsolete table %q", match)
		}
	}
	if len(dropTables) != len(obsolete) {
		t.Errorf("cleanup DROP tables = %v, want %v", dropTables, obsolete)
	}

	// With only current-schema tables in the catalog, none of the obsolete
	// trigger tables exist, so the destructive branch is skipped and rows in
	// quotations and vendor_invoices survive a migration re-run.
	currentSchema := map[string]bool{
		"quotations":      true,
		"vendor_invoices": true,
	}
	for table := range currentSchema {
		if triggerTables[table] || dropTables[table] {
			t.Errorf("cleanup migration would touch current-schema table %q", table)
		}
	}
}

func TestCleanupMigrationKeepsCurrentQuotationAndVendorInvoiceRows(t *testing.T) {
	dsn := os.Getenv("ACCUSTANDARD_TEST_DATABASE_URL")
	if dsn == "" {
		dsn = os.Getenv("TEST_DATABASE_URL")
	}
	if dsn == "" {
		t.Skip("set ACCUSTANDARD_TEST_DATABASE_URL to run the PostgreSQL migration integration check")
	}
	conn, err := InitDB(dsn)
	if err != nil {
		t.Fatalf("InitDB: %v", err)
	}
	quotationID := uuid.New()
	vendorInvoiceID := uuid.New()
	quotation := models.Quotation{
		ID:              quotationID,
		QRN:             "QTN-MIGRATION-CHECK-" + quotationID.String()[:8],
		QuotationDate:   "2026-12-31",
		ClientName:      "Dr. Maricel Tolentino",
		ClientFacility:  "Santa Amihan Medical Center",
		ClientAddress:   "Main Hospital Campus, Philippines",
		ItemDescription: "Blood Culture Calibration Control Kit, 24 vials",
		Packaging:       "1 Kit",
		UnitPrice:       48600,
		Quantity:        1,
		TotalPrice:      48600,
		Status:          "DRAFT",
		ItemsJSON:       "[]",
	}
	if err := conn.Create(&quotation).Error; err != nil {
		t.Fatalf("insert quotation: %v", err)
	}
	invoice := models.VendorInvoice{
		ID:             vendorInvoiceID,
		InvoiceNumber:  "KIN-MIGRATION-CHECK-" + vendorInvoiceID.String()[:8],
		PONumber:       "PO-2026-1204",
		VendorName:     "Habagat Biosciences Corp.",
		InvoiceDate:    "2026-12-31",
		TotalAmount:    168000,
		InvoicedQty:    336,
		UnitPrice:      500,
		AttachmentName: "migration_check.pdf",
		MatchStatus:    "PENDING",
	}
	if err := conn.Create(&invoice).Error; err != nil {
		t.Fatalf("insert vendor invoice: %v", err)
	}
	t.Cleanup(func() {
		conn.Delete(&models.Quotation{}, "id = ?", quotationID)
		conn.Delete(&models.VendorInvoice{}, "id = ?", vendorInvoiceID)
	})

	for _, migration := range schemaMigrations {
		if err := runRuntimeSQL(conn, migration); err != nil {
			t.Fatalf("re-run %s: %v", migration, err)
		}
	}
	if err := conn.AutoMigrate(runtimeModels()...); err != nil {
		t.Fatalf("re-run AutoMigrate: %v", err)
	}
	var quotationCount int64
	if err := conn.Model(&models.Quotation{}).Where("id = ?", quotationID).Count(&quotationCount).Error; err != nil {
		t.Fatalf("count quotation: %v", err)
	}
	if quotationCount != 1 {
		t.Fatalf("quotation rows after migration re-run = %d, want 1", quotationCount)
	}
	var invoiceCount int64
	if err := conn.Model(&models.VendorInvoice{}).Where("id = ?", vendorInvoiceID).Count(&invoiceCount).Error; err != nil {
		t.Fatalf("count vendor invoice: %v", err)
	}
	if invoiceCount != 1 {
		t.Fatalf("vendor invoice rows after migration re-run = %d, want 1", invoiceCount)
	}
}

func TestDemoResetTablesCoverRuntimeModels(t *testing.T) {
	cache := &sync.Map{}
	modelTables := make(map[string]bool)
	for _, model := range runtimeModels() {
		parsed, err := schema.Parse(model, cache, schema.NamingStrategy{})
		if err != nil {
			t.Fatalf("parse runtime model: %v", err)
		}
		modelTables[parsed.Table] = true
	}
	resetTables := make(map[string]bool)
	for _, table := range DemoTables() {
		if resetTables[table] {
			t.Errorf("demo reset table list contains duplicate %q", table)
		}
		resetTables[table] = true
		if !modelTables[table] {
			t.Errorf("demo reset table %q is not a runtime model table", table)
		}
	}
	for table := range modelTables {
		if !resetTables[table] {
			t.Errorf("runtime model table %q is missing from demo reset", table)
		}
	}
}

func TestSeedScriptsAreIdempotent(t *testing.T) {
	for _, seedName := range []string{"002_seed_data.sql", "006_inc02_seed_data.sql"} {
		seedPath := filepath.Join("..", "..", "migrations", seedName)
		seed, err := os.ReadFile(seedPath)
		if err != nil {
			t.Fatalf("read seed SQL %s: %v", seedName, err)
		}
		insertCount := len(regexp.MustCompile(`(?im)^\s*INSERT\s+INTO\s+`).FindAll(seed, -1))
		conflictCount := len(regexp.MustCompile(`(?i)ON\s+CONFLICT`).FindAll(seed, -1))
		if insertCount == 0 || conflictCount < insertCount {
			t.Errorf("seed %s has %d INSERT statements and %d ON CONFLICT clauses", seedName, insertCount, conflictCount)
		}
	}
}

func TestSeedUsesValidUUIDLiterals(t *testing.T) {
	seedPath := filepath.Join("..", "..", "migrations", "002_seed_data.sql")
	seed, err := os.ReadFile(seedPath)
	if err != nil {
		t.Fatalf("read seed SQL: %v", err)
	}

	uuidLiteral := regexp.MustCompile(`'([0-9A-Za-z]{8}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{12})'`)
	matches := uuidLiteral.FindAllSubmatch(seed, -1)
	if len(matches) == 0 {
		t.Fatal("seed SQL has no UUID literals")
	}
	for _, match := range matches {
		if _, err := uuid.Parse(string(match[1])); err != nil {
			t.Errorf("seed contains invalid UUID %q: %v", match[1], err)
		}
	}
}

func TestSeedRowsIncludeCreatedAt(t *testing.T) {
	seedPath := filepath.Join("..", "..", "migrations", "002_seed_data.sql")
	raw, err := os.ReadFile(seedPath)
	if err != nil {
		t.Fatalf("read seed SQL: %v", err)
	}
	content := string(raw)

	timestampLiteral := regexp.MustCompile(`'\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\+00'\s*\)\s*[,;]?$`)
	for _, table := range []string{"approval_logs", "purchase_orders", "payment_requests"} {
		blockPattern := regexp.MustCompile(`(?is)INSERT\s+INTO\s+` + table + `\s*\(([^)]+)\)\s*VALUES\s*(.+?)\s*ON\s+CONFLICT`)
		match := blockPattern.FindStringSubmatch(content)
		if match == nil {
			t.Fatalf("seed SQL missing INSERT INTO %s", table)
		}
		columns := regexp.MustCompile(`\s*,\s*`).Split(match[1], -1)
		hasCreatedAt := false
		for _, col := range columns {
			if col == "created_at" {
				hasCreatedAt = true
				break
			}
		}
		if !hasCreatedAt {
			t.Errorf("INSERT INTO %s is missing created_at column", table)
		}

		rows := regexp.MustCompile(`(?m)^\s*\(.+$`).FindAllString(match[2], -1)
		if len(rows) == 0 {
			t.Errorf("INSERT INTO %s has no value rows", table)
		}
		for _, row := range rows {
			if !timestampLiteral.MatchString(row) {
				t.Errorf("seed row in %s lacks a created_at timestamp literal: %s", table, row)
			}
		}
	}
}

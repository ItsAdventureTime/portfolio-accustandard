package db

import (
	"fmt"
	"log"
	"os"
	"path/filepath"
	"strings"

	"accustandard-backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

var (
	schemaMigrations = []string{
		"migrations/003_cleanup_legacy_schema.sql",
		"migrations/004_reconcile_runtime_columns.sql",
		"migrations/005_inc02_schema.sql",
		"migrations/007_demo_state.sql",
	}
	demoSeedScripts = []string{
		"migrations/002_seed_data.sql",
		"migrations/006_inc02_seed_data.sql",
	}
	demoTableNames = []string{
		"locations",
		"items",
		"inventory_stocks",
		"replenishment_items",
		"rfq_items",
		"approval_logs",
		"statement_of_accounts",
		"soa_items",
		"collection_payments",
		"purchase_orders",
		"payment_requests",
		"qbo_queue_items",
		"audit_logs",
		"quotations",
		"roi_calculations",
		"vendor_invoices",
	}
)

func InitDB(dsn string) (*gorm.DB, error) {
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	DB = db

	for _, migration := range schemaMigrations {
		if err := runRuntimeSQL(db, migration); err != nil {
			return nil, err
		}
	}

	log.Println("==> Running GORM AutoMigrations...")
	err = db.AutoMigrate(runtimeModels()...)
	if err != nil {
		return nil, fmt.Errorf("failed to apply runtime schema: %w", err)
	}

	if err := SeedDemoData(db); err != nil {
		return nil, err
	}

	return db, nil
}

func runtimeModels() []interface{} {
	return []interface{}{
		&models.Location{},
		&models.Item{},
		&models.InventoryStock{},
		&models.ReplenishmentItem{},
		&models.RFQItem{},
		&models.ApprovalLog{},
		&models.StatementOfAccount{},
		&models.SOAItem{},
		&models.CollectionPayment{},
		&models.PurchaseOrder{},
		&models.PaymentRequest{},
		&models.QBOQueueItem{},
		&models.AuditLog{},
		&models.Quotation{},
		&models.ROICalculation{},
		&models.VendorInvoice{},
	}
}

// DemoTables returns the complete runtime table set used by demo reset.
func DemoTables() []string {
	tables := make([]string, len(demoTableNames))
	copy(tables, demoTableNames)
	return tables
}

// SeedDemoData runs every canonical seed script idempotently inside the caller's transaction.
func SeedDemoData(tx *gorm.DB) error {
	for _, script := range demoSeedScripts {
		if err := runSQLWith(tx, script); err != nil {
			return err
		}
	}
	return nil
}

func runRuntimeSQL(db *gorm.DB, file string) error {
	log.Printf("==> Executing SQL script in a transaction: %s", file)
	return db.Transaction(func(tx *gorm.DB) error {
		return runSQLWith(tx, file)
	})
}

func runSQLWith(tx *gorm.DB, file string) error {
	content, err := readRuntimeSQL(file)
	if err != nil {
		return err
	}
	if err := tx.Exec(string(content)).Error; err != nil {
		return fmt.Errorf("failed to execute runtime SQL %s: %w", file, err)
	}
	return nil
}

func readRuntimeSQL(file string) ([]byte, error) {
	candidates := []string{
		filepath.Clean(file),
		filepath.Join("..", "..", filepath.Clean(file)),
		filepath.Join("..", "..", "..", filepath.Clean(file)),
	}
	var lastErr error
	for _, candidate := range candidates {
		content, err := os.ReadFile(candidate)
		if err == nil {
			return content, nil
		}
		lastErr = err
	}
	return nil, fmt.Errorf("failed to read runtime SQL %s: %w", file, lastErr)
}

// DemoCounts returns row counts for the canonical runtime tables.
func DemoCounts(tx *gorm.DB) (map[string]int64, error) {
	counts := make(map[string]int64, len(demoTableNames))
	for _, table := range demoTableNames {
		var count int64
		if err := tx.Table(table).Count(&count).Error; err != nil {
			return nil, fmt.Errorf("count %s: %w", table, err)
		}
		counts[table] = count
	}
	return counts, nil
}

// TruncateDemoData clears every canonical runtime table inside the current transaction.
func TruncateDemoData(tx *gorm.DB) error {
	if len(demoTableNames) == 0 {
		return nil
	}
	statement := fmt.Sprintf("TRUNCATE TABLE %s RESTART IDENTITY CASCADE", strings.Join(demoTableNames, ", "))
	return tx.Exec(statement).Error
}

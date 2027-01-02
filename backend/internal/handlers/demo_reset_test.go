package handlers

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"accustandard-backend/internal/db"
	"accustandard-backend/internal/models"

	"github.com/go-chi/chi/v5"
)

func TestDemoResetAfter(t *testing.T) {
	for raw, want := range map[string]time.Duration{"": time.Hour, "30m": 30 * time.Minute, "0": 0} {
		t.Setenv("DEMO_RESET_AFTER", raw)
		if got, err := DemoResetAfter(); err != nil || got != want {
			t.Errorf("DEMO_RESET_AFTER=%q gives %s, %v; want %s", raw, got, err, want)
		}
	}
	for _, raw := range []string{"soon", "-1h"} {
		t.Setenv("DEMO_RESET_AFTER", raw)
		if _, err := DemoResetAfter(); err == nil {
			t.Errorf("DEMO_RESET_AFTER=%q was accepted", raw)
		}
	}
}

func TestDemoResetFollowsTheLastChange(t *testing.T) {
	dsn := os.Getenv("ACCUSTANDARD_TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set ACCUSTANDARD_TEST_DATABASE_URL to run the demo reset check")
	}
	t.Setenv("APP_ENV", "demo")
	t.Setenv("DEMO_RESET_AFTER", "1h")
	conn, err := db.InitDB(dsn)
	if err != nil {
		t.Fatalf("InitDB: %v", err)
	}
	router := chi.NewRouter()
	RegisterRoutes(router)
	call := func(method, target, body, role string) *httptest.ResponseRecorder {
		request := httptest.NewRequest(method, target, strings.NewReader(body))
		request.Header.Set(demoRoleHeader, role)
		recorder := httptest.NewRecorder()
		router.ServeHTTP(recorder, request)
		return recorder
	}
	type demoStatus struct {
		Changed  bool       `json:"changed"`
		ResetsAt *time.Time `json:"resetsAt"`
	}
	status := func() demoStatus {
		var got demoStatus
		recorder := call("GET", "/demo/status", "", "Sales")
		if err := json.Unmarshal(recorder.Body.Bytes(), &got); recorder.Code != http.StatusOK || err != nil {
			t.Fatalf("status = %d %s", recorder.Code, recorder.Body.String())
		}
		return got
	}
	invoices := func() (count int64) {
		conn.Model(&models.SOAItem{}).Count(&count)
		return count
	}

	for role := range demoRoles {
		if got := call("POST", "/demo/reset", "", role); got.Code != http.StatusOK {
			t.Fatalf("reset as %s = %d %s", role, got.Code, got.Body.String())
		}
	}
	if got := status(); got.Changed || got.ResetsAt != nil {
		t.Fatalf("after a reset: %+v, want no change", got)
	}
	original := invoices()

	call("DELETE", "/soa/rows/INV-8410", "", "Sales")
	if got := status(); got.Changed {
		t.Fatal("a refused change started the clock")
	}

	var row models.SOAItem
	if err := conn.First(&row).Error; err != nil {
		t.Fatal(err)
	}
	if got := call("DELETE", "/soa/rows/"+row.ID.String(), "", "Bookkeeper"); got.Code != http.StatusOK {
		t.Fatalf("delete = %d %s", got.Code, got.Body.String())
	}
	got := status()
	if !got.Changed || got.ResetsAt == nil || time.Until(*got.ResetsAt) < 59*time.Minute || time.Until(*got.ResetsAt) > 61*time.Minute {
		t.Fatalf("after a change: %+v, want a reset in one hour", got)
	}

	if wasReset, err := resetIfDue(conn, time.Hour); wasReset || err != nil {
		t.Fatalf("reset too early: %v %v", wasReset, err)
	}
	if invoices() != original-1 {
		t.Fatal("the change was lost before the hour ended")
	}
	conn.Exec("UPDATE demo_state SET changed_at = now() - interval '61 minutes'")
	if wasReset, err := resetIfDue(conn, time.Hour); !wasReset || err != nil {
		t.Fatalf("no reset after an hour: %v %v", wasReset, err)
	}
	if invoices() != original || status().Changed {
		t.Fatal("the sample data is not back to the original")
	}
	if wasReset, _ := resetIfDue(conn, time.Hour); wasReset {
		t.Fatal("unchanged data was reset again")
	}
	var entry models.AuditLog
	if err := conn.Where("user_email = ?", "System").First(&entry).Error; err != nil {
		t.Fatalf("the automatic reset left no audit entry: %v", err)
	}
}

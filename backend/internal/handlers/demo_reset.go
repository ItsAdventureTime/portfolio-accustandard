package handlers

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"accustandard-backend/internal/db"

	"github.com/go-chi/chi/v5/middleware"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

const (
	defaultDemoResetAfter = time.Hour
	demoResetCheckEvery   = time.Minute
)

func isDemoMode() bool {
	return strings.EqualFold(strings.TrimSpace(os.Getenv("APP_ENV")), "demo")
}

// DemoResetAfter returns how long the sample data may stay unchanged before it resets itself.
// Zero turns the automatic reset off.
func DemoResetAfter() (time.Duration, error) {
	raw := strings.TrimSpace(os.Getenv("DEMO_RESET_AFTER"))
	if raw == "" {
		return defaultDemoResetAfter, nil
	}
	after, err := time.ParseDuration(raw)
	if err != nil || after < 0 {
		return 0, fmt.Errorf("DEMO_RESET_AFTER must be a duration such as 1h or 30m, or 0 to turn it off: %q", raw)
	}
	return after, nil
}

// recordDemoChange starts the reset clock again after every change that succeeded.
func recordDemoChange(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet || r.Method == http.MethodHead {
			next.ServeHTTP(w, r)
			return
		}
		wrapped := middleware.NewWrapResponseWriter(w, r.ProtoMajor)
		next.ServeHTTP(wrapped, r)
		if wrapped.Status() >= http.StatusBadRequest {
			return
		}
		if err := db.DB.Exec("UPDATE demo_state SET changed_at = now()").Error; err != nil {
			log.Printf("! Could not record the change for the demo reset: %v", err)
		}
	})
}

func replaceDemoData(tx *gorm.DB, actor, action string) error {
	if err := db.TruncateDemoData(tx); err != nil {
		return err
	}
	if err := db.SeedDemoData(tx); err != nil {
		return err
	}
	if err := writeAuditEntry(tx, actor, action); err != nil {
		return err
	}
	return tx.Exec("UPDATE demo_state SET changed_at = NULL").Error
}

// ResetDemoData is open to every demo role: the data is fictional and all visitors share it.
func ResetDemoData(w http.ResponseWriter, r *http.Request) {
	actor, ok := actorFromRequest(r)
	if !ok {
		respondJSON(w, http.StatusUnauthorized, map[string]string{"error": "Authenticated actor is required"})
		return
	}
	if !isDemoMode() {
		respondJSON(w, http.StatusForbidden, map[string]string{"error": "Demo reset is only available when APP_ENV=demo."})
		return
	}
	var counts map[string]int64
	err := db.DB.Transaction(func(tx *gorm.DB) error {
		// Two resets at once wait for each other here instead of blocking on the tables.
		if err := tx.Exec("SELECT 1 FROM demo_state FOR UPDATE").Error; err != nil {
			return err
		}
		if err := replaceDemoData(tx, actor.Role, "Reset the sample data"); err != nil {
			return err
		}
		var err error
		counts, err = db.DemoCounts(tx)
		return err
	})
	if err != nil {
		respondWorkflowError(w, err)
		return
	}
	respondJSON(w, http.StatusOK, map[string]interface{}{"status": "RESET", "counts": counts})
}

// GetDemoStatus tells the app whether the sample data was changed and when it resets.
func GetDemoStatus(w http.ResponseWriter, r *http.Request) {
	after, err := DemoResetAfter()
	if err != nil {
		respondDBError(w, err)
		return
	}
	var state struct{ ChangedAt *time.Time }
	if err := db.DB.Raw("SELECT changed_at FROM demo_state").Scan(&state).Error; err != nil {
		respondDBError(w, err)
		return
	}
	var resetsAt *time.Time
	if state.ChangedAt != nil && after > 0 {
		at := state.ChangedAt.Add(after).UTC()
		resetsAt = &at
	}
	respondJSON(w, http.StatusOK, map[string]interface{}{"changed": state.ChangedAt != nil, "resetsAt": resetsAt})
}

// resetIfDue resets the sample data when the last change is at least `after` old.
func resetIfDue(conn *gorm.DB, after time.Duration) (bool, error) {
	wasReset := false
	err := conn.Transaction(func(tx *gorm.DB) error {
		// Give up quickly if someone is saving right now. The next check tries again.
		if err := tx.Exec("SET LOCAL lock_timeout = '5s'").Error; err != nil {
			return err
		}
		var due bool
		if err := tx.Raw("SELECT COALESCE(changed_at <= now() - make_interval(secs => ?), false) FROM demo_state FOR UPDATE", after.Seconds()).Scan(&due).Error; err != nil {
			return err
		}
		if !due {
			return nil
		}
		wasReset = true
		return replaceDemoData(tx, "System", "Reset the sample data automatically after a quiet period")
	})
	return wasReset && err == nil, err
}

// RunAutomaticDemoReset checks once a minute until ctx ends.
func RunAutomaticDemoReset(ctx context.Context, after time.Duration) {
	if !isDemoMode() || after == 0 {
		return
	}
	log.Printf("==> The sample data resets %s after the last change", after)
	conn := db.DB.Session(&gorm.Session{Logger: logger.Default.LogMode(logger.Warn)})
	ticker := time.NewTicker(demoResetCheckEvery)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			wasReset, err := resetIfDue(conn.WithContext(ctx), after)
			if err != nil {
				log.Printf("! Automatic demo reset failed: %v", err)
			} else if wasReset {
				log.Print("==> Sample data reset automatically")
			}
		}
	}
}

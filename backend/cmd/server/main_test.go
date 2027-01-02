package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestRequiredDatabaseURLFailsWhenMissing(t *testing.T) {
	t.Setenv("DATABASE_URL", "")
	if _, err := requiredDatabaseURL(); err == nil || err.Error() != "DATABASE_URL is required" {
		t.Fatalf("requiredDatabaseURL() error = %v, want DATABASE_URL is required", err)
	}
}

func newTestStaticDir(t *testing.T, with404 bool) string {
	t.Helper()
	dir := t.TempDir()
	files := map[string]string{
		"index.html":           "<!doctype html><title>home</title>",
		"_next/static/app.js":  "console.log('accustandard');",
		"assets/emblem.svg":    "<svg></svg>",
		"nested/index.html":    "<!doctype html><title>nested</title>",
		"_next/static/__dummy": "", // keep nested path explicit in test fixtures
	}
	if with404 {
		files["404.html"] = "<!doctype html><title>not found</title>"
	}
	for name, content := range files {
		full := filepath.Join(dir, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			t.Fatalf("mkdir %s: %v", name, err)
		}
		if err := os.WriteFile(full, []byte(content), 0o644); err != nil {
			t.Fatalf("write %s: %v", name, err)
		}
	}
	return dir
}

func newTestHandler(t *testing.T, staticDir string) http.Handler {
	t.Helper()
	t.Setenv("ACCUSTANDARD_BASE_PATH", "")
	return buildHandler(staticDir, []string{"https://accustandard.delegateops.business"})
}

func TestHealthz(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, true))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/healthz", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("healthz status = %d, want %d", recorder.Code, http.StatusOK)
	}
	if recorder.Body.String() != healthzBody {
		t.Fatalf("healthz body = %q, want %q", recorder.Body.String(), healthzBody)
	}
	if !strings.HasPrefix(recorder.Header().Get("Content-Type"), "text/plain") {
		t.Fatalf("healthz content type = %q, want text/plain", recorder.Header().Get("Content-Type"))
	}
	if recorder.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatal("healthz response is missing X-Content-Type-Options security header")
	}
	if !strings.Contains(recorder.Header().Get("X-Robots-Tag"), "noindex") {
		t.Fatal("healthz response can appear in search results")
	}
}

func TestAPIResponsesDisableCaching(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, true))

	apiRecorder := httptest.NewRecorder()
	handler.ServeHTTP(apiRecorder, httptest.NewRequest(http.MethodGet, "/api/v1/health", nil))
	if apiRecorder.Code != http.StatusOK {
		t.Fatalf("api health status = %d, want %d", apiRecorder.Code, http.StatusOK)
	}
	if apiRecorder.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("api Cache-Control = %q, want no-store", apiRecorder.Header().Get("Cache-Control"))
	}

	missingRecorder := httptest.NewRecorder()
	handler.ServeHTTP(missingRecorder, httptest.NewRequest(http.MethodGet, "/api/v1/unknown", nil))
	if missingRecorder.Code != http.StatusNotFound {
		t.Fatalf("unknown api status = %d, want %d", missingRecorder.Code, http.StatusNotFound)
	}
	if missingRecorder.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("unknown api Cache-Control = %q, want no-store", missingRecorder.Header().Get("Cache-Control"))
	}
	if !strings.Contains(missingRecorder.Body.String(), "API route not found") {
		t.Fatalf("unknown api body = %q, want JSON error", missingRecorder.Body.String())
	}
}

func TestNextStaticAssetsAreImmutable(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, true))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/_next/static/app.js", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("static asset status = %d, want %d", recorder.Code, http.StatusOK)
	}
	if got := recorder.Header().Get("Cache-Control"); got != "public, max-age=31536000, immutable" {
		t.Fatalf("static Cache-Control = %q, want immutable", got)
	}
	if !strings.Contains(recorder.Body.String(), "accustandard") {
		t.Fatalf("static asset body = %q, want fixture content", recorder.Body.String())
	}
}

func TestRootServesIndexWithoutRedirect(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, true))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("root status = %d, want %d", recorder.Code, http.StatusOK)
	}
	if location := recorder.Header().Get("Location"); location != "" {
		t.Fatalf("root Location = %q, want empty (no redirect)", location)
	}
	if got := recorder.Header().Get("Cache-Control"); got != "no-cache" {
		t.Fatalf("root Cache-Control = %q, want no-cache", got)
	}
	if !strings.Contains(recorder.Body.String(), "<title>home</title>") {
		t.Fatalf("root body = %q, want index.html", recorder.Body.String())
	}
}

func TestNestedDirectoryServesIndexWithoutRedirect(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, true))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/nested", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("nested status = %d, want %d", recorder.Code, http.StatusOK)
	}
	if location := recorder.Header().Get("Location"); location != "" {
		t.Fatalf("nested Location = %q, want empty (no redirect)", location)
	}
	if !strings.Contains(recorder.Body.String(), "<title>nested</title>") {
		t.Fatalf("nested body = %q, want nested index.html", recorder.Body.String())
	}
}

func TestMissingAssetReturnsNotFound(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, true))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/missing.js", nil))

	if recorder.Code != http.StatusNotFound {
		t.Fatalf("missing asset status = %d, want %d", recorder.Code, http.StatusNotFound)
	}
	if !strings.Contains(recorder.Body.String(), "not found") {
		t.Fatalf("missing asset body = %q, want 404.html content", recorder.Body.String())
	}
}

func TestUnknownRouteFallsBackToIndexWithout404Page(t *testing.T) {
	handler := newTestHandler(t, newTestStaticDir(t, false))
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/some/app/route", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("fallback route status = %d, want %d", recorder.Code, http.StatusOK)
	}
	if !strings.Contains(recorder.Body.String(), "<title>home</title>") {
		t.Fatalf("fallback body = %q, want index.html", recorder.Body.String())
	}
}

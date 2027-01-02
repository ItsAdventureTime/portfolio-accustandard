package main

import (
	"context"
	"encoding/json"
	"errors"
	"io/fs"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path"
	"strings"
	"syscall"
	"time"

	"accustandard-backend/internal/db"
	"accustandard-backend/internal/handlers"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
)

const (
	defaultStaticDir = "/app/public"
	healthzBody      = "ok\n"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dsn, err := requiredDatabaseURL()
	if err != nil {
		log.Fatal(err)
	}

	log.Printf("==> AccuStandard Go server initializing (Port: %s)...", port)
	if _, err := db.InitDB(dsn); err != nil {
		log.Fatalf("! Database init failed: %v", err)
	}

	resetAfter, err := handlers.DemoResetAfter()
	if err != nil {
		log.Fatal(err)
	}
	resetCtx, stopReset := context.WithCancel(context.Background())
	defer stopReset()
	go handlers.RunAutomaticDemoReset(resetCtx, resetAfter)

	staticDir := strings.TrimSpace(os.Getenv("STATIC_DIR"))
	if staticDir == "" {
		staticDir = defaultStaticDir
	}

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           buildHandler(staticDir, allowedOriginsFromEnv()),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}

	serverErr := make(chan error, 1)
	go func() {
		log.Printf("==> Go server listening on 0.0.0.0:%s", port)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			serverErr <- err
		}
		close(serverErr)
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)

	select {
	case err := <-serverErr:
		if err != nil {
			log.Fatalf("Server stopped unexpectedly: %v", err)
		}
	case sig := <-stop:
		log.Printf("==> Received %s, shutting down...", sig)
		stopReset()
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := server.Shutdown(ctx); err != nil {
			log.Printf("! Graceful shutdown failed: %v", err)
		}
	}
}

func requiredDatabaseURL() (string, error) {
	dsn := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if dsn == "" {
		return "", errors.New("DATABASE_URL is required")
	}
	return dsn, nil
}

func allowedOriginsFromEnv() []string {
	defaults := []string{
		"https://accustandard.delegateops.business",
		"https://delegateops.business",
		"http://localhost:3000",
		"http://localhost:3001",
	}
	configured := strings.TrimSpace(os.Getenv("CORS_ALLOWED_ORIGINS"))
	if configured == "" {
		return defaults
	}
	parts := strings.Split(configured, ",")
	origins := make([]string, 0, len(parts))
	for _, part := range parts {
		if origin := strings.TrimSpace(part); origin != "" {
			origins = append(origins, origin)
		}
	}
	if len(origins) == 0 {
		return defaults
	}
	return origins
}

func buildHandler(staticDir string, allowedOrigins []string) http.Handler {
	r := chi.NewRouter()

	r.Use(securityHeadersMiddleware)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   allowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token", "X-Demo-Role"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	basePath := strings.TrimRight(os.Getenv("ACCUSTANDARD_BASE_PATH"), "/")

	r.Get("/healthz", healthz)
	if basePath != "" {
		r.Get(basePath+"/healthz", healthz)
	}
	r.Get("/health", handlers.HealthCheck)

	r.Route(basePath+"/api", func(api chi.Router) {
		api.Use(noStoreMiddleware)
		api.NotFound(jsonNotFound)
		api.Route("/v1", func(v1 chi.Router) {
			v1.NotFound(jsonNotFound)
			handlers.RegisterRoutes(v1)
		})
	})

	staticHandler := newStaticFileHandler(staticDir)
	r.NotFound(staticHandler.ServeHTTP)

	return r
}

func healthz(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte(healthzBody))
}

func jsonNotFound(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusNotFound)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": "API route not found"})
}

func securityHeadersMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		w.Header().Set("X-Frame-Options", "SAMEORIGIN")
		w.Header().Set("X-Robots-Tag", "noindex, nofollow, noarchive")
		next.ServeHTTP(w, r)
	})
}

func noStoreMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		next.ServeHTTP(w, r)
	})
}

func newStaticFileHandler(staticDir string) http.Handler {
	staticDir = strings.TrimSpace(staticDir)
	if staticDir == "" {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			http.NotFound(w, r)
		})
	}

	fsys := os.DirFS(staticDir)
	fileServer := http.FileServerFS(fsys)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}

		cleanPath := path.Clean("/" + r.URL.Path)
		if cleanPath == "." {
			cleanPath = "/"
		}

		if cleanPath == "/" {
			if !fileExists(fsys, "index.html") {
				serveStaticNotFound(w, r, fsys, fileServer)
				return
			}
			w.Header().Set("Cache-Control", "no-cache")
			fileServer.ServeHTTP(w, r)
			return
		}

		rel := strings.TrimPrefix(cleanPath, "/")
		if info, err := fs.Stat(fsys, rel); err == nil && !info.IsDir() {
			isHTML := strings.HasSuffix(strings.ToLower(rel), ".html")
			setStaticCacheHeaders(w, cleanPath, isHTML)
			fileServer.ServeHTTP(w, r)
			return
		}

		// Resolve directory paths through index.html without rewriting the URL to
		// "/index.html", which would trigger http.FileServerFS's redirect loop.
		if fileExists(fsys, path.Join(rel, "index.html")) {
			target := cleanPath
			if !strings.HasSuffix(target, "/") {
				target += "/"
			}
			w.Header().Set("Cache-Control", "no-cache")
			fileServer.ServeHTTP(w, rewriteRequestPath(r, target))
			return
		}

		serveStaticNotFound(w, r, fsys, fileServer)
	})
}

func serveStaticNotFound(w http.ResponseWriter, r *http.Request, fsys fs.FS, fileServer http.Handler) {
	w.Header().Set("Cache-Control", "no-cache")
	if fileExists(fsys, "404.html") {
		writer := &statusOverrideWriter{ResponseWriter: w, status: http.StatusNotFound}
		fileServer.ServeHTTP(writer, rewriteRequestPath(r, "/404.html"))
		return
	}
	if !hasFileExtension(r.URL.Path) && fileExists(fsys, "index.html") {
		fileServer.ServeHTTP(w, rewriteRequestPath(r, "/"))
		return
	}
	http.NotFound(w, r)
}

func setStaticCacheHeaders(w http.ResponseWriter, cleanPath string, isHTML bool) {
	switch {
	case strings.Contains(cleanPath, "/_next/static/"):
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	case isHTML:
		w.Header().Set("Cache-Control", "no-cache")
	default:
		w.Header().Set("Cache-Control", "public, max-age=3600")
	}
}

func fileExists(fsys fs.FS, name string) bool {
	info, err := fs.Stat(fsys, name)
	return err == nil && !info.IsDir()
}

func hasFileExtension(urlPath string) bool {
	return path.Ext(path.Clean(urlPath)) != ""
}

func rewriteRequestPath(r *http.Request, newPath string) *http.Request {
	clone := r.Clone(r.Context())
	urlCopy := *r.URL
	urlCopy.Path = newPath
	clone.URL = &urlCopy
	return clone
}

type statusOverrideWriter struct {
	http.ResponseWriter
	status int
	wrote  bool
}

func (w *statusOverrideWriter) WriteHeader(int) {
	if w.wrote {
		return
	}
	w.wrote = true
	w.ResponseWriter.WriteHeader(w.status)
}

func (w *statusOverrideWriter) Write(p []byte) (int, error) {
	if !w.wrote {
		w.WriteHeader(w.status)
	}
	return w.ResponseWriter.Write(p)
}

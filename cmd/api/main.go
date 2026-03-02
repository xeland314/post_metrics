package main

import (
	"io/fs"
	"log"
	"net/http"
	"post_metrics/internal/handlers"
	"post_metrics/internal/repositories"
	"post_metrics/internal/services"
	"post_metrics/pkg/database"
	"post_metrics"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func main() {
	// Initialize DB
	db, err := database.InitDB("metrics.db")
	if err != nil {
		log.Fatalf("Could not initialize database: %v", err)
	}
	defer db.Close()

	// Initialize Repositories
	postRepo := repositories.NewPostRepository(db)
	platformRepo := repositories.NewPlatformRepository(db)
	metricRepo := repositories.NewMetricRepository(db)
	insightRepo := repositories.NewInsightRepository(db)

	// Initialize Services
	postService := services.NewPostService(postRepo)
	platformService := services.NewPlatformService(platformRepo)
	metricService := services.NewMetricService(metricRepo)
	aiService := services.NewAIService(postRepo, metricRepo, platformRepo, insightRepo)

	// Initialize Handlers
	postHandler := handlers.NewPostHandler(postService)
	platformHandler := handlers.NewPlatformHandler(platformService)
	metricHandler := handlers.NewMetricHandler(metricService)
	aiHandler := handlers.NewAIHandler(aiService)

	// Router setup
	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusNoContent)
				return
			}
			next.ServeHTTP(w, r)
		})
	})

	// API Routes
	r.Route("/posts", func(r chi.Router) {
		r.Get("/", postHandler.List)
		r.Post("/", postHandler.Create)
		r.Get("/{id}", postHandler.Get)
		r.Get("/{postID}/metrics", metricHandler.GetForPost)
	})

	r.Route("/platforms", func(r chi.Router) {
		r.Get("/", platformHandler.List)
	})

	r.Route("/metrics", func(r chi.Router) {
		r.Get("/", metricHandler.List)
		r.Post("/", metricHandler.Create)
	})

	r.Route("/insights", func(r chi.Router) {
		r.Get("/", aiHandler.GetLatest)
		r.Post("/generate", aiHandler.Generate)
	})

	// Serve Frontend
	distFS, err := fs.Sub(post_metrics.FrontendFS, "frontend/dist")
	if err != nil {
		log.Fatal(err)
	}

	fileServer := http.FileServer(http.FS(distFS))

	r.Get("/*", func(w http.ResponseWriter, r *http.Request) {
		// If it's not an API call and has no file extension, serve index.html
		// (Useful for client-side routing)
		path := r.URL.Path
		if !strings.HasPrefix(path, "/posts") &&
			!strings.HasPrefix(path, "/platforms") &&
			!strings.HasPrefix(path, "/metrics") &&
			!strings.Contains(path, ".") {
			r.URL.Path = "/"
		}
		fileServer.ServeHTTP(w, r)
	})

	log.Println("Starting server on :8080")
	if err := http.ListenAndServe(":8080", r); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}

package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"post_metrics/internal/models"
	"post_metrics/internal/services"
)

type AIHandler struct {
	service services.AIService
}

func NewAIHandler(service services.AIService) *AIHandler {
	return &AIHandler{service: service}
}

func (h *AIHandler) Generate(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if err := h.service.GenerateReport(r.Context()); err != nil {
		log.Printf("Error generating AI report: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": err.Error()})
		return
	}
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{"message": "Report generated successfully"})
}

func (h *AIHandler) GetLatest(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	insights, err := h.service.GetLatestInsights()
	if err != nil {
		log.Printf("Error getting latest insights: %v", err)
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": err.Error()})
		return
	}
	if insights == nil {
		insights = []models.Insight{}
	}
	json.NewEncoder(w).Encode(insights)
}

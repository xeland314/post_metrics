package handlers

import (
	"encoding/json"
	"net/http"
	"post_metrics/internal/models"
	"post_metrics/internal/services"
	"strconv"

	"github.com/go-chi/chi/v5"
)

type MetricHandler struct {
	service services.MetricService
}

func NewMetricHandler(service services.MetricService) *MetricHandler {
	return &MetricHandler{service: service}
}

func (h *MetricHandler) Create(w http.ResponseWriter, r *http.Request) {
	var metric models.Metric
	if err := json.NewDecoder(r.Body).Decode(&metric); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := h.service.AddMetric(&metric); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(metric)
}

func (h *MetricHandler) List(w http.ResponseWriter, r *http.Request) {
	metrics, err := h.service.GetAllMetrics()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(metrics)
}

func (h *MetricHandler) GetForPost(w http.ResponseWriter, r *http.Request) {
	postIDStr := chi.URLParam(r, "postID")
	postID, _ := strconv.Atoi(postIDStr)

	metrics, err := h.service.GetMetricsForPost(postID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(metrics)
}

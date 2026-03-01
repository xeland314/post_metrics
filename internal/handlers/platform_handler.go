package handlers

import (
	"encoding/json"
	"net/http"
	"post_metrics/internal/services"
)

type PlatformHandler struct {
	service services.PlatformService
}

func NewPlatformHandler(service services.PlatformService) *PlatformHandler {
	return &PlatformHandler{service: service}
}

func (h *PlatformHandler) List(w http.ResponseWriter, r *http.Request) {
	platforms, err := h.service.ListPlatforms()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(platforms)
}

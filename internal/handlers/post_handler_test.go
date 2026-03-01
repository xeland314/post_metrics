package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"post_metrics/internal/models"
	"testing"
)

type mockPostSvc struct {
	posts []models.Post
}

func (m *mockPostSvc) CreatePost(post *models.Post) error {
	post.ID = 1
	return nil
}

func (m *mockPostSvc) GetPost(id int) (*models.Post, error) {
	return nil, nil
}

func (m *mockPostSvc) ListPosts() ([]models.Post, error) {
	return []models.Post{{ID: 1, Nombre: "Test"}}, nil
}

func TestPostHandler_List(t *testing.T) {
	svc := &mockPostSvc{}
	h := NewPostHandler(svc)

	req, _ := http.NewRequest("GET", "/posts", nil)
	rr := httptest.NewRecorder()

	h.List(rr, req)

	if rr.Code != http.StatusOK {
		t.Errorf("expected status OK, got %v", rr.Code)
	}

	var posts []models.Post
	json.NewDecoder(rr.Body).Decode(&posts)
	if len(posts) != 1 {
		t.Errorf("expected 1 post, got %d", len(posts))
	}
}

func TestPostHandler_Create(t *testing.T) {
	svc := &mockPostSvc{}
	h := NewPostHandler(svc)

	post := models.Post{Nombre: "New Post", Formato: models.FormatVideo}
	body, _ := json.Marshal(post)

	req, _ := http.NewRequest("POST", "/posts", bytes.NewBuffer(body))
	rr := httptest.NewRecorder()

	h.Create(rr, req)

	if rr.Code != http.StatusCreated {
		t.Errorf("expected status Created, got %v", rr.Code)
	}
}

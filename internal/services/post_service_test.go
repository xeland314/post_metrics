package services

import (
	"post_metrics/internal/models"
	"testing"
)

type mockPostRepo struct {
	posts []models.Post
}

func (m *mockPostRepo) Create(post *models.Post) error {
	post.ID = len(m.posts) + 1
	m.posts = append(m.posts, *post)
	return nil
}

func (m *mockPostRepo) GetByID(id int) (*models.Post, error) {
	for _, p := range m.posts {
		if p.ID == id {
			return &p, nil
		}
	}
	return nil, nil
}

func (m *mockPostRepo) GetAll() ([]models.Post, error) {
	return m.posts, nil
}

func TestPostService_CreatePost(t *testing.T) {
	repo := &mockPostRepo{}
	svc := NewPostService(repo)

	post := &models.Post{Nombre: "Service Test"}
	err := svc.CreatePost(post)

	if err != nil {
		t.Errorf("expected no error, got %v", err)
	}

	if post.ID != 1 {
		t.Errorf("expected ID 1, got %d", post.ID)
	}
}

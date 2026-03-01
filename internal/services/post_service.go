package services

import (
	"post_metrics/internal/models"
	"post_metrics/internal/repositories"
)

type PostService interface {
	CreatePost(post *models.Post) error
	GetPost(id int) (*models.Post, error)
	ListPosts() ([]models.Post, error)
}

type postService struct {
	repo repositories.PostRepository
}

func NewPostService(repo repositories.PostRepository) PostService {
	return &postService{repo: repo}
}

func (s *postService) CreatePost(post *models.Post) error {
	return s.repo.Create(post)
}

func (s *postService) GetPost(id int) (*models.Post, error) {
	return s.repo.GetByID(id)
}

func (s *postService) ListPosts() ([]models.Post, error) {
	return s.repo.GetAll()
}

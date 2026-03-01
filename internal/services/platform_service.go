package services

import (
	"post_metrics/internal/models"
	"post_metrics/internal/repositories"
)

type PlatformService interface {
	ListPlatforms() ([]models.Platform, error)
}

type platformService struct {
	repo repositories.PlatformRepository
}

func NewPlatformService(repo repositories.PlatformRepository) PlatformService {
	return &platformService{repo: repo}
}

func (s *platformService) ListPlatforms() ([]models.Platform, error) {
	return s.repo.GetAll()
}

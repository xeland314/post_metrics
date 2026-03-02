package services

import (
	"post_metrics/internal/models"
	"post_metrics/internal/repositories"
)

type MetricService interface {
	AddMetric(metric *models.Metric) error
	GetMetricsForPost(postID int) ([]models.Metric, error)
	GetAllMetrics() ([]models.Metric, error)
}

func (s *metricService) GetAllMetrics() ([]models.Metric, error) {
	return s.repo.GetAll()
}

type metricService struct {
	repo repositories.MetricRepository
}

func NewMetricService(repo repositories.MetricRepository) MetricService {
	return &metricService{repo: repo}
}

func (s *metricService) AddMetric(metric *models.Metric) error {
	return s.repo.Create(metric)
}

func (s *metricService) GetMetricsForPost(postID int) ([]models.Metric, error) {
	return s.repo.GetByPostID(postID)
}

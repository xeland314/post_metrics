package services

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"post_metrics/internal/models"
	"post_metrics/internal/repositories"
	"strings"

	"github.com/google/generative-ai-go/genai"
	"google.golang.org/api/option"
)

type AIService interface {
	GenerateReport(ctx context.Context) error
	GetLatestInsights() ([]models.Insight, error)
}

type aiService struct {
	postRepo     repositories.PostRepository
	metricRepo   repositories.MetricRepository
	platformRepo repositories.PlatformRepository
	insightRepo  repositories.InsightRepository
}

func NewAIService(
	postRepo repositories.PostRepository,
	metricRepo repositories.MetricRepository,
	platformRepo repositories.PlatformRepository,
	insightRepo repositories.InsightRepository,
) AIService {
	return &aiService{
		postRepo:     postRepo,
		metricRepo:   metricRepo,
		platformRepo: platformRepo,
		insightRepo:  insightRepo,
	}
}

func (s *aiService) GenerateReport(ctx context.Context) error {
	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		return fmt.Errorf("clave GEMINI_API_KEY no detectada")
	}

	client, err := genai.NewClient(ctx, option.WithAPIKey(apiKey))
	if err != nil {
		return err
	}
	defer client.Close()

	// Usamos gemini-3.0-flash como solicitaste
	model := client.GenerativeModel("gemini-2.5-flash")
	model.ResponseMIMEType = "application/json"

	posts, _ := s.postRepo.GetAll()
	metrics, _ := s.metricRepo.GetAll()
	platforms, _ := s.platformRepo.GetAll()

	dataSummary, _ := json.Marshal(map[string]interface{}{
		"posts":     posts,
		"metrics":   metrics,
		"platforms": platforms,
	})

	prompt := fmt.Sprintf(`
		Eres un experto analista cyberpunk. Analiza estos datos: %s
		Responde con este JSON exacto:
		{
			"insights": [{"titulo": "string", "texto": "string", "icono": "emoji", "nivel": "info|warn|success"}],
			"conclusion_estrategica": {"doblar": "string", "experimentar": "string", "reducir": "string"},
			"ranking": [{"titulo": "string", "formato": "string", "score": number}]
		}
	`, string(dataSummary))

	resp, err := model.GenerateContent(ctx, genai.Text(prompt))
	if err != nil {
		return fmt.Errorf("google_api_error: %v", err)
	}

	if len(resp.Candidates) == 0 {
		return fmt.Errorf("la IA no devolvió candidatos")
	}

	var rawData string
	for _, part := range resp.Candidates[0].Content.Parts {
		rawData += fmt.Sprintf("%v", part)
	}

	// Limpiar posibles bloques de código markdown que Gemini a veces añade
	rawData = strings.TrimPrefix(rawData, "```json")
	rawData = strings.TrimPrefix(rawData, "```")
	rawData = strings.TrimSuffix(rawData, "```")
	rawData = strings.TrimSpace(rawData)

	var parsed map[string]interface{}
	if err := json.Unmarshal([]byte(rawData), &parsed); err != nil {
		log.Printf("JSON malformado de la IA: %s", rawData)
		return fmt.Errorf("error al procesar respuesta de IA")
	}

	// Guardar en base de datos
	if insights, ok := parsed["insights"]; ok {
		b, _ := json.Marshal(insights)
		s.insightRepo.Create(&models.Insight{Contenido: string(b), Tipo: models.TypeInsight})
	}
	if strat, ok := parsed["conclusion_estrategica"]; ok {
		b, _ := json.Marshal(strat)
		s.insightRepo.Create(&models.Insight{Contenido: string(b), Tipo: models.TypeConclusion})
	}
	if ranking, ok := parsed["ranking"]; ok {
		b, _ := json.Marshal(ranking)
		s.insightRepo.Create(&models.Insight{Contenido: string(b), Tipo: models.TypeRanking})
	}

	return nil
}

func (s *aiService) GetLatestInsights() ([]models.Insight, error) {
	var results []models.Insight
	i, _ := s.insightRepo.GetLatestByType(models.TypeInsight)
	if i != nil {
		results = append(results, *i)
	}
	c, _ := s.insightRepo.GetLatestByType(models.TypeConclusion)
	if c != nil {
		results = append(results, *c)
	}
	r, _ := s.insightRepo.GetLatestByType(models.TypeRanking)
	if r != nil {
		results = append(results, *r)
	}
	return results, nil
}

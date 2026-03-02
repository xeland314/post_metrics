package models

import "time"

type InsightType string

const (
	TypeInsight    InsightType = "insight"
	TypeConclusion InsightType = "conclusion"
	TypeRanking    InsightType = "ranking"
)

type Insight struct {
	ID              int         `json:"id_insight"`
	FechaGeneracion time.Time   `json:"fecha_generacion"`
	Contenido       string      `json:"contenido"` // Will store JSON string for structured data
	Tipo            InsightType `json:"tipo"`
}

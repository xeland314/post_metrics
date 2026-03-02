package repositories

import (
	"database/sql"
	"post_metrics/internal/models"
)

type InsightRepository interface {
	Create(insight *models.Insight) error
	GetLatestByType(tipo models.InsightType) (*models.Insight, error)
	GetAll() ([]models.Insight, error)
}

type insightRepository struct {
	db *sql.DB
}

func NewInsightRepository(db *sql.DB) InsightRepository {
	return &insightRepository{db: db}
}

func (r *insightRepository) Create(insight *models.Insight) error {
	query := `INSERT INTO insights (contenido, tipo) VALUES (?, ?)`
	res, err := r.db.Exec(query, insight.Contenido, insight.Tipo)
	if err != nil {
		return err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return err
	}
	insight.ID = int(id)
	return nil
}

func (r *insightRepository) GetLatestByType(tipo models.InsightType) (*models.Insight, error) {
	query := `SELECT id_insight, fecha_generacion, contenido, tipo FROM insights WHERE tipo = ? ORDER BY fecha_generacion DESC LIMIT 1`
	row := r.db.QueryRow(query, tipo)
	var i models.Insight
	var fechaStr string
	err := row.Scan(&i.ID, &fechaStr, &i.Contenido, &i.Tipo)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &i, nil
}

func (r *insightRepository) GetAll() ([]models.Insight, error) {
	query := `SELECT id_insight, fecha_generacion, contenido, tipo FROM insights ORDER BY fecha_generacion DESC`
	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var insights []models.Insight
	for rows.Next() {
		var i models.Insight
		var fechaStr string
		if err := rows.Scan(&i.ID, &fechaStr, &i.Contenido, &i.Tipo); err != nil {
			return nil, err
		}
		insights = append(insights, i)
	}
	return insights, nil
}

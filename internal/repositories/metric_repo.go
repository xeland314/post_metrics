package repositories

import (
	"database/sql"
	"post_metrics/internal/models"
)

type MetricRepository interface {
	Create(metric *models.Metric) error
	GetByPostID(postID int) ([]models.Metric, error)
	GetAll() ([]models.Metric, error)
}

func (r *metricRepository) GetAll() ([]models.Metric, error) {
	query := `SELECT id_metrica, id_post, id_plataforma, fecha_captura, likes, visualizaciones, comentarios, compartidos, guardados, horas_reproduccion, tasa_clic_ctr 
			  FROM metricas ORDER BY fecha_captura DESC`
	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var metrics []models.Metric
	for rows.Next() {
		var m models.Metric
		var fechaStr string
		err := rows.Scan(&m.ID, &m.PostID, &m.PlatformID, &fechaStr, &m.Likes, &m.Visualizaciones, &m.Comentarios, &m.Compartidos, &m.Guardados, &m.HorasReproduccion, &m.TasaClicCTR)
		if err != nil {
			return nil, err
		}
		metrics = append(metrics, m)
	}
	return metrics, nil
}

type metricRepository struct {
	db *sql.DB
}

func NewMetricRepository(db *sql.DB) MetricRepository {
	return &metricRepository{db: db}
}

func (r *metricRepository) Create(metric *models.Metric) error {
	query := `INSERT INTO metricas (id_post, id_plataforma, likes, visualizaciones, comentarios, compartidos, guardados, horas_reproduccion, tasa_clic_ctr) 
			  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
	res, err := r.db.Exec(query, metric.PostID, metric.PlatformID, metric.Likes, metric.Visualizaciones, metric.Comentarios, metric.Compartidos, metric.Guardados, metric.HorasReproduccion, metric.TasaClicCTR)
	if err != nil {
		return err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return err
	}
	metric.ID = int(id)
	return nil
}

func (r *metricRepository) GetByPostID(postID int) ([]models.Metric, error) {
	query := `SELECT id_metrica, id_post, id_plataforma, fecha_captura, likes, visualizaciones, comentarios, compartidos, guardados, horas_reproduccion, tasa_clic_ctr 
			  FROM metricas WHERE id_post = ? ORDER BY fecha_captura DESC`
	rows, err := r.db.Query(query, postID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var metrics []models.Metric
	for rows.Next() {
		var m models.Metric
		var fechaStr string
		err := rows.Scan(&m.ID, &m.PostID, &m.PlatformID, &fechaStr, &m.Likes, &m.Visualizaciones, &m.Comentarios, &m.Compartidos, &m.Guardados, &m.HorasReproduccion, &m.TasaClicCTR)
		if err != nil {
			return nil, err
		}
		metrics = append(metrics, m)
	}
	return metrics, nil
}

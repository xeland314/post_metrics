package repositories

import (
	"database/sql"
	"post_metrics/internal/models"
)

type PlatformRepository interface {
	GetAll() ([]models.Platform, error)
	GetByID(id int) (*models.Platform, error)
}

type platformRepository struct {
	db *sql.DB
}

func NewPlatformRepository(db *sql.DB) PlatformRepository {
	return &platformRepository{db: db}
}

func (r *platformRepository) GetAll() ([]models.Platform, error) {
	query := `SELECT id_plataforma, nombre_red FROM plataformas`
	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var platforms []models.Platform
	for rows.Next() {
		var p models.Platform
		if err := rows.Scan(&p.ID, &p.Nombre); err != nil {
			return nil, err
		}
		platforms = append(platforms, p)
	}
	return platforms, nil
}

func (r *platformRepository) GetByID(id int) (*models.Platform, error) {
	query := `SELECT id_plataforma, nombre_red FROM plataformas WHERE id_plataforma = ?`
	row := r.db.QueryRow(query, id)
	var p models.Platform
	err := row.Scan(&p.ID, &p.Nombre)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

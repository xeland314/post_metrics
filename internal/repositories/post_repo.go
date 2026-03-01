package repositories

import (
	"database/sql"
	"post_metrics/internal/models"
)

type PostRepository interface {
	Create(post *models.Post) error
	GetByID(id int) (*models.Post, error)
	GetAll() ([]models.Post, error)
}

type postRepository struct {
	db *sql.DB
}

func NewPostRepository(db *sql.DB) PostRepository {
	return &postRepository{db: db}
}

func (r *postRepository) Create(post *models.Post) error {
	query := `INSERT INTO posts (nombre_publicacion, formato, categoria) VALUES (?, ?, ?)`
	res, err := r.db.Exec(query, post.Nombre, post.Formato, post.Categoria)
	if err != nil {
		return err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return err
	}
	post.ID = int(id)
	return nil
}

func (r *postRepository) GetByID(id int) (*models.Post, error) {
	query := `SELECT id_post, nombre_publicacion, formato, categoria, fecha_creacion FROM posts WHERE id_post = ?`
	row := r.db.QueryRow(query, id)
	var post models.Post
	var fechaStr string
	err := row.Scan(&post.ID, &post.Nombre, &post.Formato, &post.Categoria, &fechaStr)
	if err != nil {
		return nil, err
	}
	// SQLite DATE is stored as string
	// Simplified parsing for this example
	return &post, nil
}

func (r *postRepository) GetAll() ([]models.Post, error) {
	query := `SELECT id_post, nombre_publicacion, formato, categoria, fecha_creacion FROM posts`
	rows, err := r.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var post models.Post
		var fechaStr string
		if err := rows.Scan(&post.ID, &post.Nombre, &post.Formato, &post.Categoria, &fechaStr); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}
	return posts, nil
}

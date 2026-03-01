package repositories

import (
	"database/sql"
	"post_metrics/internal/models"
	"testing"

	_ "github.com/mattn/go-sqlite3"
)

func setupTestDB(t *testing.T) *sql.DB {
	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatalf("failed to open test db: %v", err)
	}

	_, err = db.Exec(`CREATE TABLE posts (
		id_post INTEGER PRIMARY KEY AUTOINCREMENT,
		nombre_publicacion TEXT NOT NULL,
		formato TEXT NOT NULL,
		categoria TEXT,
		fecha_creacion DATE DEFAULT (DATE('now'))
	);`)
	if err != nil {
		t.Fatalf("failed to create table: %v", err)
	}

	return db
}

func TestPostRepository_Create(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	repo := NewPostRepository(db)
	post := &models.Post{
		Nombre:    "Test Post",
		Formato:   models.FormatVideo,
		Categoria: "Tech",
	}

	err := repo.Create(post)
	if err != nil {
		t.Errorf("expected no error, got %v", err)
	}

	if post.ID == 0 {
		t.Error("expected post ID to be set")
	}
}

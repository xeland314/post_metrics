package database

import (
	"database/sql"
	"fmt"
	"log"

	_ "github.com/mattn/go-sqlite3"
)

func InitDB(dataSourceName string) (*sql.DB, error) {
	db, err := sql.Open("sqlite3", dataSourceName+"?_loc=auto\u0026parseTime=true")
	if err != nil {
		return nil, err
	}

	if err := createTables(db); err != nil {
		return nil, err
	}

	if err := seedPlatforms(db); err != nil {
		log.Printf("Warning: error seeding platforms: %v", err)
	}

	return db, nil
}

func createTables(db *sql.DB) error {
	queries := []string{
		`CREATE TABLE IF NOT EXISTS posts (
			id_post INTEGER PRIMARY KEY AUTOINCREMENT,
			nombre_publicacion TEXT NOT NULL,
			formato TEXT CHECK(formato IN ('video', 'imagen', 'carrusel')) NOT NULL,
			categoria TEXT,
			fecha_creacion DATE DEFAULT (DATE('now'))
		);`,
		`CREATE TABLE IF NOT EXISTS plataformas (
			id_plataforma INTEGER PRIMARY KEY AUTOINCREMENT,
			nombre_red TEXT UNIQUE NOT NULL
		);`,
		`CREATE TABLE IF NOT EXISTS metricas (
			id_metrica INTEGER PRIMARY KEY AUTOINCREMENT,
			id_post INTEGER,
			id_plataforma INTEGER,
			fecha_captura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			likes INTEGER DEFAULT 0,
			visualizaciones INTEGER DEFAULT 0,
			comentarios INTEGER DEFAULT 0,
			compartidos INTEGER DEFAULT 0,
			guardados INTEGER DEFAULT 0,
			horas_reproduccion REAL DEFAULT 0.0,
			tasa_clic_ctr REAL DEFAULT 0.0,
			FOREIGN KEY (id_post) REFERENCES posts(id_post) ON DELETE CASCADE,
			FOREIGN KEY (id_plataforma) REFERENCES plataformas(id_plataforma)
		);`,
	}

	for _, query := range queries {
		if _, err := db.Exec(query); err != nil {
			return fmt.Errorf("error creating table: %w", err)
		}
	}
	return nil
}

func seedPlatforms(db *sql.DB) error {
	platforms := []string{"TikTok", "Instagram", "Threads", "YouTube", "RedNote", "X", "Facebook", "LinkedIn"}
	for _, p := range platforms {
		_, err := db.Exec("INSERT OR IGNORE INTO plataformas (nombre_red) VALUES (?)", p)
		if err != nil {
			return err
		}
	}
	return nil
}

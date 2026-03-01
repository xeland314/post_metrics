package models

import (
	"testing"
	"time"
)

func TestPostModel(t *testing.T) {
	p := Post{
		ID:            1,
		Nombre:        "My Video",
		Formato:       FormatVideo,
		Categoria:     "Tech",
		FechaCreacion: time.Now(),
	}

	if p.Nombre != "My Video" {
		t.Errorf("expected nombre to be 'My Video', got %s", p.Nombre)
	}
}

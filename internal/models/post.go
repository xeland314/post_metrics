package models

import "time"

type PostFormat string

const (
	FormatVideo    PostFormat = "video"
	FormatImage    PostFormat = "imagen"
	FormatCarousel PostFormat = "carrusel"
)

type Post struct {
	ID            int        `json:"id_post"`
	Nombre        string     `json:"nombre_publicacion"`
	Formato       PostFormat `json:"formato"`
	Categoria     string     `json:"categoria"`
	FechaCreacion time.Time  `json:"fecha_creacion"`
}

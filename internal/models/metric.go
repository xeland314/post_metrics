package models

import "time"

type Metric struct {
	ID               int       `json:"id_metrica"`
	PostID           int       `json:"id_post"`
	PlatformID       int       `json:"id_plataforma"`
	FechaCaptura     time.Time `json:"fecha_captura"`
	Likes            int       `json:"likes"`
	Visualizaciones  int       `json:"visualizaciones"`
	Comentarios      int       `json:"comentarios"`
	Compartidos      int       `json:"compartidos"`
	Guardados        int       `json:"guardados"`
	HorasReproduccion float64   `json:"horas_reproduccion"`
	TasaClicCTR      float64   `json:"tasa_clic_ctr"`
}

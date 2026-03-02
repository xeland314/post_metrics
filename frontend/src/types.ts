export interface Post {
  id_post: number;
  nombre_publicacion: string;
  formato: string;
  categoria: string;
  fecha_creacion: string;
}

export interface Platform {
  id_plataforma: number;
  nombre_red: string;
}

export interface Metric {
  id_metrica: number;
  id_post: number;
  id_plataforma: number;
  fecha_captura: string;
  likes: number;
  visualizaciones: number;
  comentarios: number;
  compartidos: number;
  guardados: number;
  horas_reproduccion: number;
  tasa_clic_ctr: number;
}

export interface Insight {
  id_insight: number;
  fecha_generacion: string;
  contenido: string; // JSON string
  tipo: 'insight' | 'conclusion' | 'ranking';
}

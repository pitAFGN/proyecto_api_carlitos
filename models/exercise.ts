export interface ejercicio {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: 'cardio' | 'flexibilidad' | 'fuerza';
  grupo_muscular: string;
}
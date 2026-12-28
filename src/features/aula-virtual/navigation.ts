/** Áreas del Aula Virtual para el estudiante (su interfaz no cambia). */
export const AULA_AREAS = [
  { id: 'tareas', label: 'Tareas' },
  { id: 'materiales', label: 'Materiales' },
  { id: 'reuniones', label: 'Reuniones' },
] as const

/** Apartado raíz del Aula Virtual para el docente. */
export const AULA_AREAS_DOCENTE = [{ id: 'cursos', label: 'Mis cursos' }] as const

/** Submenú de secciones dentro de un curso o grupo asignado al docente. */
export const AULA_SECCIONES_CURSO = [
  { id: 'sesiones', label: 'Sesiones de aprendizaje' },
  { id: 'materiales', label: 'Publicaciones y materiales' },
  { id: 'tareas', label: 'Actividades y tareas' },
  { id: 'foros', label: 'Foros' },
  { id: 'examenes', label: 'Exámenes virtuales' },
  { id: 'entregas', label: 'Entregas y seguimiento' },
] as const

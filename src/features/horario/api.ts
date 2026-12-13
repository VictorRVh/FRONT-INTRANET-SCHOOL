import { http } from '@/lib/http'
import type { Envelope } from '@/lib/types'
import { fetchList } from '@/features/shared/api'
import type { ListFilter } from '@/features/shared/useList'

export interface AnioLectivo {
  id: number
  nombre: string
  fecha_inicio: string
  fecha_fin: string
  activo: boolean
}

export interface Nivel {
  id: number
  nombre: string
}

export interface Grado {
  id: number
  nivel_id: number
  nombre: string
}

export interface Seccion {
  id: number
  nombre: string
}

export interface Aula {
  id: number
  grado_id: number
  anio_lectivo_id: number | null
  nombre: string
  codigo: string
  turno: string | null
  grado?: Grado & { nivel?: Nivel }
  seccion?: Seccion
}

export interface Curso {
  id: number
  nombre: string
}

export interface CargaAcademica {
  id: number
  grado_id: number
  curso_id: number
  horas_semanales: number
  curso?: Curso
}

export interface Docente {
  id: number
  nombres: string
  apellido_paterno?: string | null
  apellido_materno?: string | null
  apellidos?: string | null
}

export interface Grupo {
  id: number
  aula_id: number
  curso_id: number
  docente_id: number | null
  curso?: Curso
  docente?: Docente
}

export interface DiaSemana {
  id: number
  nombre: string
  orden: number
  laborable: boolean
}

export interface BloqueHorario {
  id: number
  nombre: string
  hora_inicio: string
  hora_fin: string
  orden: number
}

export interface Disponibilidad {
  id: number
  docente_id?: number
  curso_id?: number
  dia_semana_id: number
  bloque_horario_id: number
  disponible: boolean
}

export interface SlotDisponibilidad {
  dia_semana_id: number
  bloque_horario_id: number
  disponible: boolean
}

export interface VerificacionCurso {
  carga_id: number
  curso_id: number
  curso: string
  horas_semanales: number
  grupo_id: number | null
  docente_id: number | null
  docente: string | null
}

export interface VerificacionProblema {
  tipo: string
  nivel: 'error' | 'advertencia'
  mensaje: string
}

export interface Verificacion {
  aula: {
    id: number
    nombre: string
    codigo: string
    turno: string | null
    grado_id: number
    grado: string | null
    nivel: string | null
    seccion: string | null
  }
  dias_laborables: Array<{ id: number; nombre: string; orden: number }>
  bloques: Array<{ id: number; nombre: string; hora_inicio: string; hora_fin: string }>
  capacidad: number
  total_horas: number
  cursos: VerificacionCurso[]
  docentes: Array<{ docente_id: number; docente: string; horas: number; cursos: number }>
  problemas: VerificacionProblema[]
  completo: boolean
}

export interface HorarioResumen {
  id: number
  tipo: string
  estado: string
  fecha_generacion: string | null
  observacion: string | null
}

export interface HorarioDetalleGrilla {
  id: number
  dia_semana_id: number
  bloque_horario_id: number
  grupo_id: number
  curso: string | null
  docente_id: number | null
  docente: string | null
  observacion: string | null
}

export interface Grilla {
  horario: HorarioResumen | null
  dias: Array<{ id: number; nombre: string; orden: number; laborable: boolean }>
  bloques: Array<{ id: number; nombre: string; hora_inicio: string; hora_fin: string; orden: number }>
  detalles: HorarioDetalleGrilla[]
}

export interface ResultadoGeneracion {
  horario: HorarioResumen & { aula?: Aula; anio_lectivo?: AnioLectivo }
  asignados: number
  pendientes: Array<{ curso: string; faltan: number }>
  resumen: Verificacion
}

function listAll<T>(resource: string, fields: ListFilter[] = [], sort = 'id', direction: 'asc' | 'desc' = 'asc') {
  return fetchList<T>(resource, { perPage: 100, page: 1, sort, direction, fields })
}

export const horarioApi = {
  anios: () => listAll<AnioLectivo>('anio-lectivo', [], 'id', 'desc'),
  niveles: () => listAll<Nivel>('nivel'),
  grados: (nivelId: number) => listAll<Grado>('grado', [{ field: 'nivel_id', value: nivelId }]),
  aulas: (gradoId: number, anioId: number) =>
    listAll<Aula>('aula', [
      { field: 'grado_id', value: gradoId },
      { field: 'anio_lectivo_id', value: anioId },
    ]),
  cargas: (gradoId: number) =>
    listAll<CargaAcademica>(
      'carga-academica',
      [{ field: 'grado_id', value: gradoId }],
      'curso_id',
    ),
  grupos: (aulaId: number) =>
    listAll<Grupo>('grupo', [{ field: 'aula_id', value: aulaId }], 'curso_id'),
  docentes: () =>
    listAll<Docente>(
      'usuario',
      [
        { field: 'rol_id', value: 7 },
        { field: 'activo', value: true },
      ],
      'apellido_paterno',
    ),
  dias: () => listAll<DiaSemana>('dia-semana', [], 'orden'),
  bloques: () =>
    listAll<BloqueHorario>('bloque-horario', [{ field: 'activo', value: true }], 'orden'),
  disponibilidadDocente: (docenteId: number) =>
    listAll<Disponibilidad>(
      'disponibilidad-docente',
      [{ field: 'docente_id', value: docenteId }],
    ),
  disponibilidadAsignatura: (cursoId: number) =>
    listAll<Disponibilidad>(
      'disponibilidad-asignatura',
      [{ field: 'curso_id', value: cursoId }],
    ),

  verificar: async (anioLectivoId: number, aulaId: number): Promise<Verificacion> => {
    const { data } = await http.post<Envelope<Verificacion>>('/academico/horario/verificar', {
      anio_lectivo_id: anioLectivoId,
      aula_id: aulaId,
    })
    return data.data
  },

  generar: async (payload: {
    anio_lectivo_id: number
    aula_id: number
    tipo: 'oficial' | 'provisional'
    reemplazar?: boolean
  }): Promise<ResultadoGeneracion> => {
    const { data } = await http.post<Envelope<ResultadoGeneracion>>(
      '/academico/horario/generar',
      payload,
    )
    return data.data
  },

  grilla: async (
    anioLectivoId: number,
    aulaId: number,
    tipo?: 'oficial' | 'provisional',
  ): Promise<Grilla> => {
    const { data } = await http.post<Envelope<Grilla>>('/academico/horario/grilla', {
      anio_lectivo_id: anioLectivoId,
      aula_id: aulaId,
      tipo,
    })
    return data.data
  },

  guardarDisponibilidadDocente: async (docenteId: number, slots: SlotDisponibilidad[]) => {
    const { data } = await http.post<Envelope<{ docente_id: number; no_disponibles: number }>>(
      '/academico/horario/disponibilidad-docente',
      { docente_id: docenteId, slots },
    )
    return data.data
  },

  guardarDisponibilidadAsignatura: async (cursoId: number, slots: SlotDisponibilidad[]) => {
    const { data } = await http.post<Envelope<{ curso_id: number; no_disponibles: number }>>(
      '/academico/horario/disponibilidad-asignatura',
      { curso_id: cursoId, slots },
    )
    return data.data
  },

  guardarDiasLaborables: async (dias: Array<{ id: number; laborable: boolean }>) => {
    const { data } = await http.post<Envelope<Array<{ id: number; nombre: string; laborable: boolean }>>>(
      '/academico/horario/dias-laborables',
      { dias },
    )
    return data.data
  },
}

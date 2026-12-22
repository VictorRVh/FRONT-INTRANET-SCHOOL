import { http } from '@/lib/http'
import type { Envelope } from '@/lib/types'

export type RolAula = 'docente' | 'estudiante'
export type TipoActividad = 'tarea' | 'material' | 'silabo' | 'reunion'

export interface GrupoAula {
  id: number
  curso: string
  seccion: string
}

export interface ActividadAula {
  id: number
  tipo: TipoActividad
  titulo: string
  sesion_clase_id: number | null
  sesion_clase_titulo: string | null
  visible: boolean
  descripcion: string | null
  url: string | null
  tiene_archivo: boolean
  archivo_nombre: string | null
  tarea_id: number | null
  fecha_entrega: string | null
  reunion_enlace: string | null
  reunion_inicio: string | null
  entrega: {
    estado: string
    fecha: string | null
    atrasada: boolean
    retroalimentacion: string | null
    respuesta: string | null
    archivos: Array<{ id: number; nombre: string }>
  } | null
}

export interface UnidadAula {
  id: number
  numero: number
  titulo: string
  situacion_significativa: string | null
  producto: string | null
  materiales: string | null
  fecha_inicio: string | null
  fecha_fin: string | null
  publicada: boolean
}

export interface EntregaAula {
  id: number
  estudiante: string
  respuesta: string | null
  estado: string
  fecha: string | null
  atrasada: boolean
  version: number
  retroalimentacion: string | null
  archivos: Array<{ id: number; nombre: string }>
}

async function post<T>(rol: RolAula, accion: string, datos: object | FormData = {}): Promise<T> {
  const response = await http.post<Envelope<T>>(`/${rol}/aula-virtual/${accion}`, datos)
  return response.data.data
}

export const aulaVirtualApi = {
  grupos: (rol: RolAula) => post<GrupoAula[]>(rol, 'grupos'),
  actividades: (rol: RolAula, grupoId: number) =>
    post<ActividadAula[]>(rol, 'actividades', { grupo_id: grupoId }),
  unidades: (rol: RolAula, grupoId: number) =>
    post<UnidadAula[]>(rol, 'unidades', { grupo_id: grupoId }),
  crear: (datos: FormData) => post<{ id: number }>('docente', 'crear', datos),
  actualizar: (datos: Record<string, string | number | null>) => post<null>('docente', 'actualizar', datos),
  visibilidad: (id: number, visible: boolean) => post<null>('docente', 'visibilidad', { id, visible }),
  entregas: (tareaId: number) => post<EntregaAula[]>('docente', 'entregas', { tarea_id: tareaId }),
  revisar: (entregaId: number, version: number, retroalimentacion: string) =>
    post<null>('docente', 'revisar', { entrega_id: entregaId, version, retroalimentacion }),
  publicarUnidad: (unidadId: number, publicada: boolean) =>
    post<null>('docente', 'unidad-publicar', { unidad_id: unidadId, publicada }),
  entregar: (datos: FormData) => post<{ estado: string }>('estudiante', 'entregar', datos),
  descargar: async (rol: RolAula, tipo: 'material' | 'entrega', id: number, nombre: string) => {
    const response = await http.post<Blob>(`/${rol}/aula-virtual/${tipo}-descargar`, { id }, { responseType: 'blob' })
    const url = URL.createObjectURL(response.data)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = nombre
    enlace.click()
    URL.revokeObjectURL(url)
  },
}

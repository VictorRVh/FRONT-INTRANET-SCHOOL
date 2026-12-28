import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { QueryState } from '@/features/shared/QueryState'
import { usePageBack } from '@/components/ui/PageBackContext'
import { docenteApi } from '@/features/shared/api'
import type { GrupoDocente, SesionClaseItem } from '@/features/shared/api'
import { apiErrorMessage } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { aulaVirtualApi } from './api'
import { AULA_AREAS, AULA_AREAS_DOCENTE, AULA_SECCIONES_CURSO } from './navigation'
import type { ActividadAula, EntregaAula, GrupoAula, RolAula, TipoActividad } from './api'
import { canonicalPath } from '@/features/navigation/workspaces'
import { Clases, PlanDelAnio, QueEnsena } from '@/features/docente-portal/PlanificacionPage'

const TIPOS_ARCHIVO = '.pdf,.jpg,.jpeg,.png,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.mp4,.webm,.mov'

function fecha(valor: string | null): string {
  return valor ? new Date(valor.replace(' ', 'T')).toLocaleString('es-PE', {
    dateStyle: 'medium',
    ...(valor.length > 10 ? { timeStyle: 'short' as const } : {}),
  }) : 'Sin fecha'
}

function etiquetaSesion(sesion: SesionClaseItem): string {
  return [
    sesion.periodo,
    sesion.bimestre ? `Bimestre ${sesion.bimestre}` : null,
    sesion.titulo || 'Sesión sin título',
    sesion.fecha_sesion,
  ].filter(Boolean).join(' · ')
}

interface CambioDeshacer {
  id: number
  grupoId: number
  tab: string
  estadoAnterior: boolean
  estadoAplicado: boolean
  titulo: string
}

class PublicacionModificadaError extends Error {
  constructor() {
    super('No se puede deshacer porque el estado de publicación cambió.')
    this.name = 'PublicacionModificadaError'
  }
}

export function AulaVirtualPage() {
  const { pathname: currentPath } = useLocation()
  const pathname = canonicalPath(currentPath)
  const superAdmin = useAuthStore((state) => state.usuario?.rol?.slug === 'super_admin')
  const rol: RolAula = superAdmin || pathname.startsWith('/docente/') ? 'docente' : 'estudiante'
  const esDocente = rol === 'docente'
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0
  const tabActual = params.get('docenteTab')
  const enCursoDocente = esDocente && grupoId > 0
  const areaActual = esDocente
    ? enCursoDocente
      ? (AULA_SECCIONES_CURSO.find((area) => area.id === tabActual) ?? AULA_SECCIONES_CURSO[0])
      : AULA_AREAS_DOCENTE[0]
    : (AULA_AREAS.find((area) => area.id === tabActual) ?? AULA_AREAS[0])
  const tab: string = areaActual.id
  const puedeVincularSesion = rol === 'docente' && !superAdmin
  const sesionQueryEnabled = puedeVincularSesion && grupoId > 0
  const mostrarSelectorSesion = sesionQueryEnabled && tab !== 'cursos' && tab !== 'sesiones'
  const tabCrear = ['materiales', 'tareas', 'foros', 'examenes'].includes(tab)
  const etiquetaCrear: Record<string, string> = {
    materiales: 'Añadir publicación',
    tareas: 'Nueva actividad o tarea',
    foros: 'Nuevo foro',
    examenes: 'Nuevo examen virtual',
  }
  const [crear, setCrear] = useState(false)
  const [editar, setEditar] = useState<ActividadAula | null>(null)
  const [tareaEntrega, setTareaEntrega] = useState<ActividadAula | null>(null)
  const [tareaRevision, setTareaRevision] = useState<ActividadAula | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [errorArchivo, setErrorArchivo] = useState('')
  const [cambioDeshacer, setCambioDeshacer] = useState<CambioDeshacer | null>(null)
  const queryClient = useQueryClient()
  const grupos = useQuery({ queryKey: ['aula-virtual', rol, 'grupos'], queryFn: () => aulaVirtualApi.grupos(rol) })
  const misCursos = useQuery({
    queryKey: ['docente', 'grupos'],
    queryFn: docenteApi.grupos,
    enabled: esDocente,
  })
  const sesiones = useQuery({
    queryKey: ['docente', 'sesiones', grupoId],
    queryFn: () => docenteApi.sesiones(grupoId),
    enabled: sesionQueryEnabled,
  })
  const actividades = useQuery({
    queryKey: ['aula-virtual', rol, 'actividades', grupoId],
    queryFn: () => aulaVirtualApi.actividades(rol, grupoId),
    enabled: grupoId > 0,
  })
  const sesionParam = Number(params.get('sesionClase')) || 0
  const sesionSeleccionada = (sesiones.data ?? []).find((item) => item.sesion_id === sesionParam)
  const sesionSeleccionadaId = sesionSeleccionada?.sesion_id ?? null
  const deshacer = useMutation({
    mutationFn: async (cambio: CambioDeshacer) => {
      const estadoActual = (await aulaVirtualApi.actividades('docente', cambio.grupoId))
        .find((actividad) => actividad.id === cambio.id)?.visible

      if (estadoActual !== cambio.estadoAplicado) {
        throw new PublicacionModificadaError()
      }

      return aulaVirtualApi.visibilidad(cambio.id, cambio.estadoAnterior)
    },
    onSuccess: (_, cambio) => {
      setCambioDeshacer(null)
      setMensaje(`Se revirtió la publicación de "${cambio.titulo}".`)
      void queryClient.invalidateQueries({
        queryKey: ['aula-virtual', 'docente', 'actividades', cambio.grupoId],
      })
    },
    onError: (error, cambio) => {
      if (error instanceof PublicacionModificadaError) {
        setCambioDeshacer(null)
        void queryClient.invalidateQueries({
          queryKey: ['aula-virtual', 'docente', 'actividades', cambio.grupoId],
        })
      }
    },
  })
  const visibilidad = useMutation({
    mutationFn: ({ id, visible }: { id: number; visible: boolean; estadoAnterior: boolean; titulo: string }) =>
      aulaVirtualApi.visibilidad(id, visible),
    onSuccess: (_, variables) => {
      deshacer.reset()
      setMensaje(variables.visible ? 'Publicación visible.' : 'Publicación retirada.')
      setCambioDeshacer({
        id: variables.id,
        grupoId,
        tab,
        estadoAnterior: variables.estadoAnterior,
        estadoAplicado: variables.visible,
        titulo: variables.titulo,
      })
      void queryClient.invalidateQueries({ queryKey: ['aula-virtual', rol, 'actividades', grupoId] })
    },
  })

  function cambiar(clave: string, valor: string) {
    setMensaje('')
    setErrorArchivo('')
    if (clave === 'grupo') {
      setCambioDeshacer(null)
      deshacer.reset()
    }
    setParams((anterior) => {
      const siguiente = new URLSearchParams(anterior)
      if (valor) siguiente.set(clave, valor)
      else siguiente.delete(clave)
      if (clave === 'grupo') siguiente.delete('sesionClase')
      if (clave === 'docenteTab' && valor !== 'sesiones') siguiente.delete('sesionClase')
      return siguiente
    })
  }

  function volverMisCursos() {
    setMensaje('')
    setErrorArchivo('')
    setCambioDeshacer(null)
    deshacer.reset()
    setParams((anterior) => {
      const siguiente = new URLSearchParams(anterior)
      siguiente.delete('grupo')
      siguiente.delete('docenteTab')
      siguiente.delete('sesionClase')
      return siguiente
    })
  }

  // Dentro de un curso, la acción de regreso se muestra en el Navbar,
  // a la izquierda de los breadcrumbs.
  usePageBack(enCursoDocente ? { label: 'Volver', onClick: volverMisCursos } : null)

  function actualizar(mensajeExito: string) {
    setCambioDeshacer(null)
    deshacer.reset()
    setMensaje(mensajeExito)
    void queryClient.invalidateQueries({ queryKey: ['aula-virtual', rol, 'actividades', grupoId] })
  }

  async function descargar(tipo: 'material' | 'entrega', id: number, nombre: string) {
    setErrorArchivo('')
    try {
      await aulaVirtualApi.descargar(rol, tipo, id, nombre)
    } catch (error) {
      setErrorArchivo(apiErrorMessage(error, 'No se pudo descargar el archivo.'))
    }
  }

  const tipos: Record<string, TipoActividad[]> = {
    tareas: ['tarea'],
    materiales: esDocente ? ['material', 'silabo', 'reunion'] : ['material', 'silabo'],
    reuniones: ['reunion'],
    foros: ['foro'],
    examenes: ['examen'],
  }
  const filtrarPorSesion = (item: ActividadAula) =>
    sesionSeleccionadaId === null ||
    item.sesion_clase_id === null ||
    item.sesion_clase_id === sesionSeleccionadaId
  const visibles = (actividades.data ?? [])
    .filter((item) => tipos[tab]?.includes(item.tipo))
    .filter(filtrarPorSesion)
  const tareasEntregas = (actividades.data ?? [])
    .filter((item) => item.tipo === 'tarea')
    .filter(filtrarPorSesion)
  const consultas = [
    grupos,
    ...(grupoId > 0 ? [actividades] : []),
    ...(esDocente && tab === 'cursos' ? [misCursos] : []),
  ]
  const cambioDisponible =
    rol === 'docente' &&
    cambioDeshacer?.grupoId === grupoId &&
    cambioDeshacer.tab === tab
      ? cambioDeshacer
      : null

  const cursoSeleccionado = (grupos.data ?? []).find((grupo) => grupo.id === grupoId)
  const etiquetaCurso = cursoSeleccionado
    ? `${cursoSeleccionado.curso} · ${cursoSeleccionado.seccion}`
    : ''

  return (
    <div className={esDocente ? 'min-w-0 px-2 py-3 lg:px-4' : 'min-w-0 px-4 py-6 lg:px-8'}>
        {enCursoDocente ? (
          <div className="mb-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
              <h1 className="text-sm font-semibold text-gray-900">
                {etiquetaCurso || areaActual.label}
              </h1>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                {mostrarSelectorSesion && (
                  <Select
                    label="Sesión de clase"
                    labelHidden
                    containerClassName="w-44"
                    value={sesionSeleccionadaId ?? ''}
                    disabled={sesiones.isLoading}
                    onChange={(event) => cambiar('sesionClase', event.target.value)}
                    options={[
                      { value: '', label: 'Todo el grupo' },
                      ...(sesiones.data ?? []).map((sesion) => ({
                        value: String(sesion.sesion_id),
                        label: etiquetaSesion(sesion),
                      })),
                    ]}
                  />
                )}
                {tabCrear && (
                  <Button size="sm" onClick={() => setCrear(true)}>
                    {etiquetaCrear[tab] ?? 'Nuevo'}
                  </Button>
                )}
              </div>
            </div>
            <nav
              aria-label="Secciones del curso"
              className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 border-b border-gray-200"
            >
              {AULA_SECCIONES_CURSO.map((seccion) => {
                const activa = tab === seccion.id
                return (
                  <button
                    key={seccion.id}
                    type="button"
                    onClick={() => cambiar('docenteTab', seccion.id)}
                    aria-current={activa ? 'page' : undefined}
                    className={`-mb-px border-b-2 px-0.5 pb-1.5 text-xs font-medium transition-colors ${
                      activa
                        ? 'border-gray-900 text-gray-900'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {seccion.label}
                  </button>
                )
              })}
            </nav>
          </div>
        ) : (
          <PageHeader
            title={areaActual.label}
            description={
              esDocente ? 'Cursos asignados en el año lectivo activo.' : undefined
            }
            action={
              !esDocente ? (
                <Select
                  label="Curso y sección"
                  labelHidden
                  containerClassName="w-56"
                  value={grupoId || ''}
                  onChange={(event) => cambiar('grupo', event.target.value)}
                  options={[
                    { value: '', label: 'Selecciona curso y sección' },
                    ...(grupos.data ?? []).map((grupo) => ({
                      value: String(grupo.id),
                      label: `${grupo.curso} · ${grupo.seccion}`,
                    })),
                  ]}
                />
              ) : undefined
            }
          />
        )}
      {mensaje && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <p role="status" className="text-sm text-gray-700">{mensaje}</p>
          {cambioDisponible && (
            <Button
              variant="ghost"
              disabled={deshacer.isPending || visibilidad.isPending}
              loading={deshacer.isPending}
              onClick={() => deshacer.mutate(cambioDisponible)}
            >
              Deshacer
            </Button>
          )}
        </div>
      )}
      {deshacer.error && (
        <p role="alert" className="mb-4 text-sm text-gray-900">
          {deshacer.error instanceof PublicacionModificadaError
            ? deshacer.error.message
            : apiErrorMessage(deshacer.error)}
        </p>
      )}
      {errorArchivo && <p role="alert" className="mb-4 text-sm text-gray-900">{errorArchivo}</p>}
      {visibilidad.error && <p role="alert" className="mb-4 text-sm text-gray-900">{apiErrorMessage(visibilidad.error)}</p>}
      {sesionQueryEnabled && sesiones.error && (
        <p role="alert" className="mb-4 text-sm text-gray-900">{apiErrorMessage(sesiones.error)}</p>
      )}
      <QueryState queries={consultas}>
        {esDocente && tab === 'cursos' ? (
          <MisCursos
            grupos={grupos.data ?? []}
            gruposDocente={misCursos.data ?? []}
            onAbrir={(id, destino = 'sesiones') => {
              const siguiente = new URLSearchParams(params)
              siguiente.set('grupo', String(id))
              siguiente.set('docenteTab', destino)
              siguiente.delete('sesionClase')
              setParams(siguiente)
            }}
          />
        ) : esDocente && tab === 'sesiones' ? (
          grupoId === 0 ? (
            <EmptyState title="Selecciona un curso y una sección" />
          ) : (
            <SesionesAprendizaje grupoId={grupoId} />
          )
        ) : esDocente && tab === 'entregas' ? (
          grupoId === 0 ? (
            <EmptyState title="Selecciona un curso y una sección" />
          ) : (
            <EntregasSeguimiento tareas={tareasEntregas} onRevisar={setTareaRevision} />
          )
        ) : grupoId === 0 ? (
          <EmptyState title="Selecciona un curso y una sección" />
        ) : visibles.length === 0 ? (
          <EmptyState
            title={
              sesionSeleccionadaId
                ? `No hay publicaciones en ${sesionSeleccionada?.titulo || 'esta sesión'}`
                : {
                    tareas: esDocente ? 'No hay actividades o tareas' : 'No hay tareas',
                    materiales: esDocente
                      ? 'No hay publicaciones ni materiales'
                      : 'No hay materiales',
                    reuniones: 'No hay reuniones',
                    foros: 'No hay foros',
                    examenes: 'No hay exámenes virtuales',
                  }[tab] ?? 'Sin publicaciones'
            }
          />
        ) : (
          <div className="space-y-4">
            {visibles.map((item) => (
              <section key={item.id} className="rounded-lg bg-gray-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-medium text-gray-900">{item.titulo}</h2>
                    {item.sesion_clase_titulo && <p className="text-xs text-gray-700">{item.sesion_clase_titulo}</p>}
                    {rol === 'docente' && !item.visible && <p className="text-xs text-gray-700">No publicado</p>}
                    {item.tipo === 'silabo' && <p className="text-xs text-gray-700">Sílabo</p>}
                    {item.tipo === 'tarea' && <p className="text-xs text-gray-700">Entrega: {fecha(item.fecha_entrega)}</p>}
                    {item.tipo === 'reunion' && <p className="text-xs text-gray-700">{fecha(item.reunion_inicio)}</p>}
                    {item.tipo === 'foro' && <p className="text-xs text-gray-700">Foro de participación</p>}
                    {item.tipo === 'examen' && (
                      <p className="text-xs text-gray-700">
                        Disponible: {fecha(item.examen_inicio ?? null)} — {fecha(item.examen_fin ?? null)}
                        {item.duracion_minutos ? ` · ${item.duracion_minutos} min` : ''}
                        {item.numero_intentos ? ` · ${item.numero_intentos} intento(s)` : ''}
                      </p>
                    )}
                  </div>
                  {item.tipo === 'tarea' && rol === 'docente' && (
                    <Button variant="secondary" onClick={() => setTareaRevision(item)}>Ver entregas</Button>
                  )}
                  {item.tipo === 'tarea' && rol === 'estudiante' && (
                    <Button variant="secondary" onClick={() => setTareaEntrega(item)}>
                      {item.entrega ? 'Enviar nueva versión' : 'Entregar tarea'}
                    </Button>
                  )}
                </div>
                {item.descripcion && <p className="mt-4 max-w-prose whitespace-pre-wrap text-sm text-gray-700">{item.descripcion}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  {item.url && <a className="underline" href={item.url} target="_blank" rel="noopener noreferrer">Abrir enlace</a>}
                  {item.reunion_enlace && <a className="underline" href={item.reunion_enlace} target="_blank" rel="noopener noreferrer">Unirse a la reunión</a>}
                  {item.tiene_archivo && <Button variant="ghost" onClick={() => void descargar('material', item.id, item.archivo_nombre ?? 'material')}>Descargar {item.archivo_nombre}</Button>}
                  {rol === 'docente' && (
                    <>
                      <Button variant="ghost" onClick={() => setEditar(item)}>Editar</Button>
                      <Button
                        variant="ghost"
                        disabled={visibilidad.isPending || deshacer.isPending}
                        onClick={() => visibilidad.mutate({
                          id: item.id,
                          visible: !item.visible,
                          estadoAnterior: item.visible,
                          titulo: item.titulo,
                        })}
                      >
                        {item.visible ? 'Retirar publicación' : 'Volver a publicar'}
                      </Button>
                    </>
                  )}
                </div>
                {item.entrega && (
                  <div className="mt-4 text-sm">
                    <p>Entrega: {fecha(item.entrega.fecha)}{item.entrega.atrasada ? ' · Atrasada' : ''}</p>
                    {item.entrega.respuesta && <p className="mt-2 whitespace-pre-wrap">{item.entrega.respuesta}</p>}
                    {item.entrega.archivos.map((archivo) => (
                      <Button key={archivo.id} variant="ghost" onClick={() => void descargar('entrega', archivo.id, archivo.nombre)}>
                        {archivo.nombre}
                      </Button>
                    ))}
                    {item.entrega.retroalimentacion && <p className="mt-2 whitespace-pre-wrap">Retroalimentación: {item.entrega.retroalimentacion}</p>}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </QueryState>
      {crear && <CrearActividad grupoId={grupoId} tab={tab} sesiones={sesiones.data ?? []} permiteSesion={puedeVincularSesion} sesionPredeterminada={sesionSeleccionadaId} onClose={() => setCrear(false)} onSuccess={() => { setCrear(false); actualizar('Publicado correctamente.') }} />}
      {editar && <CrearActividad grupoId={grupoId} tab={tab} actividad={editar} sesiones={sesiones.data ?? []} permiteSesion={puedeVincularSesion} sesionPredeterminada={sesionSeleccionadaId} onClose={() => setEditar(null)} onSuccess={() => { setEditar(null); actualizar('Actualizado correctamente.') }} />}
      {tareaEntrega && <EntregarTarea tarea={tareaEntrega} onClose={() => setTareaEntrega(null)} onSuccess={() => { setTareaEntrega(null); actualizar('Tarea entregada.') }} />}
      {tareaRevision && <RevisarTarea tarea={tareaRevision} errorArchivo={errorArchivo} onClose={() => { setTareaRevision(null); setErrorArchivo('') }} onDescargar={(id, nombre) => void descargar('entrega', id, nombre)} />}
    </div>
  )
}

function MisCursos({
  grupos,
  gruposDocente,
  onAbrir,
}: {
  grupos: GrupoAula[]
  gruposDocente: GrupoDocente[]
  onAbrir: (grupoId: number, destino?: string) => void
}) {
  const detallePorGrupo = new Map(gruposDocente.map((grupo) => [grupo.grupo_id, grupo]))

  if (grupos.length === 0) {
    return (
      <EmptyState
        title="Sin cursos asignados"
        description="No tienes cursos asignados en el año lectivo activo."
      />
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {grupos.map((grupo) => {
        const detalle = detallePorGrupo.get(grupo.id)
        return (
          <article key={grupo.id} className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4">
            <div className="grid gap-1">
              <h2 className="text-sm font-semibold text-gray-900">{grupo.curso}</h2>
              <p className="text-xs text-gray-600">{grupo.seccion}</p>
              {detalle?.area_curricular && (
                <p className="text-xs text-gray-600">{detalle.area_curricular}</p>
              )}
            </div>
            {detalle && (
              <p className="text-xs text-gray-600">
                {detalle.total_estudiantes} estudiantes · {detalle.sesiones_semana} sesiones/semana
              </p>
            )}
            <div className="mt-auto flex flex-wrap gap-2">
              <Button size="sm" onClick={() => onAbrir(grupo.id)}>
                Ver
              </Button>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function SesionesAprendizaje({ grupoId }: { grupoId: number }) {
  const [subtab, setSubtab] = useState<'clases' | 'que-seneno' | 'plan-anio'>('clases')
  const subtebs: Array<{ id: typeof subtab; label: string }> = [
    { id: 'clases', label: 'Sesiones de clase' },
    { id: 'que-seneno', label: 'Qué enseño' },
    { id: 'plan-anio', label: 'Plan del año' },
  ]

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {subtebs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubtab(item.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subtab === item.id
                ? 'bg-gray-900 text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {subtab === 'clases' && <Clases grupoId={grupoId} />}
      {subtab === 'que-seneno' && <QueEnsena grupoId={grupoId} />}
      {subtab === 'plan-anio' && <PlanDelAnio grupoId={grupoId} />}
    </div>
  )
}

function EntregasSeguimiento({
  tareas,
  onRevisar,
}: {
  tareas: ActividadAula[]
  onRevisar: (tarea: ActividadAula) => void
}) {
  if (tareas.length === 0) {
    return (
      <EmptyState
        title="Sin actividades para revisar"
        description="Crea actividades o tareas en Aula Virtual para recibir y revisar entregas."
      />
    )
  }

  return (
    <div className="space-y-3">
      {tareas.map((tarea) => (
        <section
          key={tarea.id}
          className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4"
        >
          <div className="grid gap-1">
            <h2 className="text-sm font-semibold text-gray-900">{tarea.titulo}</h2>
            {tarea.sesion_clase_titulo && (
              <p className="text-xs text-gray-600">{tarea.sesion_clase_titulo}</p>
            )}
            <p className="text-xs text-gray-600">
              Entrega: {fecha(tarea.fecha_entrega)} · {tarea.visible ? 'Publicada' : 'No publicada'}
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => onRevisar(tarea)}>
            Revisar entregas
          </Button>
        </section>
      ))}
    </div>
  )
}

function CrearActividad({ grupoId, tab, actividad, sesiones, permiteSesion, sesionPredeterminada, onClose, onSuccess }: { grupoId: number; tab: string; actividad?: ActividadAula; sesiones: SesionClaseItem[]; permiteSesion: boolean; sesionPredeterminada: number | null; onClose: () => void; onSuccess: () => void }) {
  const [sesionClaseId, setSesionClaseId] = useState<number | null>(
    () => actividad ? actividad.sesion_clase_id : sesionPredeterminada,
  )
  const tipoPorDefecto: TipoActividad =
    tab === 'tareas' ? 'tarea'
      : tab === 'reuniones' ? 'reunion'
        : tab === 'foros' ? 'foro'
          : tab === 'examenes' ? 'examen'
            : 'material'
  const [tipo, setTipo] = useState<TipoActividad>(actividad?.tipo ?? tipoPorDefecto)
  const [titulo, setTitulo] = useState(actividad?.titulo ?? '')
  const [descripcion, setDescripcion] = useState(actividad?.descripcion ?? '')
  const [url, setUrl] = useState(actividad?.reunion_enlace ?? actividad?.url ?? '')
  const [momento, setMomento] = useState((actividad?.reunion_inicio ?? actividad?.fecha_entrega ?? '').replace(' ', 'T').slice(0, 16))
  const [examenInicio, setExamenInicio] = useState((actividad?.examen_inicio ?? '').replace(' ', 'T').slice(0, 16))
  const [examenFin, setExamenFin] = useState((actividad?.examen_fin ?? '').replace(' ', 'T').slice(0, 16))
  const [duracion, setDuracion] = useState(actividad?.duracion_minutos != null ? String(actividad.duracion_minutos) : '60')
  const [intentos, setIntentos] = useState(actividad?.numero_intentos != null ? String(actividad.numero_intentos) : '1')
  const [archivo, setArchivo] = useState<File | null>(null)
  const guardar = useMutation({
    mutationFn: () => {
      if (actividad) {
        return aulaVirtualApi.actualizar({
          id: actividad.id,
          tipo,
          titulo,
          descripcion: descripcion || null,
          ...(permiteSesion ? { sesion_clase_id: sesionClaseId } : {}),
          url: tipo === 'material' || tipo === 'silabo' ? url || null : null,
          enlace: tipo === 'reunion' ? url : null,
          fecha_inicio: tipo === 'reunion' ? momento : null,
          fecha_entrega: tipo === 'tarea' ? momento || null : null,
          ...(tipo === 'examen'
            ? {
                examen_inicio: examenInicio || null,
                examen_fin: examenFin || null,
                duracion_minutos: duracion ? Number(duracion) : null,
                numero_intentos: intentos ? Number(intentos) : 1,
              }
            : {}),
        })
      }
      const datos = new FormData()
      datos.set('grupo_id', String(grupoId))
      datos.set('tipo', tipo)
      datos.set('titulo', titulo)
      if (permiteSesion && sesionClaseId !== null) datos.set('sesion_clase_id', String(sesionClaseId))
      if (descripcion) datos.set('descripcion', descripcion)
      if ((tipo === 'material' || tipo === 'silabo' || tipo === 'reunion') && url) {
        datos.set(tipo === 'reunion' ? 'enlace' : 'url', url)
      }
      if (tipo === 'reunion' && momento) datos.set('fecha_inicio', momento)
      if (tipo === 'tarea' && momento) datos.set('fecha_entrega', momento)
      if (tipo === 'examen') {
        if (examenInicio) datos.set('examen_inicio', examenInicio)
        if (examenFin) datos.set('examen_fin', examenFin)
        if (duracion) datos.set('duracion_minutos', duracion)
        if (intentos) datos.set('numero_intentos', intentos)
      }
      if (archivo) datos.set('archivo', archivo)
      return aulaVirtualApi.crear(datos)
    },
    onSuccess,
  })

  const tituloModal = actividad
    ? 'Editar publicación'
    : tipo === 'tarea'
      ? 'Nueva actividad o tarea'
      : tipo === 'foro'
        ? 'Nuevo foro'
        : tipo === 'examen'
          ? 'Nuevo examen virtual'
          : tipo === 'reunion'
            ? 'Nueva reunión'
            : 'Añadir publicación'

  return (
    <Modal open title={tituloModal} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); guardar.mutate() }}>
        {permiteSesion && (
          <Select
            label="Sesión de clase"
            value={sesionClaseId ?? ''}
            onChange={(event) => setSesionClaseId(event.target.value ? Number(event.target.value) : null)}
            options={[
              { value: '', label: 'Publicación general del grupo' },
              ...sesiones.map((sesion) => ({
                value: String(sesion.sesion_id),
                label: etiquetaSesion(sesion),
              })),
            ]}
          />
        )}
        {tab === 'materiales' && !actividad && (
          <Select
            label="Tipo de publicación"
            value={tipo}
            onChange={(event) => setTipo(event.target.value as TipoActividad)}
            options={[
              { value: 'material', label: 'Material (documento, video o enlace)' },
              { value: 'silabo', label: 'Sílabo' },
              { value: 'reunion', label: 'Reunión virtual' },
            ]}
          />
        )}
        <Input label="Título" value={titulo} maxLength={150} required onChange={(event) => setTitulo(event.target.value)} />
        <Textarea
          label={
            tipo === 'tarea'
              ? 'Indicaciones'
              : tipo === 'foro'
                ? 'Consigna del foro'
                : tipo === 'examen'
                  ? 'Descripción del examen'
                  : 'Descripción'
          }
          rows={4}
          value={descripcion}
          onChange={(event) => setDescripcion(event.target.value)}
        />
        {tipo === 'tarea' && <Input label="Fecha y hora de entrega" type="datetime-local" value={momento} onChange={(event) => setMomento(event.target.value)} />}
        {tipo === 'reunion' && <Input label="Fecha y hora" type="datetime-local" required value={momento} onChange={(event) => setMomento(event.target.value)} />}
        {(tipo === 'material' || tipo === 'silabo' || tipo === 'reunion') && (
          <Input
            label={tipo === 'reunion' ? 'Enlace de la reunión' : 'Enlace (video, documento o recurso)'}
            type="url"
            required={tipo === 'reunion'}
            placeholder={tipo === 'reunion' ? 'https://meet.google.com/…' : 'https://…'}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        )}
        {tipo === 'examen' && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Inicio del examen" type="datetime-local" required value={examenInicio} onChange={(event) => setExamenInicio(event.target.value)} />
              <Input label="Fin del examen" type="datetime-local" required value={examenFin} onChange={(event) => setExamenFin(event.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Duración (minutos)" type="number" min={1} max={600} value={duracion} onChange={(event) => setDuracion(event.target.value)} />
              <Input label="Número de intentos" type="number" min={1} max={10} value={intentos} onChange={(event) => setIntentos(event.target.value)} />
            </div>
          </>
        )}
        {(tipo === 'material' || tipo === 'silabo') && !actividad && <Input label="Archivo (máximo 10 MB)" type="file" accept={TIPOS_ARCHIVO} onChange={(event) => setArchivo(event.target.files?.[0] ?? null)} />}
        {guardar.error && <p role="alert" className="text-sm text-gray-900">{apiErrorMessage(guardar.error)}</p>}
        <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" loading={guardar.isPending}>{actividad ? 'Guardar' : 'Publicar'}</Button></div>
      </form>
    </Modal>
  )
}

function EntregarTarea({ tarea, onClose, onSuccess }: { tarea: ActividadAula; onClose: () => void; onSuccess: () => void }) {
  const [texto, setTexto] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [solicitudId, setSolicitudId] = useState(() => crearSolicitudId())
  const entregar = useMutation({
    mutationFn: () => {
      const datos = new FormData()
      datos.set('tarea_id', String(tarea.tarea_id))
      datos.set('solicitud_id', solicitudId)
      if (texto.trim()) datos.set('texto', texto)
      if (archivo) datos.set('archivo', archivo)
      return aulaVirtualApi.entregar(datos)
    },
    onSuccess,
  })
  return (
    <Modal open title={`Entregar: ${tarea.titulo}`} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); entregar.mutate() }}>
        <Textarea label="Respuesta" rows={4} value={texto} onChange={(event) => { setTexto(event.target.value); setSolicitudId(crearSolicitudId()) }} />
        <Input label="Archivo (máximo 10 MB)" type="file" accept={TIPOS_ARCHIVO} onChange={(event) => { setArchivo(event.target.files?.[0] ?? null); setSolicitudId(crearSolicitudId()) }} />
        {entregar.error && <p role="alert" className="text-sm text-gray-900">{apiErrorMessage(entregar.error)}</p>}
        <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={!texto.trim() && !archivo} loading={entregar.isPending}>Entregar</Button></div>
      </form>
    </Modal>
  )
}

function crearSolicitudId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function RevisarTarea({ tarea, errorArchivo, onClose, onDescargar }: { tarea: ActividadAula; errorArchivo: string; onClose: () => void; onDescargar: (id: number, nombre: string) => void }) {
  const queryClient = useQueryClient()
  const entregas = useQuery({ queryKey: ['aula-virtual', 'entregas', tarea.tarea_id], queryFn: () => aulaVirtualApi.entregas(tarea.tarea_id!) })
  return (
    <Modal open title={`Entregas: ${tarea.titulo}`} onClose={onClose} size="lg">
      {errorArchivo && <p role="alert" className="mb-4 text-sm text-gray-900">{errorArchivo}</p>}
      <QueryState queries={[entregas]}>
        {(entregas.data ?? []).length === 0 ? <EmptyState title="No hay entregas" /> : (
          <div className="space-y-4">
            {entregas.data?.map((entrega) => (
              <Revision key={entrega.id} entrega={entrega} onDescargar={onDescargar} onSuccess={() => void queryClient.invalidateQueries({ queryKey: ['aula-virtual', 'entregas', tarea.tarea_id] })} />
            ))}
          </div>
        )}
      </QueryState>
    </Modal>
  )
}

function Revision({ entrega, onDescargar, onSuccess }: { entrega: EntregaAula; onDescargar: (id: number, nombre: string) => void; onSuccess: () => void }) {
  const [comentario, setComentario] = useState(entrega.retroalimentacion ?? '')
  const revision = useMutation({ mutationFn: () => aulaVirtualApi.revisar(entrega.id, entrega.version, comentario), onSuccess, onError: onSuccess })
  return (
    <section className="space-y-4 rounded-lg bg-gray-50 p-4">
      <div><h3 className="font-medium">{entrega.estudiante}</h3><p className="text-xs text-gray-700">{fecha(entrega.fecha)} · {entrega.estado}{entrega.atrasada ? ' · Atrasada' : ''}</p></div>
      {entrega.respuesta && <p className="whitespace-pre-wrap text-sm">{entrega.respuesta}</p>}
      {entrega.archivos.map((archivo) => <Button key={archivo.id} variant="ghost" onClick={() => onDescargar(archivo.id, archivo.nombre)}>{archivo.nombre}</Button>)}
      <Textarea label="Retroalimentación" rows={3} value={comentario} onChange={(event) => setComentario(event.target.value)} />
      {revision.error && <p role="alert" className="text-sm text-gray-900">{apiErrorMessage(revision.error)}</p>}
      {revision.isSuccess && <p role="status" className="text-sm">Revisión guardada.</p>}
      <Button variant="secondary" disabled={!comentario.trim()} loading={revision.isPending} onClick={() => revision.mutate()}>Guardar revisión</Button>
    </section>
  )
}

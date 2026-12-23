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
import { docenteApi } from '@/features/shared/api'
import type { SesionClaseItem } from '@/features/shared/api'
import { apiErrorMessage } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { aulaVirtualApi } from './api'
import { AULA_AREAS } from './navigation'
import type { ActividadAula, EntregaAula, RolAula, TipoActividad } from './api'
import { canonicalPath } from '@/features/navigation/workspaces'

const TIPOS_ARCHIVO = '.pdf,.jpg,.jpeg,.png,.doc,.docx,.ppt,.pptx,.xls,.xlsx'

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
    sesion.unidad,
    sesion.titulo || 'Sesión sin título',
    sesion.fecha_sesion,
  ].filter(Boolean).join(' · ')
}

interface CambioDeshacer {
  tipo: 'unidad' | 'actividad'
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
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0
  const tabActual = params.get('docenteTab')
  const areaActual = AULA_AREAS.find((area) => area.id === tabActual) ?? AULA_AREAS[0]
  const tab = areaActual.id
  const puedeVincularSesion = rol === 'docente' && !superAdmin
  const sesionQueryEnabled = puedeVincularSesion && grupoId > 0 && tab !== 'unidades'
  const [crear, setCrear] = useState(false)
  const [editar, setEditar] = useState<ActividadAula | null>(null)
  const [tareaEntrega, setTareaEntrega] = useState<ActividadAula | null>(null)
  const [tareaRevision, setTareaRevision] = useState<ActividadAula | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [errorArchivo, setErrorArchivo] = useState('')
  const [cambioDeshacer, setCambioDeshacer] = useState<CambioDeshacer | null>(null)
  const queryClient = useQueryClient()
  const grupos = useQuery({ queryKey: ['aula-virtual', rol, 'grupos'], queryFn: () => aulaVirtualApi.grupos(rol) })
  const sesiones = useQuery({
    queryKey: ['docente', 'sesiones', grupoId],
    queryFn: () => docenteApi.sesiones(grupoId),
    enabled: sesionQueryEnabled,
  })
  const actividades = useQuery({
    queryKey: ['aula-virtual', rol, 'actividades', grupoId],
    queryFn: () => aulaVirtualApi.actividades(rol, grupoId),
    enabled: grupoId > 0 && tab !== 'unidades',
  })
  const unidades = useQuery({
    queryKey: ['aula-virtual', rol, 'unidades', grupoId],
    queryFn: () => aulaVirtualApi.unidades(rol, grupoId),
    enabled: grupoId > 0 && tab === 'unidades',
  })
  const sesionParam = Number(params.get('sesionClase')) || 0
  const sesionSeleccionada = (sesiones.data ?? []).find((item) => item.sesion_id === sesionParam)
  const sesionSeleccionadaId = sesionSeleccionada?.sesion_id ?? null
  const deshacer = useMutation({
    mutationFn: async (cambio: CambioDeshacer) => {
      const estadoActual =
        cambio.tipo === 'unidad'
          ? (await aulaVirtualApi.unidades('docente', cambio.grupoId))
              .find((unidad) => unidad.id === cambio.id)?.publicada
          : (await aulaVirtualApi.actividades('docente', cambio.grupoId))
              .find((actividad) => actividad.id === cambio.id)?.visible

      if (estadoActual !== cambio.estadoAplicado) {
        throw new PublicacionModificadaError()
      }

      return cambio.tipo === 'unidad'
        ? aulaVirtualApi.publicarUnidad(cambio.id, cambio.estadoAnterior)
        : aulaVirtualApi.visibilidad(cambio.id, cambio.estadoAnterior)
    },
    onSuccess: (_, cambio) => {
      setCambioDeshacer(null)
      setMensaje(`Se revirtió la publicación de "${cambio.titulo}".`)
      const recurso = cambio.tipo === 'unidad' ? 'unidades' : 'actividades'
      void queryClient.invalidateQueries({
        queryKey: ['aula-virtual', 'docente', recurso, cambio.grupoId],
      })
    },
    onError: (error, cambio) => {
      if (error instanceof PublicacionModificadaError) {
        setCambioDeshacer(null)
        const recurso = cambio.tipo === 'unidad' ? 'unidades' : 'actividades'
        void queryClient.invalidateQueries({
          queryKey: ['aula-virtual', 'docente', recurso, cambio.grupoId],
        })
      }
    },
  })
  const publicar = useMutation({
    mutationFn: ({ id, publicada }: { id: number; publicada: boolean; estadoAnterior: boolean; titulo: string }) =>
      aulaVirtualApi.publicarUnidad(id, publicada),
    onSuccess: (_, variables) => {
      deshacer.reset()
      setMensaje(variables.publicada ? 'Unidad publicada.' : 'Unidad no publicada.')
      setCambioDeshacer({
        tipo: 'unidad',
        id: variables.id,
        grupoId,
        tab: 'unidades',
        estadoAnterior: variables.estadoAnterior,
        estadoAplicado: variables.publicada,
        titulo: variables.titulo,
      })
      void queryClient.invalidateQueries({ queryKey: ['aula-virtual', rol, 'unidades', grupoId] })
    },
  })
  const visibilidad = useMutation({
    mutationFn: ({ id, visible }: { id: number; visible: boolean; estadoAnterior: boolean; titulo: string }) =>
      aulaVirtualApi.visibilidad(id, visible),
    onSuccess: (_, variables) => {
      deshacer.reset()
      setMensaje(variables.visible ? 'Publicación visible.' : 'Publicación retirada.')
      setCambioDeshacer({
        tipo: 'actividad',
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
      return siguiente
    })
  }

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
    materiales: ['material', 'silabo'],
    reuniones: ['reunion'],
  }
  const visibles = (actividades.data ?? []).filter((item) => tipos[tab]?.includes(item.tipo))
    .filter((item) =>
      sesionSeleccionadaId === null
      || item.sesion_clase_id === null
      || item.sesion_clase_id === sesionSeleccionadaId,
    )
  const consultas = [
    grupos,
    ...(grupoId > 0
      ? [tab === 'unidades' ? unidades : actividades]
      : []),
  ]
  const cambioDisponible =
    rol === 'docente' &&
    cambioDeshacer?.grupoId === grupoId &&
    cambioDeshacer.tab === tab
      ? cambioDeshacer
      : null

  return (
    <div className="min-w-0 px-4 py-6 lg:px-8">
        <PageHeader
          title={areaActual.label}
          action={
            <>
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
              {sesionQueryEnabled && (
                <Select
                  label="Sesión de clase"
                  labelHidden
                  containerClassName="w-56"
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
              {rol === 'docente' && grupoId > 0 && tab !== 'unidades' && (
                <Button onClick={() => setCrear(true)}>
                  {tab === 'tareas' ? 'Nueva tarea' : tab === 'materiales' ? 'Añadir material' : 'Nueva reunión'}
                </Button>
              )}
            </>
          }
        />
      {mensaje && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <p role="status" className="text-sm text-gray-700">{mensaje}</p>
          {cambioDisponible && (
            <Button
              variant="ghost"
              disabled={deshacer.isPending || publicar.isPending || visibilidad.isPending}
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
        {grupoId === 0 ? (
          <EmptyState title="Selecciona un curso y una sección" />
        ) : tab === 'unidades' ? (
          <div className="space-y-4">
            {publicar.error && <p role="alert" className="text-sm text-gray-900">{apiErrorMessage(publicar.error)}</p>}
            {(unidades.data ?? []).length === 0 ? (
              <EmptyState title="No hay unidades disponibles" />
            ) : unidades.data?.map((unidad) => (
              <section key={unidad.id} className="rounded-lg bg-gray-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-medium text-gray-900">Unidad {unidad.numero}: {unidad.titulo}</h2>
                    <p className="text-xs text-gray-700">{fecha(unidad.fecha_inicio)} – {fecha(unidad.fecha_fin)}</p>
                  </div>
                  {rol === 'docente' && (
                    <Button
                      variant="secondary"
                      disabled={publicar.isPending || deshacer.isPending || visibilidad.isPending}
                      onClick={() => publicar.mutate({
                        id: unidad.id,
                        publicada: !unidad.publicada,
                        estadoAnterior: unidad.publicada,
                        titulo: `Unidad ${unidad.numero}: ${unidad.titulo}`,
                      })}
                    >
                      {unidad.publicada ? 'Dejar de publicar' : 'Publicar unidad'}
                    </Button>
                  )}
                </div>
                {unidad.situacion_significativa && <p className="mt-4 max-w-prose whitespace-pre-wrap text-sm">{unidad.situacion_significativa}</p>}
                {unidad.producto && <p className="mt-2 max-w-prose text-sm">Producto: {unidad.producto}</p>}
                {unidad.materiales && <p className="mt-2 max-w-prose text-sm">Materiales: {unidad.materiales}</p>}
                {rol === 'docente' && <p className="mt-2 text-xs text-gray-700">{unidad.publicada ? 'Visible para estudiantes' : 'No publicada'}</p>}
              </section>
            ))}
          </div>
        ) : visibles.length === 0 ? (
          <EmptyState
            title={
              sesionSeleccionadaId
                ? `No hay publicaciones en ${sesionSeleccionada?.titulo || 'esta sesión'}`
                : tab === 'tareas'
                  ? 'No hay tareas'
                  : tab === 'materiales'
                    ? 'No hay materiales'
                    : 'No hay reuniones'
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
                        disabled={visibilidad.isPending || deshacer.isPending || publicar.isPending}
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

function CrearActividad({ grupoId, tab, actividad, sesiones, permiteSesion, sesionPredeterminada, onClose, onSuccess }: { grupoId: number; tab: string; actividad?: ActividadAula; sesiones: SesionClaseItem[]; permiteSesion: boolean; sesionPredeterminada: number | null; onClose: () => void; onSuccess: () => void }) {
  const [sesionClaseId, setSesionClaseId] = useState<number | null>(
    () => actividad ? actividad.sesion_clase_id : sesionPredeterminada,
  )
  const [tipo, setTipo] = useState<TipoActividad>(actividad?.tipo ?? (tab === 'tareas' ? 'tarea' : tab === 'reuniones' ? 'reunion' : 'material'))
  const [titulo, setTitulo] = useState(actividad?.titulo ?? '')
  const [descripcion, setDescripcion] = useState(actividad?.descripcion ?? '')
  const [url, setUrl] = useState(actividad?.reunion_enlace ?? actividad?.url ?? '')
  const [momento, setMomento] = useState((actividad?.reunion_inicio ?? actividad?.fecha_entrega ?? '').replace(' ', 'T').slice(0, 16))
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
          url: tipo !== 'reunion' ? url || null : null,
          enlace: tipo === 'reunion' ? url : null,
          fecha_inicio: tipo === 'reunion' ? momento : null,
          fecha_entrega: tipo === 'tarea' ? momento || null : null,
        })
      }
      const datos = new FormData()
      datos.set('grupo_id', String(grupoId))
      datos.set('tipo', tipo)
      datos.set('titulo', titulo)
      if (permiteSesion && sesionClaseId !== null) datos.set('sesion_clase_id', String(sesionClaseId))
      if (descripcion) datos.set('descripcion', descripcion)
      if (url) datos.set(tipo === 'reunion' ? 'enlace' : 'url', url)
      if (momento) datos.set(tipo === 'reunion' ? 'fecha_inicio' : 'fecha_entrega', momento)
      if (archivo) datos.set('archivo', archivo)
      return aulaVirtualApi.crear(datos)
    },
    onSuccess,
  })

  return (
    <Modal open title={actividad ? 'Editar publicación' : tipo === 'tarea' ? 'Nueva tarea' : tipo === 'reunion' ? 'Nueva reunión' : 'Añadir material'} onClose={onClose}>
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
        {tab === 'materiales' && !actividad && <Select label="Tipo" value={tipo} onChange={(event) => setTipo(event.target.value as TipoActividad)} options={[{ value: 'material', label: 'Material' }, { value: 'silabo', label: 'Sílabo' }]} />}
        <Input label="Título" value={titulo} maxLength={150} required onChange={(event) => setTitulo(event.target.value)} />
        <Textarea label={tipo === 'tarea' ? 'Indicaciones' : 'Descripción'} rows={4} value={descripcion} onChange={(event) => setDescripcion(event.target.value)} />
        {tipo === 'tarea' && <Input label="Fecha y hora de entrega" type="datetime-local" value={momento} onChange={(event) => setMomento(event.target.value)} />}
        {tipo === 'reunion' && <Input label="Fecha y hora" type="datetime-local" required value={momento} onChange={(event) => setMomento(event.target.value)} />}
        {tipo !== 'tarea' && <Input label={tipo === 'reunion' ? 'Enlace de la reunión' : 'Enlace'} type="url" required={tipo === 'reunion'} value={url} onChange={(event) => setUrl(event.target.value)} />}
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

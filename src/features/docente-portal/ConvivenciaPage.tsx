import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, PencilSimple, Scales } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type { IncidenteConvivencia } from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['leves', 'reportar'] as const

const TIPOS = [
  { value: 'leve', label: 'Leve' },
  { value: 'grave', label: 'Grave' },
  { value: 'muy_grave', label: 'Muy grave' },
]

/** Convivencia: faltas leves las cierra el docente; la violencia se deriva. */
export function ConvivenciaPage() {
  const [params, setParams] = useSearchParams()
  const [pestana] = usePestanaDocente(PESTANAS, 'leves')
  const grupoSolicitado = Number(params.get('grupo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const asignaciones = grupos.data ?? []
  const grupoAnterior = asignaciones.find((item) => item.grupo_id === grupoSolicitado)
  const aulaId = Number(params.get('aula')) || grupoAnterior?.aula_id || 0
  const gruposPorAula = [...new Map(asignaciones.map((item) => [item.aula_id, item])).values()]
  const grupo =
    grupoAnterior?.aula_id === aulaId
      ? grupoAnterior
      : asignaciones.find((item) => item.aula_id === aulaId)
  const grupoId = grupo?.grupo_id ?? 0

  return (
    <QueryState queries={[grupos]}>
      <div>
        <PageHeader
          title="Convivencia"
          description={grupo ? grupo.aula : 'Selecciona la sección donde ocurrió el caso.'}
          action={
            gruposPorAula.length > 0 ? (
              <Select
                label="Sección"
                labelHidden
                value={grupo ? String(aulaId) : ''}
                onChange={(evento) => {
                  const siguiente = new URLSearchParams(params)
                  siguiente.delete('grupo')
                  if (evento.target.value) siguiente.set('aula', evento.target.value)
                  else siguiente.delete('aula')
                  setParams(siguiente)
                }}
                options={[
                  { value: '', label: 'Elige una sección' },
                  ...gruposPorAula.map((item) => ({
                    value: String(item.aula_id),
                    label: item.aula,
                  })),
                ]}
                containerClassName="w-full sm:w-64"
              />
            ) : undefined
          }
        />

        {!grupo ? (
          <EmptyState
            title={gruposPorAula.length === 0 ? 'Sin secciones asignadas' : 'Elige una sección'}
            description={
              gruposPorAula.length === 0
                ? 'No tienes secciones disponibles para gestionar convivencia.'
                : 'Los registros de convivencia se organizan por sección.'
            }
          />
        ) : (
          <>
            {pestana === 'leves' ? (
              <FaltasLeves key={aulaId} aulaId={aulaId} grupoId={grupoId} />
            ) : (
              <ReportarCaso key={aulaId} aulaId={aulaId} grupoId={grupoId} />
            )}
          </>
        )}
      </div>
    </QueryState>
  )
}

function FaltasLeves({ aulaId, grupoId }: { aulaId: number; grupoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [editor, setEditor] = useState<FaltaForm | null>(null)

  const incidentes = useQuery({
    queryKey: ['docente', 'convivencia', 'incidente', aulaId],
    queryFn: () => docenteApi.convivenciaListar({ aula_id: aulaId, categoria: 'incidente' }),
  })

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.convivenciaGuardar({
        id: editor?.id,
        aula_id: editor?.aula_id ?? aulaId,
        estudiante_id: Number(editor?.estudiante_id ?? 0),
        fecha: editor?.fecha ?? '',
        categoria: 'incidente',
        tipo: editor?.tipo ?? 'leve',
        descripcion: editor?.descripcion ?? '',
        decision_docente: editor?.decision_docente || null,
        estado: editor?.estado ?? 'abierto',
      }),
    onSuccess: () => {
      setEditor(null)
      setMensaje('Registro guardado correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'convivencia'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el registro.')),
  })

  const columnas: DataTableColumn<IncidenteConvivencia>[] = [
    { key: 'fecha', label: 'Fecha', render: (fila) => <span className="font-medium text-gray-900">{fila.fecha}</span> },
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => fila.nombre_completo,
    },
    { key: 'aula', label: 'Sección', render: (fila) => fila.aula },
    { key: 'tipo', label: 'Tipo', render: (fila) => <Badge>{fila.tipo}</Badge> },
    { key: 'descripcion', label: 'Descripción', render: (fila) => fila.descripcion },
    {
      key: 'decision',
      label: 'Decisión del docente',
      render: (fila) => fila.decision_docente ?? '—',
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => <Badge tone={fila.estado === 'cerrado' ? 'solid' : 'neutral'}>{fila.estado}</Badge>,
    },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        {mensaje ? (
          <span className="text-sm text-gray-700">{mensaje}</span>
        ) : (
          <span className="text-xs text-gray-600">
            Las faltas leves se cierran aquí con tu decisión; no pasan por Dirección.
          </span>
        )}
        <Button
          size="sm"
          disabled={aulaId === 0}
          onClick={() =>
            setEditor({
              aula_id: aulaId,
              estudiante_id: '',
              fecha: new Date().toISOString().slice(0, 10),
              tipo: 'leve',
              descripcion: '',
              decision_docente: '',
              estado: 'abierto',
            })
          }
        >
          <Plus size={16} />
          Registrar falta leve
        </Button>
      </div>

      <QueryState queries={[incidentes]}>
        <DataTable
          columns={columnas}
          rows={incidentes.data ?? []}
          rowKey={(fila) => String(fila.incidente_id)}
          loading={incidentes.isLoading}
          emptyTitle="Sin faltas leves registradas"
          emptyDescription="Todavía no has registrado incidencias disciplinarias en tus secciones."
          rowActions={(fila) => (
            <ActionButton
              label="Cerrar con decisión"
              onClick={() =>
                setEditor({
                  id: fila.incidente_id,
                  aula_id: fila.aula_id,
                  estudiante_id: String(fila.estudiante_id),
                  fecha: fila.fecha,
                  tipo: fila.tipo,
                  descripcion: fila.descripcion,
                  decision_docente: fila.decision_docente ?? '',
                  estado: 'cerrado',
                })
              }
            >
              <PencilSimple size={16} />
            </ActionButton>
          )}
        />
      </QueryState>

      <Modal
        open={editor !== null}
        title={editor?.id ? 'Cerrar falta leve' : 'Registrar falta leve'}
        onClose={() => setEditor(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancelar
            </Button>
            <Button size="sm" loading={guardar.isPending} onClick={() => guardar.mutate()}>
              Guardar
            </Button>
          </>
        }
      >
        {editor && (
          <FormularioFalta
            valor={editor}
            grupoId={grupoId}
            onChange={setEditor}
            mostrarEstudiante={editor.id === undefined}
          />
        )}
      </Modal>
    </div>
  )
}

interface FaltaForm {
  id?: number
  aula_id: number
  estudiante_id: string
  fecha: string
  tipo: string
  descripcion: string
  decision_docente: string
  estado: string
}

function FormularioFalta({
  valor,
  grupoId,
  onChange,
  mostrarEstudiante,
}: {
  valor: FaltaForm
  grupoId: number
  onChange: (valor: FaltaForm) => void
  mostrarEstudiante: boolean
}) {
  const roster = useQuery({
    queryKey: ['docente', 'roster', grupoId],
    queryFn: () => docenteApi.roster(grupoId),
    enabled: mostrarEstudiante && grupoId > 0,
  })

  return (
    <div className="grid gap-3">
      {mostrarEstudiante && (
        <Select
          label="Estudiante"
          value={valor.estudiante_id}
          onChange={(evento) => onChange({ ...valor, estudiante_id: evento.target.value })}
          options={[
            { value: '', label: 'Seleccione estudiante' },
            ...(roster.data?.estudiantes ?? []).map((estudiante) => ({
              value: String(estudiante.estudiante_id),
              label: estudiante.nombre_completo,
            })),
          ]}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Fecha"
          type="date"
          value={valor.fecha}
          onChange={(evento) => onChange({ ...valor, fecha: evento.target.value })}
        />
        <Select
          label="Tipo"
          value={valor.tipo}
          onChange={(evento) => onChange({ ...valor, tipo: evento.target.value })}
          options={TIPOS}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
        <textarea
          rows={3}
          className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
          value={valor.descripcion}
          onChange={(evento) => onChange({ ...valor, descripcion: evento.target.value })}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Decisión del docente</label>
        <textarea
          rows={2}
          className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
          value={valor.decision_docente}
          onChange={(evento) => onChange({ ...valor, decision_docente: evento.target.value })}
        />
      </div>
      <Select
        label="Estado"
        value={valor.estado}
        onChange={(evento) => onChange({ ...valor, estado: evento.target.value })}
        options={[
          { value: 'abierto', label: 'Abierto' },
          { value: 'cerrado', label: 'Cerrado' },
        ]}
      />
    </div>
  )
}

function ReportarCaso({ aulaId, grupoId }: { aulaId: number; grupoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [reportando, setReportando] = useState<CasoForm | null>(null)
  const [derivando, setDerivando] = useState<IncidenteConvivencia | null>(null)
  const [destino, setDestino] = useState('Direccion')
  const [motivo, setMotivo] = useState('')

  const casos = useQuery({
    queryKey: ['docente', 'convivencia', 'violencia_escolar', aulaId],
    queryFn: () =>
      docenteApi.convivenciaListar({
        aula_id: aulaId,
        categoria: 'violencia_escolar',
      }),
  })

  const reportar = useMutation({
    mutationFn: () =>
      docenteApi.convivenciaGuardar({
        aula_id: reportando?.aula_id ?? aulaId,
        estudiante_id: Number(reportando?.estudiante_id ?? 0),
        fecha: reportando?.fecha ?? '',
        categoria: 'violencia_escolar',
        tipo: reportando?.tipo ?? 'grave',
        descripcion: reportando?.descripcion ?? '',
        lugar: reportando?.lugar || null,
      }),
    onSuccess: () => {
      setReportando(null)
      setMensaje('Caso reportado. Debes derivarlo a Dirección para el Libro de Incidencias.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'convivencia'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo reportar el caso.')),
  })

  const derivar = useMutation({
    mutationFn: () =>
      docenteApi.convivenciaDerivar(derivando?.incidente_id ?? 0, destino, motivo),
    onSuccess: () => {
      setDerivando(null)
      setMotivo('')
      setMensaje('Caso derivado a Dirección. Registrado en el Libro de Incidencias.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'convivencia'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo derivar el caso.')),
  })

  const columnas: DataTableColumn<IncidenteConvivencia>[] = [
    { key: 'fecha', label: 'Fecha', render: (fila) => <span className="font-medium text-gray-900">{fila.fecha}</span> },
    { key: 'nombre', label: 'Estudiante', render: (fila) => fila.nombre_completo },
    { key: 'aula', label: 'Sección', render: (fila) => fila.aula },
    { key: 'tipo', label: 'Tipo', render: (fila) => <Badge>{fila.tipo}</Badge> },
    { key: 'descripcion', label: 'Descripción', render: (fila) => fila.descripcion },
    { key: 'lugar', label: 'Lugar', render: (fila) => fila.lugar ?? '—' },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => (
        <Badge tone={fila.estado === 'derivado' ? 'solid' : 'neutral'}>
          {fila.estado === 'derivado'
            ? `Derivado a ${fila.derivado_a ?? 'Dirección'}`
            : fila.estado}
        </Badge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acción',
      render: (fila) =>
        fila.estado === 'derivado' ? (
          <span className="text-xs text-gray-600">En manos de Dirección</span>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => setDerivando(fila)}>
            Derivar
          </Button>
        ),
    },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        {mensaje ? (
          <span className="text-sm text-gray-700">{mensaje}</span>
        ) : (
          <span className="max-w-prose text-xs text-gray-600">
            La violencia escolar no la cierra el docente: requiere derivación a Dirección o al Comité
            para el Libro de Incidencias y SíseVe.
          </span>
        )}
        <Button
          size="sm"
          disabled={aulaId === 0}
          onClick={() =>
            setReportando({
              aula_id: aulaId,
              estudiante_id: '',
              fecha: new Date().toISOString().slice(0, 10),
              tipo: 'grave',
              descripcion: '',
              lugar: '',
            })
          }
        >
          <Plus size={16} />
          Reportar caso
        </Button>
      </div>

      <QueryState queries={[casos]}>
        <DataTable
          columns={columnas}
          rows={casos.data ?? []}
          rowKey={(fila) => String(fila.incidente_id)}
          loading={casos.isLoading}
          emptyTitle="Sin casos de violencia escolar"
          emptyDescription="No hay casos reportados en tus secciones."
        />
      </QueryState>

      <Modal
        open={reportando !== null}
        title="Reportar caso"
        onClose={() => setReportando(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReportando(null)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              loading={reportar.isPending}
              disabled={!reportando?.estudiante_id || !reportando?.descripcion.trim()}
              onClick={() => reportar.mutate()}
            >
              Reportar
            </Button>
          </>
        }
      >
        {reportando && (
          <CasoForm valor={reportando} grupoId={grupoId} onChange={setReportando} />
        )}
      </Modal>

      <Modal
        open={derivando !== null}
        title="Derivar caso a Dirección"
        onClose={() => setDerivando(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDerivando(null)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              loading={derivar.isPending}
              disabled={motivo.trim().length === 0}
              onClick={() => derivar.mutate()}
            >
              Derivar caso
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <p className="max-w-prose text-sm text-gray-700">
            {derivando?.nombre_completo} · {derivando?.fecha}. La derivación queda registrada y el caso
            pasa a manos de Dirección.
          </p>
          <Select
            label="Destino"
            value={destino}
            onChange={(evento) => setDestino(evento.target.value)}
            options={[
              { value: 'Direccion', label: 'Dirección' },
              { value: 'Comite', label: 'Comité de Convivencia' },
              { value: 'Defensoria', label: 'Defensoría Escolar' },
            ]}
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Motivo</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
              value={motivo}
              onChange={(evento) => setMotivo(evento.target.value)}
            />
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
            <Scales size={16} className="mt-0.5 text-gray-700" />
            <p className="text-xs text-gray-700">
              Esta acción es definitiva: el caso no vuelve al docente después de derivarse.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}

interface CasoForm {
  aula_id: number
  estudiante_id: string
  fecha: string
  tipo: string
  descripcion: string
  lugar: string
}

function CasoForm({
  valor,
  grupoId,
  onChange,
}: {
  valor: CasoForm
  grupoId: number
  onChange: (valor: CasoForm) => void
}) {
  const roster = useQuery({
    queryKey: ['docente', 'roster', grupoId],
    queryFn: () => docenteApi.roster(grupoId),
    enabled: grupoId > 0,
  })

  return (
    <div className="grid gap-3">
      <Select
        label="Estudiante"
        value={valor.estudiante_id}
        onChange={(evento) => onChange({ ...valor, estudiante_id: evento.target.value })}
        options={[
          { value: '', label: 'Seleccione estudiante' },
          ...(roster.data?.estudiantes ?? []).map((estudiante) => ({
            value: String(estudiante.estudiante_id),
            label: estudiante.nombre_completo,
          })),
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Fecha"
          type="date"
          value={valor.fecha}
          onChange={(evento) => onChange({ ...valor, fecha: evento.target.value })}
        />
        <Select
          label="Tipo"
          value={valor.tipo}
          onChange={(evento) => onChange({ ...valor, tipo: evento.target.value })}
          options={TIPOS.filter((tipo) => tipo.value !== 'leve')}
        />
      </div>
      <Input
        label="Lugar"
        value={valor.lugar}
        onChange={(evento) => onChange({ ...valor, lugar: evento.target.value })}
      />
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
        <textarea
          rows={4}
          className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
          value={valor.descripcion}
          onChange={(evento) => onChange({ ...valor, descripcion: evento.target.value })}
        />
      </div>
      <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
        <Scales size={16} className="mt-0.5 text-gray-700" />
        <p className="text-xs text-gray-700">
          Al reportar, el caso queda como <strong>pendiente de derivación</strong> hasta que pase a
          Dirección o al Comité.
        </p>
      </div>
    </div>
  )
}

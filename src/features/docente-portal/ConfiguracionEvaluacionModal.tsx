import { useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Eye, PencilSimple, Plus, Trash, X } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type { AjusteProgramacionCompetencia } from '@/features/shared/api'
import { generarAbreviaturaCriterio } from './abreviaturaCriterio'
import { SelectorCompetencias } from './SelectorCompetencias'

type TipoNodo = 'capacidad' | 'desempeno' | 'instrumento'

interface NuevoNodo {
  tipo: TipoNodo
  padreId: number
  nombre: string
  abreviatura: string
  peso: string
}

interface EdicionNodo {
  tipo: TipoNodo
  id: number
  padreId: number
  nombre: string
  abreviatura: string
  peso: string
}

type AccionAjuste =
  | {
      tipo: 'capacidad_guardar'
      payload: {
        id?: number
        grupo_id: number
        periodo_id: number
        competencia_id: number
        nombre: string
        abreviatura: string | null
        peso: number
      }
    }
  | {
      tipo: 'capacidad_eliminar'
      payload: { id: number; grupo_id: number; periodo_id: number }
    }
  | {
      tipo: 'desempeno_guardar'
      payload: {
        id?: number
        grupo_id: number
        periodo_id: number
        capacidad_id: number
        nombre: string
        abreviatura: string | null
        peso: number
      }
    }
  | {
      tipo: 'desempeno_eliminar'
      payload: { id: number; grupo_id: number; periodo_id: number }
    }
  | {
      tipo: 'instrumento_guardar'
      payload: {
        id?: number
        grupo_id: number
        periodo_id: number
        desempeno_id: number
        nombre: string
        abreviatura: string | null
        peso: number
      }
    }
  | {
      tipo: 'instrumento_eliminar'
      payload: { id: number; grupo_id: number; periodo_id: number }
    }

interface ConfiguracionEvaluacionModalProps {
  grupoId: number
  periodoId: number
  onClose: () => void
}

function formatearPeso(valor: number): string {
  return Number.isInteger(valor) ? String(valor) : String(Number(valor.toFixed(2)))
}

function normalizarPeso(texto: string): number | null {
  const limpio = texto.trim()
  if (limpio === '') return 1
  const valor = Number(limpio)
  if (!Number.isFinite(valor) || valor < 0 || valor > 999.99) return null
  return Math.round(valor * 100) / 100
}

function normalizarAbreviatura(texto: string): string | null {
  const limpio = texto.trim()
  return limpio === '' ? null : limpio
}

function nivelDeTipo(tipo: TipoNodo): number {
  if (tipo === 'capacidad') return 0
  if (tipo === 'desempeno') return 1
  return 2
}

function etiquetaDeTipo(tipo: TipoNodo): string {
  if (tipo === 'capacidad') return 'Capacidad'
  if (tipo === 'desempeno') return 'Desempeño'
  return 'Instrumento'
}

/** Líneas verticales continuas que marcan cada nivel de la jerarquía. */
function GuiasJerarquia({ nivel }: { nivel: number }) {
  if (nivel <= 0) return null
  return (
    <>
      {Array.from({ length: nivel }).map((_, indice) => (
        <span
          key={indice}
          className="w-4 shrink-0 border-l-2 border-gray-400"
          aria-hidden
        />
      ))}
    </>
  )
}

/** Botón compacto con icono; el texto de ayuda aparece al pasar el cursor. */
function BotonIcono({
  etiqueta,
  onClick,
  disabled = false,
  children,
}: {
  etiqueta: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      title={etiqueta}
      onClick={onClick}
      disabled={disabled}
      className="flex size-7 items-center justify-center rounded-md text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  )
}

/** Modal de configuración: criterios de calificación por competencia. */
export function ConfiguracionEvaluacionModal({
  grupoId,
  periodoId,
  onClose,
}: ConfiguracionEvaluacionModalProps) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [nuevoNodo, setNuevoNodo] = useState<NuevoNodo | null>(null)
  const [edicionNodo, setEdicionNodo] = useState<EdicionNodo | null>(null)
  const [mostrarSelector, setMostrarSelector] = useState(false)
  const [nodoAEliminar, setNodoAEliminar] = useState<{
    tipo: TipoNodo
    id: number
    nombre: string
  } | null>(null)

  const ajustes = useQuery({
    queryKey: ['docente', 'evaluacion-ajustes', grupoId, periodoId],
    queryFn: () => docenteApi.evaluacionAjustes(grupoId, periodoId),
  })

  async function invalidarConsultas() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-ajustes'] }),
      queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] }),
    ])
  }

  const accionMutation = useMutation<unknown, Error, AccionAjuste>({
    mutationFn: (accion): Promise<unknown> => {
      switch (accion.tipo) {
        case 'capacidad_guardar':
          return docenteApi.evaluacionCapacidadGuardar(accion.payload)
        case 'capacidad_eliminar':
          return docenteApi.evaluacionCapacidadEliminar(accion.payload)
        case 'desempeno_guardar':
          return docenteApi.evaluacionDesempenoGuardar(accion.payload)
        case 'desempeno_eliminar':
          return docenteApi.evaluacionDesempenoEliminar(accion.payload)
        case 'instrumento_guardar':
          return docenteApi.evaluacionInstrumentoGuardar(accion.payload)
        case 'instrumento_eliminar':
          return docenteApi.evaluacionInstrumentoEliminar(accion.payload)
      }
    },
    onSuccess: async (_resultado, accion) => {
      setNuevoNodo(null)
      setEdicionNodo(null)
      setNodoAEliminar(null)
      setMensaje(accion.tipo.endsWith('_eliminar') ? 'Eliminado.' : 'Guardado.')
      await invalidarConsultas()
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el cambio.')),
  })

  function abrirNuevoNodo(tipo: TipoNodo, padreId: number) {
    setEdicionNodo(null)
    setNuevoNodo({ tipo, padreId, nombre: '', abreviatura: '', peso: '1' })
    setMensaje('')
  }

  function abrirEdicionNodo(
    tipo: TipoNodo,
    id: number,
    padreId: number,
    nombre: string,
    abreviatura: string | null,
    peso: number,
  ) {
    setNuevoNodo(null)
    setEdicionNodo({
      tipo,
      id,
      padreId,
      nombre,
      abreviatura: abreviatura ?? '',
      peso: formatearPeso(peso),
    })
    setMensaje('')
  }

  function guardarCriterio(
    tipo: TipoNodo,
    id: number | undefined,
    padreId: number,
    nombreTexto: string,
    abreviaturaTexto: string,
    pesoTexto: string,
  ) {
    const nombre = nombreTexto.trim()
    if (!nombre) {
      setMensaje('Ingresa un nombre.')
      return
    }

    const peso = normalizarPeso(pesoTexto)
    if (peso === null) {
      setMensaje('El peso debe ser un número entre 0 y 999.99.')
      return
    }

    const abreviatura = normalizarAbreviatura(abreviaturaTexto)
    const base = { id, grupo_id: grupoId, periodo_id: periodoId, nombre, abreviatura, peso }

    if (tipo === 'capacidad') {
      accionMutation.mutate({
        tipo: 'capacidad_guardar',
        payload: { ...base, competencia_id: padreId },
      })
      return
    }

    if (tipo === 'desempeno') {
      accionMutation.mutate({
        tipo: 'desempeno_guardar',
        payload: { ...base, capacidad_id: padreId },
      })
      return
    }

    accionMutation.mutate({
      tipo: 'instrumento_guardar',
      payload: { ...base, desempeno_id: padreId },
    })
  }

  function guardarNodoNuevo() {
    if (!nuevoNodo) return
    guardarCriterio(
      nuevoNodo.tipo,
      undefined,
      nuevoNodo.padreId,
      nuevoNodo.nombre,
      nuevoNodo.abreviatura,
      nuevoNodo.peso,
    )
  }

  function guardarNodoEditado() {
    if (!edicionNodo) return
    guardarCriterio(
      edicionNodo.tipo,
      edicionNodo.id,
      edicionNodo.padreId,
      edicionNodo.nombre,
      edicionNodo.abreviatura,
      edicionNodo.peso,
    )
  }

  function solicitarEliminarNodo(tipo: TipoNodo, id: number, nombre: string) {
    accionMutation.reset()
    setNodoAEliminar({ tipo, id, nombre })
  }

  function confirmarEliminarNodo() {
    if (!nodoAEliminar) return
    const { tipo, id } = nodoAEliminar

    if (tipo === 'capacidad') {
      accionMutation.mutate({
        tipo: 'capacidad_eliminar',
        payload: { id, grupo_id: grupoId, periodo_id: periodoId },
      })
      return
    }

    if (tipo === 'desempeno') {
      accionMutation.mutate({
        tipo: 'desempeno_eliminar',
        payload: { id, grupo_id: grupoId, periodo_id: periodoId },
      })
      return
    }

    accionMutation.mutate({
      tipo: 'instrumento_eliminar',
      payload: { id, grupo_id: grupoId, periodo_id: periodoId },
    })
  }

  function renderFilaCriterio({
    tipo,
    id,
    padreId,
    nombre,
    abreviatura,
    peso,
    nivel,
  }: {
    tipo: TipoNodo
    id: number
    padreId: number
    nombre: string
    abreviatura: string | null
    peso: number
    nivel: number
  }) {
    const editando = edicionNodo?.tipo === tipo && edicionNodo.id === id

    if (editando && edicionNodo) {
      return (
        <div key={`${tipo}-${id}`} className="py-0.5">
          <FormularioCriterio
            nombre={edicionNodo.nombre}
            abreviatura={edicionNodo.abreviatura}
            peso={edicionNodo.peso}
            placeholder="Nombre del criterio"
            nivel={nivel}
            onNombre={(valor) => setEdicionNodo({ ...edicionNodo, nombre: valor })}
            onAbreviatura={(valor) => setEdicionNodo({ ...edicionNodo, abreviatura: valor })}
            onPeso={(valor) => setEdicionNodo({ ...edicionNodo, peso: valor })}
            onGuardar={guardarNodoEditado}
            onCancelar={() => setEdicionNodo(null)}
            guardando={accionMutation.isPending}
          />
        </div>
      )
    }

    const tipoHijo: TipoNodo | null =
      tipo === 'capacidad' ? 'desempeno' : tipo === 'desempeno' ? 'instrumento' : null

    return (
      <div key={`${tipo}-${id}`} className="flex min-w-0 items-stretch gap-3">
        <div className="flex min-w-0 flex-1 items-stretch">
          <GuiasJerarquia nivel={nivel} />
          <div className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pl-2">
            <span
              className={`min-w-0 truncate text-sm text-gray-900 ${
                tipo === 'capacidad'
                  ? 'font-semibold'
                  : tipo === 'desempeno'
                    ? 'font-medium'
                    : 'font-normal'
              }`}
            >
              {nombre}
            </span>
            <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700">
              {etiquetaDeTipo(tipo)}
            </span>
          </div>
        </div>
        <span
          className="flex w-24 shrink-0 items-center justify-end py-1.5 text-right text-xs font-semibold text-gray-700"
          title="Abreviatura"
        >
          {abreviatura?.trim() || generarAbreviaturaCriterio(nombre)}
        </span>
        <span
          className="flex w-20 shrink-0 items-center justify-end py-1.5 text-right text-xs tabular-nums text-gray-700"
          title="Peso"
        >
          {formatearPeso(peso)}
        </span>
        <span className="flex w-20 shrink-0 items-center justify-end gap-0.5 py-1.5">
          {tipoHijo ? (
            <ActionButton
              label={tipoHijo === 'desempeno' ? 'Agregar desempeño' : 'Agregar instrumento'}
              onClick={() => abrirNuevoNodo(tipoHijo, id)}
            >
              <Plus size={13} />
            </ActionButton>
          ) : (
            <span className="size-6" aria-hidden />
          )}
          <ActionButton
            label="Editar"
            onClick={() => abrirEdicionNodo(tipo, id, padreId, nombre, abreviatura, peso)}
          >
            <PencilSimple size={13} />
          </ActionButton>
          <ActionButton
            label="Eliminar"
            onClick={() => solicitarEliminarNodo(tipo, id, nombre)}
          >
            <Trash size={13} />
          </ActionButton>
        </span>
      </div>
    )
  }

  function renderNuevoNodoForm(tipo: TipoNodo, padreId: number, placeholder: string) {
    if (!nuevoNodo || nuevoNodo.tipo !== tipo || nuevoNodo.padreId !== padreId) return null

    return (
      <div key={`nuevo-${tipo}-${padreId}`} className="py-0.5">
        <FormularioCriterio
          nombre={nuevoNodo.nombre}
          abreviatura={nuevoNodo.abreviatura}
          peso={nuevoNodo.peso}
          placeholder={placeholder}
          nivel={nivelDeTipo(tipo)}
          onNombre={(valor) => setNuevoNodo({ ...nuevoNodo, nombre: valor })}
          onAbreviatura={(valor) => setNuevoNodo({ ...nuevoNodo, abreviatura: valor })}
          onPeso={(valor) => setNuevoNodo({ ...nuevoNodo, peso: valor })}
          onGuardar={guardarNodoNuevo}
          onCancelar={() => setNuevoNodo(null)}
          guardando={accionMutation.isPending}
        />
      </div>
    )
  }

  function renderCompetencia(programacion: AjusteProgramacionCompetencia) {
    const filas: ReactNode[] = []

    filas.push(
      renderNuevoNodoForm('capacidad', programacion.competencia_id, 'Nombre de la capacidad'),
    )

    for (const capacidad of programacion.capacidades) {
      filas.push(
        renderFilaCriterio({
          tipo: 'capacidad',
          id: capacidad.capacidad_id,
          padreId: programacion.competencia_id,
          nombre: capacidad.nombre,
          abreviatura: capacidad.abreviatura,
          peso: capacidad.peso,
          nivel: 0,
        }),
      )
      filas.push(
        renderNuevoNodoForm('desempeno', capacidad.capacidad_id, 'Nombre del desempeño'),
      )

      for (const desempeno of capacidad.desempenos) {
        filas.push(
          renderFilaCriterio({
            tipo: 'desempeno',
            id: desempeno.desempeno_id,
            padreId: capacidad.capacidad_id,
            nombre: desempeno.nombre,
            abreviatura: desempeno.abreviatura,
            peso: desempeno.peso,
            nivel: 1,
          }),
        )
        filas.push(
          renderNuevoNodoForm(
            'instrumento',
            desempeno.desempeno_id,
            'Nombre del instrumento',
          ),
        )

        for (const instrumento of desempeno.instrumentos) {
          filas.push(
            renderFilaCriterio({
              tipo: 'instrumento',
              id: instrumento.instrumento_id,
              padreId: desempeno.desempeno_id,
              nombre: instrumento.nombre,
              abreviatura: instrumento.abreviatura,
              peso: instrumento.peso,
              nivel: 2,
            }),
          )
        }
      }
    }

    return (
      <article
        key={programacion.programacion_competencia_id}
        className="grid gap-2 rounded-lg border border-line-soft p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-gray-900">{programacion.nombre}</h4>
          <ActionButton
            label="Agregar capacidad"
            onClick={() => abrirNuevoNodo('capacidad', programacion.competencia_id)}
          >
            <Plus size={13} />
          </ActionButton>
        </div>

        <div className="grid">
          <div className="mb-1 flex items-center gap-3 border-b border-gray-200 pb-2 text-xs font-semibold text-gray-700">
            <span className="min-w-0 flex-1">Criterio de calificación</span>
            <span className="w-24 shrink-0 text-right">Abrev.</span>
            <span className="w-20 shrink-0 text-right">Peso</span>
            <span className="w-20 shrink-0 text-right">Acciones</span>
          </div>
          {filas}
        </div>
      </article>
    )
  }

  const programaciones = ajustes.data?.programaciones ?? []
  const competenciasSeleccionadas = programaciones.filter(
    (programacion) => programacion.seleccionada,
  )
  const curricularesSeleccionadas = competenciasSeleccionadas.filter(
    (programacion) => !programacion.es_transversal,
  )
  const transversalesSeleccionadas = competenciasSeleccionadas.filter(
    (programacion) => programacion.es_transversal,
  )

  return (
    <>
      <Modal
        open
        title="Configuración de evaluación"
        onClose={onClose}
        size="xl"
        footer={
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        }
      >
        <div className="grid gap-3">
          {mensaje && (
            <p role="status" className="text-xs text-gray-700">
              {mensaje}
            </p>
          )}
          <QueryState queries={[ajustes]}>
          {programaciones.length === 0 ? (
            <EmptyState title="Sin competencias disponibles" />
          ) : (
            <>
              {competenciasSeleccionadas.length === 0 || mostrarSelector ? (
                <SelectorCompetencias
                  grupoId={grupoId}
                  periodoId={periodoId}
                  programaciones={programaciones}
                  textoBoton="Guardar competencias"
                  onSaved={(aviso) => {
                    setMensaje(aviso)
                    setMostrarSelector(false)
                  }}
                />
              ) : (
                <section className="flex items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-1">
                  <p className="min-w-0 truncate text-xs text-gray-700">
                    <span className="font-semibold text-gray-900">Competencias del bimestre:</span>{' '}
                    {competenciasSeleccionadas.length === 1
                      ? '1 seleccionada'
                      : `${competenciasSeleccionadas.length} seleccionadas`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setMostrarSelector(true)}
                    title="Ver competencias del bimestre"
                    className="flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
                  >
                    <Eye size={14} />
                    Ver
                  </button>
                </section>
              )}
              {competenciasSeleccionadas.length === 0 ? (
                <p className="text-xs text-gray-700">
                  Selecciona y guarda al menos una competencia para configurar sus criterios de
                  calificación.
                </p>
              ) : (
                <>
                  {curricularesSeleccionadas.length > 0 && (
                    <section className="grid gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Competencias curriculares
                      </h3>
                      {curricularesSeleccionadas.map((programacion) =>
                        renderCompetencia(programacion),
                      )}
                    </section>
                  )}
                  {transversalesSeleccionadas.length > 0 && (
                    <section className="grid gap-2 rounded-md border border-gray-200 bg-gray-50 p-2.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Competencias transversales
                      </h3>
                      {transversalesSeleccionadas.map((programacion) =>
                        renderCompetencia(programacion),
                      )}
                    </section>
                  )}
                </>
              )}
            </>
          )}
          </QueryState>
        </div>
      </Modal>
      <ConfirmDialog
        open={nodoAEliminar !== null}
        title="Eliminar criterio"
        message={`¿Seguro que quieres eliminar "${nodoAEliminar?.nombre ?? ''}"?`}
        confirmLabel="Eliminar"
        loading={accionMutation.isPending}
        error={accionMutation.error}
        onConfirm={confirmarEliminarNodo}
        onCancel={() => {
          if (accionMutation.isPending) return
          setNodoAEliminar(null)
          accionMutation.reset()
        }}
      />
    </>
  )
}

function FormularioCriterio({
  nombre,
  abreviatura,
  peso,
  placeholder,
  nivel,
  onNombre,
  onAbreviatura,
  onPeso,
  onGuardar,
  onCancelar,
  guardando,
}: {
  nombre: string
  abreviatura: string
  peso: string
  placeholder: string
  nivel: number
  onNombre: (valor: string) => void
  onAbreviatura: (valor: string) => void
  onPeso: (valor: string) => void
  onGuardar: () => void
  onCancelar: () => void
  guardando: boolean
}) {
  function alPresionarEnter(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'Enter') {
      evento.preventDefault()
      onGuardar()
    }
  }

  return (
    <div className="flex min-w-0 items-stretch gap-3">
      <div className="flex min-w-0 flex-1 items-stretch">
        <GuiasJerarquia nivel={nivel} />
        <div className="flex min-w-0 flex-1 items-center py-1 pl-2">
          <Input
            label="Criterio de calificación"
            labelHidden
            value={nombre}
            onChange={(evento) => onNombre(evento.target.value)}
            placeholder={placeholder}
            title="Criterio de calificación"
            maxLength={255}
            onKeyDown={alPresionarEnter}
          />
        </div>
      </div>
      <div className="flex w-24 shrink-0 items-center py-1">
        <Input
          label="Abreviatura"
          labelHidden
          value={abreviatura}
          onChange={(evento) => onAbreviatura(evento.target.value)}
          placeholder="Abrev."
          title="Abreviatura"
          maxLength={20}
          onKeyDown={alPresionarEnter}
        />
      </div>
      <div className="flex w-20 shrink-0 items-center py-1">
        <Input
          label="Peso"
          labelHidden
          type="number"
          min={0}
          max={999.99}
          step={0.01}
          value={peso}
          onChange={(evento) => onPeso(evento.target.value)}
          placeholder="Peso"
          title="Peso"
          onKeyDown={alPresionarEnter}
        />
      </div>
      <span className="flex w-20 shrink-0 items-center justify-end gap-0.5 py-1">
        <BotonIcono etiqueta="Guardar" onClick={onGuardar} disabled={guardando}>
          <Check size={15} weight="bold" />
        </BotonIcono>
        <BotonIcono etiqueta="Cancelar" onClick={onCancelar} disabled={guardando}>
          <X size={15} />
        </BotonIcono>
      </span>
    </div>
  )
}

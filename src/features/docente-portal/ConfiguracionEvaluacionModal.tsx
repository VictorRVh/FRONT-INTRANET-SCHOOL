import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type { AjusteProgramacionCompetencia } from '@/features/shared/api'

type TipoNodo = 'capacidad' | 'desempeno' | 'instrumento'

interface NuevoNodo {
  tipo: TipoNodo
  padreId: number
  nombre: string
}

interface EdicionNodo {
  tipo: TipoNodo
  id: number
  padreId: number
  nombre: string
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

/** Modal mínimo para administrar capacidades, desempeños e instrumentos. */
export function ConfiguracionEvaluacionModal({
  grupoId,
  periodoId,
  onClose,
}: ConfiguracionEvaluacionModalProps) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [nuevoNodo, setNuevoNodo] = useState<NuevoNodo | null>(null)
  const [edicionNodo, setEdicionNodo] = useState<EdicionNodo | null>(null)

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
      setMensaje(accion.tipo.endsWith('_eliminar') ? 'Eliminado.' : 'Guardado.')
      await invalidarConsultas()
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el cambio.')),
  })

  function abrirNuevoNodo(tipo: TipoNodo, padreId: number) {
    setEdicionNodo(null)
    setNuevoNodo({ tipo, padreId, nombre: '' })
    setMensaje('')
  }

  function abrirEdicionNodo(tipo: TipoNodo, id: number, padreId: number, nombre: string) {
    setNuevoNodo(null)
    setEdicionNodo({ tipo, id, padreId, nombre })
    setMensaje('')
  }

  function guardarNodoNuevo() {
    if (!nuevoNodo) return
    const nombre = nuevoNodo.nombre.trim()
    if (!nombre) {
      setMensaje('Ingresa un nombre.')
      return
    }

    if (nuevoNodo.tipo === 'capacidad') {
      accionMutation.mutate({
        tipo: 'capacidad_guardar',
        payload: {
          grupo_id: grupoId,
          periodo_id: periodoId,
          competencia_id: nuevoNodo.padreId,
          nombre,
        },
      })
      return
    }

    if (nuevoNodo.tipo === 'desempeno') {
      accionMutation.mutate({
        tipo: 'desempeno_guardar',
        payload: {
          grupo_id: grupoId,
          periodo_id: periodoId,
          capacidad_id: nuevoNodo.padreId,
          nombre,
        },
      })
      return
    }

    accionMutation.mutate({
      tipo: 'instrumento_guardar',
      payload: {
        grupo_id: grupoId,
        periodo_id: periodoId,
        desempeno_id: nuevoNodo.padreId,
        nombre,
      },
    })
  }

  function guardarNodoEditado() {
    if (!edicionNodo) return
    const nombre = edicionNodo.nombre.trim()
    if (!nombre) {
      setMensaje('Ingresa un nombre.')
      return
    }

    if (edicionNodo.tipo === 'capacidad') {
      accionMutation.mutate({
        tipo: 'capacidad_guardar',
        payload: {
          id: edicionNodo.id,
          grupo_id: grupoId,
          periodo_id: periodoId,
          competencia_id: edicionNodo.padreId,
          nombre,
        },
      })
      return
    }

    if (edicionNodo.tipo === 'desempeno') {
      accionMutation.mutate({
        tipo: 'desempeno_guardar',
        payload: {
          id: edicionNodo.id,
          grupo_id: grupoId,
          periodo_id: periodoId,
          capacidad_id: edicionNodo.padreId,
          nombre,
        },
      })
      return
    }

    accionMutation.mutate({
      tipo: 'instrumento_guardar',
      payload: {
        id: edicionNodo.id,
        grupo_id: grupoId,
        periodo_id: periodoId,
        desempeno_id: edicionNodo.padreId,
        nombre,
      },
    })
  }

  function eliminarNodo(tipo: TipoNodo, id: number, nombre: string) {
    if (!window.confirm(`¿Eliminar "${nombre}"?`)) return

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

  function renderNodoHeader(
    tipo: TipoNodo,
    id: number,
    padreId: number,
    nombre: string,
  ) {
    const editando = edicionNodo?.tipo === tipo && edicionNodo.id === id

    if (editando && edicionNodo) {
      return (
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="min-w-36 flex-1">
            <Input
              label="Nombre"
              labelHidden
              value={edicionNodo.nombre}
              onChange={(evento) =>
                setEdicionNodo({ ...edicionNodo, nombre: evento.target.value })
              }
              maxLength={255}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter') {
                  evento.preventDefault()
                  guardarNodoEditado()
                }
              }}
            />
          </div>
          <Button
            size="sm"
            onClick={guardarNodoEditado}
            loading={accionMutation.isPending}
          >
            Guardar
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setEdicionNodo(null)}
            disabled={accionMutation.isPending}
          >
            Cancelar
          </Button>
        </div>
      )
    }

    return (
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-gray-900">{nombre}</span>
        <span className="flex shrink-0 items-center gap-0.5">
          <ActionButton
            label="Editar"
            onClick={() => abrirEdicionNodo(tipo, id, padreId, nombre)}
          >
            <PencilSimple size={13} />
          </ActionButton>
          <ActionButton label="Eliminar" onClick={() => eliminarNodo(tipo, id, nombre)}>
            <Trash size={13} />
          </ActionButton>
        </span>
      </div>
    )
  }

  function renderNuevoNodoForm(tipo: TipoNodo, padreId: number, placeholder: string) {
    if (!nuevoNodo || nuevoNodo.tipo !== tipo || nuevoNodo.padreId !== padreId) return null

    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-40 flex-1">
          <Input
            label="Nombre"
            labelHidden
            value={nuevoNodo.nombre}
            onChange={(evento) => setNuevoNodo({ ...nuevoNodo, nombre: evento.target.value })}
            placeholder={placeholder}
            maxLength={255}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter') {
                evento.preventDefault()
                guardarNodoNuevo()
              }
            }}
          />
        </div>
        <Button size="sm" onClick={guardarNodoNuevo} loading={accionMutation.isPending}>
          Guardar
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setNuevoNodo(null)}
          disabled={accionMutation.isPending}
        >
          Cancelar
        </Button>
      </div>
    )
  }

  function renderCompetencia(programacion: AjusteProgramacionCompetencia) {
    return (
      <article
        key={programacion.programacion_competencia_id}
        className="grid gap-2 rounded-lg border border-line-soft p-3"
      >
        <h4 className="text-sm font-semibold text-gray-900">{programacion.nombre}</h4>

        <div className="grid gap-2 border-l border-gray-200 pl-3">
          {programacion.capacidades.map((capacidad) => (
            <div key={capacidad.capacidad_id} className="grid gap-2">
              <div className="flex items-center gap-2">
                {renderNodoHeader(
                  'capacidad',
                  capacidad.capacidad_id,
                  programacion.competencia_id,
                  capacidad.nombre,
                )}
              </div>

              <div className="ml-2 grid gap-2 border-l border-gray-200 pl-3">
                {capacidad.desempenos.map((desempeno) => (
                  <div key={desempeno.desempeno_id} className="grid gap-2">
                    <div className="flex items-center gap-2">
                      {renderNodoHeader(
                        'desempeno',
                        desempeno.desempeno_id,
                        capacidad.capacidad_id,
                        desempeno.nombre,
                      )}
                    </div>

                    <div className="ml-2 grid gap-2 border-l border-gray-200 pl-3">
                      {desempeno.instrumentos.map((instrumento) => (
                        <div key={instrumento.instrumento_id} className="flex items-center gap-2">
                          {renderNodoHeader(
                            'instrumento',
                            instrumento.instrumento_id,
                            desempeno.desempeno_id,
                            instrumento.nombre,
                          )}
                        </div>
                      ))}

                      {nuevoNodo?.tipo === 'instrumento' &&
                      nuevoNodo.padreId === desempeno.desempeno_id ? (
                        renderNuevoNodoForm(
                          'instrumento',
                          desempeno.desempeno_id,
                          'Nombre del instrumento',
                        )
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            abrirNuevoNodo('instrumento', desempeno.desempeno_id)
                          }
                          className="justify-start"
                        >
                          <Plus size={12} />
                          Instrumento
                        </Button>
                      )}
                    </div>
                  </div>
                ))}

                {nuevoNodo?.tipo === 'desempeno' &&
                nuevoNodo.padreId === capacidad.capacidad_id ? (
                  renderNuevoNodoForm(
                    'desempeno',
                    capacidad.capacidad_id,
                    'Nombre del desempeño',
                  )
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => abrirNuevoNodo('desempeno', capacidad.capacidad_id)}
                    className="justify-start"
                  >
                    <Plus size={12} />
                    Desempeño
                  </Button>
                )}
              </div>
            </div>
          ))}

          {nuevoNodo?.tipo === 'capacidad' &&
          nuevoNodo.padreId === programacion.competencia_id ? (
            renderNuevoNodoForm(
              'capacidad',
              programacion.competencia_id,
              'Nombre de la capacidad',
            )
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => abrirNuevoNodo('capacidad', programacion.competencia_id)}
              className="justify-start"
            >
              <Plus size={12} />
              Capacidad
            </Button>
          )}
        </div>
      </article>
    )
  }

  return (
    <Modal
      open
      title="Configuración de evaluación"
      onClose={onClose}
      size="lg"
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
          {ajustes.data?.programaciones.length === 0 ? (
            <EmptyState title="Sin estructura de evaluación" />
          ) : (
            ajustes.data?.programaciones.map((programacion) => renderCompetencia(programacion))
          )}
        </QueryState>
      </div>
    </Modal>
  )
}

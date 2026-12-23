import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { fechaHoy, fetchAll } from '@/features/shared/api'
import {
  registrarMovimientoTrayectoria,
  registrarSituacionTrayectoria,
} from './api'
import type {
  AulaTrayectoria,
  CatalogoAccionTrayectoria,
  RegistrarMovimientoTrayectoriaPayload,
  RegistrarSituacionTrayectoriaPayload,
  TrayectoriaEstudiante,
} from './api'

interface AccionTrayectoriaModalProps {
  trayectoria: TrayectoriaEstudiante
  acciones: CatalogoAccionTrayectoria[]
  onClose: () => void
  onUpdated: (data: TrayectoriaEstudiante, mensaje: string) => void
  onReincorporar: () => void
}

type VariablesAccion =
  | { tipo: 'movimiento'; payload: RegistrarMovimientoTrayectoriaPayload }
  | { tipo: 'situacion'; payload: RegistrarSituacionTrayectoriaPayload }

function etiquetaMotivo(codigo: string | undefined): string {
  switch (codigo) {
    case 'retiro_voluntario':
      return 'Motivo del retiro'
    case 'traslado_institucion':
      return 'Institución de destino y motivo'
    case 'interrupcion_abandono':
      return 'Motivo de la interrupción o abandono'
    case 'culminacion':
      return 'Detalle de la culminación'
    case 'fallecimiento':
      return 'Detalle o referencia administrativa'
    default:
      return 'Motivo del movimiento'
  }
}

function placeholderMotivo(codigo: string | undefined): string {
  switch (codigo) {
    case 'retiro_voluntario':
      return 'ej. Traslado de domicilio familiar'
    case 'traslado_institucion':
      return 'ej. I.E. San Miguel - traslado solicitado por la familia'
    case 'interrupcion_abandono':
      return 'ej. Abandono por motivos familiares'
    case 'culminacion':
      return 'ej. Culminó el nivel secundaria'
    case 'fallecimiento':
      return 'ej. Registro administrativo según acta'
    case 'cambio_seccion':
      return 'ej. Reorganización de secciones'
    default:
      return 'ej. Cambio solicitado por dirección'
  }
}

export function AccionTrayectoriaModal({
  trayectoria,
  acciones,
  onClose,
  onUpdated,
  onReincorporar,
}: AccionTrayectoriaModalProps) {
  const matricula = trayectoria.matricula_vigente
  const [accionCodigo, setAccionCodigo] = useState('')
  const [aulaDestinoId, setAulaDestinoId] = useState('')
  const [fecha, setFecha] = useState(fechaHoy)
  const [motivo, setMotivo] = useState('')
  const [documento, setDocumento] = useState('')
  const [observacion, setObservacion] = useState('')
  const [localError, setLocalError] = useState('')

  const accion = acciones.find((item) => item.codigo === accionCodigo) ?? null
  const esMovimiento = accion?.tipo === 'movimiento'
  const esMatricula = accion?.tipo === 'matricula'

  const ubicacionActual = matricula?.ubicacion
  const aulaActualId = matricula?.aula_id ?? ubicacionActual?.aula_id ?? null
  const anioLectivoActualId =
    matricula?.anio_lectivo_id ?? ubicacionActual?.anio_lectivo_id ?? null
  const gradoActualId = matricula?.grado_id ?? ubicacionActual?.grado_id ?? null
  const nivelActualId = matricula?.nivel_id ?? ubicacionActual?.nivel_id ?? null
  const seccionActualId = matricula?.seccion_id ?? ubicacionActual?.seccion_id ?? null
  const esCambioSeccion = accion?.codigo === 'cambio_seccion'

  const filtrosAula: Array<{ field: string; value: string | number | boolean }> = []
  if (anioLectivoActualId != null) {
    filtrosAula.push({ field: 'anio_lectivo_id', value: anioLectivoActualId })
  }
  if (esCambioSeccion && gradoActualId != null) {
    filtrosAula.push({ field: 'grado_id', value: gradoActualId })
  }

  const aulasQuery = useQuery({
    queryKey: [
      'aula',
      'traslado',
      anioLectivoActualId ?? 'all',
      accion?.codigo ?? 'none',
      esCambioSeccion ? (gradoActualId ?? 'all') : 'nivel',
    ],
    queryFn: () =>
      fetchAll<AulaTrayectoria>('aula', {
        sort: 'nombre',
        fields: filtrosAula,
      }),
    enabled: esMovimiento,
    staleTime: 60_000,
  })

  const aulaOpciones = useMemo(() => {
    if (!matricula || !accion || accion.tipo !== 'movimiento') return []

    return (aulasQuery.data?.data ?? [])
      .filter((aula) => aula.id !== aulaActualId)
      .filter((aula) => aula.activo !== false)
      .filter(
        (aula) =>
          anioLectivoActualId == null ||
          aula.anio_lectivo_id == null ||
          aula.anio_lectivo_id === anioLectivoActualId,
      )
      .filter((aula) => {
        const aulaGradoId = aula.grado_id ?? aula.grado?.id ?? null
        const aulaNivelId = aula.grado?.nivel_id ?? aula.grado?.nivel?.id ?? null
        const aulaSeccionId = aula.seccion_id ?? aula.seccion?.id ?? null

        if (accion.codigo === 'cambio_seccion') {
          return (
            gradoActualId != null &&
            aulaGradoId === gradoActualId &&
            (seccionActualId == null || aulaSeccionId !== seccionActualId)
          )
        }

        if (accion.codigo === 'cambio_grado') {
          return (
            nivelActualId != null &&
            aulaNivelId === nivelActualId &&
            aulaGradoId !== gradoActualId
          )
        }

        if (accion.codigo === 'cambio_nivel') {
          return nivelActualId != null && aulaNivelId !== nivelActualId
        }

        return false
      })
      .map((aula) => ({
        value: String(aula.id),
        label: [
          aula.nombre,
          aula.grado?.nombre,
          aula.seccion?.nombre ? `Sección ${aula.seccion.nombre}` : null,
        ]
          .filter(Boolean)
          .join(' · '),
      }))
  }, [
    aulasQuery.data,
    matricula,
    accion,
    aulaActualId,
    anioLectivoActualId,
    gradoActualId,
    nivelActualId,
    seccionActualId,
  ])

  const mutation = useMutation({
    mutationFn: (variables: VariablesAccion) =>
      variables.tipo === 'movimiento'
        ? registrarMovimientoTrayectoria(variables.payload)
        : registrarSituacionTrayectoria(variables.payload),
  })

  function seleccionarAccion(valor: string) {
    setAccionCodigo(valor)
    setAulaDestinoId('')
    setFecha(fechaHoy)
    setMotivo('')
    setDocumento('')
    setObservacion('')
    setLocalError('')
    mutation.reset()
  }

  function handleSubmit() {
    setLocalError('')

    if (!accion) {
      setLocalError('Selecciona el movimiento o la situación a registrar.')
      return
    }

    if (accion.tipo === 'matricula') {
      onReincorporar()
      return
    }

    if (!matricula) {
      setLocalError('No hay una matrícula vigente para registrar esta operación.')
      return
    }

    if (accion.tipo === 'movimiento' && !aulaDestinoId) {
      setLocalError('Selecciona el aula de destino.')
      return
    }

    if (!fecha) {
      setLocalError(
        accion.tipo === 'movimiento'
          ? 'Ingresa la fecha del movimiento.'
          : 'Ingresa la fecha de la situación.',
      )
      return
    }

    if (!motivo.trim()) {
      setLocalError(`Ingresa ${etiquetaMotivo(accion.codigo).toLowerCase()}.`)
      return
    }

    if (!documento.trim()) {
      setLocalError('Ingresa el documento sustentatorio o de referencia.')
      return
    }

    if (accion.tipo === 'movimiento') {
      mutation.mutate(
        {
          tipo: 'movimiento',
          payload: {
            matricula_id: matricula.id,
            accion: accion.codigo as RegistrarMovimientoTrayectoriaPayload['accion'],
            aula_destino_id: Number(aulaDestinoId),
            fecha,
            motivo: motivo.trim(),
            documento_referencia: documento.trim(),
            observacion: observacion.trim() || undefined,
          },
        },
        {
          onSuccess: (data) => onUpdated(data, 'Movimiento registrado correctamente.'),
        },
      )
      return
    }

    mutation.mutate(
      {
        tipo: 'situacion',
        payload: {
          matricula_id: matricula.id,
          tipo: accion.codigo as RegistrarSituacionTrayectoriaPayload['tipo'],
          fecha,
          motivo: motivo.trim(),
          documento_referencia: documento.trim(),
          observacion: observacion.trim() || undefined,
        },
      },
      {
        onSuccess: (data) => onUpdated(data, 'Situación registrada correctamente.'),
      },
    )
  }

  return (
    <Modal
      open
      title="Registrar movimiento o situación"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            loading={mutation.isPending}
            disabled={!accion || mutation.isPending}
          >
            {esMatricula
              ? 'Abrir flujo de matrícula'
              : esMovimiento
                ? 'Registrar movimiento'
                : 'Registrar situación'}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <FormError error={mutation.error} />
        {localError && (
          <p
            role="alert"
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800"
          >
            {localError}
          </p>
        )}

        <Select
          label="Movimiento o situación"
          options={[
            { value: '', label: 'Selecciona una opción' },
            ...acciones.map((item) => ({
              value: item.codigo,
              label: item.etiqueta,
            })),
          ]}
          value={accionCodigo}
          onChange={(event) => seleccionarAccion(event.target.value)}
        />

        {accion && (
          <p className="text-xs text-gray-600">{accion.descripcion}</p>
        )}

        {accion && matricula && !esMatricula && (
          <dl className="grid gap-x-4 gap-y-2 rounded-xl border border-line-soft p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-gray-600">Matrícula</dt>
              <dd className="text-sm text-gray-900">
                {matricula.codigo_matricula ?? `#${matricula.id}`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-600">Ubicación actual</dt>
              <dd className="text-sm text-gray-900">
                {[
                  matricula.grado,
                  matricula.seccion ? `Sección ${matricula.seccion}` : null,
                  matricula.aula,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </dd>
            </div>
          </dl>
        )}

        {esMovimiento && (
          <>
            <Select
              label="Aula de destino"
              options={[
                {
                  value: '',
                  label: aulasQuery.isLoading
                    ? 'Cargando aulas...'
                    : aulaOpciones.length > 0
                      ? 'Selecciona el aula de destino'
                      : 'No hay aulas disponibles para este cambio',
                },
                ...aulaOpciones,
              ]}
              value={aulaDestinoId}
              disabled={aulasQuery.isLoading || aulaOpciones.length === 0}
              onChange={(event) => {
                setAulaDestinoId(event.target.value)
                setLocalError('')
              }}
            />
            <p className="text-xs text-gray-600">
              {accion.codigo === 'cambio_seccion'
                ? 'Solo se muestran las aulas del grado actual.'
                : accion.codigo === 'cambio_grado'
                  ? 'Se muestran las aulas de otros grados del mismo nivel.'
                  : 'Se muestran las aulas de otro nivel educativo.'}
            </p>
          </>
        )}

        {accion && !esMatricula && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={
                  esMovimiento ? 'Fecha del movimiento' : 'Fecha de la situación'
                }
                type="date"
                value={fecha}
                onChange={(event) => {
                  setFecha(event.target.value)
                  setLocalError('')
                }}
                required
              />
              <Input
                label="Documento sustentatorio"
                value={documento}
                onChange={(event) => {
                  setDocumento(event.target.value)
                  setLocalError('')
                }}
                maxLength={150}
                placeholder="ej. RES-2026-001"
                required
              />
            </div>
            <Input
              label={etiquetaMotivo(accion.codigo)}
              value={motivo}
              onChange={(event) => {
                setMotivo(event.target.value)
                setLocalError('')
              }}
              maxLength={300}
              placeholder={placeholderMotivo(accion.codigo)}
              required
            />
            <Input
              label="Observaciones (opcional)"
              value={observacion}
              onChange={(event) => {
                setObservacion(event.target.value)
                setLocalError('')
              }}
              maxLength={500}
              placeholder="Detalle adicional para el historial"
            />
          </>
        )}

        {esMatricula && (
          <p className="rounded-xl border border-line-soft p-4 text-sm text-gray-700">
            La reincorporación se registra mediante una nueva matrícula en el período
            correspondiente. Al continuar se abrirá el flujo guiado de matrícula con los datos
            del estudiante precargados.
          </p>
        )}
      </div>
    </Modal>
  )
}

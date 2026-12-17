import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { CaretDown, CaretLeft, CaretRight, CaretUp } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { calendarioApi } from '@/features/shared/api'
import type { AnioLectivoResumen } from '@/features/shared/api'

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const HOY = iso(new Date())

function iso(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function rango(anio: AnioLectivoResumen): { inicio: string; fin: string } {
  return {
    inicio: anio.fecha_inicio.slice(0, 10),
    fin: anio.fecha_fin.slice(0, 10),
  }
}

function enRango(fecha: string, anio: AnioLectivoResumen): boolean {
  const { inicio, fin } = rango(anio)
  return fecha >= inicio && fecha <= fin
}

function diasDelMes(year: number, month: number): Date[] {
  const total = new Date(year, month + 1, 0).getDate()
  return Array.from({ length: total }, (_, index) => new Date(year, month, index + 1))
}

function espaciosIniciales(year: number, month: number): number {
  return (new Date(year, month, 1).getDay() + 6) % 7
}

function mesesDelAnio(anio: AnioLectivoResumen): Array<{ year: number; month: number }> {
  const start = new Date(`${anio.fecha_inicio.slice(0, 10)}T00:00:00`)
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth() + index, 1)
    return { year: date.getFullYear(), month: date.getMonth() }
  })
}

function contarMes(dias: Set<string>, year: number, month: number): number {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`
  let total = 0
  for (const fecha of dias) if (fecha.startsWith(prefix)) total += 1
  return total
}

function diferencia(a: Set<string>, b: Set<string>): number {
  let total = 0
  for (const item of a) if (!b.has(item)) total += 1
  for (const item of b) if (!a.has(item)) total += 1
  return total
}

function rangoFechas(desde: string, hasta: string): string[] {
  const result: string[] = []
  const start = new Date(`${desde}T00:00:00`)
  const end = new Date(`${hasta}T00:00:00`)
  for (let current = start; current <= end; current = new Date(current.getTime() + 86_400_000)) {
    result.push(iso(current))
  }
  return result
}

function MiniMes({
  year,
  month,
  dias,
  anio,
}: {
  year: number
  month: number
  dias: Set<string>
  anio: AnioLectivoResumen
}) {
  const days = diasDelMes(year, month)
  const blanks = espaciosIniciales(year, month)

  return (
    <div className="grid grid-cols-7 gap-px">
      {Array.from({ length: blanks }, (_, index) => (
        <span key={`blank-${index}`} className="h-1.5" />
      ))}
      {days.map((date) => {
        const fecha = iso(date)
        const selected = dias.has(fecha)
        const allowed = enRango(fecha, anio)
        return (
          <span
            key={fecha}
            className={`h-1.5 ${
              selected ? 'bg-gray-900' : allowed ? 'bg-gray-200' : 'bg-gray-100'
            }`}
          />
        )
      })}
    </div>
  )
}

function CalendarioEditor({
  anio,
  initialFechas,
  canEdit,
  month,
  onMonthChange,
}: {
  anio: AnioLectivoResumen
  initialFechas: string[]
  canEdit: boolean
  month: number | null
  onMonthChange: (month: number | null) => void
}) {
  const [dias, setDias] = useState<Set<string>>(() => new Set(initialFechas))
  const [guardados, setGuardados] = useState<Set<string>>(() => new Set(initialFechas))
  const [anchor, setAnchor] = useState<string | null>(null)

  const pendientes = useMemo(() => diferencia(dias, guardados), [dias, guardados])

  const guardar = useMutation({
    mutationFn: () => calendarioApi.sync(anio.id, [...dias].sort()),
    onSuccess: (fechas) => {
      const next = new Set(fechas)
      setDias(next)
      setGuardados(next)
    },
  })

  const meses = mesesDelAnio(anio)
  const actual = month === null ? null : meses[month]

  function toggle(fecha: string) {
    if (!canEdit) return
    setDias((prev) => {
      const next = new Set(prev)
      if (next.has(fecha)) next.delete(fecha)
      else next.add(fecha)
      return next
    })
  }

  function seleccionar(fecha: string, shiftKey: boolean) {
    if (!canEdit) return

    if (shiftKey && anchor) {
      const [desde, hasta] = anchor <= fecha ? [anchor, fecha] : [fecha, anchor]
      setDias((prev) => {
        const next = new Set(prev)
        for (const item of rangoFechas(desde, hasta)) {
          if (enRango(item, anio)) next.add(item)
        }
        return next
      })
    } else {
      toggle(fecha)
    }

    setAnchor(fecha)
  }

  function marcarHabiles() {
    if (!canEdit || !actual) return
    setDias((prev) => {
      const next = new Set(prev)
      for (const date of diasDelMes(actual.year, actual.month)) {
        const fecha = iso(date)
        const day = date.getDay()
        if (day !== 0 && day !== 6 && enRango(fecha, anio)) next.add(fecha)
      }
      return next
    })
  }

  function limpiarMes() {
    if (!canEdit || !actual) return
    setDias((prev) => {
      const next = new Set(prev)
      const prefix = `${actual.year}-${String(actual.month + 1).padStart(2, '0')}-`
      for (const fecha of next) if (fecha.startsWith(prefix)) next.delete(fecha)
      return next
    })
  }

  if (month === null) {
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-gray-600">
            {dias.size} días seleccionados · Shift + clic selecciona un rango
          </p>
          <Button
            onClick={() => guardar.mutate()}
            disabled={!canEdit || pendientes === 0 || guardar.isPending}
            loading={guardar.isPending}
          >
            {pendientes > 0 ? `Guardar (${pendientes})` : 'Guardar'}
          </Button>
        </div>

        {guardar.error ? <FormError error={guardar.error} /> : null}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MESES.map((nombre, index) => {
            const { year: cardYear, month: cardMonth } = meses[index]
            const count = contarMes(dias, cardYear, cardMonth)
            const habiles = diasDelMes(cardYear, cardMonth).filter((date) => {
              const day = date.getDay()
              return day !== 0 && day !== 6 && enRango(iso(date), anio)
            }).length

            return (
              <button
                key={nombre}
                type="button"
                onClick={() => onMonthChange(index)}
                className="group flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4 text-left transition-colors hover:border-gray-500 hover:bg-gray-50"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-gray-900">
                    {MESES[cardMonth]} {cardYear}
                  </span>
                  <span className="text-[12px] text-gray-600">
                    {count}/{habiles}
                  </span>
                </span>
                <MiniMes year={cardYear} month={cardMonth} dias={dias} anio={anio} />
                <span className="text-[12px] text-gray-600 group-hover:text-gray-700">
                  {count === 1 ? '1 día marcado' : `${count} días marcados`}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const actualMes = meses[month]
  const days = diasDelMes(actualMes.year, actualMes.month)
  const blanks = espaciosIniciales(actualMes.year, actualMes.month)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMonthChange(null)}
            className="inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-gray-900"
          >
            <CaretLeft size={16} />
            12 meses
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Mes anterior"
              disabled={month === 0}
              onClick={() => onMonthChange(month - 1)}
              className="flex size-8 items-center justify-center text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:pointer-events-none disabled:opacity-30"
            >
              <CaretLeft size={16} />
            </button>
            <span className="min-w-32 text-center text-sm font-semibold text-gray-900">
              {MESES[actualMes.month]} {actualMes.year}
            </span>
            <button
              type="button"
              aria-label="Mes siguiente"
              disabled={month === 11}
              onClick={() => onMonthChange(month + 1)}
              className="flex size-8 items-center justify-center text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:pointer-events-none disabled:opacity-30"
            >
              <CaretRight size={16} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={marcarHabiles} disabled={!canEdit}>
            Días hábiles
          </Button>
          <Button variant="secondary" size="sm" onClick={limpiarMes} disabled={!canEdit}>
            Limpiar mes
          </Button>
          <Button
            size="sm"
            onClick={() => guardar.mutate()}
            disabled={!canEdit || pendientes === 0 || guardar.isPending}
            loading={guardar.isPending}
          >
            {pendientes > 0 ? `Guardar (${pendientes})` : 'Guardar'}
          </Button>
        </div>
      </div>

      {guardar.error ? <FormError error={guardar.error} /> : null}

      <div className="grid grid-cols-7 overflow-hidden rounded-lg border-t border-l border-gray-200 select-none">
        {DIAS_SEMANA.map((dia) => (
          <div
            key={dia}
            className="border-r border-b border-gray-200 bg-gray-50 px-2 py-2 text-center text-[12px] font-semibold tracking-wide text-gray-600 uppercase"
          >
            {dia}
          </div>
        ))}

        {Array.from({ length: blanks }, (_, index) => (
          <div key={`blank-${index}`} className="border-r border-b border-gray-200 bg-gray-50" />
        ))}

        {days.map((date) => {
          const fecha = iso(date)
          const allowed = enRango(fecha, anio)
          const selected = dias.has(fecha)
          const weekend = date.getDay() === 0 || date.getDay() === 6
          const today = fecha === HOY

          return (
            <button
              key={fecha}
              type="button"
              aria-pressed={selected}
              aria-label={`${date.getDate()} de ${MESES[actualMes.month]} de ${actualMes.year}`}
              disabled={!allowed || !canEdit}
              onClick={(event) => seleccionar(fecha, event.shiftKey)}
              className={`relative flex min-h-12 items-center justify-center border-r border-b border-gray-200 text-sm transition-colors sm:min-h-14 ${
                selected
                  ? 'bg-gray-900 font-semibold text-white'
                  : allowed
                    ? `hover:bg-gray-100 ${weekend ? 'bg-gray-50 text-gray-600' : 'bg-white text-gray-800'}`
                    : 'cursor-not-allowed bg-gray-50 text-gray-300'
              } ${today && !selected ? 'outline outline-1 -outline-offset-1 outline-gray-900' : ''}`}
            >
              {date.getDate()}
              {today && selected ? (
                <span className="absolute bottom-2 size-2 rounded bg-white" />
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-gray-600">
        <span>
          {dias.size} días seleccionados en el año · {pendientes} cambios sin guardar
        </span>
        <span className="flex items-center gap-2">
          <CaretUp size={12} />
          Shift + clic para seleccionar un rango
          <CaretDown size={12} />
        </span>
      </div>
    </div>
  )
}

export function CalendarioAnual() {
  const [params, setParams] = useSearchParams()
  const permisos = useMenuPermissions('/anio-lectivo')
  const puedeVer = permisos?.ver ?? false
  const canEdit = permisos?.editar ?? false

  const aniosQuery = useQuery({
    queryKey: ['anio-lectivo', 'calendario', 'anios'],
    queryFn: calendarioApi.anios,
    enabled: puedeVer,
  })

  const anios = aniosQuery.data?.data ?? []
  const requestedId = Number(params.get('calAnio')) || null
  const anio =
    anios.find((item) => item.id === requestedId) ??
    anios.find((item) => item.activo) ??
    anios[0]

  const fechasQuery = useQuery({
    queryKey: ['anio-lectivo', 'calendario', 'fechas', anio?.id],
    queryFn: () => calendarioApi.fechas(anio!.id),
    enabled: Boolean(anio),
  })

  const mesParam = params.get('calMes')
  const parsedMonth = mesParam === null ? null : Number(mesParam)
  const month =
    parsedMonth !== null && Number.isInteger(parsedMonth) && parsedMonth >= 0 && parsedMonth <= 11
      ? parsedMonth
      : null

  function updateParams(values: Record<string, string | null>) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(values)) {
        if (value === null) next.delete(key)
        else next.set(key, value)
      }
      return next
    })
  }

  if (!puedeVer) return <ForbiddenPage />

  if (aniosQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    )
  }

  if (aniosQuery.error) {
    return <ListError error={aniosQuery.error} onRetry={() => void aniosQuery.refetch()} />
  }

  if (!anio) {
    return (
      <EmptyState
        title="Sin años lectivos"
        description="Crea un año lectivo para definir su calendario."
      />
    )
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div className="w-40">
          <Select
            label="Año"
            options={anios.map((item) => ({ value: String(item.id), label: item.nombre }))}
            value={String(anio.id)}
            onChange={(event) => updateParams({ calAnio: event.target.value, calMes: null })}
          />
        </div>
        <p className="text-[12px] text-gray-600">
          {anio.fecha_inicio.slice(0, 10)} → {anio.fecha_fin.slice(0, 10)}
        </p>
      </div>

      {fechasQuery.isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Spinner />
        </div>
      ) : fechasQuery.error ? (
        <ListError error={fechasQuery.error} onRetry={() => void fechasQuery.refetch()} />
      ) : (
        <CalendarioEditor
          key={anio.id}
          anio={anio}
          initialFechas={fechasQuery.data ?? []}
          canEdit={canEdit}
          month={month}
          onMonthChange={(value) =>
            updateParams({
              calAnio: String(anio.id),
              calMes: value === null ? null : String(value),
            })
          }
        />
      )}
    </div>
  )
}

export function CalendarioPage() {
  return (
    <div>
      <PageHeader title="Calendarización" />
      <CalendarioAnual />
    </div>
  )
}


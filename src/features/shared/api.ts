import { http } from '@/lib/http'
import type { Envelope, Paginated } from '@/lib/types'
import type { ListQuery } from './useList'

export async function fetchList<T>(resource: string, query: ListQuery): Promise<Paginated<T>> {
  const body: Record<string, unknown> = {
    perPage: query.perPage,
    page: query.page,
    sort: query.sort,
    direction: query.direction,
  }
  if (query.fields.length > 0) body.fields = query.fields

  const { data } = await http.post<Envelope<Paginated<T>>>(`/${resource}/list`, body)
  return data.data
}

export async function viewOne<T>(resource: string, id: number): Promise<T> {
  const { data } = await http.post<Envelope<T>>(`/${resource}/view`, { id })
  return data.data
}

export async function storeOne<T>(resource: string, payload: object): Promise<T> {
  const { data } = await http.post<Envelope<T>>(`/${resource}/store`, payload)
  return data.data
}

export async function updateOne<T>(resource: string, payload: object): Promise<T> {
  const { data } = await http.post<Envelope<T>>(`/${resource}/update`, payload)
  return data.data
}

export async function deleteOne(resource: string, id: number): Promise<void> {
  await http.post<Envelope<null>>(`/${resource}/delete`, { id })
}

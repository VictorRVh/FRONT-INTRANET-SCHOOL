import { http } from '@/lib/http'
import type { Envelope, Usuario } from '@/lib/types'
import { useAuthStore } from '@/stores/auth'

export interface ProfilePayload {
  nombres: string
  apellido_paterno: string
  apellido_materno: string
  dni: string
  email: string | null
  telefono: string | null
  celular: string | null
  direccion: string | null
}

export async function updateProfile(payload: ProfilePayload): Promise<Usuario> {
  const id = useAuthStore.getState().usuario?.id
  const { data } = await http.post<Envelope<Usuario>>('/usuario/update', { ...payload, id })
  return data.data
}

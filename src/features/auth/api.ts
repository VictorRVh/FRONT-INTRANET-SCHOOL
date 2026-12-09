import { http } from '@/lib/http'
import type { Envelope, LoginResponse, Usuario } from '@/lib/types'

export async function login(identifier: string, passwordHash: string): Promise<LoginResponse> {
  const { data } = await http.post<Envelope<LoginResponse>>('/usuario/login', {
    email: identifier,
    password_hash: passwordHash,
  })
  return data.data
}

export async function fetchMe(): Promise<Usuario> {
  const { data } = await http.post<Envelope<Usuario>>('/usuario/me')
  return data.data
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await http.post<Envelope<null>>('/usuario/cambiar-password', {
    password_actual: currentPassword,
    nueva_password: newPassword,
    nueva_password_confirmation: newPassword,
  })
}

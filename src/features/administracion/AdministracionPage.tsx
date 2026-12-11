import { PAGE_REGISTRY } from '@/app/pageRegistry'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { useAdminNavigation } from './useAdminNavigation'

export function AdministracionPage() {
  const { tabs, active } = useAdminNavigation()

  if (tabs.length === 0) return <ForbiddenPage />

  const Page = active.ruta ? PAGE_REGISTRY[active.ruta] : undefined

  return <div>{Page ? <Page /> : null}</div>
}

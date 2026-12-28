import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { setConflictHandler } from '@/lib/http'
import { ApplicationErrorBoundary } from '@/features/errors/ApplicationErrorBoundary'
import { FeedbackBadge } from '@/components/ui/FeedbackBadge'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
})

setConflictHandler(() => {
  void queryClient.invalidateQueries()
})

export function Providers() {
  return (
    <QueryClientProvider client={queryClient}>
      <ApplicationErrorBoundary>
        <RouterProvider router={router} />
        <FeedbackBadge />
      </ApplicationErrorBoundary>
    </QueryClientProvider>
  )
}

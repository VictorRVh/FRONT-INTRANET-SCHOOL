import { Component, type ReactNode } from 'react'
import { applicationErrorKind } from './errorCatalog'
import { ErrorState } from './ErrorState'

interface ApplicationErrorBoundaryProps {
  children: ReactNode
}

interface ApplicationErrorBoundaryState {
  error: unknown
}

export class ApplicationErrorBoundary extends Component<
  ApplicationErrorBoundaryProps,
  ApplicationErrorBoundaryState
> {
  state: ApplicationErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ApplicationErrorBoundaryState {
    return { error }
  }

  render() {
    if (this.state.error === null) return this.props.children
    return (
      <div className="min-h-screen bg-gray-25">
        <ErrorState
          kind={applicationErrorKind(this.state.error)}
          onAction={() => window.location.reload()}
        />
      </div>
    )
  }
}

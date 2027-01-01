import { Component } from 'react'
import type { ChartBoundaryProps, ChartBoundaryState } from '../../../types'

export class ChartBoundary extends Component<
  ChartBoundaryProps,
  ChartBoundaryState
> {
  static getDerivedStateFromError(): ChartBoundaryState {
    return { hasFailed: true }
  }

  override state: ChartBoundaryState = { hasFailed: false }

  override render() {
    const { fallback, children } = this.props

    if (this.state.hasFailed) return fallback

    return children
  }
}

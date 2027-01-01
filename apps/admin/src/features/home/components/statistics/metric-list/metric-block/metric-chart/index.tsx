import { lazy } from 'react'

export const MetricChart = lazy(async () => {
  const { MetricChart: component } = await import('./metric-chart')

  return { default: component }
})

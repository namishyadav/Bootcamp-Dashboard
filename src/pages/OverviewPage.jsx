import { useState } from 'react'
import DashboardOverview from '../components/dashboard/DashboardOverview'

export default function OverviewPage() {
  const [refreshTick, setRefreshTick] = useState(0)

  return (
    <DashboardOverview
      refreshNonce={refreshTick}
      onRefresh={() => setRefreshTick((value) => value + 1)}
      loading={false}
      lastUpdated={new Date()}
      onRangeReset={() => setRefreshTick((value) => value + 1)}
    />
  )
}

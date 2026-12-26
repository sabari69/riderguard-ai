import { useStore } from '../services/store'
import { Page, Risk, Trend, Classes, Bars } from '../components/ui'
export default function Analytics() {
  const { done, incidents } = useStore()
  const sum = k => done.reduce((s, v) => s + v.result[k], 0)
  return <Page title="Analytics"><div className="grid gap-4 lg:grid-cols-2">
    <Risk incidents={incidents} /><Trend incidents={incidents} /><Classes incidents={incidents} />
    <Bars title="Tracked road users" data={done.length ? [{ name: 'Vehicles', value: sum('vehicles') }, { name: 'Persons incl. riders', value: sum('persons') }] : []} />
  </div></Page>
}

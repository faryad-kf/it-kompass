/** Loaded on demand: the simulations are not part of the first download. */
import { labs } from '../labs'
import { LabPage } from '../labs/LabPage'
import { T } from '../i18n'

export default function Lab({ id }: { id: string }) {
  const lab = labs.find(l => l.id === id)
  if (!lab) return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/labor"><T k="labs" /></a></div>
  return <LabPage key={id} lab={lab} />
}

import { Building2, ChevronDown, Folder, FolderPlus, MessageSquare, PanelLeft, Pencil, Plus, Settings, Upload } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from './parts'

const TABS = ['Overview', 'Outputs', 'Comparables', 'Financials', 'Market', 'Data room']

/** One building's page: the rail, its name and actions, and its tabs. */
export default function AssetPage({
  name,
  country = 'UK',
  kind,
  tab,
  pressing,
  assistant,
  children,
}: {
  name: string
  country?: string
  kind: string
  tab: string
  /** The tab about to be clicked, and whether it is being pressed */
  pressing?: { tab: string; by?: boolean }
  /** Whether the assistant is open beside the page */
  assistant?: boolean
  children: ReactNode
}) {
  return (
    <>
      <aside className="journey-rail">
        <Logo />
        <PanelLeft />
        <b>
          <Plus />
        </b>
        <span data-on>
          <Building2 />
        </span>
        <Folder />
        <Settings />
      </aside>
      <div className="journey-main">
        <header>
          <div>
            <p className="motion-soft">
              <span className="motion-teal">Assets</span> / {name}
            </p>
            <p className="motion-serif">
              {name} <Pencil />
            </p>
            <p className="motion-soft journey-kind">
              <span className="motion-chip">{country}</span>
              <span className="motion-chip" data-warm>
                Asset ingested
              </span>
              {kind}
            </p>
          </div>
          <p className="motion-actions">
            <span className="motion-pill">
              <FolderPlus /> Add to portfolio
            </span>
            <span className="motion-pill">
              <Upload /> Upload new documents <ChevronDown />
            </span>
            <span className="motion-pill" data-on={assistant || undefined}>
              <MessageSquare /> Assistant
            </span>
          </p>
          <p className="motion-nav">
            {TABS.map((item) => (
              <span
                key={item}
                data-on={item === tab || undefined}
                data-pressed={pressing?.tab === item ? pressing.by : undefined}
              >
                {item}
              </span>
            ))}
          </p>
        </header>
        {children}
      </div>
    </>
  )
}

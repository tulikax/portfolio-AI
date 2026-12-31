import {
  Building2,
  ChevronDown,
  ChevronsUpDown,
  CircleCheck,
  CircleDashed,
  Folder,
  LayoutGrid,
  List,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react'
import { ramp } from './clock'
import { AT, pressed } from './journeyTimes'
import { Logo } from './parts'

const BUILDINGS = [
  { name: '8 Rue de Lobau', where: 'Paris 4e' },
  { name: '26 Quai Aulagnier', where: 'Asnières-sur-Seine' },
  { name: 'Résidence Campus des Ponts', where: 'France' },
]
const FILTERS = ['Stage', 'Country', 'Portfolio', 'Type', 'Unit roll', 'Newest']

/** Every building in the account. Adding one drops its card in beside "New asset". */
export default function JourneyAssets({ t }: { t: number }) {
  const added = t >= AT.create + 250
  const landed = ramp(t, AT.create + 250, 500)
  const menu = ramp(t, AT.menu, 180) * (1 - ramp(t, AT.create + 100, 150))
  const count = BUILDINGS.length + (added ? 1 : 0)

  return (
    <div className="journey-assets">
      <aside>
        <p className="motion-between">
          <Logo />
          <PanelLeft />
        </p>
        <p className="motion-pill motion-between">
          <span>
            <Sparkles /> Agent
          </span>
          <ChevronsUpDown />
        </p>
        <p className="motion-button motion-between" data-pressed={pressed(t, AT.menu)}>
          <span>
            <Plus /> New
          </span>
          <ChevronDown />
        </p>
        <p className="journey-link">
          <Building2 /> Assets
        </p>
        <p className="journey-link">
          <Settings /> Settings
        </p>
        <div className="journey-menu" style={{ opacity: menu, transform: `scale(${0.94 + 0.06 * menu})` }}>
          <p data-on={t > AT.create - 350 || undefined}>
            <Building2 />
            <span>
              Asset
              <small>A single building</small>
            </span>
          </p>
          <p>
            <Folder />
            <span>
              Portfolio
              <small>A group of assets</small>
            </span>
          </p>
        </div>
      </aside>

      <div className="journey-page">
        <div className="motion-between">
          <div>
            <p className="motion-serif">Assets</p>
            <p className="motion-soft">Every asset you have created, and the portfolios that group them.</p>
          </div>
          <span className="motion-button">
            <Plus /> New asset
          </span>
        </div>
        <div className="journey-stats">
          <p className="motion-card">
            <small>Assets</small>
            <b>{count}</b>
            <small>In your account</small>
          </p>
          <p className="motion-card">
            <small>Portfolios</small>
            <b>0</b>
            <small>Active portfolios</small>
          </p>
        </div>
        <div className="motion-between journey-views">
          <p className="motion-nav">
            <span data-on>Assets</span>
            <span>Portfolios</span>
          </p>
          <p className="motion-switch">
            <span data-on>
              <LayoutGrid /> Cards
            </span>
            <span>
              <List /> Table
            </span>
          </p>
        </div>
        <p className="motion-card journey-toolbar">
          <small>Filters</small>
          {FILTERS.map((name) => (
            <span key={name}>
              {name} <ChevronDown />
            </span>
          ))}
          <span>
            <Search /> Search assets
          </span>
        </p>
        <section className="motion-card journey-all">
          <p>
            <b>All assets</b>{' '}
            <small>
              Showing {count} of {count}
            </small>
          </p>
          <div>
            <p className="journey-new">
              <b>
                <Plus />
              </b>
              New asset
              <small>A single building</small>
            </p>
            {added && (
              <article
                className="motion-card"
                data-pressed={pressed(t, AT.open)}
                data-on
                style={{ opacity: landed, transform: `scale(${0.9 + 0.1 * landed})` }}
              >
                <p className="motion-between">
                  <small>UK · Residential</small>
                  <span className="motion-chip" data-warm>
                    Asset ingested
                  </span>
                </p>
                <p className="motion-serif">10 Downing Street</p>
                <p className="motion-soft">London, SW1A 2AA</p>
                <p className="journey-roll" data-done>
                  <CircleCheck /> Unit roll added
                </p>
                <small>
                  <Folder /> Not in a portfolio
                </small>
              </article>
            )}
            {BUILDINGS.map((building) => (
              <article key={building.name} className="motion-card" style={{ opacity: added ? 0.3 + 0.7 * landed : 1 }}>
                <small>FR</small>
                <p className="motion-serif">{building.name}</p>
                <p className="motion-soft">{building.where}</p>
                <p className="journey-roll">
                  <CircleDashed /> No unit roll yet
                </p>
                <small>
                  <Folder /> Not in a portfolio
                </small>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

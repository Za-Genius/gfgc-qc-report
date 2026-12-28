import { Link } from '@tanstack/react-router'

const NAV_LINK =
  'inline-block border-b-2 pb-1 text-[15px] font-medium transition-colors'

const INACTIVE = 'border-transparent text-ink hover:text-brand-700'
const ACTIVE = 'border-brand-700 text-brand-700'

/** Top navigation shared by every signed-in screen (logo + gold rule). */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b-2 border-gold bg-white">
      <div className="mx-auto flex w-full max-w-[1740px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-4 md:px-10">
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className="text-xl font-bold tracking-tight text-brand-700"
        >
          GFGC QA/QC
        </Link>

        <nav className="flex flex-wrap items-center gap-x-7 gap-y-2">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: `${NAV_LINK} ${ACTIVE}` }}
            inactiveProps={{ className: `${NAV_LINK} ${INACTIVE}` }}
          >
            Dashboard
          </Link>
          <Link
            to="/submit"
            activeProps={{ className: `${NAV_LINK} ${ACTIVE}` }}
            inactiveProps={{ className: `${NAV_LINK} ${INACTIVE}` }}
          >
            Submit report
          </Link>
          <Link
            to="/programmes"
            activeProps={{ className: `${NAV_LINK} ${ACTIVE}` }}
            inactiveProps={{ className: `${NAV_LINK} ${INACTIVE}` }}
          >
            Programmes
          </Link>
        </nav>
      </div>
    </header>
  )
}

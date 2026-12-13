import { Asterisk } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EVENT_CATEGORIES } from '../../api/types'
import { titleCase } from '../../lib/format'
import { Marquee } from '../ui/marquee'

/** Endless strip of categories; each one opens discovery filtered to it. */
export function CategoryMarquee({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="border-y border-white/[0.06] bg-panel/60 py-5">
      <Marquee pauseOnHover className="[--duration:45s] [--gap:2.5rem]">
        {EVENT_CATEGORIES.map((category) => (
          <Link
            key={category}
            to={signedIn ? `/events?category=${category}` : '/register'}
            className="flex items-center gap-10 font-display text-3xl font-medium text-white/25 transition hover:text-white sm:text-5xl"
          >
            {titleCase(category)}
            <Asterisk className="size-6 text-lime" />
          </Link>
        ))}
      </Marquee>
    </div>
  )
}

import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../../api/types'
import { eventImage } from '../../lib/eventImages'
import { formatPrice } from '../../lib/eventRules'
import { dateParts, timeUntil } from '../../lib/format'
import { Reveal } from '../motion/primitives'
import { BorderBeam } from '../ui/border-beam'

/** Editorial split layout spotlighting the next bookable event. */
export function FeaturedEvent({ event, now }: { event: EventItem; now: Date }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const date = dateParts(event.startsAt)

  return (
    <div ref={ref} className="relative grid overflow-hidden rounded-[2rem] border border-white/[0.07] bg-panel lg:grid-cols-[1.2fr_1fr]">
      <div className="relative min-h-[320px] overflow-hidden lg:min-h-[520px]">
        <motion.img src={eventImage(event, 1400)} alt="" style={{ y }} className="absolute inset-0 size-full scale-110 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-panel/90 lg:to-panel" />
      </div>
      <div className="relative flex flex-col justify-between gap-10 p-8 sm:p-12">
        <Reveal>
          <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">Up next · {timeUntil(event.startsAt, now)}</p>
          <h3 className="mt-5 font-display text-5xl leading-[0.95] font-semibold tracking-tight text-white sm:text-6xl">{event.name}</h3>
          <p className="mt-5 max-w-sm text-white/60">{event.description || event.venue}</p>
        </Reveal>
        <Reveal delay={0.15} className="space-y-6">
          <dl className="grid grid-cols-3 gap-4 border-y border-white/10 py-5 font-mono text-sm">
            <div>
              <dt className="text-[10px] tracking-[0.2em] text-white/40">DATE</dt>
              <dd className="mt-1 text-white">{date.day} {date.month}</dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-[0.2em] text-white/40">TIME</dt>
              <dd className="mt-1 text-white">{date.time}</dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-[0.2em] text-white/40">FROM</dt>
              <dd className="mt-1 text-white">{formatPrice(event.price)}</dd>
            </div>
          </dl>
          <Link to={`/events/${event.id}`} className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition hover:border-lime hover:text-lime">
            View event <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </Reveal>
      </div>
      <BorderBeam size={260} duration={10} colorFrom="#c6ff3a" colorTo="transparent" />
    </div>
  )
}

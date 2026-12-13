import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { HERO_IMAGE } from '../../lib/eventImages'
import { Magnetic, WordReveal } from '../motion/primitives'
import { NumberTicker } from '../ui/number-ticker'
import { Spotlight } from '../ui/spotlight-new'

interface HeroStats {
  events: number
  seats: number
  categories: number
}

/** Full-bleed cinematic hero with a parallax photo and staggered headline. */
export function HomeHero({ signedIn, stats }: { signedIn: boolean; stats?: HeroStats }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section ref={ref} className="grain relative flex min-h-[100svh] items-end overflow-hidden pb-16 sm:pb-24">
      <motion.img src={HERO_IMAGE} alt="" style={{ y: imageY }} className="absolute inset-0 size-full scale-110 object-cover opacity-55" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/40 to-ink" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(198,255,58,0.10),transparent_55%)]" />
      <Spotlight gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(80,100%,70%,.08) 0, hsla(80,100%,55%,.02) 50%, transparent 80%)" />

      <motion.div style={{ opacity: fade }} className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-lime uppercase">
          <span className="size-1.5 animate-pulse rounded-full bg-lime" /> Live events across India
        </motion.p>
        <h1 className="max-w-5xl font-display text-[clamp(3rem,9vw,8.5rem)] leading-[0.92] font-semibold tracking-[-0.03em] text-white">
          <WordReveal text="Nights you'll" />
          <br />
          <WordReveal text="talk about." delay={0.2} className="text-lime" />
        </h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8 }} className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-lg text-white/65">
            Concerts, conferences, cricket and curtain calls. Find what&apos;s on, choose your seats and you&apos;re in — in under a minute.
          </p>
          <Magnetic>
            <Link to={signedIn ? '/events' : '/register'} className="group inline-flex items-center gap-3 rounded-full bg-lime px-7 py-4 font-semibold text-black transition hover:shadow-[0_0_60px_-10px] hover:shadow-lime">
              {signedIn ? 'Explore events' : 'Get your tickets'}
              <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </Link>
          </Magnetic>
        </motion.div>

        {stats && (
          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {[
              ['Live events', stats.events],
              ['Seats open', stats.seats],
              ['Categories', stats.categories],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">{label}</dt>
                <dd className="mt-1 font-display text-3xl font-medium text-white">
                  <NumberTicker value={Number(value)} className="text-white" />
                </dd>
              </div>
            ))}
          </motion.dl>
        )}
      </motion.div>
    </section>
  )
}

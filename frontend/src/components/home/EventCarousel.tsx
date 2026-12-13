import Autoplay from 'embla-carousel-autoplay'
import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { EventItem } from '../../api/types'
import { EventCard } from '../events/EventCard'

/** Horizontally swipeable rail of event cards (Embla), with arrow controls on desktop. */
export function EventCarousel({ events, now }: { events: EventItem[]; now: Date }) {
  const [viewportRef, embla] = useEmblaCarousel({ align: 'start', dragFree: true }, [Autoplay({ delay: 5000, stopOnInteraction: true })])

  return (
    <div className="relative">
      <div className="mb-6 hidden justify-end gap-2 sm:flex">
        <button type="button" aria-label="Previous events" onClick={() => embla?.scrollPrev()} className="grid size-11 place-items-center rounded-full border border-white/10 text-white/70 transition hover:border-lime hover:text-lime">
          <ArrowLeft className="size-4" />
        </button>
        <button type="button" aria-label="Next events" onClick={() => embla?.scrollNext()} className="grid size-11 place-items-center rounded-full border border-white/10 text-white/70 transition hover:border-lime hover:text-lime">
          <ArrowRight className="size-4" />
        </button>
      </div>
      <div ref={viewportRef} className="overflow-hidden">
        <div className="-ml-6 flex touch-pan-y">
          {events.map((event, i) => (
            <div key={event.id} className="min-w-0 shrink-0 basis-[85%] pl-6 sm:basis-1/2 lg:basis-1/3">
              <EventCard event={event} now={now} index={i} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

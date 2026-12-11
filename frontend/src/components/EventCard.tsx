import { Calendar, MapPin, Users, Ticket, Music, Mic2, Trophy, Drama } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const categoryThemes: Record<
  string,
  { banner: string; fallbackImage: string; icon: React.ComponentType<{ className?: string }> }
> = {
  concert: {
    banner: 'from-rose-500 via-orange-500 to-amber-500',
    fallbackImage: '/images/events/neon-horizon.jpg',
    icon: Music,
  },
  conference: {
    banner: 'from-blue-600 via-indigo-600 to-violet-600',
    fallbackImage: '/images/events/cloud-ai.jpg',
    icon: Mic2,
  },
  sports: {
    banner: 'from-emerald-500 via-teal-500 to-cyan-600',
    fallbackImage: '/images/events/premier-final.jpg',
    icon: Trophy,
  },
  theatre: {
    banner: 'from-purple-600 via-fuchsia-600 to-pink-500',
    fallbackImage: '/images/events/phantom-symphony.jpg',
    icon: Drama,
  },
};

function resolveEventImage(event: EventItem, fallback: string): string {
  const haystack = `${event.code} ${event.name}`.toLowerCase();
  if (haystack.includes('jazz') || haystack.includes('soul')) return '/images/events/midnight-jazz.jpg';
  if (haystack.includes('neon') || haystack.includes('world tour')) return '/images/events/neon-horizon.jpg';
  if (haystack.includes('indie') || haystack.includes('rock')) return '/images/events/indie-rock.jpg';
  if (haystack.includes('cloud') || haystack.includes('ai')) return '/images/events/cloud-ai.jpg';
  if (haystack.includes('tdd') || haystack.includes('craft') || haystack.includes('stack')) {
    return '/images/events/tdd-conf.jpg';
  }
  if (haystack.includes('premier') || haystack.includes('football')) return '/images/events/premier-final.jpg';
  if (haystack.includes('slam') || haystack.includes('tennis')) return '/images/events/grand-slam.jpg';
  if (haystack.includes('phantom') || haystack.includes('symphony') || haystack.includes('opera')) {
    return '/images/events/phantom-symphony.jpg';
  }
  if (haystack.includes('hamlet')) return '/images/events/hamlet-theatre.jpg';
  return fallback;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const startDate = new Date(event.startsAt);
  const hasStarted = startDate.getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;

  const theme = categoryThemes[event.category.toLowerCase()] || {
    banner: 'from-slate-700 via-slate-800 to-slate-900',
    fallbackImage: '/images/events/neon-horizon.jpg',
    icon: Ticket,
  };
  const CategoryIcon = theme.icon;
  const imageSrc = resolveEventImage(event, theme.fallbackImage);

  const month = startDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const day = startDate.getDate();
  const timeStr = startDate.toLocaleString('en-US', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

  const buttonLabel = hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
      {/* Visual Category Header with Fading Event Image */}
      <div className={`relative h-36 bg-gradient-to-br ${theme.banner} p-4 text-white`}>
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={imageSrc}
            alt={event.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Top scrim for badge legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/15 to-transparent" />
          {/* Smooth bottom fade into white card body */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/55 to-transparent" />
        </div>

        <div className="relative z-10 flex items-start justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/55 px-3 py-1 text-xs font-bold capitalize text-white backdrop-blur-md">
            <CategoryIcon className="h-3.5 w-3.5" />
            {event.category}
          </span>
          <span className="rounded-lg bg-slate-950/55 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
            {event.code}
          </span>
        </div>

        {/* Floating Date Chip */}
        <div className="absolute -bottom-5 left-5 z-10 flex h-14 w-14 flex-col items-center justify-center rounded-xl border border-slate-100 bg-white text-slate-900 shadow-md">
          <span className="text-[10px] font-extrabold tracking-wider text-orange-600">{month}</span>
          <span className="text-xl font-extrabold leading-none">{day}</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between px-5 pb-5 pt-7">
        <div>
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-orange-600">
            {event.name}
          </h3>

          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{timeStr}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-slate-400" />
              <span
                className={
                  isSoldOut
                    ? 'font-semibold text-rose-600'
                    : event.seatsAvailable <= 10
                      ? 'font-semibold text-amber-600'
                      : 'text-slate-600'
                }
              >
                {isSoldOut
                  ? 'Sold out'
                  : `${event.seatsAvailable} ${event.seatsAvailable === 1 ? 'seat' : 'seats'} left`}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              From
            </p>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900">
              ${event.price.toFixed(2)}
            </p>
          </div>

          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onBook(event)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
              isDisabled
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-slate-900 text-white shadow-sm hover:bg-orange-600 active:scale-95'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

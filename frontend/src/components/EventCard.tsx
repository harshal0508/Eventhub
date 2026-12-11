import { Calendar, MapPin, Users, Ticket, Music, Mic2, Trophy, Drama } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const categoryThemes: Record<
  string,
  { banner: string; pill: string; icon: React.ComponentType<{ className?: string }> }
> = {
  concert: {
    banner: 'from-rose-500 via-orange-500 to-amber-500',
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Music,
  },
  conference: {
    banner: 'from-blue-600 via-indigo-600 to-violet-600',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Mic2,
  },
  sports: {
    banner: 'from-emerald-500 via-teal-500 to-cyan-600',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Trophy,
  },
  theatre: {
    banner: 'from-purple-600 via-fuchsia-600 to-pink-500',
    pill: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: Drama,
  },
};

export function EventCard({ event, onBook }: EventCardProps) {
  const startDate = new Date(event.startsAt);
  const hasStarted = startDate.getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;

  const theme = categoryThemes[event.category.toLowerCase()] || {
    banner: 'from-slate-700 via-slate-800 to-slate-900',
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Ticket,
  };
  const CategoryIcon = theme.icon;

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
      {/* Visual Category Header */}
      <div className={`relative h-28 bg-gradient-to-br ${theme.banner} p-4 text-white`}>
        <div className="flex items-start justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold capitalize backdrop-blur-md">
            <CategoryIcon className="h-3.5 w-3.5" />
            {event.category}
          </span>
          <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide backdrop-blur-md">
            {event.code}
          </span>
        </div>

        {/* Floating Date Chip */}
        <div className="absolute -bottom-5 left-5 flex h-14 w-14 flex-col items-center justify-center rounded-xl border border-slate-100 bg-white text-slate-900 shadow-md">
          <span className="text-[10px] font-extrabold tracking-wider text-orange-600">{month}</span>
          <span className="text-xl font-extrabold leading-none">{day}</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between px-5 pb-5 pt-8">
        <div>
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600 transition-colors">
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

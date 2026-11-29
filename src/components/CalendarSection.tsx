import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ActivityCategory, ActivityItem } from '../types/municipio';

interface CalendarSectionProps {
  activities: ActivityItem[];
}

const CATEGORY_LABELS: Record<'todas' | ActivityCategory, string> = {
  todas: 'Todas',
  evento: 'Eventos',
  concurso: 'Concursos',
  reunion: 'Reuniones',
  deportiva: 'Deportivas',
  cultural: 'Culturales',
};

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function CalendarSection({ activities }: CalendarSectionProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'todas' | ActivityCategory>('todas');

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const filteredActivities = useMemo(() => {
    return activities.filter(
      (act) => categoryFilter === 'todas' || act.category === categoryFilter
    );
  }, [activities, categoryFilter]);

  const activitiesByDate = useMemo(() => {
    const map = new Map<string, ActivityItem[]>();
    for (const act of filteredActivities) {
      const list = map.get(act.date) || [];
      list.push(act);
      map.set(act.date, list);
    }
    return map;
  }, [filteredActivities]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const offset = (firstDay.getDay() + 6) % 7;
    const cells: { day: number | null; dateStr: string | null }[] = [];

    for (let i = 0; i < offset; i += 1) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= totalDays; d += 1) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ day: d, dateStr: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [year, month]);

  const visibleList = useMemo(() => {
    if (selectedDate) {
      return activitiesByDate.get(selectedDate) || [];
    }
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const inMonth = filteredActivities.filter((a) => a.date.startsWith(monthPrefix));
    return inMonth.length > 0 ? inMonth : filteredActivities;
  }, [selectedDate, activitiesByDate, filteredActivities, year, month]);

  const changeMonth = (delta: number) => {
    setSelectedDate(null);
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
            Programación estudiantil
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Calendario de actividades
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Consulta fechas de eventos, concursos, reuniones de delegados, jornadas deportivas y encuentros culturales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit">
          {(Object.keys(CATEGORY_LABELS) as ('todas' | ActivityCategory)[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Interactive Monthly Grid */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {MONTH_NAMES[month]} {year}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Mes anterior"
                onClick={() => changeMonth(-1)}
                className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Mes siguiente"
                onClick={() => changeMonth(1)}
                className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mt-4 text-center text-xs font-semibold text-slate-500">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 mt-1">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.dateStr) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-16 rounded-xl bg-slate-50/50" />;
              }
              const dayEvents = activitiesByDate.get(cell.dateStr) || [];
              const isSelected = selectedDate === cell.dateStr;
              const hasEvents = dayEvents.length > 0;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() =>
                    setSelectedDate((prev) => (prev === cell.dateStr ? null : cell.dateStr))
                  }
                  className={`h-14 sm:h-16 rounded-xl border p-1.5 flex flex-col items-center justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-red-700 text-white border-red-700'
                      : hasEvents
                      ? 'bg-red-50/60 border-red-200 text-slate-900 hover:bg-red-100/70'
                      : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold tabular-nums">
                    {cell.day}
                  </span>
                  {hasEvents && (
                    <span
                      className={`text-[10px] font-medium tabular-nums ${
                        isSelected ? 'text-red-100' : 'text-red-700'
                      }`}
                    >
                      {dayEvents.length} act.
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Activity List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {selectedDate ? `Actividades del ${selectedDate}` : 'Actividades programadas'}
            </h2>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
              >
                Ver todo el mes
              </button>
            )}
          </div>

          {visibleList.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <CalendarIcon className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <p className="text-sm text-slate-600">
                No hay actividades registradas para esta selección.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleList.map((act) => (
                <article
                  key={act.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5"
                >
                  <p className="text-xs text-slate-500">
                    {CATEGORY_LABELS[act.category]} · <span className="font-mono tabular-nums">{act.date}</span>
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {act.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{act.description}</p>
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-red-700" />
                      {act.time}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-700" />
                      {act.location}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

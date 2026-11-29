import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  Compass,
  FolderKanban,
  Images,
  Mail,
  MessageSquarePlus,
  Newspaper,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ASSETS, MOTIVATIONAL_MESSAGES } from '../data/demoData';
import type {
  ActivityItem,
  InstitutionalSettings,
  NavSection,
  NewsItem,
  ProjectItem,
} from '../types/municipio';
import { ImageWithFallback } from './ImageWithFallback';

interface HomeViewProps {
  news: NewsItem[];
  activities: ActivityItem[];
  projects: ProjectItem[];
  settings: InstitutionalSettings;
  isUsingDemoFallback: boolean;
  onNavigate: (section: NavSection) => void;
  onSelectNews: (item: NewsItem) => void;
}

const CATEGORY_LABELS: Record<NewsItem['category'], string> = {
  noticia: 'Noticia',
  comunicado: 'Comunicado oficial',
  aviso: 'Aviso importante',
  campana: 'Campaña',
};

export function HomeView({
  news,
  activities,
  projects,
  settings,
  isUsingDemoFallback,
  onNavigate,
  onSelectNews,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedNews = news
      .filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedActivities = activities
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedProjects = projects
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 4);

    return { matchedNews, matchedActivities, matchedProjects };
  }, [searchQuery, news, activities, projects]);

  const recentNews = news.slice(0, 3);
  const upcomingActivities = activities.slice(0, 4);
  const featuredActivities = activities.filter((a) => a.isFeatured).slice(0, 3);
  const recentNotifications = news
    .filter((n) => n.category === 'comunicado' || n.category === 'aviso' || n.category === 'campana')
    .slice(0, 4);

  const quickLinks: {
    id: NavSection;
    title: string;
    desc: string;
    icon: typeof Newspaper;
  }[] = [
    {
      id: 'noticias',
      title: 'Noticias y comunicados',
      desc: 'Avisos oficiales y novedades escolares.',
      icon: Newspaper,
    },
    {
      id: 'calendario',
      title: 'Calendario mensual',
      desc: 'Eventos, concursos, reuniones y deportes.',
      icon: Calendar,
    },
    {
      id: 'participacion',
      title: 'Buzón y seguimiento',
      desc: 'Envía sugerencias privadas y revisa su avance.',
      icon: MessageSquarePlus,
    },
    {
      id: 'encuestas',
      title: 'Encuestas estudiantiles',
      desc: 'Vota y consulta resultados en tiempo real.',
      icon: BarChart3,
    },
    {
      id: 'campanas',
      title: 'Campañas y transparencia',
      desc: 'Proyectos solidarios, ecológicos y avances.',
      icon: FolderKanban,
    },
    {
      id: 'recursos',
      title: 'Recursos y galería',
      desc: 'Derechos, convivencia y archivo fotográfico.',
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-16">
      {/* Operational Announcement Ribbon */}
      {settings.announcementBanner && (
        <div className="bg-slate-900 text-slate-100 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
            <p className="text-slate-200 leading-snug">
              <span className="font-semibold text-red-400 mr-2">Novedad institucional:</span>
              {settings.announcementBanner}
            </p>
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white hover:text-red-300 transition-colors shrink-0 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-red-400" />
              <span>Ver panel de novedades ({recentNotifications.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Visual Notifications Panel (Expandable on user click) */}
      {showNotifications && (
        <section
          aria-label="Panel de novedades y avisos"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10"
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Panel de novedades y comunicados recientes
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Avisos oficiales emitidos por el Municipio Escolar de Fe y Alegría 32
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                aria-label="Cerrar panel de novedades"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recentNotifications.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-1">
                      {CATEGORY_LABELS[item.category]} · {item.publishedDate} · {item.authorRole}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifications(false);
                      onSelectNews(item);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Leer aviso</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 shadow-xs">
            <div className="space-y-5">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-red-700">
                Colegio Fe y Alegría 32 · Organización Estudiantil
              </p>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.08] text-balance">
                MUNICIPIO ESCOLAR
              </h1>

              <p className="text-lg sm:text-xl text-slate-700 font-medium leading-relaxed max-w-xl">
                “Tu voz, tus ideas y tu participación construyen nuestro colegio”.
              </p>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Espacio institucional de comunicación, propuestas y transparencia estudiantil. Consulta comunicados, participa en encuestas, revisa el calendario escolar y sigue el avance de nuestras iniciativas.
              </p>

              {isUsingDemoFallback && (
                <p className="text-xs text-slate-500 pt-1">
                  Modo de plantilla demostrativa: los textos marcados son editables desde el Panel Administrativo.
                </p>
              )}
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('municipio')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Conoce nuestro municipio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('participacion')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Participa</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 min-h-[300px] sm:min-h-[380px] bg-slate-100">
            <ImageWithFallback
              src={ASSETS.heroLeadership}
              alt="Estudiantes del Municipio Escolar colaborando en liderazgo y participación estudiantil"
              className="w-full h-full lg:h-full object-cover"
              fallbackTitle="Liderazgo estudiantil — Colegio Fe y Alegría 32"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
              <p className="text-xs text-slate-200 mb-1">
                Participación estudiantil · Liderazgo juvenil
              </p>
              <p className="font-display text-lg sm:text-xl font-bold leading-snug max-w-md">
                Construimos acuerdos, proyectos solidarios y convivencia escolar en equipo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Search Bar & Quick Access Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Buscador institucional
              </h2>
              <p className="text-xs text-slate-500">
                Encuentra noticias, comunicados, actividades del calendario o proyectos al instante.
              </p>
            </div>

            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar noticias, actividades, proyectos..."
                aria-label="Buscar noticias, actividades y proyectos"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700 transition-colors"
              />
            </div>
          </div>

          {searchResults && (
            <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                  Noticias ({searchResults.matchedNews.length})
                </p>
                {searchResults.matchedNews.length === 0 ? (
                  <p className="text-xs text-slate-400">Sin coincidencias en noticias.</p>
                ) : (
                  <ul className="space-y-2">
                    {searchResults.matchedNews.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onSelectNews(item)}
                          className="text-left text-sm font-medium text-slate-800 hover:text-red-700 transition-colors cursor-pointer"
                        >
                          {item.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                  Actividades ({searchResults.matchedActivities.length})
                </p>
                {searchResults.matchedActivities.length === 0 ? (
                  <p className="text-xs text-slate-400">Sin coincidencias en actividades.</p>
                ) : (
                  <ul className="space-y-2">
                    {searchResults.matchedActivities.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate('calendario')}
                          className="text-left text-sm font-medium text-slate-800 hover:text-red-700 transition-colors cursor-pointer"
                        >
                          {item.title} · <span className="text-xs text-slate-500">{item.date}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                  Proyectos ({searchResults.matchedProjects.length})
                </p>
                {searchResults.matchedProjects.length === 0 ? (
                  <p className="text-xs text-slate-400">Sin coincidencias en proyectos.</p>
                ) : (
                  <ul className="space-y-2">
                    {searchResults.matchedProjects.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate('campanas')}
                          className="text-left text-sm font-medium text-slate-800 hover:text-red-700 transition-colors cursor-pointer"
                        >
                          {item.title} · <span className="text-xs text-slate-500 tabular-nums">{item.progress}%</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick Access Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group text-left bg-white border border-slate-200 rounded-2xl p-5 hover:border-red-300 hover:shadow-sm transition-all cursor-pointer flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-red-700 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-red-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent News & Upcoming Activities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Noticias recientes
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Comunicados, avisos y convocatorias estudiantiles
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('noticias')}
              className="text-sm font-semibold text-red-700 hover:text-red-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {recentNews.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col sm:flex-row"
              >
                <div className="sm:w-44 h-40 sm:h-auto shrink-0 bg-slate-100">
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-5 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5">
                      {CATEGORY_LABELS[item.category]} · {item.publishedDate}
                    </p>
                    <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectNews(item)}
                    className="self-start text-xs font-semibold text-red-700 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Leer completo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Próximas actividades
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Agenda mensual del Colegio Fe y Alegría 32
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendario')}
              className="text-sm font-semibold text-red-700 hover:text-red-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Calendario</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {upcomingActivities.map((act) => (
              <div key={act.id} className="p-5 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-red-700 font-medium tabular-nums mb-1">
                      {act.date} · {act.time}
                    </p>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {act.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">{act.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Activities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Actividades destacadas
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Iniciativas prioritarias que fortalecen la integración y la vida escolar
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('galeria')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              <Images className="w-4 h-4" />
              <span>Ver galería</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredActivities.map((act, index) => (
            <div
              key={act.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-mono text-slate-500 tabular-nums">
                  0{index + 1}. {act.date} · {act.location}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  {act.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{act.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendario')}
                className="self-start text-xs font-semibold text-red-700 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Ver detalle en calendario</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Nuestra Misión, Visión y Compromisos */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
                Identidad institucional · Fe y Alegría 32
              </p>
              <h2 className="font-display text-3xl font-bold text-white leading-tight text-balance">
                Nuestra misión y visión
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Trabajamos con responsabilidad, cercanía y transparencia para que cada estudiante encuentre un espacio donde su opinión sume al desarrollo del colegio.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-red-400">
                  <Compass className="w-5 h-5" />
                  <h3 className="font-display text-lg font-bold text-white">Nuestra Misión</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Representar de manera democrática e inclusiva a las y los estudiantes del Colegio Fe y Alegría 32, canalizando propuestas, promoviendo el diálogo respetuoso e impulsando acciones solidarias, culturales, deportivas y ambientales.
                </p>
              </div>

              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-red-400">
                  <Users className="w-5 h-5" />
                  <h3 className="font-display text-lg font-bold text-white">Nuestra Visión</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Consolidar una comunidad escolar participativa, solidaria y comprometida con la buena convivencia, donde cada estudiante ejerza su liderazgo con valores y contribuya activamente a mejorar su entorno educativo.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 space-y-6">
            <h3 className="font-display text-xl font-bold text-white">
              Compromisos del Municipio Escolar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: '01',
                  title: 'Escucha activa y cercana',
                  desc: 'Atender sugerencias y consultas estudiantiles con respeto, privacidad y respuesta oportuna.',
                },
                {
                  num: '02',
                  title: 'Transparencia de gestión',
                  desc: 'Informar periódicamente avances, acuerdos y resultados de cada proyecto en curso.',
                },
                {
                  num: '03',
                  title: 'Convivencia y buen trato',
                  desc: 'Promover espacios escolares seguros, solidarios y libres de cualquier forma de exclusión.',
                },
                {
                  num: '04',
                  title: 'Participación de todas las aulas',
                  desc: 'Integrar a delegados y estudiantes de primaria y secundaria en campañas y decisiones.',
                },
              ].map((c) => (
                <div key={c.num} className="bg-slate-800/50 border border-slate-700/80 rounded-2xl p-5">
                  <p className="font-mono text-xs text-red-400 font-semibold mb-2">{c.num}</p>
                  <h4 className="font-display text-base font-bold text-white mb-1.5">{c.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Motivational Messages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Liderazgo, participación y trabajo en equipo
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Principios que inspiran la participación estudiantil en nuestro colegio
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contacto')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-800 cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>Contáctanos</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MOTIVATIONAL_MESSAGES.map((msg) => (
            <blockquote
              key={msg.title}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <p className="text-sm text-slate-700 leading-relaxed italic">
                “{msg.quote}”
              </p>
              <footer className="text-xs font-semibold text-red-700 pt-3 border-t border-slate-100">
                {msg.title}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}

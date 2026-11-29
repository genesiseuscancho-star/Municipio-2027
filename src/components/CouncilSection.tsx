import { User, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  CouncilMember,
  GalleryCategory,
  GalleryPhoto,
  ProjectCategory,
  ProjectItem,
} from '../types/municipio';
import { ImageWithFallback } from './ImageWithFallback';

interface CouncilMembersSectionProps {
  members: CouncilMember[];
}

export function CouncilMembersSection({ members }: CouncilMembersSectionProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
          Equipo representante · Fe y Alegría 32
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Conoce a nuestro Municipio Escolar
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Presentamos la estructura de representantes estudiantiles y sus funciones. Los nombres y fotografías reales pueden actualizarse directamente desde el Panel Administrativo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <article
            key={member.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col shadow-xs"
          >
            <div className="h-56 bg-slate-100 relative overflow-hidden">
              {member.photoUrl ? (
                <ImageWithFallback
                  src={member.photoUrl}
                  alt={member.fullName}
                  className="w-full h-full object-cover"
                  fallbackTitle={member.fullName}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-500 p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-red-700 mb-3 shadow-xs">
                    <User className="w-8 h-8" />
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    Fotografía oficial editable en Panel Admin
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 space-y-2.5 flex-1">
              <p className="text-xs font-semibold text-red-700">{member.role}</p>
              <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                {member.fullName}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                {member.responsibilities}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

interface CampaignsTransparencySectionProps {
  projects: ProjectItem[];
}

const PROJECT_CATEGORY_LABELS: Record<'todas' | ProjectCategory, string> = {
  todas: 'Todas',
  solidaria: 'Campañas solidarias',
  ambiental: 'Medio ambiente',
  convivencia: 'Convivencia escolar',
  integracion: 'Integración',
  infraestructura: 'Espacios escolares',
  academica: 'Académica',
};

const PROJECT_STATUS_LABEL: Record<ProjectItem['status'], string> = {
  planificado: 'Planificado',
  en_ejecucion: 'En ejecución',
  completado: 'Completado',
};

export function CampaignsTransparencySection({ projects }: CampaignsTransparencySectionProps) {
  const [filter, setFilter] = useState<'todas' | ProjectCategory>('todas');

  const filtered = useMemo(
    () => projects.filter((p) => filter === 'todas' || p.category === filter),
    [projects, filter]
  );

  const avgProgress = useMemo(() => {
    if (projects.length === 0) return 0;
    return Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length);
  }, [projects]);

  const completedCount = projects.filter((p) => p.status === 'completado').length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
            Participación y rendición de cuentas
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Campañas, proyectos y transparencia
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Conoce las campañas solidarias, ambientales y de convivencia, junto con el registro abierto de avances y resultados de cada iniciativa.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 bg-white border border-slate-200 rounded-2xl p-4 shrink-0">
          <div>
            <p className="text-xs text-slate-500">Avance promedio</p>
            <p className="font-display text-2xl font-extrabold text-red-700 tabular-nums">
              {avgProgress}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Metas cumplidas</p>
            <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {completedCount} / {projects.length}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit">
        {(Object.keys(PROJECT_CATEGORY_LABELS) as ('todas' | ProjectCategory)[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === cat
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {PROJECT_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((proj) => (
          <article
            key={proj.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs"
          >
            <div>
              {proj.imageUrl && (
                <div className="h-48 bg-slate-100">
                  <ImageWithFallback
                    src={proj.imageUrl}
                    alt={proj.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={proj.title}
                  />
                </div>
              )}
              <div className="p-6 space-y-3">
                <p className="text-xs text-slate-500">
                  {PROJECT_CATEGORY_LABELS[proj.category]} · {PROJECT_STATUS_LABEL[proj.status]}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 leading-snug">
                  {proj.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{proj.description}</p>
              </div>
            </div>

            <div className="px-6 pb-6 pt-3 border-t border-slate-100 space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700">Avance de transparencia</span>
                  <span className="font-mono text-red-700 tabular-nums">{proj.progress}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-red-700 transition-all duration-300"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
              </div>
              {proj.impactSummary && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">Resultados y avances: </span>
                  {proj.impactSummary}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

interface GallerySectionProps {
  photos: GalleryPhoto[];
}

const GALLERY_LABELS: Record<'todas' | GalleryCategory, string> = {
  todas: 'Todas',
  actividades: 'Actividades',
  eventos: 'Eventos escolares',
  campanas: 'Campañas',
  concursos: 'Concursos',
  momentos: 'Momentos importantes',
};

export function GallerySection({ photos }: GallerySectionProps) {
  const [filter, setFilter] = useState<'todas' | GalleryCategory>('todas');
  const [lightbox, setLightbox] = useState<GalleryPhoto | null>(null);

  const filtered = useMemo(
    () => photos.filter((p) => filter === 'todas' || p.category === filter),
    [photos, filter]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
          Memoria visual estudiantil
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Galería de fotografías
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Registro fotográfico de actividades, campañas, concursos y momentos destacados del Colegio Fe y Alegría 32.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit">
        {(Object.keys(GALLERY_LABELS) as ('todas' | GalleryCategory)[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === cat
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {GALLERY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightbox(photo)}
            className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer"
          >
            <div className="h-56 bg-slate-100 overflow-hidden">
              <ImageWithFallback
                src={photo.imageUrl}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                fallbackTitle={photo.title}
              />
            </div>
            <div className="p-5 space-y-1.5">
              <p className="text-xs text-slate-500">
                {GALLERY_LABELS[photo.category]} · {photo.dateLabel}
              </p>
              <h2 className="font-display text-base font-bold text-slate-900 leading-snug">
                {photo.title}
              </h2>
              {photo.caption && (
                <p className="text-xs text-slate-600 line-clamp-2">{photo.caption}</p>
              )}
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden border border-slate-200 shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">
                {GALLERY_LABELS[lightbox.category]} · {lightbox.dateLabel}
              </p>
              <button
                type="button"
                aria-label="Cerrar imagen"
                onClick={() => setLightbox(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-900 max-h-[65vh] flex items-center justify-center">
              <ImageWithFallback
                src={lightbox.imageUrl}
                alt={lightbox.title}
                className="max-h-[65vh] w-auto object-contain"
                fallbackTitle={lightbox.title}
              />
            </div>
            <div className="p-6 space-y-1.5">
              <h3 className="font-display text-lg font-bold text-slate-900">{lightbox.title}</h3>
              {lightbox.caption && <p className="text-sm text-slate-600">{lightbox.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

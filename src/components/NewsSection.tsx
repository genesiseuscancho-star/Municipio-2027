import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { NewsCategory, NewsItem } from '../types/municipio';
import { ImageWithFallback } from './ImageWithFallback';

interface NewsSectionProps {
  news: NewsItem[];
  selectedNews: NewsItem | null;
  onSelectNews: (item: NewsItem | null) => void;
}

const FILTER_OPTIONS: { id: 'todas' | NewsCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'noticia', label: 'Noticias' },
  { id: 'comunicado', label: 'Comunicados' },
  { id: 'aviso', label: 'Avisos importantes' },
  { id: 'campana', label: 'Campañas' },
];

const CATEGORY_LABEL: Record<NewsCategory, string> = {
  noticia: 'Noticia escolar',
  comunicado: 'Comunicado oficial',
  aviso: 'Aviso importante',
  campana: 'Anuncio de campaña',
};

export function NewsSection({ news, selectedNews, onSelectNews }: NewsSectionProps) {
  const [filter, setFilter] = useState<'todas' | NewsCategory>('todas');
  const [queryText, setQueryText] = useState('');

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const matchesCat = filter === 'todas' || item.category === filter;
      const q = queryText.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [news, filter, queryText]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
            Información institucional
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 text-balance">
            Noticias y comunicados
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Publicaciones oficiales, avisos importantes y anuncios de campañas del Municipio Escolar de Fe y Alegría 32.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Filtrar noticias..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === opt.id
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filteredNews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No se encontraron comunicados con los filtros actuales.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('todas');
              setQueryText('');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Mostrar todos los comunicados
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((item, idx) => (
            <article
              key={item.id}
              className={`bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all ${
                idx === 0 && filteredNews.length >= 3 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div>
                <div className={`${idx === 0 && filteredNews.length >= 3 ? 'h-64 sm:h-72' : 'h-48'} bg-slate-100`}>
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <p className="text-xs text-slate-500">
                    {CATEGORY_LABEL[item.category]} · {item.publishedDate} · {item.authorRole}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectNews(item)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-red-700 hover:text-white text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Leer comunicado completo
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedNews && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl">
            <div className="sticky top-0 bg-white/95 backdrop-blur-xs px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-slate-500">
                {CATEGORY_LABEL[selectedNews.category]} · {selectedNews.publishedDate}
              </p>
              <button
                type="button"
                aria-label="Cerrar comunicado"
                onClick={() => onSelectNews(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-56 sm:h-72 bg-slate-100">
              <ImageWithFallback
                src={selectedNews.imageUrl}
                alt={selectedNews.title}
                className="w-full h-full object-cover"
                fallbackTitle={selectedNews.title}
              />
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <h2
                id="news-modal-title"
                className="font-display text-2xl font-bold text-slate-900 leading-snug"
              >
                {selectedNews.title}
              </h2>
              <p className="text-xs font-medium text-red-700">
                Publicado por: {selectedNews.authorRole}
              </p>
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line pt-2 border-t border-slate-100">
                {selectedNews.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

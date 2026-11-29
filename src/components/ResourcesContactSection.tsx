import { BookOpen, CheckCircle2, Clock, ExternalLink, Mail, MapPin, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { STUDENT_RESOURCES } from '../data/demoData';
import type { InstitutionalSettings, NavSection } from '../types/municipio';

export function ResourcesSection({ onNavigate }: { onNavigate: (section: NavSection) => void }) {
  const [activeId, setActiveId] = useState(STUDENT_RESOURCES[0].id);
  const activeResource =
    STUDENT_RESOURCES.find((r) => r.id === activeId) || STUDENT_RESOURCES[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
          Orientación estudiantil
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Recursos para estudiantes
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Guías prácticas sobre derechos y deberes, convivencia escolar, participación democrática y recomendaciones educativas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-2">
          {STUDENT_RESOURCES.map((res) => {
            const isSelected = res.id === activeResource.id;
            return (
              <button
                key={res.id}
                type="button"
                onClick={() => setActiveId(res.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-red-700 text-white border-red-700 shadow-xs'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="font-display text-sm font-bold">{res.title}</p>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    isSelected ? 'text-red-100' : 'text-slate-500'
                  }`}
                >
                  {res.summary}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {activeResource.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{activeResource.summary}</p>
            </div>
          </div>

          <ul className="space-y-3.5">
            {activeResource.items.map((point, index) => (
              <li key={index} className="flex items-start gap-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              ¿Deseas proponer un taller o solicitar apoyo en tu aula?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('participacion')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Ir al buzón y consultas
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

interface ContactSectionProps {
  settings: InstitutionalSettings;
  onNavigate: (section: NavSection) => void;
}

export function ContactSection({ settings, onNavigate }: ContactSectionProps) {
  const socialLinks = [
    { label: 'Instagram oficial', url: settings.instagramUrl },
    { label: 'Facebook oficial', url: settings.facebookUrl },
    { label: 'TikTok oficial', url: settings.tiktokUrl },
  ].filter((item) => item.url && item.url.trim().length > 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
          Canales de atención
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Contáctanos
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Comunícate con el Municipio Escolar del Colegio Fe y Alegría 32 mediante nuestro correo institucional, redes oficiales o el buzón digital.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Correo institucional
          </h2>
          <p className="text-xs text-slate-500">
            Editable por los representantes desde el Panel Administrativo.
          </p>
          <a
            href={`mailto:${settings.institutionalEmail}`}
            className="block text-sm font-semibold text-red-700 hover:text-red-800 break-all"
          >
            {settings.institutionalEmail}
          </a>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Atención presencial
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{settings.officeLocation}</p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 pt-1">
            <Clock className="w-3.5 h-3.5 text-red-700" />
            <span>{settings.officeHours}</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Redes sociales oficiales
          </h2>
          {socialLinks.length === 0 ? (
            <p className="text-xs text-slate-500">
              Enlaces configurables desde el Panel Administrativo.
            </p>
          ) : (
            <div className="space-y-2">
              {socialLinks.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 hover:border-red-300 hover:text-red-700 transition-colors"
                >
                  <span>{soc.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => onNavigate('participacion')}
            className="w-full px-4 py-2.5 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors cursor-pointer"
          >
            Enviar consulta privada en línea
          </button>
        </div>
      </div>
    </section>
  );
}

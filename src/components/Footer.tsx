import { ArrowUp, Mail } from 'lucide-react';
import { ASSETS } from '../data/demoData';
import type { InstitutionalSettings, NavSection } from '../types/municipio';

interface FooterProps {
  settings: InstitutionalSettings;
  onNavigate: (section: NavSection) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.councilCrest}
                alt="Escudo Municipio Escolar"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-lg object-cover bg-white p-0.5"
              />
              <div>
                <p className="font-display text-lg font-bold text-white">
                  Municipio Escolar
                </p>
                <p className="text-xs text-slate-400">
                  Colegio Fe y Alegría 32
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              “Tu voz, tus ideas y tu participación construyen nuestro colegio”. Plataforma digital institucional orientada a informar, escuchar y promover el liderazgo estudiantil.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Enlaces rápidos
            </h3>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              <button
                type="button"
                onClick={() => onNavigate('inicio')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('noticias')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Noticias
              </button>
              <button
                type="button"
                onClick={() => onNavigate('calendario')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Calendario
              </button>
              <button
                type="button"
                onClick={() => onNavigate('participacion')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Buzón y seguimiento
              </button>
              <button
                type="button"
                onClick={() => onNavigate('encuestas')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Encuestas
              </button>
              <button
                type="button"
                onClick={() => onNavigate('campanas')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Transparencia
              </button>
              <button
                type="button"
                onClick={() => onNavigate('recursos')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Recursos
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contacto')}
                className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Contáctanos
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contacto institucional
            </h3>
            <a
              href={`mailto:${settings.institutionalEmail}`}
              className="inline-flex items-center gap-2 text-sm text-white hover:text-red-300 transition-colors break-all"
            >
              <Mail className="w-4 h-4 text-red-400 shrink-0" />
              <span>{settings.institutionalEmail}</span>
            </a>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.officeLocation}
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Regresar al inicio</span>
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Colegio Fe y Alegría 32 · Municipio Escolar.
          </p>
          <p>
            Los datos personales enviados en sugerencias y consultas se resguardan de forma privada.
          </p>
        </div>
      </div>
    </footer>
  );
}

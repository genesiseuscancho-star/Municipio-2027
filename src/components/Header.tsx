import { Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { ASSETS } from '../data/demoData';
import type { NavSection } from '../types/municipio';

interface HeaderProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  isAdminActive: boolean;
}

const PRIMARY_NAV: { id: NavSection; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'noticias', label: 'Noticias' },
  { id: 'calendario', label: 'Calendario' },
  { id: 'participacion', label: 'Participación' },
  { id: 'municipio', label: 'Municipio' },
];

const MOBILE_ALL_NAV: { id: NavSection; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'noticias', label: 'Noticias y comunicados' },
  { id: 'calendario', label: 'Calendario de actividades' },
  { id: 'participacion', label: 'Buzón y seguimiento' },
  { id: 'encuestas', label: 'Encuestas estudiantiles' },
  { id: 'municipio', label: 'Conoce al Municipio' },
  { id: 'campanas', label: 'Campañas y transparencia' },
  { id: 'galeria', label: 'Galería fotográfica' },
  { id: 'recursos', label: 'Recursos estudiantiles' },
  { id: 'contacto', label: 'Contáctanos' },
];

export function Header({ activeSection, onNavigate, isAdminActive }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (section: NavSection) => {
    setMobileOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Mark */}
        <button
          type="button"
          onClick={() => handleSelect('inicio')}
          className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src={ASSETS.councilCrest}
            alt="Escudo del Municipio Escolar"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
          />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Municipio Escolar
          </span>
        </button>

        {/* Zone 2: 5 Concise Single-Line Nav Links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-700 ${
                  isActive
                    ? 'text-red-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-red-700 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('admin')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 ${
              activeSection === 'admin' || isAdminActive
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{isAdminActive ? 'Panel Admin' : 'Acceso Admin'}</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-lg">
          <nav className="grid grid-cols-1 gap-1">
            {MOBILE_ALL_NAV.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-red-50 text-red-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

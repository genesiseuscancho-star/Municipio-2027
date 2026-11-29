import { CheckCircle2, Copy, Lock, Search, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  lookupTrackingCode,
  submitInquiry,
  submitSuggestion,
} from '../services/firestoreService';
import type { ProposalTracking, SuggestionCategory } from '../types/municipio';

const SUGGESTION_CATEGORIES: { id: SuggestionCategory; label: string }[] = [
  { id: 'convivencia', label: 'Convivencia escolar' },
  { id: 'infraestructura', label: 'Infraestructura y espacios' },
  { id: 'deportes_cultura', label: 'Deportes y cultura' },
  { id: 'medio_ambiente', label: 'Medio ambiente y reciclaje' },
  { id: 'academico', label: 'Apoyo académico y biblioteca' },
  { id: 'otro', label: 'Otra propuesta' },
];

const STATUS_LABELS: Record<ProposalTracking['status'], string> = {
  recibido: 'Recibido',
  en_revision: 'En revisión',
  en_proceso: 'En proceso',
  respondido: 'Respondido',
  completado: 'Completado',
};

export function ParticipationSection() {
  const [activeTab, setActiveTab] = useState<'sugerencia' | 'consulta' | 'seguimiento'>('sugerencia');

  // Suggestion state
  const [sugName, setSugName] = useState('');
  const [sugGrade, setSugGrade] = useState('');
  const [sugCategory, setSugCategory] = useState<SuggestionCategory>('convivencia');
  const [sugDescription, setSugDescription] = useState('');
  const [sugSubmitting, setSugSubmitting] = useState(false);
  const [sugError, setSugError] = useState('');
  const [sugCode, setSugCode] = useState('');

  // Inquiry state
  const [inqName, setInqName] = useState('');
  const [inqGrade, setInqGrade] = useState('');
  const [inqSubject, setInqSubject] = useState('');
  const [inqQuestion, setInqQuestion] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqError, setInqError] = useState('');
  const [inqCode, setInqCode] = useState('');

  // Tracking state
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackResult, setTrackResult] = useState<ProposalTracking | null>(null);
  const [trackNotFound, setTrackNotFound] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSuggestionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSugError('');
    if (sugDescription.trim().length < 10) {
      setSugError('Por favor describe tu propuesta con al menos 10 caracteres.');
      return;
    }
    setSugSubmitting(true);
    try {
      const code = await submitSuggestion({
        studentName: sugName,
        gradeSection: sugGrade,
        category: sugCategory,
        description: sugDescription,
      });
      setSugCode(code);
      setSugName('');
      setSugGrade('');
      setSugDescription('');
    } catch {
      setSugError('No se pudo guardar tu sugerencia. Intenta nuevamente en unos segundos.');
    } finally {
      setSugSubmitting(false);
    }
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInqError('');
    if (inqSubject.trim().length < 3) {
      setInqError('Ingresa un asunto breve de al menos 3 caracteres.');
      return;
    }
    if (inqQuestion.trim().length < 10) {
      setInqError('Por favor detalla tu consulta con al menos 10 caracteres.');
      return;
    }
    setInqSubmitting(true);
    try {
      const code = await submitInquiry({
        studentName: inqName,
        gradeSection: inqGrade,
        subject: inqSubject,
        question: inqQuestion,
      });
      setInqCode(code);
      setInqName('');
      setInqGrade('');
      setInqSubject('');
      setInqQuestion('');
    } catch {
      setInqError('No se pudo enviar tu consulta. Intenta nuevamente.');
    } finally {
      setInqSubmitting(false);
    }
  };

  const handleTrackSearch = async (e: FormEvent) => {
    e.preventDefault();
    setTrackNotFound(false);
    setTrackResult(null);
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) return;
    setTrackLoading(true);
    try {
      const res = await lookupTrackingCode(cleaned);
      if (res) {
        setTrackResult(res);
      } else {
        setTrackNotFound(true);
      }
    } catch {
      setTrackNotFound(true);
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
            Participación estudiantil confidencial
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Buzón de sugerencias, consultas y seguimiento
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Comparte tus ideas o consultas de manera privada. Nunca publicamos nombres ni datos personales de los estudiantes.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-slate-600 bg-slate-100 px-3.5 py-2 rounded-xl">
          <Lock className="w-4 h-4 text-red-700 shrink-0" />
          <span>Envío privado y seguro en base de datos</span>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('sugerencia')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeTab === 'sugerencia'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Buzón de sugerencias
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('consulta')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeTab === 'consulta'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Enviar una consulta
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('seguimiento')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeTab === 'seguimiento'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Seguimiento por código
        </button>
      </div>

      {activeTab === 'sugerencia' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSuggestionSubmit}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Nueva sugerencia o propuesta estudiantil
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Los campos de nombre y grado son opcionales si prefieres enviar tu propuesta de forma anónima.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sug-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nombre (opcional)
                </label>
                <input
                  id="sug-name"
                  type="text"
                  maxLength={100}
                  value={sugName}
                  onChange={(e) => setSugName(e.target.value)}
                  placeholder="Anónimo si se deja vacío"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                />
              </div>

              <div>
                <label htmlFor="sug-grade" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Grado y sección (opcional)
                </label>
                <input
                  id="sug-grade"
                  type="text"
                  maxLength={40}
                  value={sugGrade}
                  onChange={(e) => setSugGrade(e.target.value)}
                  placeholder="Ej. 4.° B Secundaria"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sug-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Categoría de sugerencia
              </label>
              <select
                id="sug-category"
                value={sugCategory}
                onChange={(e) => setSugCategory(e.target.value as SuggestionCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              >
                {SUGGESTION_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sug-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Descripción de la propuesta
              </label>
              <textarea
                id="sug-desc"
                rows={5}
                required
                minLength={10}
                maxLength={2000}
                value={sugDescription}
                onChange={(e) => setSugDescription(e.target.value)}
                placeholder="Describe qué te gustaría mejorar, cómo ayudaría al colegio y cualquier idea para implementarlo..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              />
              <p className="text-xs text-slate-400 mt-1 text-right tabular-nums">
                {sugDescription.length} / 2000
              </p>
            </div>

            {sugError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {sugError}
              </p>
            )}

            <button
              type="submit"
              disabled={sugSubmitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{sugSubmitting ? 'Enviando propuesta...' : 'Enviar sugerencia privada'}</span>
            </button>
          </form>

          <div className="lg:col-span-5 space-y-5">
            {sugCode && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <h3 className="font-display text-base font-bold">
                    ¡Sugerencia registrada correctamente!
                  </h3>
                </div>
                <p className="text-sm text-emerald-900 leading-relaxed">
                  Tu propuesta fue guardada de forma privada para el Municipio Escolar. Guarda este código para consultar su avance cuando desees:
                </p>
                <div className="flex items-center justify-between gap-3 bg-white border border-emerald-200 rounded-xl px-4 py-3">
                  <span className="font-mono text-base font-bold text-slate-900">{sugCode}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(sugCode)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode === sugCode ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInput(sugCode);
                    setActiveTab('seguimiento');
                  }}
                  className="text-xs font-semibold text-emerald-900 underline cursor-pointer"
                >
                  Ir a seguimiento de propuestas
                </button>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                ¿Cómo protegemos tu privacidad?
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
                <li>
                  Solo los representantes autorizados del Municipio Escolar pueden revisar las propuestas enviadas.
                </li>
                <li>
                  El sistema de seguimiento utiliza un código único sin mostrar tu nombre ni tu sección públicamente.
                </li>
                <li>
                  Todas las sugerencias se analizan en las reuniones periódicas de trabajo estudiantil.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'consulta' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleInquirySubmit}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Realizar una consulta al Municipio Escolar
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                ¿Tienes dudas sobre actividades, inscripciones o trámites estudiantiles? Escríbenos aquí.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nombre (opcional)
                </label>
                <input
                  id="inq-name"
                  type="text"
                  maxLength={100}
                  value={inqName}
                  onChange={(e) => setInqName(e.target.value)}
                  placeholder="Opcional"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                />
              </div>

              <div>
                <label htmlFor="inq-grade" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Grado y sección (opcional)
                </label>
                <input
                  id="inq-grade"
                  type="text"
                  maxLength={40}
                  value={inqGrade}
                  onChange={(e) => setInqGrade(e.target.value)}
                  placeholder="Ej. 2.° A Secundaria"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Asunto de la consulta
              </label>
              <input
                id="inq-subject"
                type="text"
                required
                minLength={3}
                maxLength={140}
                value={inqSubject}
                onChange={(e) => setInqSubject(e.target.value)}
                placeholder="Ej. Inscripción para el concurso de debate"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              />
            </div>

            <div>
              <label htmlFor="inq-question" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tu consulta
              </label>
              <textarea
                id="inq-question"
                rows={5}
                required
                minLength={10}
                maxLength={2000}
                value={inqQuestion}
                onChange={(e) => setInqQuestion(e.target.value)}
                placeholder="Escribe tu pregunta con claridad..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              />
            </div>

            {inqError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {inqError}
              </p>
            )}

            <button
              type="submit"
              disabled={inqSubmitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{inqSubmitting ? 'Enviando consulta...' : 'Enviar consulta'}</span>
            </button>
          </form>

          <div className="lg:col-span-5 space-y-5">
            {inqCode && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <h3 className="font-display text-base font-bold">
                    ¡Consulta enviada correctamente!
                  </h3>
                </div>
                <p className="text-sm text-emerald-900 leading-relaxed">
                  Usa este código en la pestaña de seguimiento para leer la respuesta del Municipio Escolar:
                </p>
                <div className="flex items-center justify-between gap-3 bg-white border border-emerald-200 rounded-xl px-4 py-3">
                  <span className="font-mono text-base font-bold text-slate-900">{inqCode}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(inqCode)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode === inqCode ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInput(inqCode);
                    setActiveTab('seguimiento');
                  }}
                  className="text-xs font-semibold text-emerald-900 underline cursor-pointer"
                >
                  Revisar respuesta con mi código
                </button>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-base font-bold text-slate-900">
                Tiempo de respuesta
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Los representantes del Municipio Escolar revisan las consultas periódicamente y publican la respuesta oficial vinculada exclusivamente a tu código de seguimiento.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'seguimiento' && (
        <div className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Sistema de seguimiento de propuestas y consultas
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Ingresa el código generado al enviar tu sugerencia o consulta (por ejemplo, SUG-XXXXXX o CON-XXXXXX).
            </p>
          </div>

          <form onSubmit={handleTrackSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
                placeholder="Ej. SUG-4K8M2P"
                aria-label="Código de seguimiento"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 font-mono text-sm text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              />
            </div>
            <button
              type="submit"
              disabled={trackLoading}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {trackLoading ? 'Buscando...' : 'Consultar estado'}
            </button>
          </form>

          {trackNotFound && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600">
              No encontramos un registro con ese código. Verifica que esté escrito correctamente sin espacios adicionales.
            </div>
          )}

          {trackResult && (
            <div className="border border-slate-200 rounded-2xl p-6 space-y-4 bg-slate-50/70">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">
                    {trackResult.recordType === 'sugerencia' ? 'Propuesta' : 'Consulta'} ·{' '}
                    <span className="font-mono font-semibold text-slate-700">
                      {trackResult.trackingCode}
                    </span>
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">
                    {trackResult.categoryOrSubject}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-lg bg-red-700 text-white text-xs font-semibold">
                  Estado: {STATUS_LABELS[trackResult.status]}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Respuesta o actualización del Municipio Escolar
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {trackResult.publicNote
                    ? trackResult.publicNote
                    : 'Tu registro fue recibido correctamente y se encuentra en espera de revisión por el equipo representante.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

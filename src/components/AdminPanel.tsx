import { signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Database,
  Edit3,
  FolderKanban,
  Images,
  Inbox,
  Lock,
  LogOut,
  MessageCircleQuestion,
  Newspaper,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ASSETS } from '../data/demoData';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  addAuthorizedAdmin,
  deleteActivityItem,
  deleteGalleryPhoto,
  deleteInquiry,
  deleteMember,
  deleteNewsItem,
  deletePoll,
  deleteProject,
  deleteSuggestion,
  removeAuthorizedAdmin,
  respondToInquiry,
  respondToSuggestion,
  saveActivityItem,
  saveGalleryPhoto,
  saveMember,
  saveNewsItem,
  savePoll,
  saveProject,
  saveSettings,
  seedDemoContentToFirestore,
  subscribeToAuthorizedAdmins,
  subscribeToInquiries,
  subscribeToSuggestions,
} from '../services/firestoreService';
import type {
  ActivityCategory,
  ActivityItem,
  AuthorizedAdmin,
  CouncilMember,
  GalleryCategory,
  GalleryPhoto,
  InquiryItem,
  InquiryStatus,
  InstitutionalSettings,
  NewsCategory,
  NewsItem,
  PollItem,
  PollVote,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  SuggestionItem,
  SuggestionStatus,
} from '../types/municipio';

interface AdminPanelProps {
  user: FirebaseUser | null;
  authLoading: boolean;
  isAuthorizedAdmin: boolean;
  news: NewsItem[];
  activities: ActivityItem[];
  members: CouncilMember[];
  projects: ProjectItem[];
  gallery: GalleryPhoto[];
  polls: PollItem[];
  pollVotes: PollVote[];
  settings: InstitutionalSettings;
  hasFirestoreSeed: boolean;
}

type AdminTab =
  | 'resumen'
  | 'noticias'
  | 'calendario'
  | 'sugerencias'
  | 'consultas'
  | 'encuestas'
  | 'proyectos'
  | 'galeria'
  | 'integrantes'
  | 'configuracion';

const PRESET_IMAGES = [
  { label: 'Liderazgo estudiantil (Portada)', url: ASSETS.heroLeadership },
  { label: 'Asamblea y consejo estudiantil', url: ASSETS.assemblyNews },
  { label: 'Campaña ecológica y biohuerto', url: ASSETS.ecoCampaign },
  { label: 'Festival deportivo escolar', url: ASSETS.sportsFestival },
  { label: 'Foro y debate cultural', url: ASSETS.culturalDebate },
];

export function AdminPanel({
  user,
  authLoading,
  isAuthorizedAdmin,
  news,
  activities,
  members,
  projects,
  gallery,
  polls,
  pollVotes,
  settings,
  hasFirestoreSeed,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('resumen');
  const [authError, setAuthError] = useState('');
  const [statusBanner, setStatusBanner] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  // Admin-only collections
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [admins, setAdmins] = useState<AuthorizedAdmin[]>([]);

  useEffect(() => {
    if (!user || !isAuthorizedAdmin) {
      setSuggestions([]);
      setInquiries([]);
      setAdmins([]);
      return;
    }
    const unsubSug = subscribeToSuggestions(setSuggestions);
    const unsubInq = subscribeToInquiries(setInquiries);
    const unsubAdm = subscribeToAuthorizedAdmins(setAdmins);
    return () => {
      unsubSug();
      unsubInq();
      unsubAdm();
    };
  }, [user, isAuthorizedAdmin]);

  const notify = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 4000);
  };

  // --- News Form State ---
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('comunicado');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImage, setNewsImage] = useState(ASSETS.assemblyNews);
  const [newsDate, setNewsDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newsAuthorRole, setNewsAuthorRole] = useState('Alcaldía Escolar');
  const [newsFeatured, setNewsFeatured] = useState(false);

  // --- Activity Form State ---
  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState('');
  const [actCategory, setActCategory] = useState<ActivityCategory>('evento');
  const [actDate, setActDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [actTime, setActTime] = useState('10:00 h');
  const [actLocation, setActLocation] = useState('Patio central');
  const [actDesc, setActDesc] = useState('');
  const [actFeatured, setActFeatured] = useState(false);

  // --- Member Form State ---
  const [editingMemId, setEditingMemId] = useState<string | null>(null);
  const [memName, setMemName] = useState('');
  const [memRole, setMemRole] = useState('');
  const [memResp, setMemResp] = useState('');
  const [memPhoto, setMemPhoto] = useState('');
  const [memOrder, setMemOrder] = useState(1);

  // --- Project Form State ---
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projCat, setProjCat] = useState<ProjectCategory>('solidaria');
  const [projDesc, setProjDesc] = useState('');
  const [projStatus, setProjStatus] = useState<ProjectStatus>('en_ejecucion');
  const [projProgress, setProjProgress] = useState(50);
  const [projImpact, setProjImpact] = useState('');
  const [projImage, setProjImage] = useState(ASSETS.ecoCampaign);
  const [projCampaign, setProjCampaign] = useState(true);

  // --- Gallery Form State ---
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [galTitle, setGalTitle] = useState('');
  const [galCat, setGalCat] = useState<GalleryCategory>('actividades');
  const [galCaption, setGalCaption] = useState('');
  const [galImage, setGalImage] = useState(ASSETS.sportsFestival);
  const [galDateLabel, setGalDateLabel] = useState('Noviembre 2026');

  // --- Poll Form State ---
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollDesc, setPollDesc] = useState('');
  const [pollOptionsText, setPollOptionsText] = useState('Opción 1\nOpción 2\nOpción 3');
  const [pollActive, setPollActive] = useState(true);
  const [pollPublished, setPollPublished] = useState(true);

  // --- Response Drafts ---
  const [sugResponses, setSugResponses] = useState<Record<string, { status: SuggestionStatus; note: string }>>({});
  const [inqResponses, setInqResponses] = useState<Record<string, { status: InquiryStatus; note: string }>>({});

  // --- Settings & Admins Form State ---
  const [cfgEmail, setCfgEmail] = useState(settings.institutionalEmail);
  const [cfgInstagram, setCfgInstagram] = useState(settings.instagramUrl);
  const [cfgFacebook, setCfgFacebook] = useState(settings.facebookUrl);
  const [cfgTiktok, setCfgTiktok] = useState(settings.tiktokUrl);
  const [cfgLocation, setCfgLocation] = useState(settings.officeLocation);
  const [cfgHours, setCfgHours] = useState(settings.officeHours);
  const [cfgBanner, setCfgBanner] = useState(settings.announcementBanner);

  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('Representante del Municipio Escolar');

  useEffect(() => {
    setCfgEmail(settings.institutionalEmail);
    setCfgInstagram(settings.instagramUrl);
    setCfgFacebook(settings.facebookUrl);
    setCfgTiktok(settings.tiktokUrl);
    setCfgLocation(settings.officeLocation);
    setCfgHours(settings.officeHours);
    setCfgBanner(settings.announcementBanner);
  }, [settings]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('No se pudo completar el inicio de sesión con Google. Verifica que las ventanas emergentes estén permitidas.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  if (authLoading) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-sm text-slate-600">Verificando sesión administrativa...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Panel Administrativo Privado
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Acceso exclusivo para representantes autorizados del Municipio Escolar del Colegio Fe y Alegría 32. Inicia sesión con tu cuenta Google institucional o autorizada.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
            <p className="font-semibold text-slate-800">Configuración activa (Firebase):</p>
            <p>
              La plataforma utiliza <strong>Firebase Authentication (Google)</strong> y <strong>Cloud Firestore</strong> definidos en <code className="font-mono">firebase-applet-config.json</code>. Solo el correo administrador principal (<span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>) y los representantes que este autorice pueden modificar contenido o revisar sugerencias privadas.
            </p>
          </div>

          {authError && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Ingresar con Google (Representante autorizado)</span>
          </button>
        </div>
      </section>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-5 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Acceso restringido
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Has iniciado sesión como <strong>{user.email}</strong>, pero esta cuenta no está registrada como representante autorizado del Municipio Escolar.
            </p>
            <p className="text-xs text-slate-500">
              Solicita al administrador principal (<span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>) que agregue tu correo en la sección Configuración y Accesos del Panel Administrativo.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </section>
    );
  }

  const handleSeedDemo = async () => {
    setBusyAction(true);
    try {
      await seedDemoContentToFirestore(user.uid);
      notify('Plantilla demostrativa guardada en Firestore. Ya puedes editar o reemplazar cada elemento.');
    } catch {
      notify('No se pudo cargar la plantilla en Firestore.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveNews = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveNewsItem(
        user.uid,
        {
          title: newsTitle,
          category: newsCategory,
          summary: newsSummary,
          content: newsContent,
          imageUrl: newsImage,
          publishedDate: newsDate,
          authorRole: newsAuthorRole,
          isFeatured: newsFeatured,
          isDemo: false,
        },
        editingNewsId || undefined
      );
      setEditingNewsId(null);
      setNewsTitle('');
      setNewsSummary('');
      setNewsContent('');
      notify('Publicación guardada correctamente.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveActivity = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveActivityItem(
        user.uid,
        {
          title: actTitle,
          category: actCategory,
          date: actDate,
          time: actTime,
          location: actLocation,
          description: actDesc,
          isFeatured: actFeatured,
          isDemo: false,
        },
        editingActId || undefined
      );
      setEditingActId(null);
      setActTitle('');
      setActDesc('');
      notify('Actividad guardada en el calendario.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveMember = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveMember(
        user.uid,
        {
          fullName: memName,
          role: memRole,
          responsibilities: memResp,
          photoUrl: memPhoto,
          displayOrder: memOrder,
          isDemo: false,
        },
        editingMemId || undefined
      );
      setEditingMemId(null);
      setMemName('');
      setMemRole('');
      setMemResp('');
      setMemPhoto('');
      notify('Integrante actualizado correctamente.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveProject(
        user.uid,
        {
          title: projTitle,
          category: projCat,
          description: projDesc,
          status: projStatus,
          progress: projProgress,
          impactSummary: projImpact,
          imageUrl: projImage,
          isCampaign: projCampaign,
          isDemo: false,
        },
        editingProjId || undefined
      );
      setEditingProjId(null);
      setProjTitle('');
      setProjDesc('');
      setProjImpact('');
      notify('Proyecto y avance de transparencia guardados.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveGalleryPhoto(
        user.uid,
        {
          title: galTitle,
          category: galCat,
          caption: galCaption,
          imageUrl: galImage,
          dateLabel: galDateLabel,
          isDemo: false,
        },
        editingGalId || undefined
      );
      setEditingGalId(null);
      setGalTitle('');
      setGalCaption('');
      notify('Fotografía agregada a la galería.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreatePoll = async (e: FormEvent) => {
    e.preventDefault();
    const opts = pollOptionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    if (opts.length < 2) {
      notify('Agrega al menos 2 opciones (una por línea).');
      return;
    }
    setBusyAction(true);
    try {
      await savePoll(user.uid, {
        question: pollQuestion,
        description: pollDesc,
        options: opts,
        isActive: pollActive,
        resultsPublished: pollPublished,
        isDemo: false,
      });
      setPollQuestion('');
      setPollDesc('');
      notify('Encuesta publicada.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await saveSettings(user.uid, {
        institutionalEmail: cfgEmail,
        instagramUrl: cfgInstagram,
        facebookUrl: cfgFacebook,
        tiktokUrl: cfgTiktok,
        officeLocation: cfgLocation,
        officeHours: cfgHours,
        announcementBanner: cfgBanner,
      });
      notify('Configuración institucional guardada.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.includes('@')) return;
    setBusyAction(true);
    try {
      await addAuthorizedAdmin(user.uid, {
        email: newAdminEmail,
        displayName: newAdminName || newAdminEmail,
        roleLabel: newAdminRole,
      });
      setNewAdminEmail('');
      setNewAdminName('');
      notify('Representante autorizado agregado.');
    } finally {
      setBusyAction(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Newspaper }[] = [
    { id: 'resumen', label: 'Resumen', icon: Database },
    { id: 'noticias', label: 'Noticias', icon: Newspaper },
    { id: 'calendario', label: 'Calendario', icon: Calendar },
    { id: 'sugerencias', label: `Sugerencias (${suggestions.length})`, icon: Inbox },
    { id: 'consultas', label: `Consultas (${inquiries.length})`, icon: MessageCircleQuestion },
    { id: 'encuestas', label: 'Encuestas', icon: BarChart3 },
    { id: 'proyectos', label: 'Proyectos', icon: FolderKanban },
    { id: 'galeria', label: 'Galería', icon: Images },
    { id: 'integrantes', label: 'Integrantes', icon: Users },
    { id: 'configuracion', label: 'Configuración', icon: Settings },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Top Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
            Panel Administrativo Privado · Fe y Alegría 32
          </p>
          <h1 className="font-display text-2xl font-bold mt-1">
            Gestión del Municipio Escolar
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Sesión activa: <span className="font-medium text-white">{user.email}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>

      {statusBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Menu */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-red-700 text-white font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'resumen' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Noticias', value: news.length },
                  { label: 'Actividades', value: activities.length },
                  { label: 'Sugerencias', value: suggestions.length },
                  { label: 'Consultas', value: inquiries.length },
                  { label: 'Encuestas', value: polls.length },
                  { label: 'Votos totales', value: pollVotes.length },
                  { label: 'Proyectos', value: projects.length },
                  { label: 'Fotos galería', value: gallery.length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-slate-200 rounded-2xl p-4"
                  >
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Inicialización y edición de contenido en Firestore
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {hasFirestoreSeed
                    ? 'La base de datos ya contiene registros en Firestore. Puedes agregar, editar o eliminar cualquier noticia, actividad, integrante, proyecto, encuesta o fotografía desde las pestañas laterales.'
                    : 'Actualmente la vista pública muestra una plantilla de demostración editable porque aún no hay registros propios guardados en Firestore. Puedes importar esta plantilla a Firestore con un clic para editarla o reemplazarla.'}
                </p>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleSeedDemo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Database className="w-4 h-4" />
                  <span>
                    {busyAction
                      ? 'Guardando en Firestore...'
                      : 'Guardar plantilla demostrativa en Firestore para editarla'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'noticias' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveNews}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingNewsId ? 'Editar noticia o comunicado' : 'Publicar noticia o comunicado'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={160}
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Título del comunicado o noticia"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value as NewsCategory)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="comunicado">Comunicado oficial</option>
                    <option value="noticia">Noticia escolar</option>
                    <option value="aviso">Aviso importante</option>
                    <option value="campana">Anuncio de campaña</option>
                  </select>
                  <input
                    type="date"
                    required
                    value={newsDate}
                    onChange={(e) => setNewsDate(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={newsAuthorRole}
                    onChange={(e) => setNewsAuthorRole(e.target.value)}
                    placeholder="Área o cargo emisor (ej. Alcaldía Escolar)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    maxLength={600}
                    value={newsImage}
                    onChange={(e) => setNewsImage(e.target.value)}
                    placeholder="URL de fotografía"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    onChange={(e) => {
                      if (e.target.value) setNewsImage(e.target.value);
                    }}
                    value=""
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="">Elegir fotografía institucional sugerida...</option>
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={400}
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  placeholder="Resumen breve (1–2 líneas)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  minLength={5}
                  maxLength={5000}
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  placeholder="Contenido completo del comunicado..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={newsFeatured}
                    onChange={(e) => setNewsFeatured(e.target.checked)}
                  />
                  <span>Destacar publicación en portada</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingNewsId ? 'Actualizar publicación' : 'Publicar'}</span>
                  </button>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNewsId(null);
                        setNewsTitle('');
                        setNewsSummary('');
                        setNewsContent('');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {news.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {item.category} · {item.publishedDate}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNewsId(item.id.startsWith('demo_') ? null : item.id);
                          setNewsTitle(item.title);
                          setNewsCategory(item.category);
                          setNewsSummary(item.summary);
                          setNewsContent(item.content);
                          setNewsImage(item.imageUrl);
                          setNewsDate(item.publishedDate);
                          setNewsAuthorRole(item.authorRole);
                          setNewsFeatured(item.isFeatured);
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Editar"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {!item.id.startsWith('demo_') && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteNewsItem(item.id);
                            notify('Publicación eliminada.');
                          }}
                          className="p-2 rounded-lg border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'calendario' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveActivity}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingActId ? 'Modificar actividad' : 'Agregar actividad al calendario'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={160}
                    value={actTitle}
                    onChange={(e) => setActTitle(e.target.value)}
                    placeholder="Nombre de la actividad"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    value={actCategory}
                    onChange={(e) => setActCategory(e.target.value as ActivityCategory)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="evento">Evento escolar</option>
                    <option value="concurso">Concurso</option>
                    <option value="reunion">Reunión</option>
                    <option value="deportiva">Actividad deportiva</option>
                    <option value="cultural">Actividad cultural</option>
                  </select>
                  <input
                    type="date"
                    required
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={actTime}
                    onChange={(e) => setActTime(e.target.value)}
                    placeholder="Hora (ej. 10:30 h)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={actLocation}
                  onChange={(e) => setActLocation(e.target.value)}
                  placeholder="Lugar (ej. Patio central)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={2000}
                  value={actDesc}
                  onChange={(e) => setActDesc(e.target.value)}
                  placeholder="Descripción de la actividad..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={actFeatured}
                    onChange={(e) => setActFeatured(e.target.checked)}
                  />
                  <span>Mostrar en Actividades destacadas de Inicio</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                  >
                    {editingActId ? 'Guardar cambios' : 'Agregar actividad'}
                  </button>
                  {editingActId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingActId(null);
                        setActTitle('');
                        setActDesc('');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {activities.map((act) => (
                  <div key={act.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-mono">
                        {act.date} · {act.time} · {act.location}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate">{act.title}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingActId(act.id.startsWith('demo_') ? null : act.id);
                          setActTitle(act.title);
                          setActCategory(act.category);
                          setActDate(act.date);
                          setActTime(act.time);
                          setActLocation(act.location);
                          setActDesc(act.description);
                          setActFeatured(act.isFeatured);
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Editar actividad"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {!act.id.startsWith('demo_') && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteActivityItem(act.id);
                            notify('Actividad eliminada.');
                          }}
                          className="p-2 rounded-lg border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          aria-label="Eliminar actividad"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'sugerencias' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Buzón privado de sugerencias estudiantiles
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Las respuestas actualizan el código de seguimiento privado del estudiante sin exponer su identidad.
                </p>
              </div>
              {suggestions.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                  No hay sugerencias registradas aún.
                </div>
              ) : (
                suggestions.map((sug) => {
                  const draft = sugResponses[sug.id] || {
                    status: sug.status,
                    note: sug.adminResponse,
                  };
                  return (
                    <div
                      key={sug.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-500">
                          Código: <span className="font-mono font-bold text-slate-800">{sug.trackingCode}</span> · Categoría: {sug.category} ·{' '}
                          {sug.studentName || 'Anónimo'} {sug.gradeSection ? `(${sug.gradeSection})` : ''}
                        </p>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteSuggestion(sug.id, sug.trackingCode);
                            notify('Sugerencia eliminada.');
                          }}
                          className="text-xs text-red-700 hover:underline cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl">
                        {sug.description}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setSugResponses((prev) => ({
                              ...prev,
                              [sug.id]: { ...draft, status: e.target.value as SuggestionStatus },
                            }))
                          }
                          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium"
                        >
                          <option value="recibido">Recibido</option>
                          <option value="en_revision">En revisión</option>
                          <option value="en_proceso">En proceso</option>
                          <option value="completado">Completado</option>
                        </select>
                        <input
                          type="text"
                          maxLength={1500}
                          value={draft.note}
                          onChange={(e) =>
                            setSugResponses((prev) => ({
                              ...prev,
                              [sug.id]: { ...draft, note: e.target.value },
                            }))
                          }
                          placeholder="Respuesta oficial para el seguimiento..."
                          className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await respondToSuggestion(sug.id, sug.trackingCode, draft.status, draft.note);
                          notify(`Seguimiento ${sug.trackingCode} actualizado.`);
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                      >
                        Guardar estado y respuesta
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'consultas' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Consultas estudiantiles recibidas
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Responde aquí para que el estudiante consulte tu respuesta con su código privado.
                </p>
              </div>
              {inquiries.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                  No hay consultas registradas aún.
                </div>
              ) : (
                inquiries.map((inq) => {
                  const draft = inqResponses[inq.id] || {
                    status: inq.status,
                    note: inq.adminResponse,
                  };
                  return (
                    <div
                      key={inq.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-500">
                          Código: <span className="font-mono font-bold text-slate-800">{inq.trackingCode}</span> ·{' '}
                          {inq.studentName || 'Anónimo'} {inq.gradeSection ? `(${inq.gradeSection})` : ''}
                        </p>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteInquiry(inq.id, inq.trackingCode);
                            notify('Consulta eliminada.');
                          }}
                          className="text-xs text-red-700 hover:underline cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">{inq.subject}</h3>
                        <p className="text-sm text-slate-700 mt-1 bg-slate-50 p-4 rounded-xl">
                          {inq.question}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setInqResponses((prev) => ({
                              ...prev,
                              [inq.id]: { ...draft, status: e.target.value as InquiryStatus },
                            }))
                          }
                          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium"
                        >
                          <option value="recibido">Recibido</option>
                          <option value="en_revision">En revisión</option>
                          <option value="respondido">Respondido</option>
                        </select>
                        <input
                          type="text"
                          maxLength={1500}
                          value={draft.note}
                          onChange={(e) =>
                            setInqResponses((prev) => ({
                              ...prev,
                              [inq.id]: { ...draft, note: e.target.value },
                            }))
                          }
                          placeholder="Respuesta oficial para el estudiante..."
                          className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await respondToInquiry(inq.id, inq.trackingCode, draft.status, draft.note);
                          notify(`Consulta ${inq.trackingCode} respondida.`);
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                      >
                        Publicar respuesta
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'encuestas' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreatePoll}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Crear nueva encuesta estudiantil
                </h2>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={240}
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="Pregunta de la encuesta"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  maxLength={500}
                  value={pollDesc}
                  onChange={(e) => setPollDesc(e.target.value)}
                  placeholder="Contexto breve (opcional)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Opciones (una por línea, entre 2 y 6 opciones)
                  </label>
                  <textarea
                    rows={4}
                    value={pollOptionsText}
                    onChange={(e) => setPollOptionsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-5 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={pollActive}
                      onChange={(e) => setPollActive(e.target.checked)}
                    />
                    <span>Votación abierta</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={pollPublished}
                      onChange={(e) => setPollPublished(e.target.checked)}
                    />
                    <span>Publicar resultados gráficos</span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                >
                  Crear encuesta
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {polls.map((poll) => {
                  const total = pollVotes.filter((v) => v.pollId === poll.id).length;
                  return (
                    <div key={poll.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {poll.isActive ? 'Abierta' : 'Cerrada'} ·{' '}
                          {poll.resultsPublished ? 'Resultados públicos' : 'Resultados ocultos'} ·{' '}
                          {total} votos
                        </p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{poll.question}</p>
                      </div>
                      {!poll.id.startsWith('demo_') && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              await savePoll(
                                user.uid,
                                { ...poll, isActive: !poll.isActive },
                                poll.id
                              );
                              notify('Estado de encuesta actualizado.');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            {poll.isActive ? 'Cerrar votación' : 'Reabrir'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await savePoll(
                                user.uid,
                                { ...poll, resultsPublished: !poll.resultsPublished },
                                poll.id
                              );
                              notify('Visibilidad de resultados actualizada.');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            {poll.resultsPublished ? 'Ocultar resultados' : 'Publicar resultados'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deletePoll(poll.id);
                              notify('Encuesta eliminada.');
                            }}
                            className="p-2 rounded-lg border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                            aria-label="Eliminar encuesta"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'proyectos' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveProject}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingProjId ? 'Actualizar proyecto o campaña' : 'Agregar proyecto o campaña'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={160}
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="Nombre del proyecto o campaña"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    value={projCat}
                    onChange={(e) => setProjCat(e.target.value as ProjectCategory)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="solidaria">Campaña solidaria</option>
                    <option value="ambiental">Cuidado del medio ambiente</option>
                    <option value="convivencia">Convivencia escolar</option>
                    <option value="integracion">Actividad de integración</option>
                    <option value="infraestructura">Espacios escolares</option>
                    <option value="academica">Iniciativa académica</option>
                  </select>
                  <select
                    value={projStatus}
                    onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="planificado">Planificado</option>
                    <option value="en_ejecucion">En ejecución</option>
                    <option value="completado">Completado</option>
                  </select>
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                      Avance: <span className="font-mono">{projProgress}%</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={projProgress}
                      onChange={(e) => setProjProgress(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={3000}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Descripción del proyecto y cómo participar..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  maxLength={500}
                  value={projImpact}
                  onChange={(e) => setProjImpact(e.target.value)}
                  placeholder="Avance y resultados transparentes (ej. metas logradas)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    maxLength={600}
                    value={projImage}
                    onChange={(e) => setProjImage(e.target.value)}
                    placeholder="URL de imagen"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    onChange={(e) => {
                      if (e.target.value) setProjImage(e.target.value);
                    }}
                    value=""
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="">Elegir fotografía sugerida...</option>
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={projCampaign}
                    onChange={(e) => setProjCampaign(e.target.checked)}
                  />
                  <span>Incluir en Campañas y participación abierta</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                  >
                    {editingProjId ? 'Guardar cambios' : 'Guardar proyecto'}
                  </button>
                  {editingProjId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProjId(null);
                        setProjTitle('');
                        setProjDesc('');
                        setProjImpact('');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {proj.category} · {proj.status} · {proj.progress}%
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate">{proj.title}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjId(proj.id.startsWith('demo_') ? null : proj.id);
                          setProjTitle(proj.title);
                          setProjCat(proj.category);
                          setProjDesc(proj.description);
                          setProjStatus(proj.status);
                          setProjProgress(proj.progress);
                          setProjImpact(proj.impactSummary);
                          setProjImage(proj.imageUrl);
                          setProjCampaign(proj.isCampaign);
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Editar proyecto"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {!proj.id.startsWith('demo_') && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteProject(proj.id);
                            notify('Proyecto eliminado.');
                          }}
                          className="p-2 rounded-lg border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          aria-label="Eliminar proyecto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'galeria' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveGallery}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingGalId ? 'Editar fotografía' : 'Subir fotografía a la galería'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={140}
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    placeholder="Título de la fotografía"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    value={galCat}
                    onChange={(e) => setGalCat(e.target.value as GalleryCategory)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="actividades">Actividades</option>
                    <option value="eventos">Eventos escolares</option>
                    <option value="campanas">Campañas</option>
                    <option value="concursos">Concursos</option>
                    <option value="momentos">Momentos importantes</option>
                  </select>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={galDateLabel}
                    onChange={(e) => setGalDateLabel(e.target.value)}
                    placeholder="Mes / año (ej. Noviembre 2026)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    maxLength={600}
                    value={galImage}
                    onChange={(e) => setGalImage(e.target.value)}
                    placeholder="URL de la fotografía"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    onChange={(e) => {
                      if (e.target.value) setGalImage(e.target.value);
                    }}
                    value=""
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="">Elegir fotografía institucional...</option>
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  maxLength={400}
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  placeholder="Descripción breve"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                >
                  {editingGalId ? 'Actualizar fotografía' : 'Agregar a galería'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {gallery.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {item.category} · {item.dateLabel}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                    </div>
                    {!item.id.startsWith('demo_') && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteGalleryPhoto(item.id);
                          notify('Fotografía eliminada.');
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label="Eliminar fotografía"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'integrantes' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveMember}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {editingMemId ? 'Actualizar representante' : 'Agregar representante del Municipio Escolar'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={memName}
                    onChange={(e) => setMemName(e.target.value)}
                    placeholder="Nombre completo"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={memRole}
                    onChange={(e) => setMemRole(e.target.value)}
                    placeholder="Cargo (ej. Alcalde Escolar)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={memOrder}
                    onChange={(e) => setMemOrder(Number(e.target.value))}
                    placeholder="Orden (1, 2, 3...)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <input
                  type="text"
                  maxLength={600}
                  value={memPhoto}
                  onChange={(e) => setMemPhoto(e.target.value)}
                  placeholder="URL de fotografía del representante (opcional)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={1000}
                  value={memResp}
                  onChange={(e) => setMemResp(e.target.value)}
                  placeholder="Descripción de sus funciones..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                  >
                    {editingMemId ? 'Guardar representante' : 'Agregar representante'}
                  </button>
                  {editingMemId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMemId(null);
                        setMemName('');
                        setMemRole('');
                        setMemResp('');
                        setMemPhoto('');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {members.map((m) => (
                  <div key={m.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-red-700 font-semibold">{m.role}</p>
                      <p className="text-sm font-bold text-slate-900 truncate">{m.fullName}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMemId(m.id.startsWith('demo_') ? null : m.id);
                          setMemName(m.fullName);
                          setMemRole(m.role);
                          setMemResp(m.responsibilities);
                          setMemPhoto(m.photoUrl);
                          setMemOrder(m.displayOrder);
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Editar integrante"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {!m.id.startsWith('demo_') && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteMember(m.id);
                            notify('Integrante eliminado.');
                          }}
                          className="p-2 rounded-lg border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          aria-label="Eliminar integrante"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'configuracion' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Información de contacto y franja de novedades
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Correo institucional
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={120}
                      value={cfgEmail}
                      onChange={(e) => setCfgEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ubicación de oficina
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={cfgLocation}
                      onChange={(e) => setCfgLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Horario de atención
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={cfgHours}
                      onChange={(e) => setCfgHours(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Instagram oficial
                    </label>
                    <input
                      type="url"
                      maxLength={240}
                      value={cfgInstagram}
                      onChange={(e) => setCfgInstagram(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Facebook oficial
                    </label>
                    <input
                      type="url"
                      maxLength={240}
                      value={cfgFacebook}
                      onChange={(e) => setCfgFacebook(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      TikTok oficial
                    </label>
                    <input
                      type="url"
                      maxLength={240}
                      value={cfgTiktok}
                      onChange={(e) => setCfgTiktok(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Aviso superior de novedades
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={cfgBanner}
                    onChange={(e) => setCfgBanner(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 cursor-pointer"
                >
                  Guardar configuración
                </button>
              </form>

              <form
                onSubmit={handleAddAdmin}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Representantes autorizados para ingresar al Panel Admin
                </h2>
                <p className="text-xs text-slate-500">
                  Agrega las cuentas Google de los integrantes autorizados del Municipio Escolar.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="correo.google@gmail.com"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Nombre del representante"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value)}
                    placeholder="Cargo en el Municipio"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Autorizar representante</span>
                </button>

                <div className="pt-4 border-t border-slate-100 divide-y divide-slate-100">
                  <div className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-900">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                      <p className="text-slate-500">Administrador principal del sistema</p>
                    </div>
                  </div>
                  {admins.map((adm) => (
                    <div key={adm.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {adm.displayName} ({adm.email})
                        </p>
                        <p className="text-slate-500">{adm.roleLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await removeAuthorizedAdmin(adm.id);
                          notify('Acceso revocado.');
                        }}
                        className="text-red-700 hover:underline cursor-pointer"
                      >
                        Revocar
                      </button>
                    </div>
                  ))}
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CalendarSection } from './components/CalendarSection';
import {
  CampaignsTransparencySection,
  CouncilMembersSection,
  GallerySection,
} from './components/CouncilSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { NewsSection } from './components/NewsSection';
import { ParticipationSection } from './components/ParticipationSection';
import { PollsSection } from './components/PollsSection';
import { ContactSection, ResourcesSection } from './components/ResourcesContactSection';
import {
  DEMO_ACTIVITIES,
  DEMO_GALLERY,
  DEMO_MEMBERS,
  DEMO_NEWS,
  DEMO_POLLS,
  DEMO_PROJECTS,
  DEMO_SETTINGS,
} from './data/demoData';
import { auth } from './firebase';
import {
  checkUserIsAuthorizedAdmin,
  subscribeToActivities,
  subscribeToGallery,
  subscribeToMembers,
  subscribeToNews,
  subscribeToPolls,
  subscribeToPollVotes,
  subscribeToProjects,
  subscribeToSettings,
} from './services/firestoreService';
import type {
  ActivityItem,
  CouncilMember,
  GalleryPhoto,
  InstitutionalSettings,
  NavSection,
  NewsItem,
  PollItem,
  PollVote,
  ProjectItem,
} from './types/municipio';

function MunicipioApp() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Firebase Auth state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

  // Live Firestore collections (fall back to clearly labeled demo templates if empty)
  const [liveNews, setLiveNews] = useState<NewsItem[]>([]);
  const [liveActivities, setLiveActivities] = useState<ActivityItem[]>([]);
  const [liveMembers, setLiveMembers] = useState<CouncilMember[]>([]);
  const [liveProjects, setLiveProjects] = useState<ProjectItem[]>([]);
  const [liveGallery, setLiveGallery] = useState<GalleryPhoto[]>([]);
  const [livePolls, setLivePolls] = useState<PollItem[]>([]);
  const [pollVotes, setPollVotes] = useState<PollVote[]>([]);
  const [liveSettings, setLiveSettings] = useState<InstitutionalSettings | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        const authorized = await checkUserIsAuthorizedAdmin(nextUser.email);
        setIsAuthorizedAdmin(authorized);
      } else {
        setIsAuthorizedAdmin(false);
      }
      setAuthLoading(false);
    });

    const unsubNews = subscribeToNews(setLiveNews);
    const unsubActivities = subscribeToActivities(setLiveActivities);
    const unsubMembers = subscribeToMembers(setLiveMembers);
    const unsubProjects = subscribeToProjects(setLiveProjects);
    const unsubGallery = subscribeToGallery(setLiveGallery);
    const unsubPolls = subscribeToPolls(setLivePolls);
    const unsubVotes = subscribeToPollVotes(setPollVotes);
    const unsubSettings = subscribeToSettings(setLiveSettings);

    return () => {
      unsubAuth();
      unsubNews();
      unsubActivities();
      unsubMembers();
      unsubProjects();
      unsubGallery();
      unsubPolls();
      unsubVotes();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNews = (item: NewsItem | null) => {
    setSelectedNews(item);
    if (item && activeSection !== 'noticias') {
      setActiveSection('noticias');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const news = liveNews.length > 0 ? liveNews : DEMO_NEWS;
  const activities = liveActivities.length > 0 ? liveActivities : DEMO_ACTIVITIES;
  const members = liveMembers.length > 0 ? liveMembers : DEMO_MEMBERS;
  const projects = liveProjects.length > 0 ? liveProjects : DEMO_PROJECTS;
  const gallery = liveGallery.length > 0 ? liveGallery : DEMO_GALLERY;
  const polls = livePolls.length > 0 ? livePolls : DEMO_POLLS;
  const settings = liveSettings || DEMO_SETTINGS;

  const hasFirestoreSeed =
    liveNews.length > 0 ||
    liveActivities.length > 0 ||
    liveMembers.length > 0 ||
    liveProjects.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        isAdminActive={Boolean(user && isAuthorizedAdmin)}
      />

      {/* Secondary Sub-navigation Strip for Quick Access to All Institutional Sections */}
      {activeSection !== 'admin' && (
        <div className="bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto text-xs font-medium text-slate-600">
            {[
              { id: 'inicio' as NavSection, label: 'Inicio' },
              { id: 'noticias' as NavSection, label: 'Noticias y comunicados' },
              { id: 'calendario' as NavSection, label: 'Calendario' },
              { id: 'participacion' as NavSection, label: 'Buzón y seguimiento' },
              { id: 'encuestas' as NavSection, label: 'Encuestas' },
              { id: 'municipio' as NavSection, label: 'Integrantes' },
              { id: 'campanas' as NavSection, label: 'Campañas y transparencia' },
              { id: 'galeria' as NavSection, label: 'Galería' },
              { id: 'recursos' as NavSection, label: 'Recursos' },
              { id: 'contacto' as NavSection, label: 'Contáctanos' },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleNavigate(sub.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeSection === sub.id
                    ? 'bg-red-50 text-red-700 font-semibold'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeSection === 'inicio' && (
          <HomeView
            news={news}
            activities={activities}
            projects={projects}
            settings={settings}
            isUsingDemoFallback={!hasFirestoreSeed}
            onNavigate={handleNavigate}
            onSelectNews={handleSelectNews}
          />
        )}

        {activeSection === 'noticias' && (
          <NewsSection
            news={news}
            selectedNews={selectedNews}
            onSelectNews={setSelectedNews}
          />
        )}

        {activeSection === 'calendario' && <CalendarSection activities={activities} />}

        {activeSection === 'participacion' && <ParticipationSection />}

        {activeSection === 'encuestas' && (
          <PollsSection
            polls={polls}
            votes={pollVotes}
            isFirestorePolls={livePolls.length > 0}
          />
        )}

        {activeSection === 'municipio' && <CouncilMembersSection members={members} />}

        {activeSection === 'campanas' && <CampaignsTransparencySection projects={projects} />}

        {activeSection === 'galeria' && <GallerySection photos={gallery} />}

        {activeSection === 'recursos' && <ResourcesSection onNavigate={handleNavigate} />}

        {activeSection === 'contacto' && (
          <ContactSection settings={settings} onNavigate={handleNavigate} />
        )}

        {activeSection === 'admin' && (
          <AdminPanel
            user={user}
            authLoading={authLoading}
            isAuthorizedAdmin={isAuthorizedAdmin}
            news={news}
            activities={activities}
            members={members}
            projects={projects}
            gallery={gallery}
            polls={polls}
            pollVotes={pollVotes}
            settings={settings}
            hasFirestoreSeed={hasFirestoreSeed}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={handleNavigate} />

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Regresar al inicio"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-red-700 transition-colors cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="hidden sm:inline">Inicio</span>
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MunicipioApp />
    </ErrorBoundary>
  );
}

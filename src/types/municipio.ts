export type NewsCategory = 'noticia' | 'comunicado' | 'aviso' | 'campana';
export type ActivityCategory = 'evento' | 'concurso' | 'reunion' | 'deportiva' | 'cultural';
export type ProjectCategory =
  | 'solidaria'
  | 'ambiental'
  | 'convivencia'
  | 'integracion'
  | 'infraestructura'
  | 'academica';
export type ProjectStatus = 'planificado' | 'en_ejecucion' | 'completado';
export type GalleryCategory = 'actividades' | 'eventos' | 'campanas' | 'concursos' | 'momentos';
export type SuggestionCategory =
  | 'convivencia'
  | 'infraestructura'
  | 'deportes_cultura'
  | 'medio_ambiente'
  | 'academico'
  | 'otro';
export type SuggestionStatus = 'recibido' | 'en_revision' | 'en_proceso' | 'completado';
export type InquiryStatus = 'recibido' | 'en_revision' | 'respondido';
export type TrackingStatus = 'recibido' | 'en_revision' | 'en_proceso' | 'respondido' | 'completado';

export type NavSection =
  | 'inicio'
  | 'noticias'
  | 'calendario'
  | 'participacion'
  | 'encuestas'
  | 'municipio'
  | 'galeria'
  | 'campanas'
  | 'recursos'
  | 'contacto'
  | 'admin';

export interface NewsItem {
  id: string;
  title: string;
  category: NewsCategory;
  summary: string;
  content: string;
  imageUrl: string;
  publishedDate: string;
  authorRole: string;
  isFeatured: boolean;
  isDemo: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: ActivityCategory;
  date: string;
  time: string;
  location: string;
  description: string;
  isFeatured: boolean;
  isDemo: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CouncilMember {
  id: string;
  fullName: string;
  role: string;
  responsibilities: string;
  photoUrl: string;
  displayOrder: number;
  isDemo: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  status: ProjectStatus;
  progress: number;
  impactSummary: string;
  imageUrl: string;
  isCampaign: boolean;
  isDemo: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  imageUrl: string;
  dateLabel: string;
  isDemo: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PollItem {
  id: string;
  question: string;
  description: string;
  options: string[];
  isActive: boolean;
  resultsPublished: boolean;
  isDemo: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PollVote {
  id: string;
  pollId: string;
  optionIndex: number;
  voterToken: string;
  createdAt?: unknown;
}

export interface SuggestionItem {
  id: string;
  studentName: string;
  gradeSection: string;
  category: SuggestionCategory;
  description: string;
  trackingCode: string;
  status: SuggestionStatus;
  adminResponse: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryItem {
  id: string;
  studentName: string;
  gradeSection: string;
  subject: string;
  question: string;
  trackingCode: string;
  status: InquiryStatus;
  adminResponse: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProposalTracking {
  trackingCode: string;
  recordType: 'sugerencia' | 'consulta';
  categoryOrSubject: string;
  status: TrackingStatus;
  publicNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InstitutionalSettings {
  institutionalEmail: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  officeLocation: string;
  officeHours: string;
  announcementBanner: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface AuthorizedAdmin {
  id: string;
  email: string;
  displayName: string;
  roleLabel: string;
  addedBy: string;
  createdAt?: unknown;
}

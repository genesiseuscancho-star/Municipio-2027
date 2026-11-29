import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEMO_ACTIVITIES,
  DEMO_GALLERY,
  DEMO_MEMBERS,
  DEMO_NEWS,
  DEMO_POLLS,
  DEMO_PROJECTS,
  DEMO_SETTINGS,
} from '../data/demoData';
import { db, emailToDocKey, handleFirestoreError, OperationType } from '../firebase';
import type {
  ActivityItem,
  AuthorizedAdmin,
  CouncilMember,
  GalleryPhoto,
  InquiryItem,
  InquiryStatus,
  InstitutionalSettings,
  NewsItem,
  PollItem,
  PollVote,
  ProjectItem,
  ProposalTracking,
  SuggestionCategory,
  SuggestionItem,
  SuggestionStatus,
  TrackingStatus,
} from '../types/municipio';

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${randomPart}`;
}

function generateTrackingCode(prefix: 'SUG' | 'CON'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function getOrCreateVoterToken(): string {
  const key = 'fe_alegria_32_voter_token';
  try {
    const existing = localStorage.getItem(key);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const token = `vt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, token);
    return token;
  } catch {
    return `vt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

// --- Public Real-Time Subscriptions ---

export function subscribeToNews(onData: (items: NewsItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'news'), orderBy('publishedDate', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsItem, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'news')
  );
}

export function subscribeToActivities(onData: (items: ActivityItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'activities'), orderBy('date', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityItem, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'activities')
  );
}

export function subscribeToMembers(onData: (items: CouncilMember[]) => void): Unsubscribe {
  const q = query(collection(db, 'members'), orderBy('displayOrder', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CouncilMember, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'members')
  );
}

export function subscribeToProjects(onData: (items: ProjectItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'projects'), orderBy('progress', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'projects')
  );
}

export function subscribeToGallery(onData: (items: GalleryPhoto[]) => void): Unsubscribe {
  const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryPhoto, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'gallery')
  );
}

export function subscribeToPolls(onData: (items: PollItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'polls'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PollItem, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'polls')
  );
}

export function subscribeToPollVotes(onData: (items: PollVote[]) => void): Unsubscribe {
  const q = query(collection(db, 'pollVotes'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PollVote, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'pollVotes')
  );
}

export function subscribeToSettings(onData: (settings: InstitutionalSettings | null) => void): Unsubscribe {
  return onSnapshot(
    doc(db, 'settings', 'institutional'),
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as InstitutionalSettings);
      } else {
        onData(null);
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, 'settings/institutional')
  );
}

// --- Admin-Only Subscriptions ---

export function subscribeToSuggestions(onData: (items: SuggestionItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'suggestions'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SuggestionItem, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'suggestions')
  );
}

export function subscribeToInquiries(onData: (items: InquiryItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryItem, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'inquiries')
  );
}

export function subscribeToAuthorizedAdmins(onData: (items: AuthorizedAdmin[]) => void): Unsubscribe {
  const q = query(collection(db, 'authorizedAdmins'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuthorizedAdmin, 'id'>) }));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'authorizedAdmins')
  );
}

export async function checkUserIsAuthorizedAdmin(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  if (email.toLowerCase() === 'genesiseuscate@gmail.com') return true;
  const key = emailToDocKey(email);
  try {
    const snap = await getDoc(doc(db, 'authorizedAdmins', key));
    return snap.exists();
  } catch {
    return false;
  }
}

// --- Public Student Actions ---

export async function submitSuggestion(input: {
  studentName: string;
  gradeSection: string;
  category: SuggestionCategory;
  description: string;
}): Promise<string> {
  const suggestionId = generateId('sug');
  const trackingCode = generateTrackingCode('SUG');
  const cleanName = input.studentName.trim().slice(0, 100);
  const cleanGrade = input.gradeSection.trim().slice(0, 40);
  const cleanDesc = input.description.trim().slice(0, 2000);

  const categoryLabels: Record<SuggestionCategory, string> = {
    convivencia: 'Convivencia escolar',
    infraestructura: 'Infraestructura y espacios',
    deportes_cultura: 'Deportes y cultura',
    medio_ambiente: 'Medio ambiente',
    academico: 'Apoyo académico',
    otro: 'Otra iniciativa',
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'suggestions', suggestionId), {
      studentName: cleanName,
      gradeSection: cleanGrade,
      category: input.category,
      description: cleanDesc,
      trackingCode,
      status: 'recibido',
      adminResponse: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'proposalTracking', trackingCode), {
      trackingCode,
      recordType: 'sugerencia',
      categoryOrSubject: categoryLabels[input.category],
      status: 'recibido',
      publicNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return trackingCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `suggestions/${suggestionId}`);
  }
}

export async function submitInquiry(input: {
  studentName: string;
  gradeSection: string;
  subject: string;
  question: string;
}): Promise<string> {
  const inquiryId = generateId('inq');
  const trackingCode = generateTrackingCode('CON');
  const cleanName = input.studentName.trim().slice(0, 100);
  const cleanGrade = input.gradeSection.trim().slice(0, 40);
  const cleanSubject = input.subject.trim().slice(0, 140);
  const cleanQuestion = input.question.trim().slice(0, 2000);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'inquiries', inquiryId), {
      studentName: cleanName,
      gradeSection: cleanGrade,
      subject: cleanSubject,
      question: cleanQuestion,
      trackingCode,
      status: 'recibido',
      adminResponse: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'proposalTracking', trackingCode), {
      trackingCode,
      recordType: 'consulta',
      categoryOrSubject: cleanSubject,
      status: 'recibido',
      publicNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return trackingCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `inquiries/${inquiryId}`);
  }
}

export async function lookupTrackingCode(code: string): Promise<ProposalTracking | null> {
  const normalized = code.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]{6,24}$/.test(normalized)) {
    return null;
  }
  try {
    const snap = await getDoc(doc(db, 'proposalTracking', normalized));
    if (!snap.exists()) return null;
    return snap.data() as ProposalTracking;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `proposalTracking/${normalized}`);
  }
}

export async function castPollVote(pollId: string, optionIndex: number, voterToken: string): Promise<void> {
  const voteId = `${pollId}_${voterToken}`;
  try {
    await setDoc(doc(db, 'pollVotes', voteId), {
      pollId,
      optionIndex,
      voterToken,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `pollVotes/${voteId}`);
  }
}

// --- Admin CRUD Operations ---

export async function saveNewsItem(
  adminUid: string,
  payload: Omit<NewsItem, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateId('news');
  const cleanPayload = {
    title: payload.title.trim().slice(0, 160),
    category: payload.category,
    summary: payload.summary.trim().slice(0, 400),
    content: payload.content.trim().slice(0, 5000),
    imageUrl: payload.imageUrl.trim().slice(0, 600),
    publishedDate: payload.publishedDate.trim().slice(0, 30),
    authorRole: payload.authorRole.trim().slice(0, 100),
    isFeatured: Boolean(payload.isFeatured),
    isDemo: Boolean(payload.isDemo),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'news', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'news', id), {
        ...cleanPayload,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `news/${id}`);
  }
}

export async function deleteNewsItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `news/${id}`);
  }
}

export async function saveActivityItem(
  adminUid: string,
  payload: Omit<ActivityItem, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateId('act');
  const cleanPayload = {
    title: payload.title.trim().slice(0, 160),
    category: payload.category,
    date: payload.date.trim().slice(0, 30),
    time: payload.time.trim().slice(0, 30),
    location: payload.location.trim().slice(0, 140),
    description: payload.description.trim().slice(0, 2000),
    isFeatured: Boolean(payload.isFeatured),
    isDemo: Boolean(payload.isDemo),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'activities', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'activities', id), {
        ...cleanPayload,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `activities/${id}`);
  }
}

export async function deleteActivityItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'activities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `activities/${id}`);
  }
}

export async function saveMember(
  adminUid: string,
  payload: Omit<CouncilMember, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateId('mem');
  const cleanPayload = {
    fullName: payload.fullName.trim().slice(0, 120),
    role: payload.role.trim().slice(0, 120),
    responsibilities: payload.responsibilities.trim().slice(0, 1000),
    photoUrl: payload.photoUrl.trim().slice(0, 600),
    displayOrder: Math.max(0, Math.min(100, Number(payload.displayOrder) || 0)),
    isDemo: Boolean(payload.isDemo),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'members', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'members', id), {
        ...cleanPayload,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `members/${id}`);
  }
}

export async function deleteMember(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'members', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `members/${id}`);
  }
}

export async function saveProject(
  adminUid: string,
  payload: Omit<ProjectItem, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateId('proj');
  const cleanPayload = {
    title: payload.title.trim().slice(0, 160),
    category: payload.category,
    description: payload.description.trim().slice(0, 3000),
    status: payload.status,
    progress: Math.max(0, Math.min(100, Math.round(Number(payload.progress) || 0))),
    impactSummary: payload.impactSummary.trim().slice(0, 500),
    imageUrl: payload.imageUrl.trim().slice(0, 600),
    isCampaign: Boolean(payload.isCampaign),
    isDemo: Boolean(payload.isDemo),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'projects', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'projects', id), {
        ...cleanPayload,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `projects/${id}`);
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function saveGalleryPhoto(
  adminUid: string,
  payload: Omit<GalleryPhoto, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateId('gal');
  const cleanPayload = {
    title: payload.title.trim().slice(0, 140),
    category: payload.category,
    caption: payload.caption.trim().slice(0, 400),
    imageUrl: payload.imageUrl.trim().slice(0, 600),
    dateLabel: payload.dateLabel.trim().slice(0, 40),
    isDemo: Boolean(payload.isDemo),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'gallery', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'gallery', id), {
        ...cleanPayload,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `gallery/${id}`);
  }
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

export async function savePoll(
  adminUid: string,
  payload: Omit<PollItem, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateId('poll');
  const cleanOptions = payload.options
    .map((opt) => opt.trim().slice(0, 120))
    .filter((opt) => opt.length > 0)
    .slice(0, 6);
  const cleanPayload = {
    question: payload.question.trim().slice(0, 240),
    description: payload.description.trim().slice(0, 500),
    options: cleanOptions,
    isActive: Boolean(payload.isActive),
    resultsPublished: Boolean(payload.resultsPublished),
    isDemo: Boolean(payload.isDemo),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'polls', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'polls', id), {
        ...cleanPayload,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `polls/${id}`);
  }
}

export async function deletePoll(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'polls', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `polls/${id}`);
  }
}

export async function respondToSuggestion(
  id: string,
  trackingCode: string,
  status: SuggestionStatus,
  adminResponse: string
): Promise<void> {
  const cleanResponse = adminResponse.trim().slice(0, 1500);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'suggestions', id), {
      status,
      adminResponse: cleanResponse,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'proposalTracking', trackingCode), {
      status: status as TrackingStatus,
      publicNote: cleanResponse,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `suggestions/${id}`);
  }
}

export async function deleteSuggestion(id: string, trackingCode: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'suggestions', id));
    batch.delete(doc(db, 'proposalTracking', trackingCode));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `suggestions/${id}`);
  }
}

export async function respondToInquiry(
  id: string,
  trackingCode: string,
  status: InquiryStatus,
  adminResponse: string
): Promise<void> {
  const cleanResponse = adminResponse.trim().slice(0, 1500);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'inquiries', id), {
      status,
      adminResponse: cleanResponse,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'proposalTracking', trackingCode), {
      status: status as TrackingStatus,
      publicNote: cleanResponse,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function deleteInquiry(id: string, trackingCode: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'inquiries', id));
    batch.delete(doc(db, 'proposalTracking', trackingCode));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
  }
}

export async function saveSettings(
  adminUid: string,
  settings: Omit<InstitutionalSettings, 'updatedBy' | 'updatedAt'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'institutional'), {
      institutionalEmail: settings.institutionalEmail.trim().slice(0, 120),
      instagramUrl: settings.instagramUrl.trim().slice(0, 240),
      facebookUrl: settings.facebookUrl.trim().slice(0, 240),
      tiktokUrl: settings.tiktokUrl.trim().slice(0, 240),
      officeLocation: settings.officeLocation.trim().slice(0, 160),
      officeHours: settings.officeHours.trim().slice(0, 160),
      announcementBanner: settings.announcementBanner.trim().slice(0, 240),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/institutional');
  }
}

export async function addAuthorizedAdmin(
  adminUid: string,
  payload: { email: string; displayName: string; roleLabel: string }
): Promise<void> {
  const cleanEmail = payload.email.trim().toLowerCase().slice(0, 120);
  const key = emailToDocKey(cleanEmail);
  try {
    await setDoc(doc(db, 'authorizedAdmins', key), {
      email: cleanEmail,
      displayName: payload.displayName.trim().slice(0, 100),
      roleLabel: payload.roleLabel.trim().slice(0, 80),
      addedBy: adminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `authorizedAdmins/${key}`);
  }
}

export async function removeAuthorizedAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'authorizedAdmins', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `authorizedAdmins/${id}`);
  }
}

export async function seedDemoContentToFirestore(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);

    for (const item of DEMO_NEWS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'news', id), {
        ...rest,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEMO_ACTIVITIES) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'activities', id), {
        ...rest,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEMO_MEMBERS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'members', id), {
        ...rest,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEMO_PROJECTS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'projects', id), {
        ...rest,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEMO_GALLERY) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'gallery', id), {
        ...rest,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEMO_POLLS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'polls', id), {
        ...rest,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'settings', 'institutional'), {
      ...DEMO_SETTINGS,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_demo');
  }
}

import { initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  getDoc,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
export const db = app ? getFirestore(app) : null;

const localKey = 'waffle-den-session';
const attemptKey = 'waffle-den-attempt';
const visitorKey = 'waffle-den-visitor';

export function getSession() {
  const visitorId = localStorage.getItem(visitorKey) || crypto.randomUUID();
  localStorage.setItem(visitorKey, visitorId);

  const existingAttempt = sessionStorage.getItem(attemptKey);
  if (existingAttempt) return JSON.parse(existingAttempt);

  const previousSession = localStorage.getItem(localKey);
  const previousVisitCount = previousSession ? JSON.parse(previousSession).visitCount || 0 : Number(localStorage.getItem('waffle-den-visits') || 0);
  const session = {
    id: visitorId,
    attemptId: crypto.randomUUID(),
    openedAt: Date.now(),
    visitCount: previousVisitCount + 1,
    device: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1100 ? 'tablet' : 'desktop',
  };
  localStorage.setItem(localKey, JSON.stringify(session));
  sessionStorage.setItem(attemptKey, JSON.stringify(session));
  localStorage.setItem('waffle-den-visits', String(session.visitCount));
  return session;
}

export async function trackEvent(type, payload = {}) {
  const session = getSession();
  const event = {
    type,
    sessionId: session.id,
    visitorId: session.id,
    attemptId: session.attemptId || session.id,
    device: session.device,
    revisitCount: session.visitCount,
    path: window.location.pathname,
    timeSpent: Math.round((Date.now() - session.openedAt) / 1000),
    createdAt: serverTimestamp(),
    ...payload,
  };

  if (!db) {
    const offline = JSON.parse(localStorage.getItem('waffle-den-offline-events') || '[]');
    offline.push({ ...event, createdAt: new Date().toISOString() });
    localStorage.setItem('waffle-den-offline-events', JSON.stringify(offline.slice(-200)));
    return;
  }

  await addDoc(collection(db, 'invitationEvents'), event);
  const attemptPatch = {
    attemptId: event.attemptId,
    visitorId: event.visitorId,
    device: event.device,
    revisitCount: event.revisitCount,
    lastEvent: type,
    lastSeenAt: serverTimestamp(),
    timeSpent: event.timeSpent,
    noClicks: increment(type === 'no_click' ? 1 : 0),
    yesClicks: increment(type === 'yes_click' ? 1 : 0),
    envelopeOpens: increment(type === 'envelope_open' ? 1 : 0),
    ribbonCuts: increment(type === 'ribbon_cut' ? 1 : 0),
    heartGames: increment(type === 'heart_game_complete' ? 1 : 0),
    pageViews: increment(type === 'page_view' ? 1 : 0),
  };
  if (type === 'open') {
    attemptPatch.openedAt = serverTimestamp();
  }
  if (payload.page) {
    attemptPatch.mostViewedPage = payload.page;
  }
  await setDoc(doc(db, 'invitationAttempts', event.attemptId), attemptPatch, { merge: true });

  const statIncrements = {
    totalOpens: increment(type === 'open' ? 1 : 0),
    totalCloses: increment(type === 'close' ? 1 : 0),
    noClicks: increment(type === 'no_click' ? 1 : 0),
    yesClicks: increment(type === 'yes_click' ? 1 : 0),
    envelopeOpens: increment(type === 'envelope_open' ? 1 : 0),
    ribbonCuts: increment(type === 'ribbon_cut' ? 1 : 0),
    heartGames: increment(type === 'heart_game_complete' ? 1 : 0),
    pageViews: increment(type === 'page_view' ? 1 : 0),
  };

  await setDoc(
    doc(db, 'invitationStats', 'summary'),
    {
      ...statIncrements,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function updateSessionPage(pageIndex, label) {
  const session = getSession();
  localStorage.setItem('waffle-den-most-viewed-page', label);
  if (!db) return;
  await updateDoc(doc(db, 'invitationSessions', session.attemptId), {
    visitorId: session.id,
    attemptId: session.attemptId,
    mostViewedPage: label,
    lastPageIndex: pageIndex,
    lastSeenAt: serverTimestamp(),
  }).catch(() =>
    setDoc(doc(db, 'invitationSessions', session.attemptId), {
      visitorId: session.id,
      attemptId: session.attemptId,
      openedAt: serverTimestamp(),
      device: session.device,
      revisitCount: session.visitCount,
      mostViewedPage: label,
      lastPageIndex: pageIndex,
    }),
  );
}

export async function fetchAdminData() {
  if (!db) {
    const offline = JSON.parse(localStorage.getItem('waffle-den-offline-events') || '[]');
    return { events: offline.reverse(), stats: summarizeEvents(offline), attempts: summarizeAttempts(offline), offline: true };
  }
  const eventsQuery = query(collection(db, 'invitationEvents'), orderBy('createdAt', 'desc'), limit(80));
  const attemptsQuery = query(collection(db, 'invitationAttempts'), orderBy('lastSeenAt', 'desc'), limit(40));
  const [eventsSnap, statsSnap, attemptsSnap] = await Promise.all([
    getDocs(eventsQuery),
    getDoc(doc(db, 'invitationStats', 'summary')),
    getDocs(attemptsQuery),
  ]);
  const events = eventsSnap.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  const attempts = attemptsSnap.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  return {
    events,
    stats: statsSnap.exists() ? { ...summarizeEvents(events), ...statsSnap.data() } : summarizeEvents(events),
    attempts: attempts.length ? attempts : summarizeAttempts(events),
    offline: false,
  };
}

function summarizeEvents(events) {
  return events.reduce(
    (acc, event) => {
      acc.total += 1;
      if (event.type === 'open') acc.opens += 1;
      if (event.type === 'close') acc.closes += 1;
      if (event.type === 'no_click') acc.no += 1;
      if (event.type === 'yes_click') acc.yes += 1;
      if (event.type === 'envelope_open') acc.envelope += 1;
      if (event.type === 'ribbon_cut') acc.ribbon += 1;
      if (event.type === 'heart_game_complete') acc.game += 1;
      if (event.type === 'page_view') {
        acc.pageViews += 1;
        acc.pages[event.page] = (acc.pages[event.page] || 0) + 1;
      }
      return acc;
    },
    { total: 0, opens: 0, closes: 0, no: 0, yes: 0, envelope: 0, ribbon: 0, game: 0, pageViews: 0, pages: {} },
  );
}

function summarizeAttempts(events) {
  const attempts = events.reduce((acc, event) => {
    const id = event.attemptId || event.sessionId || event.id || 'legacy';
    if (!acc[id]) {
      acc[id] = {
        id,
        attemptId: id,
        visitorId: event.visitorId || event.sessionId || 'legacy',
        device: event.device || 'unknown',
        noClicks: 0,
        yesClicks: 0,
        envelopeOpens: 0,
        ribbonCuts: 0,
        heartGames: 0,
        pageViews: 0,
        timeSpent: 0,
        mostViewedPage: event.page || event.type,
        openedAt: event.createdAt,
        lastSeenAt: event.createdAt,
        lastEvent: event.type,
      };
    }
    const attempt = acc[id];
    if (event.type === 'no_click') attempt.noClicks += 1;
    if (event.type === 'yes_click') attempt.yesClicks += 1;
    if (event.type === 'envelope_open') attempt.envelopeOpens += 1;
    if (event.type === 'ribbon_cut') attempt.ribbonCuts += 1;
    if (event.type === 'heart_game_complete') attempt.heartGames += 1;
    if (event.type === 'page_view') {
      attempt.pageViews += 1;
      attempt.mostViewedPage = event.page || attempt.mostViewedPage;
    }
    attempt.timeSpent = Math.max(attempt.timeSpent || 0, event.timeSpent || 0);
    attempt.lastSeenAt = event.createdAt || attempt.lastSeenAt;
    attempt.lastEvent = event.type;
    return acc;
  }, {});

  return Object.values(attempts).sort((a, b) => toMillis(b.lastSeenAt) - toMillis(a.lastSeenAt));
}

function toMillis(value) {
  if (!value) return 0;
  if (value.seconds) return value.seconds * 1000;
  return new Date(value).getTime() || 0;
}

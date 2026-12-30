const API_BASE = 'https://morpheus.gametheory.in/api';
const PREFERRED_CLUSTER_NAME = 'Kaggadasapura';
const PREFERRED_FACILITY_NAME = 'Game Theory Double Road Indiranagar';
const AUTH_STORAGE_KEY = 'gametheory.dashboard.auth.v1';
const DEVICE_ID_STORAGE_KEY = 'gametheory.dashboard.deviceId.v1';
const RATINGS_STORAGE_KEY = 'gametheory.dashboard.ratings.v1';
const HISTORY_STREAK_STORAGE_KEY = 'gametheory.dashboard.historyStreaks.v1';
const HISTORY_DAYS = 5;
const HISTORY_CACHE_VERSION = 1;
const DASHBOARD_CACHE_STORAGE_KEY = 'gametheory.dashboard.cache.v3';
const DASHBOARD_CACHE_VERSION = 3;
const CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_SPORT = 'Badminton';
const REFRESH_INTERVAL_MS = 30 * 60 * 1000;
let refreshTimerId = null;

const ICONS = {
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="3"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11z"></path><circle cx="12" cy="10" r="2.5"></circle></svg>`,
  skill: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M8 9h8M8 13h5"></path></svg>`,
  shuttle: `<svg viewBox="0 0 240 240" aria-hidden="true"><g transform="rotate(-26 120 120)"><path d="M120 170 L68 44 Q120 16 172 44 Z" fill="#cbd5e1" fill-opacity=".14" stroke="#cbd5e1" stroke-opacity=".25" stroke-width="2"></path><path d="M120 170 L86 35 M120 170 L101 28 M120 170 L120 26 M120 170 L139 28 M120 170 L154 35" stroke="#e2e8f0" stroke-opacity=".25" stroke-width="1.5"></path><path d="M81 70 Q120 50 159 70" fill="none" stroke="#e2e8f0" stroke-opacity=".18" stroke-width="1.5"></path><path d="M91 95 Q120 78 149 95" fill="none" stroke="#e2e8f0" stroke-opacity=".16" stroke-width="1.5"></path><path d="M101 122 Q120 110 139 122" fill="none" stroke="#e2e8f0" stroke-opacity=".14" stroke-width="1.5"></path><ellipse cx="120" cy="170" rx="20" ry="18" fill="#94a3b8" fill-opacity=".5" stroke="#cbd5e1" stroke-opacity=".28" stroke-width="2"></ellipse></g></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10"></path><path d="M10 20V4"></path><path d="M16 20v-7"></path><path d="M22 20V13"></path></svg>`,
  door: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3h5v18h-5"></path><path d="M14 3H5v18h9"></path><circle cx="11.5" cy="12" r="1" fill="currentColor" stroke="none"></circle></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 5 16 12 9 19"></polyline></svg>`,
};

const state = {
  auth: loadJson(AUTH_STORAGE_KEY) || null,
  deviceId: getOrCreateDeviceId(),
  ratings: loadJson(RATINGS_STORAGE_KEY) || {},
  games: [],
  dateRange: [],
  historyRange: [],
  historyStreaks: {},
  clusterName: '',
  clusterId: '',
  facilityName: PREFERRED_FACILITY_NAME,
  allInsights: null,
  dashboardCache: null,
  loadedDates: new Set(),
  filters: { date: null, availability: 'all', skill: 'all', query: '' },
  pendingPhone: '',
  failures: 0,
};

const authOverlay = document.getElementById('authOverlay');
const authStepPhone = document.getElementById('authStepPhone');
const authStepOtp = document.getElementById('authStepOtp');
const phoneForm = document.getElementById('phoneForm');
const otpForm = document.getElementById('otpForm');
const phoneInput = document.getElementById('phoneInput');
const otpInput = document.getElementById('otpInput');
const phoneError = document.getElementById('phoneError');
const otpError = document.getElementById('otpError');
const sendOtpBtn = document.getElementById('sendOtpBtn');
const verifyOtpBtn = document.getElementById('verifyOtpBtn');
const changePhoneBtn = document.getElementById('changePhoneBtn');
const otpSubtitle = document.getElementById('otpSubtitle');
const dashboardView = document.getElementById('dashboardView');
const loadingView = document.getElementById('loadingView');
const loadingText = document.getElementById('loadingText');
const dashboardContent = document.getElementById('dashboardContent');
const logoutBtn = document.getElementById('logoutBtn');
const refreshBtn = document.getElementById('refreshBtn');
const navbarUser = document.getElementById('navbarUser');
const modalRoot = document.getElementById('modalRoot');
const toastRoot = document.getElementById('toastRoot');

function loadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function readCachedHistoryStreaks(rangeKey) {
  const cache = loadJson(HISTORY_STREAK_STORAGE_KEY);
  if (!cache || cache.version !== HISTORY_CACHE_VERSION || !cache.ranges || typeof cache.ranges !== 'object') {
    return null;
  }
  const entry = cache.ranges[rangeKey];
  if (!entry
    || entry.facility !== PREFERRED_FACILITY_NAME
    || !entry.streaks
    || typeof entry.streaks !== 'object') {
    return null;
  }
  return entry.streaks;
}

function saveCachedHistoryStreaks(rangeKey, streaks) {
  const existing = loadJson(HISTORY_STREAK_STORAGE_KEY);
  const cache = existing
    && existing.version === HISTORY_CACHE_VERSION
    && existing.ranges
    && typeof existing.ranges === 'object'
    ? existing
    : { version: HISTORY_CACHE_VERSION, ranges: {} };
  cache.version = HISTORY_CACHE_VERSION;
  cache.ranges = cache.ranges || {};
  cache.ranges[rangeKey] = {
    facility: PREFERRED_FACILITY_NAME,
    fetchedAt: new Date().toISOString(),
    streaks,
  };
  const entries = Object.entries(cache.ranges);
  if (entries.length > 5) {
    entries.sort((a, b) => String(a[1]?.fetchedAt || '').localeCompare(String(b[1]?.fetchedAt || '')));
    while (entries.length > 5) {
      const [oldestKey] = entries.shift();
      delete cache.ranges[oldestKey];
    }
  }
  saveJson(HISTORY_STREAK_STORAGE_KEY, cache);
}

function emptyDashboardCache() {
  return { version: DASHBOARD_CACHE_VERSION, daily: {}, details: {} };
}

function loadDashboardCache() {
  const cache = loadJson(DASHBOARD_CACHE_STORAGE_KEY);
  if (!cache
    || cache.version !== DASHBOARD_CACHE_VERSION
    || !cache.daily
    || typeof cache.daily !== 'object'
    || !cache.details
    || typeof cache.details !== 'object') {
    return emptyDashboardCache();
  }
  cache.daily = cache.daily || {};
  cache.details = cache.details || {};
  return cache;
}

function saveDashboardCache(cache) {
  saveJson(DASHBOARD_CACHE_STORAGE_KEY, cache);
}

function clearDashboardCache() {
  localStorage.removeItem(DASHBOARD_CACHE_STORAGE_KEY);
  state.dashboardCache = emptyDashboardCache();
}

function isCacheFresh(fetchedAt) {
  const timestamp = Date.parse(fetchedAt || '');
  return Number.isFinite(timestamp) && Date.now() - timestamp <= CACHE_TTL_MS;
}

function compactListItem(item) {
  return {
    id: item.id,
    type: item.type,
    gameTypeFilterTag: item.gameTypeFilterTag,
    name: item.name,
    startTime: item.startTime,
    eventDate: item.eventDate,
    duration: item.duration,
    status: item.status,
    skillLevels: item.skillLevels,
    allowedCapacity: item.allowedCapacity,
    filledCapacity: item.filledCapacity,
    facility: item.facility ? { _id: item.facility._id, name: item.facility.name } : undefined,
    sport: item.sport ? { _id: item.sport._id, name: item.sport.name } : undefined,
  };
}

function compactDetails(details) {
  return {
    facilityName: details.facilityName,
    sportName: details.sportName,
    allowedCapacity: details.allowedCapacity,
    filledCapacity: details.filledCapacity,
    skillLevels: details.skillLevels,
    isBooked: details.isBooked,
    isWaitlisted: details.isWaitlisted,
    allowBooking: details.allowBooking,
    canJoinWaitlist: details.canJoinWaitlist,
    playerList: Array.isArray(details.playerList)
      ? details.playerList.map((player) => ({
          id: player.id,
          userId: player.userId,
          firstName: player.firstName,
          name: player.name,
          profilePictureUrl: player.profilePictureUrl,
          guestsInvitedCount: player.guestsInvitedCount,
        }))
      : [],
  };
}

function getCachedDayItems(cache, date) {
  const entry = cache?.daily?.[date];
  if (!entry || !Array.isArray(entry.games) || !isCacheFresh(entry.fetchedAt)) return null;
  return entry.games;
}

function saveCachedDayItems(cache, date, items) {
  cache.daily = cache.daily || {};
  cache.daily[date] = { fetchedAt: new Date().toISOString(), games: items };
}

function getDetailsCacheKey(date, gameId) {
  return `${date}:${gameId}`;
}

function getCachedDetails(cache, date, gameId) {
  const key = getDetailsCacheKey(date, gameId);
  const entry = cache?.details?.[key];
  if (!entry || !entry.details || !isCacheFresh(entry.fetchedAt)) return null;
  return entry.details;
}

function saveCachedDetails(cache, date, gameId, details) {
  const key = getDetailsCacheKey(date, gameId);
  cache.details = cache.details || {};
  cache.details[key] = { fetchedAt: new Date().toISOString(), details };
}

function getOrCreateDeviceId() {
  let id = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (!id) {
    const random = (window.crypto && typeof window.crypto.randomUUID === 'function')
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    id = `trinity-web-${random}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
  }
  return id;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getInitials(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function displayName(player) {
  const guests = Math.max(0, Number(player?.guestsInvitedCount) || 0);
  return guests > 0 ? `${player.name} + ${guests}` : player.name;
}

function streakLabel(streak) {
  const days = Number(streak) || 0;
  if (days < 2) return '';
  return `${days >= 4 ? '🔥 ' : ''}${days}-day streak`;
}

function getIstDateRange(days = 7) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const start = Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day));
  return Array.from({ length: days }, (_, index) => (
    new Date(start + index * 86400000).toISOString().slice(0, 10)
  ));
}

function parseDateOnly(dateString) {
  const [year, month, day] = String(dateString).slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function getDateRangeBefore(dateString, days) {
  const start = parseDateOnly(dateString).getTime();
  return Array.from({ length: days }, (_, index) => (
    new Date(start - (days - index) * 86400000).toISOString().slice(0, 10)
  ));
}

function historyRangeKey(dates) {
  if (!dates || !dates.length) return '';
  return `${dates[0]}:${dates[dates.length - 1]}`;
}

function formatDateLabel(dateString, compact = false) {
  const date = new Date(`${String(dateString).slice(0, 10)}T12:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return String(dateString);
  const options = compact
    ? { month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' }
    : { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' };
  return new Intl.DateTimeFormat('en-IN', options).format(date);
}

function formatWeekday(dateString) {
  const date = new Date(`${String(dateString).slice(0, 10)}T12:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(date).toUpperCase();
}

function formatTime(timeString) {
  const match = String(timeString || '').match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(timeString || 'Time TBD');
  let hour = Number(match[1]);
  const minute = match[2];
  const suffix = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${suffix}`;
}

function longestStreak(dateStrings) {
  const timestamps = [...new Set(dateStrings)].map((value) => parseDateOnly(value).getTime()).sort((a, b) => a - b);
  if (!timestamps.length) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < timestamps.length; i += 1) {
    if (timestamps[i] - timestamps[i - 1] === 86400000) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

function computeHistoricalStreaks(historyGames, historyDates) {
  if (!historyDates.length) return {};
  const endDate = historyDates[historyDates.length - 1];
  const players = new Map();
  for (const game of historyGames) {
    const seenInGame = new Set();
    for (const player of game.players) {
      const key = player.userId || player.id || player.name;
      if (!key || seenInGame.has(key)) continue;
      seenInGame.add(key);
      let datesBySport = players.get(key);
      if (!datesBySport) {
        datesBySport = new Map();
        players.set(key, datesBySport);
      }
      const sport = game.sport || 'Unknown';
      if (!datesBySport.has(sport)) datesBySport.set(sport, new Set());
      datesBySport.get(sport).add(game.date);
    }
  }

  const streaks = {};
  for (const [key, datesBySport] of players.entries()) {
    let best = 0;
    for (const dateSet of datesBySport.values()) {
      let count = 0;
      let cursor = parseDateOnly(endDate).getTime();
      while (count < historyDates.length && dateSet.has(new Date(cursor).toISOString().slice(0, 10))) {
        count += 1;
        cursor -= 86400000;
      }
      if (count > best) best = count;
    }
    streaks[key] = best;
  }
  return streaks;
}

function getPlayerRating(key) {
  if (typeof state.ratings[key] === 'number') return state.ratings[key];
  let hash = 2166136261;
  for (const char of String(key || 'player')) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const rating = Number((3.6 + ((hash >>> 0) % 140) / 100).toFixed(1));
  state.ratings[key] = rating;
  saveJson(RATINGS_STORAGE_KEY, state.ratings);
  return rating;
}

function setButtonLoading(button, loading, label) {
  if (loading) {
    button.dataset.originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = label;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalLabel || label;
  }
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  toastRoot.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
}

async function apiFetch(path, { method = 'GET', auth = true, body } = {}) {
  const headers = {
    client: 'tintin',
    'device-id': state.deviceId,
  };
  if (auth) {
    if (!state.auth?.accessToken) {
      const error = new Error('Please sign in again.');
      error.status = 401;
      throw error;
    }
    headers.Accept = 'application/json';
    headers.Authorization = `Bearer ${state.auth.accessToken}`;
    headers['app-platform'] = 'android';
  } else {
    headers.Accept = '*/*';
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkError) {
    const error = new Error('Could not reach the Game Theory API.');
    error.cause = networkError;
    throw error;
  }

  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { message: text };
  }

  if (!response.ok) {
    const nestedError = payload?.error;
    const message = (typeof nestedError === 'string' ? nestedError : nestedError?.message)
      || payload?.message
      || payload?.toast
      || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  if (payload && payload.success === false) {
    const message = payload?.message || payload?.toast || 'The Game Theory API rejected the request.';
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

function showAuthOverlay(message = '') {
  authOverlay.classList.remove('hidden');
  authStepPhone.classList.remove('hidden');
  authStepOtp.classList.add('hidden');
  phoneError.textContent = message || '';
  otpError.textContent = '';
  dashboardView.classList.add('hidden');
  loadingView.classList.add('hidden');
  logoutBtn.classList.add('hidden');
  refreshBtn.classList.add('hidden');
  navbarUser.textContent = '';
  document.body.style.overflow = 'hidden';
  setTimeout(() => phoneInput.focus(), 50);
}

function hideAuthOverlay() {
  authOverlay.classList.add('hidden');
  document.body.style.overflow = '';
}

function clearAuth() {
  state.auth = null;
  localStorage.removeItem(AUTH_STORAGE_KEY);
  clearDashboardCache();
  state.games = [];
  state.historyRange = [];
  state.historyStreaks = {};
  state.allInsights = null;
  dashboardContent.innerHTML = '';
}

function showDashboardShell() {
  dashboardView.classList.remove('hidden');
  logoutBtn?.classList.remove('hidden');
  refreshBtn?.classList.remove('hidden');
  navbarUser.textContent = state.auth?.fullName || state.auth?.userId || '';
}

async function handleSendOtp(event) {
  event.preventDefault();
  const phone = phoneInput.value.replace(/\D/g, '');
  if (phone.length !== 10) {
    phoneError.textContent = 'Enter a valid 10-digit phone number.';
    return;
  }
  phoneError.textContent = '';
  setButtonLoading(sendOtpBtn, true, 'Sending OTP…');
  try {
    await apiFetch('/auth/v1/login/otp', {
      method: 'POST',
      auth: false,
      body: { phoneNumber: phone, countryCode: '91' },
    });
    state.pendingPhone = phone;
    authStepPhone.classList.add('hidden');
    authStepOtp.classList.remove('hidden');
    otpSubtitle.textContent = `We sent a code to +91 ${phone}.`;
    otpInput.value = '';
    otpError.textContent = '';
    otpInput.focus();
    showToast('OTP sent.');
  } catch (error) {
    phoneError.textContent = error.message || 'Could not send OTP.';
  } finally {
    setButtonLoading(sendOtpBtn, false, 'Send OTP');
  }
}

async function handleVerifyOtp(event) {
  event.preventDefault();
  const otp = otpInput.value.replace(/\D/g, '');
  if (otp.length < 4) {
    otpError.textContent = 'Enter the OTP you received.';
    return;
  }
  otpError.textContent = '';
  setButtonLoading(verifyOtpBtn, true, 'Verifying…');
  try {
    const payload = await apiFetch('/auth/v1/login/verify-otp', {
      method: 'POST',
      auth: false,
      body: { phoneNumber: state.pendingPhone, countryCode: '91', otp },
    });
    const source = payload?.data && typeof payload.data === 'object' ? payload.data : payload;
    const accessToken = source?.accessToken;
    const userId = source?.userId;
    if (!accessToken || !userId) {
      throw new Error(payload?.message || payload?.toast || 'OTP verification did not return a token.');
    }
    state.auth = {
      accessToken,
      refreshToken: source?.refreshToken || '',
      userId,
      fullName: source?.fullName || '',
    };
    saveJson(AUTH_STORAGE_KEY, state.auth);
    hideAuthOverlay();
    showDashboardShell();
    await loadDashboardData(true);
    startRefreshTimer();
    showToast('Signed in. Loading live games…');
  } catch (error) {
    otpError.textContent = error.message || 'Could not verify the OTP.';
  } finally {
    setButtonLoading(verifyOtpBtn, false, 'Verify');
  }
}

function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  });
  return Promise.all(workers).then(() => results);
}

function normalizeDetailsResponse(payload) {
  if (payload?.data && typeof payload.data === 'object') return payload.data;
  return payload || {};
}

function buildGame(item, details, date) {
  const sportName = item?.sport?.name || details.sportName || 'Sport';
  const facilityName = details.facilityName || item?.facility?.name || PREFERRED_FACILITY_NAME;
  const players = Array.isArray(details.playerList)
    ? details.playerList
        .filter((player) => player && typeof player === 'object')
        .map((player) => {
          const name = String(player.firstName || player.name || 'Player');
          const userId = String(player.userId || player.id || name);
          return {
            id: String(player.id || userId),
            userId,
            name,
            profilePictureUrl: String(player.profilePictureUrl || ''),
            guestsInvitedCount: Math.max(0, Number(player.guestsInvitedCount) || 0),
          };
        })
    : [];

  const skillLevels = Array.isArray(item?.skillLevels) && item.skillLevels.length
    ? item.skillLevels.map(String)
    : (Array.isArray(details.skillLevels) ? details.skillLevels.map(String) : []);
  const skillKey = skillLevels.length ? skillLevels.join(' / ') : 'Open';

  return {
    id: String(item?.id || details.membershipBookingId || ''),
    date,
    eventDate: String(item?.eventDate || details.eventDate || date),
    startTime: String(item?.startTime || details.startTime || ''),
    duration: item?.duration ?? details.duration ?? null,
    sport: String(sportName),
    name: String(item?.name || `${sportName} - Game`),
    skillLevels,
    skillKey,
    facility: String(facilityName),
    facilityId: String(item?.facility?._id || details.facilityId || ''),
    sportId: String(item?.sport?._id || details.sportId || ''),
    filledCapacity: Number.isFinite(Number(item?.filledCapacity)) ? Number(item.filledCapacity) : Number(details.filledCapacity ?? 0),
    allowedCapacity: Number.isFinite(Number(item?.allowedCapacity)) ? Number(item.allowedCapacity) : Number(details.allowedCapacity ?? 0),
    players,
    status: String(item?.status || ''),
    isBooked: details.isBooked === true,
    isWaitlisted: details.isWaitlisted === true,
    allowBooking: details.allowBooking === true,
    canJoinWaitlist: details.canJoinWaitlist === true,
    includesMe: Boolean(state.auth?.userId && players.some((player) => player.userId === state.auth.userId)),
  };
}

async function fetchGamesForDates(dates, clusterId, progressLabel) {
  state.dashboardCache = state.dashboardCache || loadDashboardCache();
  const cache = state.dashboardCache;

  const listPayloads = await mapWithConcurrency(dates, 4, async (date) => {
    const cachedItems = getCachedDayItems(cache, date);
    if (cachedItems) {
      return { date, items: cachedItems, cached: true };
    }
    const payload = await apiFetch(
      `/membership-booking/v1/booking/membership/list?clubId=${encodeURIComponent(clusterId)}&date=${encodeURIComponent(date)}`
    );
    const rawItems = Array.isArray(payload?.data?.membershipBookingResponse)
      ? payload.data.membershipBookingResponse
      : [];
    const items = rawItems
      .filter((item) => (
        item
        && item.type === 'MEMBERSHIP_BOOKING'
        && item.gameTypeFilterTag === 'GAMES'
        && String(item.facility?.name || '') === PREFERRED_FACILITY_NAME
        && String(item.sport?.name || '') === FETCH_SPORT
      ))
      .map(compactListItem);
    saveCachedDayItems(cache, date, items);
    return { date, items, cached: false };
  });

  const candidates = [];
  const seen = new Set();
  for (const { date, items } of listPayloads) {
    for (const item of items) {
      if (!item || item.type !== 'MEMBERSHIP_BOOKING' || item.gameTypeFilterTag !== 'GAMES') continue;
      if (String(item.facility?.name || '') !== PREFERRED_FACILITY_NAME) continue;
      if (String(item.sport?.name || '') !== FETCH_SPORT) continue;
      const id = String(item.id || '');
      if (!id || seen.has(id)) continue;
      seen.add(id);
      candidates.push({ item, date });
    }
  }

  if (!candidates.length) {
    saveDashboardCache(cache);
    return [];
  }

  let completed = 0;
  const games = [];
  loadingText.textContent = `${progressLabel} 0/${candidates.length}`;
  await mapWithConcurrency(candidates, 6, async ({ item, date }) => {
    const cachedDetails = getCachedDetails(cache, date, item.id);
    let details = cachedDetails;
    if (!details) {
      const params = new URLSearchParams({
        id: String(item.id),
        type: 'MEMBERSHIP_BOOKING',
        sportId: String(item.sport?._id || ''),
        facilityId: String(item.facility?._id || ''),
        eventDate: String(item.eventDate || date).slice(0, 10),
        startTime: String(item.startTime || ''),
        userId: String(state.auth.userId || ''),
      });
      try {
        const detailsPayload = await apiFetch(`/membership-booking/tintin/v1/booking/membership?${params.toString()}`);
        details = compactDetails(normalizeDetailsResponse(detailsPayload));
        saveCachedDetails(cache, date, item.id, details);
      } catch (error) {
        if (error.status === 401) throw error;
        state.failures += 1;
      }
    }
    if (details) {
      const game = buildGame(item, details, date);
      if (game.id) games.push(game);
    }
    completed += 1;
    loadingText.textContent = `${progressLabel} ${completed}/${candidates.length}`;
  });

  saveDashboardCache(cache);

  games.sort((a, b) => (
    a.date.localeCompare(b.date)
    || a.startTime.localeCompare(b.startTime)
    || a.sport.localeCompare(b.sport)
    || a.skillKey.localeCompare(b.skillKey)
  ));
  return games;
}

function startRefreshTimer() {
  if (refreshTimerId) return;
  refreshTimerId = setInterval(() => {
    if (state.auth?.accessToken) loadDashboardData(true);
  }, REFRESH_INTERVAL_MS);
}

function mergeGames(existingGames, newGames) {
  const byId = new Map();
  for (const game of existingGames) byId.set(game.id, game);
  for (const game of newGames) byId.set(game.id, game);
  return [...byId.values()].sort((a, b) => (
    a.date.localeCompare(b.date)
    || a.startTime.localeCompare(b.startTime)
    || a.sport.localeCompare(b.sport)
    || a.skillKey.localeCompare(b.skillKey)
  ));
}

function getRequestedLoadDates(forceRefresh) {
  if (forceRefresh || !state.filters.date || state.filters.date === 'all') {
    return [...state.dateRange];
  }
  return [state.filters.date];
}

async function loadDashboardData(forceRefresh = false) {
  if (!state.auth?.accessToken) {
    showAuthOverlay();
    return;
  }
  if (forceRefresh) {
    clearDashboardCache();
    state.games = [];
    state.loadedDates.clear();
  }
  hideAuthOverlay();
  showDashboardShell();
  loadingView.classList.remove('hidden');
  dashboardContent.innerHTML = '';
  loadingText.textContent = 'Fetching the next 7 days from Game Theory…';
  state.failures = 0;

  try {
    state.dateRange = getIstDateRange(7);
    if (!state.filters.date) state.filters.date = state.dateRange[0];
    state.historyRange = getDateRangeBefore(state.dateRange[0], HISTORY_DAYS);
    const rangeKey = historyRangeKey(state.historyRange);
    const cachedHistoryStreaks = readCachedHistoryStreaks(rangeKey);
    const requestedDates = getRequestedLoadDates(forceRefresh);
    const missingDates = requestedDates.filter((date) => !state.loadedDates.has(date));

    if (!forceRefresh && !missingDates.length) {
      updateDashboard();
      loadingView.classList.add('hidden');
      return;
    }

    const clusterPayload = await apiFetch('/membership/v1/tintin/membership/all-access-clusters');
    const clusters = Array.isArray(clusterPayload?.data) ? clusterPayload.data : [];
    const cluster = clusters.find((item) => String(item?.name || '').toLowerCase() === PREFERRED_CLUSTER_NAME.toLowerCase());
    if (!cluster?.id) {
      throw new Error(`Could not find the ${PREFERRED_CLUSTER_NAME} cluster.`);
    }
    state.clusterName = cluster.name;
    state.clusterId = cluster.id;

    loadingText.textContent = 'Fetching activity lists for Double Road…';
    const fetchedGames = await fetchGamesForDates(missingDates, cluster.id, 'Loading game rosters…');

    let historyStreaks = cachedHistoryStreaks;
    if (!historyStreaks) {
      loadingText.textContent = 'Fetching historical activity lists…';
      try {
        const failuresBeforeHistory = state.failures;
        const historyGames = await fetchGamesForDates(
          state.historyRange,
          cluster.id,
          'Loading historical rosters…'
        );
        historyStreaks = computeHistoricalStreaks(historyGames, state.historyRange);
        if (state.failures === failuresBeforeHistory) {
          saveCachedHistoryStreaks(rangeKey, historyStreaks);
        }
      } catch (historyError) {
        if (historyError.status === 401) throw historyError;
        state.failures += 1;
        historyStreaks = {};
      }
    }

    state.games = forceRefresh
      ? fetchedGames
      : mergeGames(state.games, fetchedGames);
    for (const date of missingDates) state.loadedDates.add(date);
    state.historyStreaks = historyStreaks || {};
    state.allInsights = computeInsights(state.games);
    hideLoadingAndRender();
    if (state.failures > 0) {
      showToast(`${state.failures} request(s) could not be loaded.`, true);
    }
  } catch (error) {
    if (error.status === 401) {
      clearAuth();
      showAuthOverlay('Your session expired. Please sign in again.');
      return;
    }
    loadingView.classList.add('hidden');
    dashboardContent.innerHTML = `
      <div class="section-card">
        <div class="section-header">
          <div>
            <h2>Could not load the dashboard</h2>
            <p>${escapeHtml(error.message || 'Something went wrong while fetching Game Theory data.')}</p>
          </div>
        </div>
        <button class="btn-primary" type="button" data-retry>Try again</button>
      </div>
    `;
  }
}

function hideLoadingAndRender() {
  loadingView.classList.add('hidden');
  showDashboardShell();
  renderDashboardShell();
}

function computeInsights(games) {
  const players = new Map();
  for (const game of games) {
    const uniqueKeys = new Set();
    for (const player of game.players) {
      const key = player.userId || player.id || player.name;
      if (uniqueKeys.has(key)) continue;
      uniqueKeys.add(key);
      let record = players.get(key);
      if (!record) {
        record = {
          userId: key,
          name: player.name,
          profilePictureUrl: player.profilePictureUrl || '',
          guestsInvitedCount: player.guestsInvitedCount || 0,
          games: [],
          dates: new Set(),
          sports: new Set(),
        };
        players.set(key, record);
      }
      if (!record.profilePictureUrl && player.profilePictureUrl) {
        record.profilePictureUrl = player.profilePictureUrl;
      }
      record.guestsInvitedCount = Math.max(
        record.guestsInvitedCount || 0,
        Number(player.guestsInvitedCount) || 0
      );
      record.games.push(game);
      record.dates.add(game.date);
      record.sports.add(game.sport);
    }
  }

  for (const record of players.values()) {
    record.count = record.games.length;
    record.streak = Object.prototype.hasOwnProperty.call(state.historyStreaks || {}, record.userId)
      ? Math.max(0, Number(state.historyStreaks[record.userId]) || 0)
      : 0;
    record.rating = getPlayerRating(record.userId);
    record.badges = [];
    if (record.streak >= 2) record.badges.push(streakLabel(record.streak));
    if (record.count >= 4) record.badges.push('🏆 Volume');
    if (record.dates.size >= 3) record.badges.push('🎯 Consistent');
    if (record.rating >= 4.5) record.badges.push('⭐ Top Rated');
  }

  const allPlayers = [...players.values()];
  const frequent = [...allPlayers]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 5);
  const rated = [...allPlayers]
    .sort((a, b) => b.rating - a.rating || b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 5);
  const streaks = allPlayers
    .filter((player) => player.streak >= 2)
    .sort((a, b) => b.streak - a.streak || b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 5);
  const openSpots = games.reduce((total, game) => (
    total + Math.max(0, (Number(game.allowedCapacity) || 0) - (Number(game.filledCapacity) || 0))
  ), 0);
  const totalCapacity = games.reduce((total, game) => total + Math.max(0, Number(game.allowedCapacity) || 0), 0);
  const totalFilled = games.reduce((total, game) => total + Math.max(0, Number(game.filledCapacity) || 0), 0);
  const occupancyPercent = totalCapacity > 0 ? Math.round((totalFilled / totalCapacity) * 100) : 0;

  return {
    players,
    allPlayers,
    frequent,
    rated,
    streaks,
    stats: {
      gameCount: games.length,
      activePlayers: allPlayers.length,
      openSpots,
      totalFilled,
      totalCapacity,
      occupancyPercent,
    },
  };
}

function getFilteredGames() {
  const { date, availability, skill, query } = state.filters;
  const search = query.trim().toLowerCase();
  return state.games.filter((game) => {
    if (date && date !== 'all' && game.date !== date) return false;
    if (availability === 'open') {
      const allowed = Number(game.allowedCapacity) || 0;
      const filled = Number(game.filledCapacity) || 0;
      if (allowed - filled <= 0) return false;
    }
    if (skill !== 'all' && game.skillKey !== skill) return false;
    if (search && !game.players.some((player) => player.name.toLowerCase().includes(search))) return false;
    return true;
  });
}

function renderDashboardShell() {
  const dateOptions = state.dateRange.map((date) => (
    `<option value="${escapeHtml(date)}">${escapeHtml(formatDateLabel(date))}</option>`
  )).join('');
  const skills = [...new Set(state.games.map((game) => game.skillKey))].sort();
  const skillOptions = skills.map((skill) => (
    `<option value="${escapeHtml(skill)}">${escapeHtml(skill)}</option>`
  )).join('');

  dashboardContent.innerHTML = `
    <div class="hero-card">
      <div class="hero-content">
        <div class="hero-title">Game Theory: Uncut</div>
        <div class="hero-subtitle">Less Scrolling, More Smashing</div>
        <div class="hero-stats">
          <span class="hero-stat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>${escapeHtml(formatDateLabel(state.dateRange[0] || ''))} – ${escapeHtml(formatDateLabel(state.dateRange[state.dateRange.length - 1] || ''))}</span>
          </span>
        </div>
      </div>
    </div>

    <div id="statsContainer"></div>

    <div class="filter-card">
      <div class="filter-grid">
        <div class="filter-field">
          <label for="filterDate">Date</label>
          <select id="filterDate" class="filter-input">
            <option value="all">All 7 days</option>
            ${dateOptions}
          </select>
        </div>
        <div class="filter-field">
          <label for="filterAvailability">Availability</label>
          <select id="filterAvailability" class="filter-input">
            <option value="all">All games</option>
            <option value="open"${state.filters.availability === 'open' ? ' selected' : ''}>Open slots only</option>
          </select>
        </div>
        <div class="filter-field">
          <label for="filterSkill">Skill level</label>
          <select id="filterSkill" class="filter-input">
            <option value="all">All levels</option>
            ${skillOptions}
          </select>
        </div>
        <div class="filter-field">
          <label for="filterSearch">Player search</label>
          <input id="filterSearch" class="filter-input" type="search" placeholder="Search a player…" autocomplete="off">
        </div>
        <button id="resetFilters" class="btn-secondary filter-reset" type="button">Reset</button>
      </div>
    </div>

    <div id="filteredContent"></div>
  `;

  document.getElementById('filterDate').value = state.filters.date || 'all';
  document.getElementById('filterDate').addEventListener('change', (event) => {
    state.filters.date = event.target.value;
    const selectedDate = state.filters.date;
    if (!selectedDate || selectedDate === 'all' || !state.loadedDates.has(selectedDate)) {
      loadDashboardData();
      return;
    }
    updateDashboard();
  });
  document.getElementById('filterAvailability').addEventListener('change', (event) => {
    state.filters.availability = event.target.value;
    updateDashboard();
  });
  document.getElementById('filterSkill').addEventListener('change', (event) => {
    state.filters.skill = event.target.value;
    updateDashboard();
  });
  document.getElementById('filterSearch').addEventListener('input', (event) => {
    state.filters.query = event.target.value;
    updateDashboard();
  });
  document.getElementById('resetFilters').addEventListener('click', () => {
    state.filters = { date: state.dateRange[0] || null, availability: 'all', skill: 'all', query: '' };
    document.getElementById('filterDate').value = state.filters.date;
    document.getElementById('filterAvailability').value = state.filters.availability;
    document.getElementById('filterSkill').value = 'all';
    document.getElementById('filterSearch').value = '';
    updateDashboard();
  });

  updateDashboard();
}

function getStatsGames() {
  const { date, availability } = state.filters;
  return state.games.filter((game) => {
    if (date && date !== 'all' && game.date !== date) return false;
    if (availability === 'open') {
      const allowed = Number(game.allowedCapacity) || 0;
      const filled = Number(game.filledCapacity) || 0;
      if (allowed - filled <= 0) return false;
    }
    return true;
  });
}

function updateDashboard() {
  const games = getFilteredGames();
  const insights = computeInsights(games);
  const statsInsights = computeInsights(getStatsGames());
  const statsContainer = document.getElementById('statsContainer');
  const filteredContent = document.getElementById('filteredContent');
  if (!statsContainer || !filteredContent) return;
  statsContainer.innerHTML = renderStatsHtml(statsInsights.stats);
  filteredContent.innerHTML = renderSectionsHtml(games, insights);
}

function renderStatsHtml(stats) {
  return `
    <div class="stats-container">
      <div class="stat-card stat-card-upcoming">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        </div>
        <div>
          <div class="stat-label">Upcoming Games</div>
          <div class="stat-value">${stats.gameCount}</div>
          <div class="stat-subtitle">In the selected view</div>
        </div>
      </div>
      <div class="stat-card stat-card-players">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
          </svg>
        </div>
        <div>
          <div class="stat-label">Active Players</div>
          <div class="stat-value">${stats.activePlayers}</div>
          <div class="stat-subtitle">Unique players</div>
        </div>
      </div>
      <div class="stat-card stat-card-open">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="4" width="18" height="16" rx="1"></rect>
            <line x1="12" y1="4" x2="12" y2="20"></line>
            <line x1="3" y1="9.5" x2="21" y2="9.5"></line>
            <line x1="3" y1="14.5" x2="21" y2="14.5"></line>
          </svg>
        </div>
        <div>
          <div class="stat-label">Open Spots</div>
          <div class="stat-value">${stats.openSpots}</div>
          <div class="stat-subtitle">Across these games</div>
        </div>
      </div>
      <div class="stat-card stat-card-occupancy">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M4 19V5"></path>
            <path d="M4 19h16"></path>
            <rect x="7" y="12" width="3" height="7"></rect>
            <rect x="12" y="8" width="3" height="11"></rect>
            <rect x="17" y="4" width="3" height="15"></rect>
          </svg>
        </div>
        <div>
          <div class="stat-label">Occupancy</div>
          <div class="stat-value">${stats.occupancyPercent}%</div>
          <div class="stat-subtitle">${stats.totalFilled}/${stats.totalCapacity} spots filled</div>
        </div>
      </div>
    </div>
  `;
}

function avatarHtml(player, extraClass = '') {
  const initials = getInitials(player.name);
  if (player.profilePictureUrl) {
    return `<span class="avatar ${extraClass}"><img src="${escapeHtml(player.profilePictureUrl)}" alt="${escapeHtml(initials)}" loading="lazy"></span>`;
  }
  return `<span class="avatar ${extraClass}">${escapeHtml(initials)}</span>`;
}

function capacityBadge(game) {
  const allowed = Number(game.allowedCapacity) || 0;
  const filled = Number(game.filledCapacity) || 0;
  const icon = ICONS.users;
  if (!allowed) return `<span class="capacity-badge capacity-unknown">${icon}<span>UNKNOWN</span></span>`;
  if (filled >= allowed) return `<span class="capacity-badge capacity-full">${icon}<span>FULL</span></span>`;
  if (filled / allowed >= 0.8) return `<span class="capacity-badge capacity-nearly-full">${icon}<span>NEARLY FULL</span></span>`;
  return `<span class="capacity-badge capacity-open">${icon}<span>OPEN</span></span>`;
}

function renderGameCard(game) {
  const today = getIstDateRange(1)[0] === game.date;
  const weekday = formatWeekday(game.date);
  const datePrefix = today ? 'TODAY' : formatDateLabel(game.date, true).toUpperCase();
  const playerStacks = game.players.map((player) => `
    <div class="game-player-stack">
      ${avatarHtml(player)}
      <span class="game-player-name" title="${escapeHtml(displayName(player))}">${escapeHtml(displayName(player))}</span>
    </div>
  `).join('');
  const filled = Number(game.filledCapacity) || 0;
  const allowed = Number(game.allowedCapacity) || 0;
  const vacancy = Math.max(0, allowed - filled);
  const fillPercent = allowed > 0 ? Math.min(100, Math.round((filled / allowed) * 100)) : 0;
  const fillClass = allowed > 0 && filled >= allowed
    ? 'fill-full'
    : (allowed > 0 && filled / allowed >= 0.8 ? 'fill-nearly' : 'fill-open');
  const vacancyMarkup = vacancy > 0
    ? `<div class="game-card-divider-v"></div><div class="game-vacancy">${vacancy} vacanc${vacancy === 1 ? 'y' : 'ies'} remaining</div>`
    : '';

  return `
    <button class="game-card" type="button" data-game-id="${escapeHtml(game.id)}">
      <div class="game-card-art" aria-hidden="true">${ICONS.shuttle}</div>
      <div class="game-card-top">
        <div class="game-date-line">
          <span class="game-date-icon">${ICONS.calendar}</span>
          <span>${escapeHtml(datePrefix)} · ${escapeHtml(weekday)}</span>
        </div>
        <div class="game-top-right">
          ${capacityBadge(game)}
          <div class="game-players-stat">
            <div class="game-bottom-label"><span class="mini-icon">${ICONS.users}</span> Players</div>
            <div class="game-players-value">${filled} / ${allowed}</div>
            <div class="game-fill-bar" aria-label="${fillPercent}% full">
              <div class="game-fill-bar-inner ${fillClass}" style="width:${fillPercent}%"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="game-time-large">${escapeHtml(formatTime(game.startTime))}</div>
      <div class="game-title">${escapeHtml(game.sport)} · Game</div>
      <div class="game-meta">
        <span class="skill-pill"><span class="skill-icon">${ICONS.skill}</span>${escapeHtml(game.skillKey)}</span>
        <span class="facility-line"><span class="facility-icon">${ICONS.pin}</span>${escapeHtml(game.facility)}</span>
      </div>
      <div class="game-card-divider"></div>
      <div class="game-card-players">${playerStacks}</div>
    </button>
  `;
}

function renderLeaderRows(players, mode) {
  if (!players.length) return '<div class="empty-state">Not enough data yet.</div>';
  return players.map((player, index) => `
    <button class="leader-row" type="button" data-player-id="${escapeHtml(player.userId)}">
      <span class="rank">${index + 1}</span>
      ${avatarHtml(player)}
      <span class="leader-name">${escapeHtml(displayName(player))}</span>
      <span class="leader-value ${mode === 'rating' ? 'rating' : ''}">${mode === 'rating'
        ? `${player.rating.toFixed(1)} ★`
        : `${player.count} games`}</span>
    </button>
  `).join('');
}

function renderSectionsHtml(games, insights) {
  const gamesSection = `
    <section class="section-card">
      <div class="section-header">
        <div>
          <h2>Upcoming Games</h2>
          <p>${games.length} game${games.length === 1 ? '' : 's'} at ${escapeHtml(state.facilityName)}</p>
        </div>
        <span class="section-count">Next 7 days · Asia/Kolkata</span>
      </div>
      ${games.length ? `<div class="games-grid">${games.map(renderGameCard).join('')}</div>` : '<div class="empty-state">No games match those filters.</div>'}
    </section>
  `;

  const leaderboardsSection = `
    <section class="section-card">
      <div class="section-header">
        <div>
          <h2>Leaderboards</h2>
          <p>Frequent players and prototype ratings</p>
        </div>
      </div>
      <div class="leaderboard-columns">
        <div class="leaderboard-card">
          <h3>Most Frequent Players</h3>
          ${renderLeaderRows(insights.frequent, 'games')}
        </div>
        <div class="leaderboard-card">
          <h3>Top Rated <span class="leader-sub">random prototype ratings</span></h3>
          ${renderLeaderRows(insights.rated, 'rating')}
        </div>
      </div>
    </section>
  `;

  return `${gamesSection}${leaderboardsSection}`;
}

function closeModal() {
  modalRoot.innerHTML = '';
  document.body.style.overflow = '';
}

function getJoinState(game) {
  if (!state.auth?.accessToken) {
    return { enabled: false, label: 'Sign in to join', reason: 'Sign in to join this game.' };
  }
  if (game.isBooked || game.includesMe) {
    return { enabled: false, label: 'Already booked', reason: 'You are already booked in this game.' };
  }
  if (game.isWaitlisted) {
    return { enabled: false, label: 'Already waitlisted', reason: 'You are already on the waitlist for this game.' };
  }
  if (game.allowBooking) {
    return { enabled: true, label: 'Join game', reason: '' };
  }
  if (game.canJoinWaitlist) {
    return { enabled: true, label: 'Join waitlist', reason: 'Direct booking is unavailable. Joining will add you to the waitlist.' };
  }
  const allowed = Number(game.allowedCapacity) || 0;
  const filled = Number(game.filledCapacity) || 0;
  if (allowed && filled >= allowed) {
    return { enabled: false, label: 'Game full', reason: 'This game is full and waitlisting is not available.' };
  }
  return { enabled: false, label: 'Booking unavailable', reason: 'Booking is not currently allowed for this game.' };
}

async function createBookingForGame(game) {
  return apiFetch('/membership-booking/tintin/v1/booking/membership/create', {
    method: 'POST',
    body: {
      userId: state.auth.userId,
      bookingClient: 'TINTIN',
      bookingId: game.id,
      type: 'MEMBERSHIP_BOOKING',
      sportId: game.sportId,
      facilityId: game.facilityId,
      eventDate: game.eventDate || game.date,
    },
  });
}

function invalidateDashboardDate(cache, date) {
  if (!cache) return;
  if (cache.daily && typeof cache.daily === 'object') {
    delete cache.daily[date];
  }
  if (cache.details && typeof cache.details === 'object') {
    const prefix = `${date}:`;
    for (const key of Object.keys(cache.details)) {
      if (key.startsWith(prefix)) delete cache.details[key];
    }
  }
}

async function refreshGamesForDate(date) {
  if (!state.clusterId) {
    await loadDashboardData(true);
    return;
  }
  const cache = state.dashboardCache || loadDashboardCache();
  invalidateDashboardDate(cache, date);
  state.dashboardCache = cache;
  const refreshedGames = await fetchGamesForDates([date], state.clusterId, 'Refreshing game…');
  state.games = mergeGames(
    state.games.filter((game) => game.date !== date),
    refreshedGames
  );
  state.allInsights = computeInsights(state.games);
  updateDashboard();
}

async function handleJoinGameClick(button) {
  const gameId = button.dataset.joinGameId;
  const game = state.games.find((item) => item.id === gameId);
  if (!game || !state.auth?.accessToken) return;

  const joinState = getJoinState(game);
  if (!joinState.enabled) {
    showToast(joinState.reason, true);
    return;
  }

  setButtonLoading(button, true, 'Joining…');
  try {
    const response = await createBookingForGame(game);
    const data = response?.data && typeof response.data === 'object' ? response.data : {};
    const waitlisted = data.isWaitlisted === true || String(data.participantStatus || '') === 'WAITLISTED';
    showToast(waitlisted ? 'Added to the waitlist.' : 'Booking created.');
    closeModal();
    try {
      await refreshGamesForDate(game.date);
    } catch (refreshError) {
      if (refreshError.status === 401) {
        clearAuth();
        showAuthOverlay('Your session expired. Please sign in again.');
        return;
      }
      showToast('Booking created, but the view could not be refreshed.', true);
    }
  } catch (error) {
    if (error.status === 401) {
      clearAuth();
      showAuthOverlay('Your session expired. Please sign in again.');
      return;
    }
    showToast(error.message || 'Could not join this game.', true);
    setButtonLoading(button, false, getJoinState(game).label);
  }
}

function openGameModal(gameId) {
  const game = state.games.find((item) => item.id === gameId);
  if (!game) return;
  const joinState = getJoinState(game);
  const filled = Number(game.filledCapacity) || 0;
  const allowed = Number(game.allowedCapacity) || 0;
  const vacancies = Math.max(0, allowed - filled);
  const occupancyRatio = allowed > 0 ? filled / allowed : 0;
  const statusClass = occupancyRatio >= 1 ? 'full' : (occupancyRatio >= 0.8 ? 'nearly-full' : 'open');
  const playerRows = game.players.length
    ? game.players.map((player) => `
        <div class="detail-player-row">
          ${avatarHtml(player)}
          <span class="detail-player-name">${escapeHtml(displayName(player))}</span>
        </div>
      `).join('')
    : '<div class="empty-state">No players listed.</div>';

  modalRoot.innerHTML = `
    <div class="game-detail-modal" data-modal-backdrop>
      <div class="game-detail-card">
        <button class="btn-close" type="button" data-close-modal aria-label="Close">×</button>

        <div class="detail-header">
          <div class="detail-brand">${ICONS.shuttle}</div>
          <div class="detail-heading">
            <h2 class="detail-title">
              ${escapeHtml(game.sport)} — Game
              <span class="detail-status-dot ${statusClass}" aria-hidden="true"></span>
            </h2>
            <div class="detail-meta">
              <span class="detail-meta-item">${ICONS.calendar}<span>${escapeHtml(formatDateLabel(game.date))}</span></span>
              <span class="detail-meta-sep"></span>
              <span class="detail-meta-item">${ICONS.clock}<span>${escapeHtml(formatTime(game.startTime))} IST</span></span>
              <span class="detail-meta-sep"></span>
              <span class="detail-meta-item">${ICONS.pin}<span>${escapeHtml(game.facility)}</span></span>
            </div>
          </div>
        </div>

        <div class="detail-stats">
          <div class="detail-stat-tile">
            <span class="detail-stat-icon">${ICONS.chart}</span>
            <span class="detail-stat-copy">
              <span class="label">Skill Level</span>
              <span class="value">${escapeHtml(game.skillKey)}</span>
            </span>
          </div>
          <div class="detail-stat-tile">
            <span class="detail-stat-icon">${ICONS.users}</span>
            <span class="detail-stat-copy">
              <span class="label">Players</span>
              <span class="value">${filled} / ${allowed}</span>
            </span>
          </div>
          <div class="detail-stat-tile">
            <span class="detail-stat-icon">${ICONS.door}</span>
            <span class="detail-stat-copy">
              <span class="label">Vacancies</span>
              <span class="value">${vacancies}</span>
            </span>
          </div>
        </div>

        <div class="roster-heading">
          <h3>Roster</h3>
        </div>
        <div class="detail-player-list roster-grid">${playerRows}</div>

        ${joinState.enabled && joinState.reason
          ? `<div class="game-join-status">${escapeHtml(joinState.reason)}</div>`
          : ''}
        <button
          class="game-join-button${joinState.enabled ? '' : ' is-disabled'}"
          type="button"
          ${joinState.enabled ? `data-join-game-id="${escapeHtml(game.id)}"` : 'disabled'}
          title="${escapeHtml(joinState.reason)}"
        >
          ${ICONS.users}
          <span>${escapeHtml(joinState.label)}</span>
          ${ICONS.arrowRight}
        </button>
      </div>
    </div>
  `;
  document.body.style.overflow = 'hidden';
}

function openPlayerModal(playerId) {
  const player = state.allInsights?.players.get(playerId);
  if (!player) return;
  const gameRows = [...player.games]
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    .map((game) => `
      <div class="detail-player-row">
        <span class="detail-player-name">${escapeHtml(formatDateLabel(game.date))} · ${escapeHtml(formatTime(game.startTime))}</span>
        <span class="detail-player-meta">${escapeHtml(game.sport)} · ${game.filledCapacity}/${game.allowedCapacity} · ${escapeHtml(game.skillKey)}</span>
      </div>
    `).join('');

  modalRoot.innerHTML = `
    <div class="game-detail-modal" data-modal-backdrop>
      <div class="game-detail-card">
        <div class="detail-header">
          <div>
            <h2 class="detail-title">${escapeHtml(displayName(player))}</h2>
            <p class="detail-subtitle">${player.count} game${player.count === 1 ? '' : 's'} · ${player.streak}-day streak · ${player.rating.toFixed(1)} ★</p>
          </div>
          <button class="btn-close" type="button" data-close-modal aria-label="Close">×</button>
        </div>
        <div class="tags" style="margin-bottom:14px">
          ${player.badges.map((badge) => `<span class="tag">${escapeHtml(badge)}</span>`).join('')}
          <span class="tag rating">Rating: ${player.rating.toFixed(1)} ★</span>
        </div>
        <h3>Games in this view</h3>
        <div class="detail-player-list">${gameRows}</div>
        <div class="suggested-note">Ratings are random prototype values until you set real ratings.</div>
      </div>
    </div>
  `;
  document.body.style.overflow = 'hidden';
}

function bindEvents() {
  phoneForm.addEventListener('submit', handleSendOtp);
  otpForm.addEventListener('submit', handleVerifyOtp);
  changePhoneBtn.addEventListener('click', () => {
    authStepOtp.classList.add('hidden');
    authStepPhone.classList.remove('hidden');
    phoneError.textContent = '';
    otpError.textContent = '';
    phoneInput.focus();
  });
  phoneInput.addEventListener('input', () => {
    phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
  });
  otpInput.addEventListener('input', () => {
    otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6);
  });
  logoutBtn.addEventListener('click', () => {
    clearAuth();
    showAuthOverlay();
  });
  if (refreshBtn) refreshBtn.addEventListener('click', async () => {
    if (!state.auth?.accessToken) return;
    setButtonLoading(refreshBtn, true, 'Refreshing…');
    try {
      await loadDashboardData(true);
      startRefreshTimer();
      showToast('Refreshed live data.');
    } finally {
      setButtonLoading(refreshBtn, false, 'Refresh');
    }
  });

  dashboardContent.addEventListener('click', (event) => {
    const retry = event.target.closest('[data-retry]');
    if (retry) {
      loadDashboardData();
      return;
    }
    const gameCard = event.target.closest('.game-card');
    if (gameCard) {
      openGameModal(gameCard.dataset.gameId);
      return;
    }
    const playerButton = event.target.closest('[data-player-id]');
    if (playerButton) {
      openPlayerModal(playerButton.dataset.playerId);
    }
  });

  modalRoot.addEventListener('click', (event) => {
    const joinButton = event.target.closest('[data-join-game-id]');
    if (joinButton) {
      handleJoinGameClick(joinButton);
      return;
    }
    if (event.target === modalRoot || event.target.closest('[data-close-modal]') || event.target.matches('[data-modal-backdrop]')) {
      closeModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });
}

async function init() {
  bindEvents();
  if (state.auth?.accessToken) {
    state.filters.date = getIstDateRange(1)[0];
    hideAuthOverlay();
    showDashboardShell();
    await loadDashboardData();
    startRefreshTimer();
  } else {
    showAuthOverlay();
  }
}

init();

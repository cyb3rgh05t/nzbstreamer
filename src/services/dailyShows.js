// Daily & Late-Night TV Shows service
// Translates Stremio SxxExx queries to air-date strings (YYYY.MM.DD) for daily/late-night TV shows
// that are indexed on Usenet by air date rather than standard season/episode numbers.

let DAILY_SHOWS_ENABLED = true;
let DAILY_SHOWS_AUTO_DETECT = true;
let DAILY_SHOWS_CUSTOM_IDS = '';
let customIdSet = new Set();

const DAILY_GENRES = new Set([
  'talk-show',
  'talk show',
  'news',
  'soap',
  'game-show',
  'game show',
]);

const WELL_KNOWN_DAILY_SHOW_PATTERNS = [
  /\bdaily\s*show\b/i,
  /\btonight\s*show\b/i,
  /\blate\s*show\b/i,
  /\blate\s*night\b/i,
  /\bjimmy\s*kimmel\b/i,
  /\bseth\s*meyers\b/i,
  /\bstephen\s*colbert\b/i,
  /\blast\s*week\s*tonight\b/i,
  /\bbill\s*maher\b/i,
  /\bgood\s*morning\s*america\b/i,
  /\btoday\s*show\b/i,
  /\bwwe\s*(?:monday\s*night\s*)?raw\b/i,
  /\bwwe\s*smackdown\b/i,
];

// A season with more than this many episodes is only treated as daily when the episodes also air at a daily cadence.
const DAILY_SEASON_EPISODE_THRESHOLD = 35;
const DAILY_MAX_MEDIAN_GAP_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

function parseFlag(value, defaultValue) {
  const raw = (value ?? String(defaultValue)).toString().trim().toLowerCase();
  return !['false', '0', 'off', 'no'].includes(raw);
}

function reloadConfig() {
  DAILY_SHOWS_ENABLED = parseFlag(process.env.DAILY_SHOWS_ENABLED, true);
  DAILY_SHOWS_AUTO_DETECT = parseFlag(process.env.DAILY_SHOWS_AUTO_DETECT, true);
  DAILY_SHOWS_CUSTOM_IDS = (process.env.DAILY_SHOWS_CUSTOM_IDS || '').trim();

  customIdSet = new Set(
    DAILY_SHOWS_CUSTOM_IDS
      .split(/[,;\n]+/)
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean),
  );

  console.log('[DAILY SHOWS] Config reloaded', {
    enabled: DAILY_SHOWS_ENABLED,
    autoDetect: DAILY_SHOWS_AUTO_DETECT,
    customIdsCount: customIdSet.size,
  });
}

reloadConfig();

function isEnabled() {
  return DAILY_SHOWS_ENABLED;
}

function getConfig() {
  return {
    enabled: DAILY_SHOWS_ENABLED,
    autoDetect: DAILY_SHOWS_AUTO_DETECT,
    customIds: DAILY_SHOWS_CUSTOM_IDS,
  };
}

function medianGapDays(timestamps) {
  if (timestamps.length < 2) return null;
  const sorted = timestamps.slice().sort((a, b) => a - b);
  const gaps = [];
  for (let i = 1; i < sorted.length; i += 1) {
    gaps.push((sorted[i] - sorted[i - 1]) / DAY_MS);
  }
  gaps.sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}

function hasDailyCadence(cinemetaMeta) {
  if (!Array.isArray(cinemetaMeta?.videos)) return false;
  const bySeason = new Map();
  for (const video of cinemetaMeta.videos) {
    const season = Number(video?.season);
    if (!Number.isFinite(season)) continue;
    if (!bySeason.has(season)) bySeason.set(season, []);
    const time = Date.parse(video.released || video.firstAired || '');
    if (Number.isFinite(time)) bySeason.get(season).push(time);
  }
  for (const [season, dates] of bySeason) {
    const total = cinemetaMeta.videos.filter((v) => Number(v?.season) === season).length;
    if (total <= DAILY_SEASON_EPISODE_THRESHOLD) continue;
    const gap = medianGapDays(dates);
    if (gap !== null && gap <= DAILY_MAX_MEDIAN_GAP_DAYS) return true;
  }
  return false;
}

/**
 * Check if a series is identified as a daily / late-night show.
 */
function isDailyShow({ imdbId, tvdbId, tmdbId, cinemetaMeta, title } = {}) {
  if (!DAILY_SHOWS_ENABLED) return false;

  const candidates = [imdbId, tvdbId, tmdbId, title]
    .map((value) => (value ? String(value).trim().toLowerCase() : null))
    .filter(Boolean);
  if (candidates.some((candidate) => customIdSet.has(candidate))) {
    return true;
  }

  if (!DAILY_SHOWS_AUTO_DETECT) return false;

  const titleToCheck = title || cinemetaMeta?.name || cinemetaMeta?.title || '';
  if (titleToCheck && WELL_KNOWN_DAILY_SHOW_PATTERNS.some((pattern) => pattern.test(titleToCheck))) {
    return true;
  }

  const rawGenres = [];
  if (Array.isArray(cinemetaMeta?.genres)) rawGenres.push(...cinemetaMeta.genres);
  if (Array.isArray(cinemetaMeta?.genre)) rawGenres.push(...cinemetaMeta.genre);
  else if (cinemetaMeta?.genre) rawGenres.push(cinemetaMeta.genre);
  if (rawGenres.some((g) => typeof g === 'string' && DAILY_GENRES.has(g.trim().toLowerCase()))) {
    return true;
  }

  return hasDailyCadence(cinemetaMeta);
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function buildDateVariants(year, month, day) {
  const airDate = `${year}-${month}-${day}`;
  return {
    airDate,
    airDateDotted: `${year}.${month}.${day}`,
    airDateHyphenated: airDate,
    airDateSpaced: `${year} ${month} ${day}`,
    airDateCompact: `${year}${month}${day}`,
  };
}

/**
 * Format a date string (YYYY-MM-DD, optionally with a time) into structured air-date tokens.
 */
function formatAirDate(rawDateStr) {
  if (!rawDateStr || typeof rawDateStr !== 'string') return null;

  const match = rawDateStr.match(/^(\d{4})[-/.](0[1-9]|1[0-2])[-/.](0[1-9]|[12]\d|3[01])/);
  if (!match) return null;

  const [, year, month, day] = match;
  const alternateAirDates = [];

  // Timestamps in the early UTC hours usually mean the show aired the previous evening in the US.
  if (rawDateStr.includes('T')) {
    const d = new Date(rawDateStr);
    if (!Number.isNaN(d.getTime()) && d.getUTCHours() < 12) {
      const prev = new Date(d.getTime() - DAY_MS);
      const variants = buildDateVariants(
        String(prev.getUTCFullYear()),
        pad2(prev.getUTCMonth() + 1),
        pad2(prev.getUTCDate()),
      );
      if (variants.airDate !== `${year}-${month}-${day}`) alternateAirDates.push(variants);
    }
  }

  return {
    year,
    month,
    day,
    ...buildDateVariants(year, month, day),
    alternateAirDates,
  };
}

async function lookupAirDate(label, season, episode, lookup) {
  try {
    const raw = await lookup();
    const parsed = raw ? formatAirDate(String(raw)) : null;
    if (parsed) {
      console.log(`[DAILY SHOWS] Resolved air date from ${label} for S${season}E${episode}: ${parsed.airDateDotted}`);
    }
    return parsed;
  } catch (err) {
    console.warn(`[DAILY SHOWS] ${label} air date lookup failed: ${err.message}`);
    return null;
  }
}

/**
 * Resolve the exact air-date for a given series season and episode.
 * Sources in order: Cinemeta videos payload, TMDb episode endpoint, TVDB episode endpoint.
 */
async function resolveAirDate({
  seasonNum,
  episodeNum,
  cinemetaMeta = null,
  tvdbId = null,
  tmdbId = null,
  tmdbService = null,
  tvdbService = null,
} = {}) {
  const season = Number(seasonNum);
  const episode = Number(episodeNum);
  if (!Number.isFinite(season) || !Number.isFinite(episode)) return null;

  if (Array.isArray(cinemetaMeta?.videos)) {
    const video = cinemetaMeta.videos.find(
      (v) => Number(v.season) === season && Number(v.episode ?? v.number) === episode,
    );
    const parsed = video ? formatAirDate(video.released || video.firstAired || '') : null;
    if (parsed) {
      console.log(`[DAILY SHOWS] Resolved air date from Cinemeta for S${season}E${episode}: ${parsed.airDateDotted}`);
      return parsed;
    }
  }

  if (tmdbId && typeof tmdbService?.getEpisodeAirDate === 'function') {
    const parsed = await lookupAirDate('TMDb', season, episode, () => tmdbService.getEpisodeAirDate(tmdbId, season, episode));
    if (parsed) return parsed;
  }

  if (tvdbId && typeof tvdbService?.getEpisodeAirDateForSeries === 'function') {
    const parsed = await lookupAirDate('TVDB', season, episode, () => tvdbService.getEpisodeAirDateForSeries(tvdbId, season, episode));
    if (parsed) return parsed;
  }

  console.log(`[DAILY SHOWS] Could not resolve air date for S${season}E${episode}`);
  return null;
}

/**
 * Check if a release (annotated result or plain title) matches the target air date.
 */
function matchesDailyAirDate(annotatedOrTitle, airDateInfo) {
  if (!annotatedOrTitle || !airDateInfo) return false;

  const alternates = airDateInfo.alternateAirDates || [];
  const targetDates = [airDateInfo.airDate, ...alternates.map((alt) => alt?.airDate)].filter(Boolean);

  const parsedDate = typeof annotatedOrTitle === 'object' ? annotatedOrTitle.date : null;
  if (parsedDate && targetDates.includes(parsedDate)) {
    return true;
  }

  const rawTitle = (typeof annotatedOrTitle === 'string'
    ? annotatedOrTitle
    : annotatedOrTitle.title || annotatedOrTitle.Title || annotatedOrTitle.parsedTitle || ''
  ).toLowerCase();

  const patterns = [
    airDateInfo.airDateDotted,
    airDateInfo.airDateHyphenated,
    airDateInfo.airDateSpaced,
    airDateInfo.airDateCompact,
  ];
  for (const alt of alternates) {
    patterns.push(alt?.airDateDotted, alt?.airDateHyphenated, alt?.airDateSpaced, alt?.airDate);
  }

  return patterns.some((p) => p && rawTitle.includes(String(p).toLowerCase()));
}

module.exports = {
  reloadConfig,
  isEnabled,
  getConfig,
  isDailyShow,
  formatAirDate,
  resolveAirDate,
  matchesDailyAirDate,
};

const axios = require('axios');
const { liveCache, seriesCache, statsCache } = require('../utils/cache');

// CricketData.org (formerly CricAPI) — lifetime free tier, ~100 requests/day.
// Docs: https://cricketdata.org/how-to-use-cricket-data-api.aspx
const BASE_URL = 'https://api.cricapi.com/v1';
const API_KEY = process.env.CRICKET_API_KEY;

if (!API_KEY) {
  console.warn(
    '⚠️  CRICKET_API_KEY is not set. Get a free key at https://cricketdata.org/ and put it in your .env file.'
  );
}

/**
 * Every function here is cache-first: we only call the real API when
 * our cached copy has expired. This is NOT optional — the free tier
 * gives you ~100 hits/day total, so an app with even a handful of
 * users would exhaust that in minutes without caching.
 */

async function callApi(endpoint, params = {}) {
  const response = await axios.get(`${BASE_URL}/${endpoint}`, {
    params: { apikey: API_KEY, ...params },
    timeout: 10000,
  });
  if (response.data?.status !== 'success') {
    throw new Error(
      `CricketData API error: ${response.data?.status} - ${JSON.stringify(response.data?.data || response.data)}`
    );
  }
  return response.data;
}

/** Currently live / recent / upcoming matches (short list, low detail). */
async function getCurrentMatches() {
  const cacheKey = 'current-matches';
  const cached = liveCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('currentMatches', { offset: 0 });
  liveCache.set(cacheKey, data);
  return data;
}

/** Full scorecard / ball-by-ball detail for one match. */
async function getMatchInfo(matchId) {
  const cacheKey = `match-info-${matchId}`;
  const cached = liveCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('match_info', { id: matchId });
  liveCache.set(cacheKey, data);
  return data;
}

/** Ball-by-ball score details (higher granularity than match_info). */
async function getMatchScorecard(matchId) {
  const cacheKey = `match-scorecard-${matchId}`;
  const cached = liveCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('match_scorecard', { id: matchId });
  liveCache.set(cacheKey, data);
  return data;
}

/** List of ongoing/upcoming series (tournaments). */
async function getSeriesList() {
  const cacheKey = 'series-list';
  const cached = seriesCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('series', { offset: 0 });
  seriesCache.set(cacheKey, data);
  return data;
}

/** Points table / squads / matches for a single series (tournament). */
async function getSeriesInfo(seriesId) {
  const cacheKey = `series-info-${seriesId}`;
  const cached = seriesCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('series_info', { id: seriesId });
  seriesCache.set(cacheKey, data);
  return data;
}

/** Player search by name. */
async function searchPlayer(name) {
  const cacheKey = `player-search-${name.toLowerCase()}`;
  const cached = statsCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('players', { offset: 0, search: name });
  statsCache.set(cacheKey, data);
  return data;
}

/** Player profile + career stats. */
async function getPlayerInfo(playerId) {
  const cacheKey = `player-info-${playerId}`;
  const cached = statsCache.get(cacheKey);
  if (cached) return cached;

  const data = await callApi('players_info', { id: playerId });
  statsCache.set(cacheKey, data);
  return data;
}

module.exports = {
  getCurrentMatches,
  getMatchInfo,
  getMatchScorecard,
  getSeriesList,
  getSeriesInfo,
  searchPlayer,
  getPlayerInfo,
};
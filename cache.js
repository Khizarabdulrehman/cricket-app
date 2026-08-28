const NodeCache = require('node-cache');

/**
 * Different data changes at different speeds, so we use different TTLs
 * (time-to-live, in seconds) to avoid hammering the free-tier API.
 *
 *  - Live match scores: change fast, but we still throttle to protect quota
 *  - Match lists / series: change slowly
 *  - Player stats: barely change during a day
 */
const liveCache = new NodeCache({ stdTTL: 30, checkperiod: 15 });      // 30s
const seriesCache = new NodeCache({ stdTTL: 60 * 30, checkperiod: 60 }); // 30 min
const statsCache = new NodeCache({ stdTTL: 60 * 60 * 6, checkperiod: 300 }); // 6 hrs

module.exports = { liveCache, seriesCache, statsCache };
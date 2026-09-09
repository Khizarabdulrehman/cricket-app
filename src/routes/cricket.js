const express = require('express');
const router = express.Router();
const cricketApi = require('../services/cricketApiService');

// Small helper so every route doesn't repeat the same try/catch
function handle(fn) {
  return async (req, res) => {
    try {
      const data = await fn(req);
      res.json({ success: true, data });
    } catch (err) {
      console.error(`Error in ${req.originalUrl}:`, err.message);
      res.status(502).json({
        success: false,
        error: 'Failed to fetch cricket data. It may be temporarily unavailable.',
      });
    }
  };
}

// GET /api/cricket/live  -> all current/live/recent matches
router.get('/live', handle(() => cricketApi.getCurrentMatches()));

// GET /api/cricket/match/:id -> match summary + scorecard
router.get('/match/:id', handle((req) => cricketApi.getMatchInfo(req.params.id)));

// GET /api/cricket/match/:id/scorecard -> ball-by-ball detail
router.get(
  '/match/:id/scorecard',
  handle((req) => cricketApi.getMatchScorecard(req.params.id))
);

// GET /api/cricket/series -> list of tournaments/series
router.get('/series', handle(() => cricketApi.getSeriesList()));

// GET /api/cricket/series/:id -> points table, squads, matches for one tournament
router.get('/series/:id', handle((req) => cricketApi.getSeriesInfo(req.params.id)));

// GET /api/cricket/players/search?name=babar
router.get(
  '/players/search',
  handle((req) => {
    if (!req.query.name) throw new Error('Missing "name" query parameter');
    return cricketApi.searchPlayer(req.query.name);
  })
);

// GET /api/cricket/players/:id -> player profile + stats
router.get('/players/:id', handle((req) => cricketApi.getPlayerInfo(req.params.id)));

module.exports = router;
'use strict';

const {sql, badRequest} = require('../../../src/neotomaapi.js');

const samplessql = sql('../v2.0/helpers/aggregatedatasets/aggregatesamples.sql');
const samplesagessql = sql('../v2.0/helpers/aggregatedatasets/aggregatesamplesages.sql');

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 10000;
const MAX_NAME = 200;

/**
 * Read a non-negative integer query parameter.
 * @param {*} value The value from req.query.
 * @param {number} fallback Used when the parameter is absent.
 * @param {number} min Smallest accepted value.
 * @param {number} max Largest accepted value.
 * @return {number|null} The integer, or null when it is not valid.
 */
function intQuery(value, fallback, min, max) {
  if (typeof value === 'undefined') return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return (n >= min && n <= max) ? n : null;
}

/**
 * Escape LIKE wildcards, so a name is only ever matched as plain text.
 * @param {string} x The text typed by the user.
 * @return {string} The text with backslash, percent and underscore escaped.
 */
function escapeLike(x) {
  return x.replace(/[\\%_]/g, '\\$&');
}

/**
 * Build the query parameters of a samples request, or answer 400.
 * @param {object} req Express request. Either `params.aggdatasetid` (ids) or
 * `query.aggdatasetname` (name) selects the aggregate datasets.
 * @param {object} res Express response, used only to send a 400.
 * @param {boolean} byId True for the /{aggdatasetid}/samples routes.
 * @return {array|null} [ids, name, limit, offset], or null once 400 is sent.
 */
function samplesParams(req, res, byId) {
  const limit = intQuery(req.query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT);
  if (limit === null) {
    badRequest(res, 'limit must be an integer between 1 and ' + MAX_LIMIT + '.');
    return null;
  }
  const offset = intQuery(req.query.offset, 0, 0, Number.MAX_SAFE_INTEGER);
  if (offset === null) {
    badRequest(res, 'offset must be an integer of 0 or more.');
    return null;
  }
  if (byId) {
    // integerParam (router.param) already checked the list.
    const ids = String(req.params.aggdatasetid).split(',').map(Number);
    return [ids, null, limit, offset];
  }
  const name = req.query.aggdatasetname;
  if (typeof name !== 'string' || name.trim() === '' || name.length > MAX_NAME) {
    badRequest(res, 'aggdatasetname is required: a text of 1 to ' + MAX_NAME +
      ' characters.');
    return null;
  }
  return [null, escapeLike(name.trim()), limit, offset];
}

/**
 * Return the entry of a Map, creating it the first time the key is seen.
 * @param {Map} map The Map to look in.
 * @param {*} key The key.
 * @param {function} make Builds the entry.
 * @return {*} The entry.
 */
function entry(map, key, make) {
  if (!map.has(key)) map.set(key, make());
  return map.get(key);
}

/**
 * Group flat rows (one per sample, or per sample and age) into
 * aggregate dataset > sites > collection units > datasets > samples, so that
 * what belongs to a site, a collection unit or an aggregate dataset is said
 * once. The order of the rows is kept.
 * @param {array} rows Rows of aggregatesamples.sql or aggregatesamplesages.sql.
 * @param {boolean} withAges True when the rows carry ages: each sample then
 * gets an `ages` list (empty when its aggregate dataset has no chronology).
 * @return {array} One object per aggregate dataset.
 */
function nest(rows, withAges) {
  const aggs = new Map();
  for (const r of rows) {
    const agg = entry(aggs, r.aggregatedatasetid, () => ({
      aggregatedatasetid: r.aggregatedatasetid,
      aggregatedatasetname: r.aggregatedatasetname,
      aggregateordertypeid: r.aggregateordertypeid,
      sites: new Map(),
    }));
    const site = entry(agg.sites, r.siteid, () => ({
      siteid: r.siteid,
      sitename: r.sitename,
      altitude: r.altitude,
      latitudenorth: r.latitudenorth,
      latitudesouth: r.latitudesouth,
      longitudeeast: r.longitudeeast,
      longitudewest: r.longitudewest,
      collectionunits: new Map(),
    }));
    const unit = entry(site.collectionunits, r.collectionunitid, () => ({
      collectionunitid: r.collectionunitid,
      collunitname: r.collunitname,
      handle: r.handle,
      datasets: new Map(),
    }));
    const dataset = entry(unit.datasets, r.datasetid, () => ({
      datasetid: r.datasetid,
      samples: new Map(),
    }));
    const sample = entry(dataset.samples, r.sampleid, () => {
      const out = {sampleid: r.sampleid, analysisunitid: r.analysisunitid};
      if (withAges) out.ages = [];
      return out;
    });
    if (withAges && r.sampleageid !== null) {
      sample.ages.push({
        sampleageid: r.sampleageid,
        chronologyid: r.chronologyid,
        chronologyname: r.chronologyname,
        age: r.age,
        ageolder: r.ageolder,
        ageyounger: r.ageyounger,
      });
    }
  }
  const list = (map, f) => Array.from(map.values(), f);
  return list(aggs, (agg) => Object.assign({}, agg, {
    sites: list(agg.sites, (site) => Object.assign({}, site, {
      collectionunits: list(site.collectionunits, (unit) => Object.assign({}, unit, {
        datasets: list(unit.datasets, (dataset) => Object.assign({}, dataset, {
          samples: Array.from(dataset.samples.values()),
        })),
      })),
    })),
  }));
}

/**
 * Return the samples of aggregate datasets, nested by site, collection unit
 * and dataset.
 * @param {string} query The SQL to run.
 * @param {boolean} withAges True when the SQL also returns ages.
 * @param {boolean} byId True when the aggregate datasets are chosen by id.
 * @return {function} An Express handler.
 */
function samplesHandler(query, withAges, byId) {
  return function(req, res) {
    const params = samplesParams(req, res, byId);
    if (params === null) return;
    req.app.locals.db.any(query, params)
        .then(function(data) {
          res.status(200)
              .json({
                status: 'success',
                data: nest(data, withAges),
                message: 'Retrieved aggregate dataset samples',
              });
        })
        .catch(function(err) {
          res.status(500)
              .json({
                status: 'failure',
                data: null,
                message: err.message,
              });
        });
  };
}

module.exports.samplesbyname = samplesHandler(samplessql, false, false);
module.exports.samplesbyid = samplesHandler(samplessql, false, true);
module.exports.samplesagesbyname = samplesHandler(samplesagessql, true, false);
module.exports.samplesagesbyid = samplesHandler(samplesagessql, true, true);

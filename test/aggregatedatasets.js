'use strict';
const expect = require('chai').expect;
const supertest = require('supertest');

const dotenv = require('dotenv');
dotenv.config();

let testroute = process.env.APIPATH;

if (typeof testroute === 'undefined') {
  testroute = 'http://localhost:' + process.env.APIPORT + '/';
}

const api = supertest(testroute);

const base = 'v2.0/data/aggregatedatasets/';

// The response is nested: aggregate dataset > sites > collection units >
// datasets > samples. Only what is needed is returned, at the level it belongs to.
const aggKeys = ['aggregatedatasetid', 'aggregatedatasetname',
  'aggregateordertypeid', 'sites'];
const siteKeys = ['siteid', 'sitename', 'altitude', 'latitudenorth',
  'latitudesouth', 'longitudeeast', 'longitudewest', 'collectionunits'];
const unitKeys = ['collectionunitid', 'collunitname', 'handle', 'datasets'];
const datasetKeys = ['datasetid', 'samples'];
const sampleKeys = ['sampleid', 'analysisunitid', 'ages'];
const ageKeys = ['sampleageid', 'aggregatechronid', 'aggregatechronname',
  'chronologyid', 'chronologyname', 'age', 'ageolder', 'ageyounger'];

/**
 * Every sample of a response, with the aggregate dataset it belongs to.
 * @param {array} data The `data` of a response.
 * @return {array} Objects {agg, site, unit, dataset, sample}.
 */
function flatten(data) {
  const out = [];
  for (const agg of data) {
    for (const site of agg.sites) {
      for (const unit of site.collectionunits) {
        for (const dataset of unit.datasets) {
          for (const sample of dataset.samples) {
            out.push({agg, site, unit, dataset, sample});
          }
        }
      }
    }
  }
  return out;
}

/**
 * Check the shape of a whole response, level by level.
 * @param {array} data The `data` of a response.
 */
function checkShape(data) {
  for (const agg of data) {
    expect(agg).to.have.all.keys(aggKeys);
    expect(agg.sites).to.have.length.greaterThan(0);
    for (const site of agg.sites) {
      expect(site).to.have.all.keys(siteKeys);
      for (const unit of site.collectionunits) {
        expect(unit).to.have.all.keys(unitKeys);
        for (const dataset of unit.datasets) {
          expect(dataset).to.have.all.keys(datasetKeys);
          for (const sample of dataset.samples) {
            expect(sample).to.have.all.keys(sampleKeys);
            for (const age of sample.ages) expect(age).to.have.all.keys(ageKeys);
          }
        }
      }
    }
  }
}

/**
 * Nothing is said twice: an aggregate dataset appears once, a site once per
 * aggregate dataset, a collection unit once per site, a dataset once per
 * collection unit, and a sample once.
 * @param {array} data The `data` of a response.
 */
function checkNoRepeats(data) {
  const unique = (xs) => expect(new Set(xs).size).to.equal(xs.length);
  unique(data.map((a) => a.aggregatedatasetid));
  for (const agg of data) {
    unique(agg.sites.map((s) => s.siteid));
    for (const site of agg.sites) {
      unique(site.collectionunits.map((u) => u.collectionunitid));
      for (const unit of site.collectionunits) {
        unique(unit.datasets.map((d) => d.datasetid));
        for (const dataset of unit.datasets) {
          unique(dataset.samples.map((s) => s.sampleid));
        }
      }
    }
  }
}

// Aggregate dataset 1 ("... northern transect") has 42 samples and no
// chronology. Aggregate datasets 3 and 11 have a chronology: one age per sample.
const name = 'northern transect';
const byName = (text, extra) => base + 'samples?aggdatasetname=' +
  encodeURIComponent(text) + (extra || '');

describe('Samples of aggregate datasets, by name:', function() {
  this.timeout(30000);

  it('returns the aggregate dataset once, with its samples nested.', function() {
    return api.get(byName(name, '&limit=100')).expect(200).then((res) => {
      expect(res.body.status).to.equal('success');
      const data = res.body.data;
      expect(data).to.have.length(1);
      expect(data[0].aggregatedatasetname.toLowerCase()).to.include(name);
      checkShape(data);
      checkNoRepeats(data);
      expect(flatten(data)).to.have.length(42);
    });
  });

  it('has no recdate columns nor repeated aggregate or site information.', function() {
    return api.get(byName(name, '&limit=100')).expect(200).then((res) => {
      const text = JSON.stringify(res.body.data);
      expect(text).to.not.include('recdate');
      for (const {sample} of flatten(res.body.data)) {
        expect(sample).to.not.have.any.keys('aggregatedatasetname', 'siteid',
            'sitename', 'collectionunitid', 'datasetid');
      }
    });
  });

  it('groups the samples of a site once, in several aggregate datasets.', function() {
    // "salinity" matches aggregates 11 and 12, which have many samples per site.
    return api.get(byName('salinity', '&limit=1000')).expect(200).then((res) => {
      expect(res.body.data.map((a) => a.aggregatedatasetid)).to.have.members([11, 12]);
      checkShape(res.body.data);
      checkNoRepeats(res.body.data);
    });
  });

  it('matches the name in any capitalisation.', function() {
    return api.get(byName('NORTHERN Transect', '&limit=100')).expect(200)
        .then((res) => expect(res.body.data).to.have.length(1));
  });

  it('gives the same result as asking by identifier.', function() {
    return api.get(byName(name, '&limit=100')).expect(200).then((named) => {
      const id = named.body.data[0].aggregatedatasetid;
      return api.get(base + id + '/samples?limit=100').expect(200)
          .then((byId) => expect(byId.body.data).to.deep.equal(named.body.data));
    });
  });

  it('pages samples with limit and offset, without overlap.', function() {
    return api.get(byName(name, '&limit=5&offset=0')).expect(200).then((first) => {
      expect(flatten(first.body.data)).to.have.length(5);
      return api.get(byName(name, '&limit=5&offset=5')).expect(200).then((second) => {
        const ids = flatten(first.body.data).concat(flatten(second.body.data))
            .map((x) => x.sample.sampleid);
        expect(new Set(ids).size).to.equal(10);
      });
    });
  });

  it('uses a default limit of 25 samples.', function() {
    return api.get(byName(name)).expect(200)
        .then((res) => expect(flatten(res.body.data)).to.have.length(25));
  });

  it('gives each sample an empty `ages` when the aggregate has no chronology.', function() {
    return api.get(byName(name, '&limit=100')).expect(200).then((res) => {
      const samples = flatten(res.body.data);
      expect(samples).to.have.length(42);
      for (const {sample} of samples) expect(sample.ages).to.deep.equal([]);
    });
  });

  it('gives each sample its age in the aggregate chronology.', function() {
    return api.get(byName('wahl', '&limit=100')).expect(200).then((res) => {
      checkShape(res.body.data);
      for (const {sample} of flatten(res.body.data)) {
        expect(sample.ages).to.have.length(1);
        expect(sample.ages[0].age).to.be.a('number');
        expect(sample.ages[0].aggregatechronname).to.be.a('string');
        expect(sample.ages[0].chronologyname).to.be.a('string');
      }
    });
  });

  for (const text of ['%', '\\', 'o\'brien', 'no aggregate has this name']) {
    it(`"${text}" is plain text: nothing matches.`, function() {
      return api.get(byName(text)).expect(200)
          .then((res) => expect(res.body.data).to.deep.equal([]));
    });
  }

  it('"_" is not a wildcard: only names that contain an underscore match.', function() {
    return api.get(byName('_', '&limit=10000')).expect(200).then((res) => {
      for (const agg of res.body.data) {
        expect(agg.aggregatedatasetname).to.include('_');
      }
    });
  });

  for (const query of ['', '?aggdatasetname=', '?aggdatasetname=%20%20',
    '?aggdatasetname=' + 'a'.repeat(201),
    '?aggdatasetname=a&aggdatasetname=b',
    '?aggdatasetname=a&limit=0', '?aggdatasetname=a&limit=10001',
    '?aggdatasetname=a&limit=abc', '?aggdatasetname=a&offset=-1',
    '?aggdatasetname=a&offset=x']) {
    it(`is refused with 400: ${query.slice(0, 40)}`, function() {
      return api.get(base + 'samples' + query).expect(400)
          .then((res) => expect(res.body.data).to.equal(null));
    });
  }
});

describe('Samples of aggregate datasets, by identifier:', function() {
  this.timeout(30000);

  it('returns the samples of one aggregate dataset.', function() {
    return api.get(base + '3/samples?limit=100').expect(200).then((res) => {
      expect(res.body.data).to.have.length(1);
      expect(res.body.data[0].aggregatedatasetid).to.equal(3);
      checkShape(res.body.data);
      checkNoRepeats(res.body.data);
      expect(flatten(res.body.data)).to.have.length(24);
    });
  });

  it('accepts a comma separated list.', function() {
    return api.get(base + '3,4/samples?limit=200').expect(200).then((res) => {
      expect(res.body.data.map((a) => a.aggregatedatasetid)).to.deep.equal([3, 4]);
      checkNoRepeats(res.body.data);
    });
  });

  it('returns an empty array for an unknown aggregate dataset.', function() {
    return api.get(base + '59999/samples').expect(200)
        .then((res) => expect(res.body.data).to.deep.equal([]));
  });

  it('limit counts samples: 10 of the 4448 samples of aggregate 13.', function() {
    return api.get(base + '13/samples?limit=10').expect(200)
        .then((res) => expect(flatten(res.body.data)).to.have.length(10));
  });

  for (const path of ['abc/samples', '1,x/samples']) {
    it(`is refused with 400: ${path}`, function() {
      return api.get(base + path).expect(400);
    });
  }

  it('is refused with 400 for a bad limit.', function() {
    return api.get(base + '3/samples?limit=0').expect(400);
  });
});

describe('Ages of the samples of an aggregate dataset:', function() {
  this.timeout(30000);

  // The age query once joined the ages of the aggregate to every sample, which
  // returned samples x ages rows (11025 for aggregate 11, not 105).
  for (const [id, samples] of [[3, 24], [11, 105]]) {
    it(`aggregate ${id}: ${samples} samples, each with one age.`, function() {
      return api.get(base + id + '/samples?limit=10000').expect(200)
          .then((res) => {
            checkShape(res.body.data);
            checkNoRepeats(res.body.data);
            const all = flatten(res.body.data);
            expect(all).to.have.length(samples);
            for (const {sample} of all) {
              expect(sample.ages).to.have.length(1);
              expect(sample.ages[0].age).to.be.a('number');
              expect(sample.ages[0].aggregatechronname).to.be.a('string');
        expect(sample.ages[0].chronologyname).to.be.a('string');
              // The bounds are optional: most aggregates only have the age.
              const {ageolder, ageyounger} = sample.ages[0];
              if (ageolder !== null && ageyounger !== null) {
                expect(ageolder).to.be.at.least(ageyounger);
              }
            }
          });
    });
  }

  // The aggregate has its own chronology ("Surface Sample"); each age comes from
  // the sample's own chronology ("Collection date"). Both are given, by id and name.
  it('aggregate 7: the aggregate chronology and the sample chronology differ.', function() {
    return api.get(base + '7/samples?limit=5').expect(200).then((res) => {
      for (const {sample} of flatten(res.body.data)) {
        const age = sample.ages[0];
        expect(age.aggregatechronid).to.be.a('number');
        expect(age.aggregatechronname).to.equal('Surface Sample');
        expect(age.chronologyid).to.be.a('number');
        expect(age.chronologyname).to.equal('Collection date');
      }
    });
  });

  it('aggregate 11: one aggregate chronology, a different chronologyid per sample.', function() {
    return api.get(base + '11/samples?limit=10000').expect(200).then((res) => {
      const ages = flatten(res.body.data).map((x) => x.sample.ages[0]);
      expect(new Set(ages.map((a) => a.aggregatechronid)).size).to.equal(1);
      expect(new Set(ages.map((a) => a.chronologyid)).size).to.equal(ages.length);
    });
  });

  it('limit counts samples, not sample and age pairs.', function() {
    return api.get(base + '11/samples?limit=7').expect(200)
        .then((res) => expect(flatten(res.body.data)).to.have.length(7));
  });
});

describe('The existing aggregate dataset route is unchanged:', function() {
  this.timeout(30000);

  it('returns datasets for an aggregate dataset.', function() {
    return api.get(base + '3').expect(200)
        .then((res) => expect(res.body.data).to.have.length.greaterThan(0));
  });

  it('there is no separate /ages route.', function() {
    return api.get(base + '3/samples/ages').expect((res) => {
      expect(res.status).to.not.equal(200);
    });
  });

  it('"samples" is not read as an identifier.', function() {
    return api.get(base + 'samples').expect(400)
        .then((res) => expect(res.body.message).to.include('aggdatasetname'));
  });
});

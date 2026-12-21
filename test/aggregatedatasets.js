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

const sampleKeys = ['aggregatedatasetid', 'aggregatedatasetname',
  'aggregateordertypeid', 'sampleid', 'analysisunitid', 'datasetid',
  'collectionunitid', 'collunitname', 'handle', 'siteid', 'sitename',
  'altitude', 'latitudenorth', 'latitudesouth', 'longitudeeast',
  'longitudewest'];
const ageKeys = ['sampleageid', 'chronologyid', 'chronologyname', 'age',
  'ageolder', 'ageyounger'];

// Aggregate dataset 1 ("... northern transect") has 42 samples and no
// chronology. Aggregate datasets 3 and 11 have a chronology: one age per sample.
const name = 'northern transect';

describe('Samples of aggregate datasets, by name:', function() {
  this.timeout(30000);

  it('returns the samples, with only the documented columns.', function() {
    return api.get(base + 'samples?limit=100&aggdatasetname=' + encodeURIComponent(name))
        .expect(200)
        .then((res) => {
          expect(res.body.status).to.equal('success');
          expect(res.body.data).to.have.length.greaterThan(0);
          // No select *: no recdate columns, nothing outside the list.
          expect(res.body.data[0]).to.have.all.keys(sampleKeys);
          for (const row of res.body.data) {
            expect(row.aggregatedatasetname.toLowerCase()).to.include(name);
          }
        });
  });

  it('matches the name in any capitalisation.', function() {
    return api.get(base + 'samples?limit=100&aggdatasetname=NORTHERN%20Transect')
        .expect(200)
        .then((res) => expect(res.body.data).to.have.length.greaterThan(0));
  });

  it('gives the same rows as asking by identifier.', function() {
    return api.get(base + 'samples?limit=100&aggdatasetname=' + encodeURIComponent(name))
        .expect(200)
        .then((byName) => {
          const id = byName.body.data[0].aggregatedatasetid;
          return api.get(base + id + '/samples?limit=100').expect(200)
              .then((byId) => {
                expect(byId.body.data).to.deep.equal(
                    byName.body.data.filter((r) => r.aggregatedatasetid === id));
              });
        });
  });

  it('pages with limit and offset, without overlap.', function() {
    const url = base + 'samples?aggdatasetname=' + encodeURIComponent(name);
    return api.get(url + '&limit=5&offset=0').expect(200).then((first) => {
      expect(first.body.data).to.have.length(5);
      return api.get(url + '&limit=5&offset=5').expect(200).then((second) => {
        const ids = first.body.data.concat(second.body.data).map((r) => r.sampleid);
        expect(new Set(ids).size).to.equal(ids.length);
      });
    });
  });

  it('uses a default limit of 25.', function() {
    return api.get(base + 'samples?aggdatasetname=' + encodeURIComponent(name))
        .expect(200)
        .then((res) => expect(res.body.data).to.have.length.at.most(25));
  });

  for (const text of ['%', '\\', 'o\'brien', 'no aggregate has this name']) {
    it(`"${text}" is plain text: nothing matches.`, function() {
      return api.get(base + 'samples?aggdatasetname=' + encodeURIComponent(text))
          .expect(200)
          .then((res) => expect(res.body.data).to.deep.equal([]));
    });
  }

  it('"_" is not a wildcard: only names that contain an underscore match.', function() {
    return api.get(base + 'samples?limit=10000&aggdatasetname=_')
        .expect(200)
        .then((res) => {
          for (const row of res.body.data) {
            expect(row.aggregatedatasetname).to.include('_');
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

describe('Samples of aggregate datasets, by name, with ages:', function() {
  this.timeout(30000);

  it('adds the age columns, null when the aggregate has no chronology.', function() {
    return api.get(base + 'samples/ages?limit=100&aggdatasetname=' + encodeURIComponent(name))
        .expect(200)
        .then((res) => {
          expect(res.body.data).to.have.length.greaterThan(0);
          expect(res.body.data[0]).to.have.all.keys(sampleKeys.concat(ageKeys));
          expect(res.body.data[0].age).to.equal(null);
        });
  });

  it('is refused with 400 without a name.', function() {
    return api.get(base + 'samples/ages').expect(400);
  });
});

describe('Samples of aggregate datasets, by identifier:', function() {
  this.timeout(30000);

  it('returns the samples of one aggregate dataset.', function() {
    return api.get(base + '3/samples?limit=100').expect(200).then((res) => {
      expect(res.body.data).to.have.length.greaterThan(0);
      expect(res.body.data[0]).to.have.all.keys(sampleKeys);
      for (const row of res.body.data) expect(row.aggregatedatasetid).to.equal(3);
    });
  });

  it('accepts a comma separated list.', function() {
    return api.get(base + '3,4/samples?limit=200').expect(200).then((res) => {
      const ids = new Set(res.body.data.map((r) => r.aggregatedatasetid));
      expect(ids.has(3)).to.equal(true);
      expect(ids.has(4)).to.equal(true);
    });
  });

  it('returns an empty array for an unknown aggregate dataset.', function() {
    return api.get(base + '59999/samples').expect(200)
        .then((res) => expect(res.body.data).to.deep.equal([]));
  });

  for (const path of ['abc/samples', '1,x/samples', 'abc/samples/ages']) {
    it(`is refused with 400: ${path}`, function() {
      return api.get(base + path).expect(400);
    });
  }

  it('is refused with 400 for a bad limit.', function() {
    return api.get(base + '3/samples?limit=0').expect(400);
  });
});

describe('Samples of aggregate datasets, by identifier, with ages:', function() {
  this.timeout(30000);

  // The query once joined the ages of the aggregate to every sample, which
  // returned samples x ages rows (11025 for aggregate 11, not 105).
  for (const id of [3, 11]) {
    it(`aggregate ${id}: one row per sample, with its age.`, function() {
      return api.get(base + id + '/samples/ages?limit=10000').expect(200)
          .then((res) => {
            const rows = res.body.data;
            expect(rows).to.have.length.greaterThan(0);
            const samples = rows.map((r) => r.sampleid);
            expect(new Set(samples).size).to.equal(rows.length);
            expect(rows[0]).to.have.all.keys(sampleKeys.concat(ageKeys));
            for (const row of rows) {
              expect(row.age).to.be.a('number');
              expect(row.chronologyname).to.be.a('string');
              // The bounds are optional: most aggregates only have the age.
              if (row.ageolder !== null && row.ageyounger !== null) {
                expect(row.ageolder).to.be.at.least(row.ageyounger);
              }
            }
          });
    });

    it(`aggregate ${id}: has as many rows as samples.`, function() {
      return Promise.all([
        api.get(base + id + '/samples?limit=10000').expect(200),
        api.get(base + id + '/samples/ages?limit=10000').expect(200),
      ]).then(([plain, ages]) => {
        expect(ages.body.data).to.have.length(plain.body.data.length);
      });
    });
  }

  it('keeps samples of an aggregate without a chronology, with null ages.', function() {
    return api.get(base + '1/samples/ages?limit=100').expect(200).then((res) => {
      expect(res.body.data).to.have.length.greaterThan(0);
      for (const row of res.body.data) expect(row.sampleageid).to.equal(null);
    });
  });
});

describe('The existing aggregate dataset route is unchanged:', function() {
  this.timeout(30000);

  it('returns datasets for an aggregate dataset.', function() {
    return api.get(base + '3').expect(200)
        .then((res) => expect(res.body.data).to.have.length.greaterThan(0));
  });

  it('"samples" is not read as an identifier.', function() {
    return api.get(base + 'samples').expect(400)
        .then((res) => expect(res.body.message).to.include('aggdatasetname'));
  });
});

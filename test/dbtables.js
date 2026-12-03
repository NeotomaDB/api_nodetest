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

// The /dbtables routes may only read tables of the ndb schema. The table name
// comes from the URL, so anything else must not reach the database as SQL.
// `sites,taxa` is harmless, but returns rows if the name is pasted into a query.

describe('dbtables only serves ndb tables:', function() {
  it('v2.0/data: an ndb table is returned.', function() {
    return api.get('v2.0/data/dbtables/taxagrouptypes?limit=2')
        .expect(200)
        .then((res) => expect(res.body.data).to.have.length(2));
  });

  for (const name of ['sites,taxa', 'pg_catalog.pg_class', 'dslinks']) {
    it(`v2.0/data: "${name}" returns no rows.`, function() {
      return api.get('v2.0/data/dbtables/' + name + '?limit=1')
          .expect(200)
          .then((res) => expect(res.body.data).to.deep.equal([]));
    });

    it(`v2.0: "${name}" is refused.`, function() {
      return api.get('v2.0/dbtables/table?limit=1&table=' + name)
          .expect(500)
          .then((res) => expect(res.body.data).to.equal(null));
    });
  }

  it('v2.0: a missing table name is refused without stopping the API.', function() {
    return api.get('v2.0/dbtables/table').expect(500)
        .then(() => api.get('healthcheck/').expect(200));
  });
});

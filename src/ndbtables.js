'use strict';

/**
 * The rule for every /dbtables route: only tables in the ndb schema are read.
 * The name comes from the request, so it is passed to the database as a value
 * here and must still be quoted (`${table:name}`) in the query that reads it.
 * @param {object} db The pg-promise database object.
 * @param {string} table The requested table name, without a schema.
 * @return {Promise<boolean>} True when ndb has a table with that name.
 */
function isNdbTable(db, table) {
  return db.any(
      'SELECT 1 FROM pg_catalog.pg_tables ' +
      'WHERE schemaname = \'ndb\' AND tablename = $1',
      [table])
      .then((rows) => rows.length > 0);
}

module.exports = {isNdbTable};

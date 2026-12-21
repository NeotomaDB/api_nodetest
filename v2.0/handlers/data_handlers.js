// Defining the query functions:
'use strict';
module.exports = {
  frozen: function(req, res, next) {
    const frozen = require('../helpers/frozendata/frozen.js');
    frozen.frozenbyid(req, res, next);
  },
  dbtables: function(req, res, next) {
    const dbtable = require('../helpers/dbtables/dbtables.js');
    dbtable.dbtables(req, res, next);
  },
  geopoliticalunits: function(req, res, next) {
    const geopol = require('../helpers/geopoliticalunits/geopoliticalunits.js');
    geopol.geopoliticalunits(req, res, next);
  },
  geopolbysite: function(req, res, next) {
    const geopol = require('../helpers/geopoliticalunits/geopoliticalunits.js');
    geopol.geopolbysite(req, res, next);
  },
  geopoliticalbyid: function(req, res, next) {
    const geopol = require('../helpers/geopoliticalunits/geopoliticalunits.js');
    geopol.geopoliticalbyid(req, res, next);
  },
  occurrencebyid: function(req, res, next) {
    const occurrences = require('../helpers/occurrence/occurrence.js')
    occurrences.occurrencebyid(req, res, next);
  },
  occurrencequery: function(req, res, next) {
    const occurrences = require('../helpers/occurrence/occurrence.js')
    occurrences.occurrencequery(req, res, next);
  },
  occurrencebytaxon: function(req, res, next) {
    const occurrences = require('../helpers/occurrence/occurrence.js')
    occurrences.occurrencebytaxon(req, res, next);
  },
  // RETURNING PUBLICATIONS
  publicationid: function(req, res, next) {
    const publn = require('../helpers/publications/publications.js');
    publn.publicationid(req, res, next);
  },
  publicationbydataset: function(req, res, next) {
    const publn = require('../helpers/publications/publications.js');
    publn.publicationbydataset(req, res, next);
  },
  publicationbysite: function(req, res, next) {
    const publn = require('../helpers/publications/publications.js');
    publn.publicationbysite(req, res, next);
  },
  publicationquery: function(req, res, next) {
    const publn = require('../helpers/publications/publications.js');
    publn.publicationquery(req, res, next);
  },

  // RETURNING TAXA
  taxonbyid: function(req, res, next) {
    const taxon = require('../helpers/taxa/taxa.js');
    taxon.taxonbyid(req, res, next);
  },
  taxonbydsid: function(req, res, next) {
    const taxon = require('../helpers/taxa/taxa.js');
    taxon.taxonbydsid(req, res, next);
  },
  taxonquery: function(req, res, next) {
    const taxon = require('../helpers/taxa/taxa.js');
    taxon.taxonquery(req, res, next);
  },
  pollen: function(req, res, next) {
    const pollen = require('../helpers/pollen/pollen.js');
    pollen(req, res, next);
  },

  // RETURNING SITES:
  sitesbyid: function(req, res, next) {
    const sites = require('../helpers/sites/sites.js');
    sites.sitesbyid(req, res, next);
  },
  sitesquery: function(req, res, next) {
    const sites = require('../helpers/sites/sites.js');
    sites.sitesquery(req, res, next);
  },
  sitesbygeopol: function(req, res, next) {
    const sites = require('../helpers/sites/sites.js');
    sites.sitesbygeopol(req, res, next);
  },
  sitesbydataset: function(req, res, next) {
    const sites = require('../helpers/sites/sites.js');
    sites.sitesbydataset(req, res, next);
  },
  sitesbycontact: function(req, res, next) {
    const sites = require('../helpers/sites/sites.js');
    sites.sitesbycontact(req, res, next);
  },

  // RETURNING DATASETS FOR ELC
  datasetbyid_elc: function(req, res, next) {
    const dataset = require('../helpers/dataset_elc/datasets.js');
    dataset.datasetbyid(req, res, next);
  },
  datasetquery_elc: function(req, res, next) {
    const dataset = require('../helpers/dataset_elc/datasets.js');
    dataset.datasetquery(req, res, next);
  },
  datasetsbysite_elc: function(req, res, next) {
    const dataset = require('../helpers/dataset_elc/datasets.js');
    dataset.datasetbysiteid(req, res, next);
  },

  lithologybydsid: function(req, res, next) {
    const lithologies = require('../helpers/lithology/lithology.js');
    lithologies.lithologybydsid(req, res, next);
  },
  specimensbydsid: function(req, res, next) {
    const specimens = require('../helpers/specimens/specimens.js');
    specimens.specimenbydsid(req, res, next);
  },
  specimensbyid: function(req, res, next) {
    const specimens = require('../helpers/specimens/specimens.js');
    specimens.specimenbyid(req, res, next);
  },

  // RETURNING DATASETS
  datasetbyid: function(req, res, next) {
    const dataset = require('../helpers/datasets/datasets.js');
    dataset.datasetbyid(req, res, next);
  },
  datasetquery: function(req, res, next) {
    const dataset = require('../helpers/datasets/datasets.js');
    dataset.datasetquery(req, res, next);
  },
  datasetsbysite: function(req, res, next) {
    const dataset = require('../helpers/datasets/datasets.js');
    dataset.datasetbysiteid(req, res, next);
  },
  datasetsbygeopol: function(req, res, next) {
    const dataset = require('../helpers/datasets/datasets.js');
    dataset.datasetsbygeopol(req, res, next);
  },
  datasetsbydb: function(req, res, next) {
    const dataset = require('../helpers/datasets/datasets.js');
    dataset.datasetbydb(req, res, next);
  },
  contactquery: function(req, res, next) {
    const contact = require('../helpers/contacts/contacts.js');
    contact.contactquery(req, res, next);
  },
  contactsbyid: function(req, res, next) {
    const contact = require('../helpers/contacts/contacts.js');
    contact.contactsbyid(req, res, next);
  },
  contactsbydataid: function(req, res, next) {
    const contact = require('../helpers/contacts/contacts.js');
    contact.contactsbydataid(req, res, next);
  },
  contactsbysiteid: function(req, res, next) {
    const contact = require('../helpers/contacts/contacts.js');
    contact.contactsbysiteid(req, res, next);
  },
  publicationsbycontactid: function(req, res, next) {
    const contact = require('../helpers/contacts/contacts.js');
    contact.publicationsbycontactid(req, res, next);
  },
  // Chronologies
  chronologiesbyid: function(req, res, next) {
    const chronology = require('../helpers/chronology/chronology.js');
    chronology.chronologybyid(req, res, next);
  },
  chronologiesbydsid: function(req, res, next) {
    const chronology = require('../helpers/chronology/chronology.js');
    chronology.chronologybydsid(req, res, next);
  },
  chronologiesbystid: function(req, res, next) {
    const chronology = require('../helpers/chronology/chronology.js');
    chronology.chronologybystid(req, res, next);
  },
  downloadbyid: function(req, res, next) {
    const download = require('../helpers/download/download.js');
    download.downloadbyid(req, res, next);
  },
  downloadbyidstream: function(req, res, next) {
    const download = require('../helpers/download/download.js');
    download.downloadbyidstream(req, res, next);
  },
  // DOIs
  doibydsid: function(req, res, next) {
    const dois = require('../helpers/doi/dois.js');
    dois.doibydsid(req, res, next);
  },

  //Vue app calls:
  shortCall: function(req, res, next) {
    const shortCall = require('../helpers/vueapp/shortcalls.js');
    shortCall.shortCall(req, res, next);
  },
  hydroLakes: function(req, res, next) {
    const hydroLake = require('../helpers/lakes/hydrolakes.js');
    hydroLake.lakesbylocation(req, res, next);
  },

  // SUMMARIES
  dstypemonth: function(req, res, next) {
    const summaries = require('../helpers/summary/summary.js');
    summaries.datasettypesbymonths(req, res, next);
  },
  dsdbmonth: function(req, res, next) {
    const summaries = require('../helpers/summary/summary.js');
    summaries.datasetdbsbymonths(req, res, next);
  },
  rawbymonth: function(req, res, next) {
    const summaries = require('../helpers/summary/summary.js');
    summaries.rawbymonth(req, res, next);
  },
  sparklines: function(req, res, next) {
    const summaries = require('../helpers/summary/summary.js');
    summaries.sparklines(req, res, next);
  },
  // SPATIAL
  faunmap: function(req, res, next) {
    const faunmap = require('../helpers/spatial/faunmap.js');
    faunmap.faunmapoverlay(req, res, next);
  },
  icesheet: function(req, res, next) {
    const icesheet = require('../helpers/spatial/icesheet.js');
    icesheet.icesheetoverlay(req, res, next);
  },
  // SPELEOTHEMS
  speleothems: function(req, res, next) {
    const speleothems = require('../helpers/speleothems/speleothems.js');
    speleothems.speleothemsbycuid(req, res, next);
  },
  aggregatedatasets: function(req, res, next) {
    const aggregatedatasets = require('../helpers/datasets/datasets.js');
    aggregatedatasets.datasetsbyaggid(req, res, next);
  },
  aggregatesamplesbyname: function(req, res, next) {
    const agg = require('../helpers/aggregatedatasets/aggregatedatasets.js');
    agg.samplesbyname(req, res, next);
  },
  aggregatesamplesbyid: function(req, res, next) {
    const agg = require('../helpers/aggregatedatasets/aggregatedatasets.js');
    agg.samplesbyid(req, res, next);
  },
  aggregatesamplesagesbyname: function(req, res, next) {
    const agg = require('../helpers/aggregatedatasets/aggregatedatasets.js');
    agg.samplesagesbyname(req, res, next);
  },
  aggregatesamplesagesbyid: function(req, res, next) {
    const agg = require('../helpers/aggregatedatasets/aggregatedatasets.js');
    agg.samplesagesbyid(req, res, next);
  },
  // AEDNA
  aednasequences: function(req, res, next) {
    const aedna = require('../helpers/aedna/aedna.js');
    aedna.sequencesbydsid(req, res, next);
  },
  aednasequencesbytaxon: function(req, res, next) {
    const aedna = require('../helpers/aedna/aedna.js');
    aedna.sequencesbytaxonid(req, res, next);
  },
  // PROJECTS
  projectsbydsid: function(req, res, next) {
    const projects = require('../helpers/projects/projects.js');
    projects.projectsbydsid(req, res, next);
  },
  // ASSAYS
  assaysbydsid: function(req, res, next) {
    const assays = require('../helpers/assays/assays.js');
    assays.assaysbydsid(req, res, next);
  },
};

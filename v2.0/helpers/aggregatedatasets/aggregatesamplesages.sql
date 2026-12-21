-- As aggregatesamples.sql, plus the age of each sample in the aggregate's own chronology.
-- A sample is matched to its age through ndb.aggregatesampleages (which names the sampleage
-- row used by the aggregate chronology), so each sample appears once per aggregate chronology.
-- Samples of an aggregate without a chronology are kept, with null ages.
-- $1 integer[] of aggregatedatasetid, or null
-- $2 text, a case-insensitive part of aggregatedatasetname (LIKE wildcards already escaped), or null
-- $3 limit, $4 offset
SELECT
  agds.aggregatedatasetid,
  agds.aggregatedatasetname,
  agds.aggregateordertypeid,
  agsm.sampleid,
  smpl.analysisunitid,
  smpl.datasetid,
  clu.collectionunitid,
  clu.collunitname,
  clu.handle,
  sts.siteid,
  sts.sitename,
  sts.altitude,
  sts.latitudenorth,
  sts.latitudesouth,
  sts.longitudeeast,
  sts.longitudewest,
  smpa.sampleageid,
  smpa.chronologyid,
  agch.chronologyname,
  smpa.age,
  smpa.ageolder,
  smpa.ageyounger
FROM ndb.aggregatedatasets AS agds
  INNER JOIN ndb.aggregatesamples AS agsm ON agds.aggregatedatasetid = agsm.aggregatedatasetid
  INNER JOIN ndb.samples          AS smpl ON agsm.sampleid = smpl.sampleid
  INNER JOIN ndb.datasets         AS dts  ON smpl.datasetid = dts.datasetid
  INNER JOIN ndb.collectionunits  AS clu  ON dts.collectionunitid = clu.collectionunitid
  INNER JOIN ndb.sites            AS sts  ON clu.siteid = sts.siteid
  LEFT JOIN (ndb.aggregatesampleages AS agsa
      INNER JOIN ndb.aggregatechronologies AS agch ON agch.aggregatechronid = agsa.aggregatechronid
      INNER JOIN ndb.sampleages            AS smpa ON smpa.sampleageid = agsa.sampleageid)
    ON agsa.aggregatedatasetid = agsm.aggregatedatasetid AND smpa.sampleid = agsm.sampleid
WHERE ($1::int[] IS NULL OR agds.aggregatedatasetid = ANY ($1::int[]))
  AND ($2::text IS NULL OR agds.aggregatedatasetname ILIKE '%' || $2::text || '%')
ORDER BY agds.aggregatedatasetid, agsm.sampleid, smpa.sampleageid
LIMIT $3 OFFSET $4

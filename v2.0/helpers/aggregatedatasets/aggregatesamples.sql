-- Samples of one or more aggregate datasets, with their collection unit and site.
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
  sts.longitudewest
FROM ndb.aggregatedatasets AS agds
  INNER JOIN ndb.aggregatesamples AS agsm ON agds.aggregatedatasetid = agsm.aggregatedatasetid
  INNER JOIN ndb.samples          AS smpl ON agsm.sampleid = smpl.sampleid
  INNER JOIN ndb.datasets         AS dts  ON smpl.datasetid = dts.datasetid
  INNER JOIN ndb.collectionunits  AS clu  ON dts.collectionunitid = clu.collectionunitid
  INNER JOIN ndb.sites            AS sts  ON clu.siteid = sts.siteid
WHERE ($1::int[] IS NULL OR agds.aggregatedatasetid = ANY ($1::int[]))
  AND ($2::text IS NULL OR agds.aggregatedatasetname ILIKE '%' || $2::text || '%')
ORDER BY agds.aggregatedatasetid, agsm.sampleid
LIMIT $3 OFFSET $4

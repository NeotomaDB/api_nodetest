-- Samples of one or more aggregate datasets, with their collection unit, site and ages.
-- The page of samples is chosen first (so limit and offset count samples), then the ages
-- are attached. A sample is matched to its age through ndb.aggregatesampleages (which names
-- the sampleage row used by the aggregate chronology), so a sample has one age per aggregate
-- chronology. Samples of an aggregate without a chronology are kept, with null ages.
-- aggregatechronid / aggregatechronname are the aggregate's chronology; chronologyid /
-- chronologyname are the chronology the sample's own age comes from (they can differ).
-- $1 integer[] of aggregatedatasetid, or null
-- $2 text, a case-insensitive part of aggregatedatasetname (LIKE wildcards already escaped), or null
-- $3 limit, $4 offset
WITH page AS (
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
)
SELECT
  page.*,
  smpa.sampleageid,
  agch.aggregatechronid,
  agch.chronologyname AS aggregatechronname,
  smpa.chronologyid,
  chr.chronologyname,
  smpa.age,
  smpa.ageolder,
  smpa.ageyounger
FROM page
  LEFT JOIN (ndb.aggregatesampleages AS agsa
      INNER JOIN ndb.aggregatechronologies AS agch ON agch.aggregatechronid = agsa.aggregatechronid
      INNER JOIN ndb.sampleages            AS smpa ON smpa.sampleageid = agsa.sampleageid
      LEFT JOIN  ndb.chronologies          AS chr  ON chr.chronologyid = smpa.chronologyid)
    ON agsa.aggregatedatasetid = page.aggregatedatasetid AND smpa.sampleid = page.sampleid
ORDER BY page.aggregatedatasetid, page.sampleid, smpa.sampleageid

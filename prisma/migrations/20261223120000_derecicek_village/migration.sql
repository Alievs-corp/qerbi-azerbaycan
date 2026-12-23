-- The old site listed Dərəçiçək twice: the mahal, and a village of the same name entered as a mahal ("derecicek-2").
-- Move the village into the mahal, keeping any text edited in the admin panel. Does nothing on an empty database.
INSERT INTO "Settlement" ("regionId", "slug", "name", "summary", "body", "sourceUrl", "updatedAt")
SELECT home."id", 'derecicek', v."name", v."summary",
       jsonb_build_array(jsonb_build_object('type', 'p', 'text', v."summary")),
       'https://qerbiazerbaycan.az/pages/mahallar.php?region=16', CURRENT_TIMESTAMP
FROM "Region" v JOIN "Region" home ON home."slug" = 'derecicek'
WHERE v."slug" = 'derecicek-2'
ON CONFLICT ("regionId", "slug") DO NOTHING;

-- Only once the village is in place, and never if someone has added villages under the old entry.
DELETE FROM "Region" v
WHERE v."slug" = 'derecicek-2'
  AND NOT EXISTS (SELECT 1 FROM "Settlement" s WHERE s."regionId" = v."id")
  AND EXISTS (SELECT 1 FROM "Settlement" s JOIN "Region" home ON home."id" = s."regionId"
              WHERE home."slug" = 'derecicek' AND s."slug" = 'derecicek');

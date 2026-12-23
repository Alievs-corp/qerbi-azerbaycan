-- Repairs text and pictures imported from the old site. Keeps admin edits and does nothing on an empty database.

-- Cyrillic look-alike letters inside Latin text ("Sülеyman"). These entries hold no real Russian words.
UPDATE "Person" SET
  "name" = translate("name", 'аеокрсухіАВЕКМНОРСТХІ', 'aeokpcyxiABEKMHOPCTXI'),
  "excerpt" = translate("excerpt", 'аеокрсухіАВЕКМНОРСТХІ', 'aeokpcyxiABEKMHOPCTXI'),
  "body" = translate("body"::text, 'аеокрсухіАВЕКМНОРСТХІ', 'aeokpcyxiABEKMHOPCTXI')::jsonb
WHERE "slug" IN ('haci-sul-yman-qacar-irevani', 'cefer-xendan');
UPDATE "Article" SET "body" = translate("body"::text, 'аеокрсухіАВЕКМНОРСТХІ', 'aeokpcyxiABEKMHOPCTXI')::jsonb
WHERE "slug" IN ('irevan-seheri-ve-onun-tarixi-haqqinda', 'irevan-qaziligi');

UPDATE "Person" SET "slug" = 'haci-suleyman-qacar-irevani'
WHERE "slug" = 'haci-sul-yman-qacar-irevani'
  AND NOT EXISTS (SELECT 1 FROM "Person" WHERE "slug" = 'haci-suleyman-qacar-irevani');

-- An article headline had been entered as this person's name.
UPDATE "Person" SET "name" = 'Maqsud Məmmədov'
WHERE "name" = 'Dövlət idarəçiliyindən repressiya qurbanlığına: Maqsud Məmmədovun ömür yolu';
UPDATE "Person" SET "slug" = 'maqsud-memmedov'
WHERE "slug" = 'dovlet-idareciliyinden-repressiya-qurbanligina-maqsud-memmedovun-omur-yolu'
  AND NOT EXISTS (SELECT 1 FROM "Person" WHERE "slug" = 'maqsud-memmedov');

-- Two 3 MB PNG pictures are now light JPEGs.
UPDATE "Person" SET "image" = '/media/5ad758c3a08cbb599ce41bffe69aa64f.jpg' WHERE "image" = '/media/5ad758c3a08cbb599ce41bffe69aa64f.png';
UPDATE "Article" SET "image" = '/media/992b1a6f265803d99c7d5532d4111354.jpg' WHERE "image" = '/media/992b1a6f265803d99c7d5532d4111354.png';

-- Distribui fotos por marca e tipo sem alterar registros editados.
-- A ordem corresponde à listagem da API.
WITH ranked AS (
 SELECT id, brand, row_number() OVER (PARTITION BY brand,type ORDER BY updated DESC,id)-1 AS n
 FROM records
 WHERE type IN ('campaign','post','ad') AND version=1
 AND brand IN ('b1','b2','b3','b4','b5','b6','b7','b8','b9','b10')
 AND id=type||CAST(CAST(substr(id,length(type)+1) AS INTEGER) AS TEXT)
)
UPDATE records SET data=json_set(data,'$.image',(
 SELECT CASE
 WHEN brand='b1' AND n%20<12 THEN printf('/assets/sport-%d.webp',1+n%20)
 WHEN brand='b1' THEN printf('/assets/editorial/b1-%d.webp',1+n%20-12)
 WHEN brand='b2' THEN printf('/assets/food-%d.webp',1+n%12)
 WHEN brand='b3' THEN printf('/assets/tech-%d.webp',1+n%12)
 ELSE printf('/assets/editorial/%s-%d.webp',brand,1+n%8)
 END FROM ranked WHERE ranked.id=records.id
)) WHERE id IN (SELECT id FROM ranked);

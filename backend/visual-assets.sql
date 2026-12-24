-- Atualiza apenas referências visuais dos registros fictícios originais não editados.
UPDATE records SET data=json_set(data,'$.image',
 CASE brand
 WHEN 'b1' THEN printf('/assets/sport-%d.webp',1+(CAST(substr(id,length(type)+1) AS INTEGER)/10+CASE WHEN id='campaign1' THEN 1 WHEN id='campaign2' THEN 2 ELSE 0 END)%12)
 WHEN 'b2' THEN printf('/assets/food-%d.webp',1+(CAST(substr(id,length(type)+1) AS INTEGER)/10)%12)
 WHEN 'b3' THEN printf('/assets/tech-%d.webp',1+(CAST(substr(id,length(type)+1) AS INTEGER)/10)%12)
 WHEN 'b4' THEN '/assets/editorial/fashion.webp'
 WHEN 'b5' THEN '/assets/editorial/interior.webp'
 WHEN 'b6' THEN '/assets/editorial/seafood.webp'
 WHEN 'b7' THEN '/assets/editorial/green.webp'
 WHEN 'b8' THEN '/assets/editorial/education.webp'
 WHEN 'b9' THEN '/assets/editorial/running.webp'
 WHEN 'b10' THEN '/assets/editorial/cloud.webp'
 END)
 WHERE type IN ('campaign','post','ad') AND version=1
 AND id=type||CAST(CAST(substr(id,length(type)+1) AS INTEGER) AS TEXT)
 AND brand IN ('b1','b2','b3','b4','b5','b6','b7','b8','b9','b10');
UPDATE records SET data=json_set(data,'$.image',
 CASE brand WHEN 'b4' THEN '/assets/editorial/fashion.webp'
 WHEN 'b5' THEN '/assets/editorial/interior.webp'
 WHEN 'b6' THEN '/assets/editorial/seafood.webp'
 WHEN 'b7' THEN '/assets/editorial/green.webp'
 WHEN 'b8' THEN '/assets/editorial/education.webp'
 WHEN 'b9' THEN '/assets/editorial/running.webp'
 WHEN 'b10' THEN '/assets/editorial/cloud.webp' END)
 WHERE type='brand' AND version=1 AND id=brand AND brand IN ('b4','b5','b6','b7','b8','b9','b10')
 AND coalesce(json_extract(data,'$.image'),'')='';
UPDATE records SET data=json_set(data,'$.image',
 CASE id WHEN 'kit-sport' THEN '/assets/sport-2.webp'
 WHEN 'kit-food' THEN '/assets/food-3.webp'
 WHEN 'kit-tech' THEN '/assets/tech-5.webp' END)
 WHERE type='asset' AND version=1 AND id IN ('kit-sport','kit-food','kit-tech')
 AND coalesce(json_extract(data,'$.image'),'')='';

UPDATE records SET data=json_set(data,'$.revision',1,'$.approvalRevision',CASE WHEN status IN ('Aprovada','Agendada','Publicada em simulação') THEN 1 ELSE NULL END,'$.scheduledAt',CASE WHEN status='Agendada' THEN '2026-12-24T12:00:00.000Z' ELSE NULL END) WHERE type='post';
UPDATE records SET data=json_set(data,'$.image',CASE WHEN brand='b1' THEN printf('/assets/sport-%d.webp',1+(CAST(substr(id,5) AS INTEGER)/10)%12) WHEN brand='b2' THEN printf('/assets/food-%d.webp',1+(CAST(substr(id,5) AS INTEGER)/10)%12) WHEN brand='b3' THEN printf('/assets/tech-%d.webp',1+(CAST(substr(id,5) AS INTEGER)/10)%12) ELSE '' END) WHERE type='post';
UPDATE records SET agency='a1',brand='b1',status='Pago',data=json_object('amount',300,'source',CASE WHEN CAST(substr(id,6) AS INTEGER)<20 THEN 'Meta Ads' WHEN CAST(substr(id,6) AS INTEGER)<44 THEN 'Google Ads' ELSE 'TikTok Ads' END,'touches',json(CASE WHEN CAST(substr(id,6) AS INTEGER)<20 THEN '["Meta Ads"]' WHEN CAST(substr(id,6) AS INTEGER)<44 THEN '["Google Ads"]' ELSE '["TikTok Ads"]' END),'campaignId',CASE WHEN CAST(substr(id,6) AS INTEGER)<20 THEN 'campaign0' WHEN CAST(substr(id,6) AS INTEGER)<44 THEN 'campaign1' ELSE 'campaign2' END) WHERE type='order' AND CAST(substr(id,6) AS INTEGER)<56;
UPDATE records SET title='Treino urbano' WHERE id='campaign10';
UPDATE records SET title='Smash da casa' WHERE id='campaign11';
UPDATE records SET title='Infraestrutura conectada' WHERE id='campaign12';
UPDATE records SET title='Mesa de amigos' WHERE id='campaign21';
UPDATE records SET title='Dados em escala' WHERE id='campaign22';

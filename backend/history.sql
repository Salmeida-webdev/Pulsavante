WITH RECURSIVE months(m) AS (SELECT 1 UNION ALL SELECT m+1 FROM months WHERE m<12)
INSERT OR IGNORE INTO records
SELECT 'metric-'||r.id||'-'||m,r.agency,r.brand,'metric','Histórico · '||r.title||' · '||m,'Simulado',
json_object('month',m,'campaignId',r.id,'spend',round(json_extract(r.data,'$.spend')*(0.65+m*0.035)/10.53,2),'revenue',round(json_extract(r.data,'$.revenue')*(0.65+m*0.035)/10.53,2)),1,
printf('2026-%02d-01T12:00:00.000Z',m),printf('2026-%02d-01T12:00:00.000Z',m)
FROM records r CROSS JOIN months WHERE r.type='campaign';

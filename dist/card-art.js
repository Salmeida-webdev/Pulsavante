const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={campaign:'Campanha',post:'Conteúdo',ad:'Criativo',brand:'Marca',asset:'Material',client:'Cliente',agency:'Agência',social:'Canal social',adaccount:'Conta de mídia',adset:'Público',automation:'Automação',lead:'Oportunidade',order:'Pedido',experiment:'Experimento',task:'Atividade',message:'Conversa',comment:'Comentário',cms:'Página',request:'Solicitação',report:'Relatório',identity:'Identidade'};
export const recordLabel=type=>labels[type]||'Registro';
export function cardArtwork(r){
 const d=r.data||{},type=r.type||'';
 const src=['campaign','post','ad','brand','asset'].includes(type)&&/^\/assets\/[\w/.-]+\.(webp|png|jpe?g)$/i.test(d.image||'')?d.image:'';
 const file=type==='asset'&&/^image\/(png|jpeg|webp)$/.test(d.contentType||'')?r.id:['post','ad'].includes(type)&&typeof d.assetId==='string'?d.assetId:'';
 if(!src&&!file)return '';
 return '<div class="card-art"><span class="art-caption">'+esc(recordLabel(type))+'</span>'+
 (src?'<img data-card-image src="'+esc(src)+'" alt="" loading="lazy" decoding="async">':'<span class="preview-pending">Prévia do material</span><img data-card-image data-file-id="'+esc(file)+'" alt="" hidden>')+'</div>';
}
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const date=v=>{if(!v||!/^\d{4}-\d{2}-\d{2}/.test(String(v)))return '';let d=new Date(String(v).slice(0,10)+'T12:00:00');return Number.isNaN(d.getTime())?'':d.toLocaleDateString('pt-BR')};
export function recordHighlights(r){
 const d=r.data||{},type=r.type,items=[];
 const add=(label,value)=>{if(value!==undefined&&value!==null&&value!=='')items.push([label,String(value)])};
 const amount=(label,v)=>{if(typeof v==='number'&&Number.isFinite(v))add(label,currency.format(v))};
 const count=(label,v)=>{if(typeof v==='number'&&Number.isFinite(v))add(label,number.format(v))};
 if(type==='campaign'){amount('Investimento',d.spend);amount('Receita',d.revenue);add('Objetivo',d.objective)}
 else if(type==='post'||type==='ad'){add('Canal',d.network);add('Data',date(d.date))}
 else if(type==='social'){count('Seguidores',d.followers);add('Canal',d.network)}
 else if(type==='adaccount'){amount('Orçamento',d.budget);add('Canal',d.network)}
 else if(type==='adset'){add('Canal',d.network);add('Público',d.audience)}
 else if(type==='automation'){add('Palavra-chave',d.keyword);add('Canal',d.network)}
 else if(type==='lead'||type==='order'){amount(type==='order'?'Valor':'Valor estimado',d.amount);add('Data',date(d.date))}
 else if(type==='task'||type==='request'){add('Prioridade',d.priority);add('Prazo',date(d.due||d.date))}
 else if(type==='brand'||type==='identity'){add('Segmento',d.segment);add('Tom de voz',d.tone)}
 else if(type==='message'||type==='comment'){add('Canal',d.network);add('Data',date(d.date))}
 else if(type==='asset'){add('Formato',d.contentType||d.format)}
 else if(type==='report'){add('Período',d.period);amount('Receita',d.metrics?.revenue)}
 else if(type==='experiment'){add('Canal',d.network);add('Objetivo',d.objective)}
 else if(type==='client'||type==='agency'){amount('Orçamento mensal',d.monthlyBudget);add('Contrato',d.contract)}
 const rows=items.slice(0,2);
 return rows.length?'<div class="record-facts">'+rows.map(([k,v])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div>':'';
}

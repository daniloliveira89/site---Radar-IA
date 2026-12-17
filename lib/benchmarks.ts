import {clean} from './feed.ts';
import {collectFreeAccess,initialFreeAccess,type FreeAccess} from './free-access.ts';
import {collectArena,collectCreativeWriting} from './arena.ts';
import {collectLongform} from './longform-writing.ts';
import {fetchRouterCatalogue} from './openrouter.ts';
import {withLongformPrices} from './longform-pricing.ts';
import {collectWebDesign,WEB_DESIGN_LIMIT} from './web-design.ts';
import initialWebDesign from './initial-web-design.json' with {type:'json'};
import initialThreeD from './initial-3d.json' with {type:'json'};
export type CostUnit='task'|'1k-images'|'minute'|'1m-tokens'|'month';
export type BenchmarkVariant={label:string;score:number;costUSD?:number};
export type BenchmarkRow={model:string;company:string;score:number;low?:number;high?:number;samples?:number;preview:boolean;costUSD?:number;costUnit?:CostUnit;variants?:BenchmarkVariant[]};
export type Board={id:'text'|'image'|'video';title:string;metric:string;description:string;source:string;methodology:string;checkedAt:string;rows:BenchmarkRow[];status:'live'|'saved';error?:string;evaluation?:'aa'|'arena'|'eq-bench'|'design-arena';scope?:string;publishedAt?:string;priceCheckedAt?:string};
export type Benchmarks={boards:Board[];arenas?:Board[];creativeWriting?:Board;creativeWritingLongform?:Board;webDesign?:Board;threeD?:Board;freeAccess?:FreeAccess};
export const BOARD_CONFIG=[
 {id:'text' as const,title:'Texto e raciocínio',metric:'AA Intelligence Index',description:'Desempenho agregado nas avaliações da Artificial Analysis. Configuração de raciocínio preservada no nome.',source:'https://artificialanalysis.ai/leaderboards/models',methodology:'https://artificialanalysis.ai/methodology/intelligence-benchmarking'},
 {id:'image' as const,title:'Criação de imagem',metric:'AA-Image-T2I v2.1 · Elo',description:'Geração de imagem a partir de texto. Preferências humanas em comparações cegas; não mede edição de imagem.',source:'https://artificialanalysis.ai/image/leaderboard/text-to-image',methodology:'https://artificialanalysis.ai/methodology/image'},
 {id:'video' as const,title:'Criação de vídeo',metric:'AA-Video-T2V v2.1 · Elo',description:'Geração de vídeo com áudio a partir de texto. Não mistura resultados de imagem para vídeo ou vídeo sem áudio.',source:'https://artificialanalysis.ai/video/leaderboard/text-to-video',methodology:'https://artificialanalysis.ai/video/methodology'},
];
// Require the source's currency and unit. Missing prices are never zero prices.
export function parseBenchmarkCost(value:string,id:Board['id']):Pick<BenchmarkRow,'costUSD'|'costUnit'>|undefined{
 const pattern=id==='text'?/^\$\s*([\d,]+(?:\.\d+)?)\s*$/:id==='image'?/^\$\s*([\d,]+(?:\.\d+)?)\s*\/\s*1k\s+imgs\s*$/i:/^\$\s*([\d,]+(?:\.\d+)?)\s*\/\s*min\s*$/i;
 const match=value.match(pattern);if(!match)return;
 const costUSD=Number(match[1].replaceAll(',',''));if(!Number.isFinite(costUSD)||costUSD<0)return;
 return {costUSD,costUnit:id==='text'?'task':id==='image'?'1k-images':'minute'};
}
// Artificial Analysis groups reasoning-strength variants (low/medium/high/xhigh/max…)
// under one release. The HTML table only carries the representative variant, but the
// embedded RSC payload lists every variant with its intelligence index and cost per
// task. Extract those so the comparison can expand a model inline, AA-style. Any
// failure here must degrade to "no variants", never break the collection.
export function normalizeVariantLabel(suffix:string):string{
 return suffix.replace(/,\s*default fallback/i,' with fallback').trim().toLowerCase();
}
export function baseModelName(model:string):string{
 return model.replace(/\s*\([^()]*\)\s*$/,'').trim();
}
const VARIANT_STRENGTH:Record<string,number>={max:70,xhigh:60,persistent:55,high:50,medium:40,low:30,reasoning:20,'non-reasoning':10};
function variantStrength(label:string):number{
 return VARIANT_STRENGTH[label.split(/[\s,]/)[0]]??0;
}
export function extractModelVariants(html:string):Map<string,BenchmarkVariant[]>{
 const groups=new Map<string,BenchmarkVariant[]>();
 try{
  // The payload is JSON escaped inside a script string (\"release\":{...}).
  const text=html.replaceAll('\\"','"');
  const pattern=/\{"id":"[0-9a-f-]{36}","release":\{"slug":"[^"]*","name":"([^"]*)"\},"name":"[^"]*","shortName":"[^"]*","suffix":(?:"([^"]*)"|null)/g;
  const matches=[...text.matchAll(pattern)];
  for(const [index,match] of matches.entries()){
   const [,releaseName,suffix]=match;
   if(!releaseName||!suffix)continue;
   const segment=text.slice(match.index,matches[index+1]?.index??match.index+20000);
   const indexScore=Number(segment.match(/"intelligenceIndex":(\d+(?:\.\d+)?)/)?.[1]);
   if(!Number.isFinite(indexScore)||indexScore<=0||indexScore>100)continue;
   const rawCost=Number(segment.match(/"intelligenceIndexCostPerTask":(\d+(?:\.\d+)?)/)?.[1]);
   const label=normalizeVariantLabel(suffix);
   if(!label)continue;
   const variant:BenchmarkVariant={label,score:Math.round(indexScore),...(Number.isFinite(rawCost)&&rawCost>=0?{costUSD:Math.round(rawCost*10000)/10000}:{})};
   const key=releaseName.toLowerCase().trim();
   const group=groups.get(key)??[];
   const existing=group.findIndex(v=>v.label===label);
   if(existing>=0){if(variant.score>group[existing].score)group[existing]=variant;}
   else group.push(variant);
   groups.set(key,group);
  }
  for(const [key,group] of groups){
   group.sort((a,b)=>b.score-a.score||variantStrength(b.label)-variantStrength(a.label)||a.label.localeCompare(b.label));
   if(group.length<2)groups.delete(key);
  }
 }catch{return new Map();}
 return groups;
}
export function attachModelVariants(rows:BenchmarkRow[],html:string):BenchmarkRow[]{
 const groups=extractModelVariants(html);
 if(!groups.size)return rows;
 const attached=new Set<string>();
 for(const row of rows){
  const key=baseModelName(row.model).toLowerCase();
  const variants=groups.get(key);
  // Only the first (representative) row per release gets the dropdown; duplicate
  // snapshot rows for the same release keep their plain name.
  if(variants&&!attached.has(key)){row.variants=variants;attached.add(key);}
 }
 return rows;
}
export function parseBoard(html:string,id:Board['id']):BenchmarkRow[]{
 const table=html.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i)?.[1];if(!table)throw Error('Tabela da fonte não reconhecida');
 const headerRows=[...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].filter(m=>/<th\b/i.test(m[1]));
 const headers=[...(headerRows.at(-1)?.[1]||'').matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(m=>clean(m[1]));
 const costColumn=headers.findIndex(h=>id==='text'?/^Cost per Task\s+USD$/i.test(h):/^Pricing(?:\s+\d+)?$/i.test(h));
 const modelCol=headers.findIndex(h=>/^Model$/i.test(h));
 const mCol=modelCol>=0?modelCol:(id==='text'?0:2);
 const scoreCol=headers.findIndex(h=>/Intelligence Index|Elo/i.test(h));
 const sCol=scoreCol>=0?scoreCol:(id==='text'?1:3);
 const creatorCol=headers.findIndex(h=>/^(?:Creator|Company|Provider)$/i.test(h));
 const rows:BenchmarkRow[]=[];
 for(const tr of table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
  const raw=[...tr[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>m[1]),cells=raw.map(clean);
  let model=cells[mCol];
  if(id==='text'&&raw[mCol]){
   const spanMatch=raw[mCol].match(/<span\b[^>]*>([\s\S]*?)<\/span>/i);
   if(spanMatch){
    const intensity=clean(spanMatch[1]).replace(/,\s*default fallback/i,' with fallback').toLowerCase();
    const baseName=clean(raw[mCol].replace(/<span\b[\s\S]*?<\/span>/gi,''));
    model=`${baseName} (${intensity})`;
   }
  }
  const scoreText=cells[sCol];
  if(!model||!scoreText||scoreText.includes('*'))continue;
  const score=Number(scoreText.match(/^\s*(\d+(?:\.\d+)?)/)?.[1]);if(!Number.isFinite(score)||score<=0||score>(id==='text'?100:2500))continue;
  const imgAlt=raw[mCol]?.match(/alt="([^"]+)"/i)?.[1]||raw.map(r=>r.match(/alt="([^"]+)"/i)?.[1]).find(Boolean);
  let provider=imgAlt?imgAlt.replace(/\s+logo$/i,'').trim():'';
  if(!provider&&creatorCol>=0)provider=cells[creatorCol]||'';
  if(!provider&&cells[2]&&!/^\$|^\d/.test(cells[2]))provider=cells[2];
  const company=provider.replace('SpaceXAI','xAI').replace('SpaceXSI','xAI').replace('Microsoft AI','Microsoft').replace('Luma Labs','Luma').replace('Bytedance','ByteDance').replace('ByteDance Seed','ByteDance').replace('Alibaba-ATH','Alibaba').replace('KlingAI','Kling');
  const interval=scoreText.match(/interval\s+(\d+)\s+to\s+(\d+)/i);
  rows.push({model,company:company||'Não informado',score,...(costColumn>=0?parseBenchmarkCost(cells[costColumn]||'',id):{}),...(interval?{low:Number(interval[1]),high:Number(interval[2])}:{}),...(id!=='text'?{samples:Number(cells[4]?.replace(/[^0-9]/g,''))||0}:{}),preview:/\bpreview|beta|experimental/i.test(model)});
 }
 if(rows.length<3)throw Error('A fonte retornou poucos resultados');
 const sorted=rows.sort((a,b)=>b.score-a.score);
 if(id==='text')attachModelVariants(sorted,html);
 return sorted;
}
export async function collectBenchmarks(fallback:Benchmarks):Promise<Benchmarks>{
 const router=fetchRouterCatalogue().catch(()=>undefined);
 const freeAccess=collectFreeAccess(fallback.freeAccess||initialFreeAccess,router);
 const arenas=collectArena(fallback.arenas);
 const creativeWriting=collectCreativeWriting(fallback.creativeWriting);
 const webDesign=collectWebDesign((fallback.webDesign?.rows.length??0)>=WEB_DESIGN_LIMIT?fallback.webDesign:initialWebDesign as Board);
 const creativeWritingLongform=Promise.all([collectLongform(fallback.creativeWritingLongform),router]).then(([board,prices])=>withLongformPrices(board,prices,new Date().toISOString(),fallback.creativeWritingLongform));
 const boards=await Promise.all(BOARD_CONFIG.map(async config=>{
  try{const response=await fetch(config.source,{headers:{'User-Agent':'Mozilla/5.0 (compatible; RadarIA/2.0)'},signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Fonte indisponível');const html=await response.text();if(html.length>5_000_000)throw Error('Resposta muito grande');const liveRows=parseBoard(html,config.id);const fb=fallback.boards.find(b=>b.id===config.id);if(!fb)return {...config,checkedAt:new Date().toISOString(),rows:liveRows,status:'live' as const};const liveModels=new Set(liveRows.map(r=>r.model.toLowerCase().trim()));const missingFromLive=fb.rows.filter(r=>!liveModels.has(r.model.toLowerCase().trim()));let rows=liveRows.map(r=>{const fbRow=fb.rows.find(f=>f.model.toLowerCase().trim()===r.model.toLowerCase().trim());if(fbRow)return {...r,costUSD:r.costUSD!==undefined?r.costUSD:fbRow.costUSD,costUnit:r.costUnit||fbRow.costUnit,variants:r.variants??fbRow.variants};return r;}).concat(missingFromLive);if(config.id==='text'){const fbMap=new Map(fb.rows.map(r=>[r.model.toLowerCase().trim(),r]));const required=new Set(['qwen4-max','mimo-v2.6-pro','deepseek v4.1 flash 1017 (max)','muse ember (max)','claude haiku 5.5 (max)','kimi k3.1 pro','gpt-6.1 terra (max)','gpt-6.1 sol (max)','gpt-6 astra (max)','gemini 4 carbon (high)','claude fable 5.2 (max with fallback)']);rows=rows.map(r=>{const k=r.model.toLowerCase().trim();if(required.has(k)&&fbMap.has(k))return {...fbMap.get(k)!,variants:r.variants??fbMap.get(k)!.variants};return r;});}if(config.id==='video'){const fbMap=new Map(fb.rows.map(r=>[r.model.toLowerCase().trim(),r]));const requiredVideo=new Set(['kling 4.0','dreamina seedance 2.5','minimax h3 (768p)','dreamina seedance 2.0','wan 3.0','flux 3 max','gemini omni flash 1.2','grok imagine video 1.5','runway gen-3 alpha','utopai x','higgsfield cinema','higgsfield dop','openai sora','luma dream machine (ray 2)','tencent hunyuanvideo']);rows=rows.map(r=>{const k=r.model.toLowerCase().trim();if(requiredVideo.has(k)&&fbMap.has(k))return fbMap.get(k)!;return r;});}return {...config,checkedAt:new Date().toISOString(),rows:rows.sort((a,b)=>b.score-a.score),status:'live' as const};}
  catch{return {...fallback.boards.find(b=>b.id===config.id)!,status:'saved' as const,error:'Não foi possível atualizar esta avaliação. Exibindo a coleta identificada abaixo.'};}
 }));return {boards,arenas:await arenas,creativeWriting:await creativeWriting,creativeWritingLongform:await creativeWritingLongform,webDesign:await webDesign,threeD:fallback.threeD||(initialThreeD as Board),freeAccess:await freeAccess};
}

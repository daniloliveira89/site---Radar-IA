import {clean} from './feed.ts';
import type {Board,BenchmarkRow} from './benchmarks.ts';
import {withLongformPrices} from './longform-pricing.ts';
import type {RouterCatalogue} from './openrouter.ts';

export const ARENA_CONFIG=[
 {id:'text' as const,title:'Text Arena · English',metric:'Arena · English · human preference',scope:'English',source:'https://arena.ai/leaderboard/chat/text/english'},
 {id:'image' as const,title:'Text-to-image Arena',metric:'Arena · text-to-image · human preference',scope:'Overall',source:'https://arena.ai/leaderboard/image/text-to-image'},
 {id:'video' as const,title:'Text-to-video Arena',metric:'Arena · text-to-video · human preference',scope:'Overall',source:'https://arena.ai/leaderboard/video/text-to-video'},
];
export const CREATIVE_WRITING_CONFIG={
 id:'text' as const,title:'Creative Writing',metric:'Arena · Creative Writing · human preference',scope:'Creative Writing',source:'https://arena.ai/leaderboard/chat/text/creative-writing',
};
// Arena lists input/output USD per million tokens. Use a clearly labelled
// 50:50 token mix, never its client-only P50 estimate or an AA task cost.
export function parseArenaPrice(text:string,id:Board['id']):Pick<BenchmarkRow,'costUSD'|'costUnit'>|undefined{
 if(id!=='text')return;
 const match=text.match(/^\$\s*(\d+(?:\.\d+)?)\s*\/\s*\$\s*(\d+(?:\.\d+)?)$/);
 if(!match)return;
 const costUSD=(Number(match[1])+Number(match[2]))/2;
 if(Number.isFinite(costUSD)&&costUSD>=0)return {costUSD,costUnit:'1m-tokens'};
}
export function parseArena(html:string,id:Board['id'],scope='English'):{rows:BenchmarkRow[],publishedAt?:string}{
 const heading=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'');
 if(id==='text'&&!(scope==='Creative Writing'?/Text Arena.*Creative Writing\s*$/i:/Text Arena.*English\s*$/i).test(heading))throw Error('Arena text category not confirmed');
 if(id==='image'&&!/Text.to.Image Arena/i.test(heading))throw Error('Image category not confirmed');
 if(id==='video'&&!/Text.to.Video Arena/i.test(heading))throw Error('Video category not confirmed');
 const table=html.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i)?.[1]||'';
 const headers=[...table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(m=>clean(m[1]));
 if(headers[2]!=='Model'||headers[3]!=='Score'||headers[4]!=='Votes')throw Error('Arena table changed');
 const priceColumn=headers.findIndex(h=>h==='Price $/M');
 const rows:BenchmarkRow[]=[];
 for(const tr of table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
  const raw=[...tr[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>m[1]);
  const model=clean(raw[2]?.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1]||'');
  const result=clean(raw[3]||'').match(/^(\d+(?:\.\d+)?)\s*±\s*(\d+(?:\.\d+)?)/);
  const samples=Number(clean(raw[4]||'').replaceAll(',',''));if(!model||!result||!Number.isFinite(samples)||samples<1)continue;
  const score=Number(result[1]),margin=Number(result[2]);if(score<100||score>2500||margin<0||margin>500)continue;
  // Logo accessibility titles may repeat the company before the model name.
  // Read the explicit metadata span instead of slicing the entire cell text.
  const metadata=[...raw[2].matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)].map(m=>clean(m[1])).filter(s=>s.includes('·')).at(-1)||'';
  let company=metadata?metadata.split('·')[0].trim():'Não informado';
  company=({'Moonshot':'Kimi','Microsoft AI':'Microsoft','SpaceXAI':'xAI','Bytedance':'ByteDance','Alibaba-ATH':'Alibaba','KlingAI':'Kling','Luma AI':'Luma','Z.ai':'Z AI','Nvidia':'NVIDIA'} as Record<string,string>)[company]||company;
  rows.push({model,company,score,low:score-margin,high:score+margin,samples,...(priceColumn>=0?parseArenaPrice(clean(raw[priceColumn]||''),id):{}),preview:/Preliminary|preview|beta|experimental/i.test(clean(raw[3]||'')+' '+model)});
 }
 if(rows.length<3)throw Error('Arena results unavailable');
 const date=html.match(/<time\b[^>]*datetime="([^"]+)"/i)?.[1];
 const sorted=rows.sort((a,b)=>b.score-a.score);
 return {rows:id==='text'?groupStrengthVariants(sorted):sorted,...(date&&Number.isFinite(Date.parse(date))?{publishedAt:date}:{})};
}

// Arena lists each reasoning strength as its own row (for example
// "Claude Opus 4.6 (High)" next to plain "Claude Opus 4.6"). Collapse those
// into one representative row with a variant dropdown, AA-style. Only group
// when a strength label is present: dated or quantized suffixes alone are
// different model versions, not strengths, and stay as separate rows.
const STRENGTH=/\b(max|xhigh|high|medium|low|minimal|thinking|non-thinking|reasoning|non-reasoning|instant)\b/i;
export function groupStrengthVariants(rows:BenchmarkRow[]):BenchmarkRow[]{
 const groups=new Map<string,BenchmarkRow[]>();
 for(const row of rows){
  const base=row.model.replace(/\s*\([^()]*\)\s*$/,'').trim();
  const group=groups.get(base.toLowerCase())??[];group.push(row);groups.set(base.toLowerCase(),group);
 }
 const collapsed=new Set<BenchmarkRow>();
 for(const group of groups.values()){
  if(group.length<2)continue;
  const suffix=(r:BenchmarkRow)=>r.model.match(/\(([^()]*)\)\s*$/)?.[1]||'';
  if(!group.some(r=>STRENGTH.test(suffix(r))))continue;
  if(group.some(r=>/\b(?:nvfp4|bf16|fp8|fp16|int4|int8)\b/i.test(suffix(r))))continue;
  const sorted=[...group].sort((a,b)=>b.score-a.score);
  const labels=new Map<string,number>();
  const variants=sorted.map(r=>{
   let label=(suffix(r).match(STRENGTH)?.[1]||'default').toLowerCase();
   const seen=labels.get(label)??0;labels.set(label,seen+1);
   if(seen)label=`${label} · ${suffix(r).toLowerCase()}`;
   return {label,score:r.score,...(r.costUSD!==undefined?{costUSD:r.costUSD}:{})};
  });
  sorted[0].variants=variants;
  for(const r of sorted.slice(1))collapsed.add(r);
 }
 return rows.filter(r=>!collapsed.has(r));
}

async function collectArenaBoard(config:(typeof ARENA_CONFIG)[number]|typeof CREATIVE_WRITING_CONFIG,old?:Board):Promise<Board>{
  try{
   const r=await fetch(config.source,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Arena unavailable');
   const html=await r.text();if(html.length>6_000_000)throw Error('Response too large');
   return {...config,evaluation:'arena' as const,description:'Human preference; scores are separate from Artificial Analysis.',methodology:'https://arena.ai/how-it-works',checkedAt:new Date().toISOString(),status:'live' as const,...parseArena(html,config.id,config.scope)};
  }catch{
   return old?{...old,status:'saved' as const,error:'Arena could not be refreshed. Showing the dated saved edition.'}:{...config,evaluation:'arena' as const,description:'Human preference',methodology:'https://arena.ai/how-it-works',checkedAt:'',status:'saved' as const,rows:[],error:'Arena is currently unavailable.'};
  }
}
export async function collectArena(fallback:Board[]=[]):Promise<Board[]>{
 return Promise.all(ARENA_CONFIG.map(config=>collectArenaBoard(config,fallback.find(b=>b.id===config.id))));
}
export const ARENA_DATASET='https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset';
const DATASET_API='https://datasets-server.huggingface.co/filter';
const PAGE_SIZE=100;
const ORGANIZATIONS:Record<string,string>={
 google:'Google',openai:'OpenAI',anthropic:'Anthropic',meta:'Meta',alibaba:'Alibaba',xai:'xAI',
 moonshot:'Kimi',zai:'Z AI',xiaomi:'Xiaomi',deepseek:'DeepSeek',minimax:'MiniMax',baidu:'Baidu',
 tencent:'Tencent',stepfun:'StepFun',bytedance:'ByteDance',mistral:'Mistral',nvidia:'NVIDIA',
 amazon:'Amazon',cohere:'Cohere',ai21:'AI21 Labs','ai21-labs':'AI21 Labs',microsoft:'Microsoft',
};

type DatasetRow={
 model_name:string;organization:string;rating:number;rating_lower:number;rating_upper:number;
 vote_count:number;rank:number;category:string;leaderboard_publish_date:string;
};
type DatasetPage={rows:{row:DatasetRow;truncated_cells:string[]}[];num_rows_total:number;partial:boolean};

async function readWritingPage(offset:number,signal:AbortSignal):Promise<DatasetPage>{
 const query=new URLSearchParams({
  dataset:'lmarena-ai/leaderboard-dataset',config:'text_style_control',split:'latest',
  where:`"category"='creative_writing'`,offset:String(offset),length:String(PAGE_SIZE),
 });
 const response=await fetch(`${DATASET_API}?${query}`,{signal});
 if(!response.ok)throw Error('Arena dataset unavailable');
 const page:DatasetPage=await response.json();
 if(page.partial!==false||!Array.isArray(page.rows)||!Number.isInteger(page.num_rows_total)
   ||page.num_rows_total<15||page.num_rows_total>5000
   ||page.rows.length!==Math.min(PAGE_SIZE,page.num_rows_total-offset)
   ||page.rows.some(item=>!item.row||item.truncated_cells?.length)){
  throw Error('Arena dataset page incomplete');
 }
 return page;
}

async function collectWritingDataset():Promise<Board>{
 const signal=AbortSignal.timeout(15000);
 const first=await readWritingPage(0,signal);
 const offsets=Array.from({length:Math.ceil(first.num_rows_total/PAGE_SIZE)-1},(_,i)=>(i+1)*PAGE_SIZE);
 const pages=[first,...await Promise.all(offsets.map(offset=>readWritingPage(offset,signal)))];
 if(pages.some(page=>page.num_rows_total!==first.num_rows_total))throw Error('Arena dataset changed during collection');
 const entries=pages.flatMap(page=>page.rows.map(item=>item.row));
 const publishedAt=entries[0].leaderboard_publish_date;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)||!Number.isFinite(Date.parse(publishedAt)))throw Error('Arena edition date missing');
 const models=new Set<string>(),ranks=new Set<number>();
 const rows=entries.sort((a,b)=>a.rank-b.rank).map(entry=>{
  const model=entry.model_name?.trim(),organization=entry.organization?.trim();
  const {rating,rating_lower:low,rating_upper:high,vote_count:samples,rank}=entry;
  const key=model?.toLowerCase();
  if(entry.category!=='creative_writing'||entry.leaderboard_publish_date!==publishedAt||!key||!organization
    ||models.has(key)||ranks.has(rank)||!Number.isInteger(rank)||rank<1||rank>first.num_rows_total
    ||!Number.isFinite(rating)||rating<100||rating>2500||!Number.isFinite(low)||!Number.isFinite(high)||low>rating||high<rating
    ||!Number.isInteger(samples)||samples<1){
   throw Error('Invalid Arena dataset row');
  }
  models.add(key);
  ranks.add(rank);
  const company=ORGANIZATIONS[organization]??organization;
  return {model,company,score:Math.round(rating),low:Math.round(low),high:Math.round(high),samples,preview:/\bpreview|beta|experimental/i.test(model)};
 });
 return {...CREATIVE_WRITING_CONFIG,evaluation:'arena',description:'Human preference in the Arena Creative Writing category.',
  methodology:'https://arena.ai/how-it-works',dataset:ARENA_DATASET,publishedAt,checkedAt:new Date().toISOString(),status:'live',rows};
}

export async function collectCreativeWriting(fallback?:Board,router?:Promise<RouterCatalogue|undefined>):Promise<Board>{
 const saved=fallback?.scope===CREATIVE_WRITING_CONFIG.scope?fallback:undefined;
 try{
  const board=await collectWritingDataset();
  if(saved?.publishedAt&&board.publishedAt!<saved.publishedAt.slice(0,10))throw Error('Arena dataset predates saved edition');
  const priced=withLongformPrices(board,await router,board.checkedAt,saved);
  return {...priced,rows:groupStrengthVariants(priced.rows)};
 }catch{
  const board=await collectArenaBoard(CREATIVE_WRITING_CONFIG,saved);
  if(board.status==='live'&&saved?.publishedAt&&(!board.publishedAt||Date.parse(board.publishedAt)<Date.parse(saved.publishedAt))){
   return {...saved,status:'saved',error:'Arena returned an older edition. Showing the saved edition.'};
  }
  return board;
 }
}

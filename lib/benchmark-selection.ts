import type {BenchmarkRow,Board} from './benchmarks.ts';
import {freeOffer,modelKey,initialFreeAccess,type FreeOffer} from './free-access.ts';
import {costPerScore,filterRedValueRows} from './benchmark-value.ts';
const core=['Anthropic','OpenAI','Google','Kimi','DeepSeek','xAI','Meta','Alibaba','Mistral','Microsoft','Black Forest Labs','ByteDance','Runway','Luma','Midjourney','Kling','MiniMax','HeyGen','Utopai Studios','Ideogram','Recraft','Higgsfield','Adobe','Stability AI','Amazon','01.AI','Baidu','AI21 Labs','Haiper AI','Tripo AI','Deemos','Meshy','CSM','Sloyd','Spline'];
function companyComparisonLimit(id:Board['id']){return id==='text'?15:12;}
export function comparisonLimit(id:Board['id']){return id==='image'?20:companyComparisonLimit(id);}
export const LANGUAGE_TOP_LIMIT=30;
export const IMAGE_TOP_LIMIT=15;
export const VIDEO_TOP_LIMIT=15;
export const DEFAULT_COMPARISON_MODE='value';
export const MIN_LANGUAGE_SCORE=30;
export const MIN_LANGUAGE_FREE_SCORE=27;
export const NON_RED_LANGUAGE_LIMIT=10;
export function costComparisonLimit(id:Board['id']){return id==='text'?20:10;}
export function freeComparisonLimit(id:Board['id']){return id==='text'?10:5;}
function sortByValue(a:BenchmarkRow,b:BenchmarkRow,id:Board['id']){
 return (costPerScore(a,id)??Infinity)-(costPerScore(b,id)??Infinity)||b.score-a.score||a.model.localeCompare(b.model);
}
export function selectNonRedLanguageValueRows(rows:BenchmarkRow[]):BenchmarkRow[]{
 const priced=rows.filter(row=>row.score>=MIN_LANGUAGE_SCORE&&costPerScore(row,'text')!==undefined).sort((a,b)=>sortByValue(a,b,'text'));
 // Filter the whole leaderboard before taking the highest scores, so red rows do not consume a slot.
 return filterRedValueRows(priced,'text',true).sort((a,b)=>b.score-a.score||sortByValue(a,b,'text'))
  .slice(0,NON_RED_LANGUAGE_LIMIT).sort((a,b)=>sortByValue(a,b,'text'));
}
export function selectComparisonRows(rows:BenchmarkRow[],mode:string,id:Board['id'],offers:FreeOffer[]=initialFreeAccess.offers,topLimit?:number,valueLimit?:number):BenchmarkRow[]{
 const ordered=[...rows].sort((a,b)=>b.score-a.score);
 if(mode==='value'){
  if(valueLimit!==undefined)return ordered.slice(0,valueLimit).sort((a,b)=>sortByValue(a,b,id));
  const eligible=id==='text'?ordered.filter(r=>r.score>=MIN_LANGUAGE_SCORE):ordered;
  const candidates=eligible.length>=costComparisonLimit(id)?eligible:(eligible.length>0?eligible:ordered);
  return candidates.slice(0,costComparisonLimit(id)).sort((a,b)=>sortByValue(a,b,id));
 }
 if(mode==='free'||mode==='value-free'){
  const eligible=id==='text'&&ordered.some(r=>r.score>=MIN_LANGUAGE_FREE_SCORE)?ordered.filter(r=>r.score>=MIN_LANGUAGE_FREE_SCORE):ordered;
  const seen=new Set<string>();
  const free=eligible.filter(r=>{const offer=freeOffer(r.company,r.model,offers,id);if(!offer)return false;const key=modelKey(offer.company)+':'+modelKey(offer.model);if(seen.has(key))return false;seen.add(key);return true;}).slice(0,freeComparisonLimit(id));
  return mode==='value-free'?free.sort((a,b)=>(costPerScore(a,id)??Infinity)-(costPerScore(b,id)??Infinity)||b.score-a.score):free;
 }
 if(mode==='top')return ordered.slice(0,topLimit??comparisonLimit(id));
 const seen=new Set<string>();
 return ordered.filter(r=>{const company=r.company.trim();if(!company||company==='Não informado'||seen.has(company)||(id!=='text'&&!core.includes(company)))return false;seen.add(company);return true;}).slice(0,companyComparisonLimit(id));
}

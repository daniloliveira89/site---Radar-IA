'use client';
import {useEffect,useRef,useState} from 'react';
import type {BenchmarkRow} from '../lib/benchmarks';
import {MIN_LANGUAGE_SCORE} from '../lib/benchmark-selection';
import {useLanguage} from './language';
import './score-cost-chart.css';

const COLORS:Record<string,string>={Anthropic:'#c4785c',OpenAI:'var(--text)',Google:'#34a853',Meta:'#1d8cf8',Kimi:'#8b5cf6',MiniMax:'#e0457b',Alibaba:'#f97316',DeepSeek:'#3451e0',xAI:'#8a93a8','Z.ai':'#06a5c4',Mistral:'#e5482d',Amazon:'#eab308',Tencent:'#63b3f7'};
const color=(company:string)=>COLORS[company]??'#8f9b52';

type Point={x:number;y:number;id:string;company:string;name:string;effort?:string};
// Companies visible when the chart opens. The others are one click away in the legend.
const DEFAULT_COMPANIES=new Set(['Anthropic','OpenAI','Google','Kimi','Meta','DeepSeek']);

export default function ScoreCostChart({rows}:{rows:BenchmarkRow[]}){
 const {t,locale}=useLanguage();
 const box=useRef<HTMLDivElement>(null);
 const [width,setWidth]=useState(900);
 const [hover,setHover]=useState<Point|null>(null);
 const [flipped,setFlipped]=useState<ReadonlySet<string>>(new Set());
 const [showPareto,setShowPareto]=useState(false);
 useEffect(()=>{
  if(!box.current)return;
  const observer=new ResizeObserver(([e])=>setWidth(Math.max(640,e.contentRect.width)));
  observer.observe(box.current);
  return()=>observer.disconnect();
 },[]);

 // One series per model: every reasoning effort that has a published cost.
 const series=rows.map(r=>{
  const name=r.model.replace(/\s*\([^()]*\)\s*$/,'').trim();
  const list=r.variants?.length?r.variants:[{label:'',score:r.score,costUSD:r.costUSD}];
  const points:Point[]=list.flatMap(v=>v.costUSD&&v.costUSD>0?[{x:v.costUSD,y:v.score,id:r.model,company:r.company,name,effort:v.label}]:[]).sort((a,b)=>a.x-b.x);
  return {id:r.model,name,company:r.company,points};
 });
 const plotted=series.filter(s=>s.points.length);
 const missing=series.filter(s=>!s.points.length).map(s=>s.name);
 if(!plotted.length)return null;
 const all=plotted.flatMap(s=>s.points);
 // Scales use every model, so the axes stay put when some are hidden.
 // If a site filter leaves none of the default companies, show everything.
 const hasDefault=plotted.some(s=>DEFAULT_COMPANIES.has(s.company));
 const offByDefault=(company:string)=>hasDefault&&!DEFAULT_COMPANIES.has(company);
 const hidden=new Set(plotted.filter(s=>offByDefault(s.company)!==flipped.has(s.id)).map(s=>s.id));
 const visible=plotted.filter(s=>!hidden.has(s.id));
 const shown=visible.flatMap(s=>s.points);
 // Chips only for models removed one by one; hidden companies stay in the legend.
 const off=plotted.filter(s=>hidden.has(s.id)&&!offByDefault(s.company));
 const toggle=(ids:string[])=>{
  setHover(null);
  const restore=ids.every(id=>hidden.has(id));
  setFlipped(previous=>{
   const next=new Set(previous);
   for(const id of ids){
    if(hidden.has(id)!==restore)continue;
    if(next.has(id))next.delete(id);else next.add(id);
   }
   return next;
  });
 };
 const showAll=()=>setFlipped(new Set(plotted.filter(s=>offByDefault(s.company)).map(s=>s.id)));
 const best=plotted.map(s=>s.points.reduce((a,b)=>b.y>a.y?b:a));

 const height=Math.round(Math.min(580,Math.max(440,width*.56)));
 const left=46,right=width-14,top=12,bottom=height-44;
 const lo=Math.log10(Math.min(...all.map(p=>p.x))/1.3),hi=Math.log10(Math.max(...all.map(p=>p.x))*1.4);
 const yMax=Math.ceil((Math.max(...all.map(p=>p.y))+5)/10)*10;
 const sx=(v:number)=>left+(Math.log10(v)-lo)/(hi-lo)*(right-left);
 const sy=(v:number)=>bottom-v/yMax*(bottom-top);
 const xTicks=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100].filter(v=>Math.log10(v)>=lo&&Math.log10(v)<=hi);
 const usd=(v:number)=>'$'+new Intl.NumberFormat(locale,{maximumFractionDigits:v<.01?4:2}).format(v);

 let record=-1;
 const pareto=[...shown].sort((a,b)=>a.x-b.x||b.y-a.y).filter(p=>p.y>record&&(record=p.y,true));
 const path=(points:Point[])=>points.map((p,i)=>(i?'L':'M')+sx(p.x).toFixed(1)+' '+sy(p.y).toFixed(1)).join('');

 // Greedy label placement: skip positions that would cover a point or another label.
 const taken=shown.map(p=>({x:sx(p.x)-5,y:sy(p.y)-5,w:10,h:10}));
 const labels=best.filter(p=>!hidden.has(p.id)).sort((a,b)=>b.y-a.y).flatMap(p=>{
  const w=p.name.length*6.1,px=sx(p.x),py=sy(p.y);
  for(const d of [8,20,36,54]){
   for(const [x,y] of [[px+d,py-6],[px-d-w,py-6],[px-w/2,py-d-11],[px-w/2,py+d-1],[px+d*.7,py-d-6],[px-d*.7-w,py-d-6],[px+d*.7,py+d-6],[px-d*.7-w,py+d-6]]){
    if(x<left||x+w>right||y<top||y+12>bottom)continue;
    if(taken.some(o=>x<o.x+o.w&&x+w>o.x&&y<o.y+o.h&&y+12>o.y))continue;
    taken.push({x,y,w,h:12});
    return [{p,x,y,w,px,py,leader:d>8}];
   }
  }
  return [];
 });

 const isLow=(score:number)=>score<MIN_LANGUAGE_SCORE;
 const faded=(id:string)=>!!hover&&hover.id!==id;
 const nearest=(svg:SVGSVGElement,clientX:number,clientY:number)=>{
  const r=svg.getBoundingClientRect();
  let near:Point|null=null,dist=20;
  for(const p of shown){const d=Math.hypot(sx(p.x)-(clientX-r.left),sy(p.y)-(clientY-r.top));if(d<dist){dist=d;near=p;}}
  return near;
 };
 const companies=[...new Set(plotted.map(s=>s.company))];

 return <figure className="sc-chart">
  <figcaption>
   <h4>{t('Score vs. cost per task','Score × custo por tarefa','Puntuación × coste por tarea')}</h4>
  </figcaption>
  <div className="sc-legend">
   <button type="button" className={showPareto?'':'sc-off'} aria-pressed={showPareto} onClick={()=>setShowPareto(!showPareto)}><i className="sc-key-pareto"/>{t('Pareto line','Linha de Pareto','Línea de Pareto')}</button>
  </div>
  <div className="sc-legend">{companies.map(c=>{const ids=plotted.filter(s=>s.company===c).map(s=>s.id),isOff=ids.every(id=>hidden.has(id));return <button key={c} type="button" className={isOff?'sc-off':''} aria-pressed={!isOff} onClick={()=>toggle(ids)}><i style={{background:color(c)}}/>{c}</button>;})}</div>
  {hidden.size>0&&<div className="sc-legend">
   <button type="button" onClick={showAll}><strong>{t('Show all','Mostrar todos','Mostrar todos')}</strong></button>
   {off.map(s=><button key={s.id} type="button" className="sc-chip" onClick={()=>toggle([s.id])}>+ {s.name}</button>)}
  </div>}
  <div className="sc-scroll" ref={box}>
   <div className="sc-stage" style={{width}}>
    <svg width={width} height={height} role="group" aria-label={t('Score by cost chart','Gráfico de score por custo','Gráfico de puntuación por coste')} className={hover?'sc-pointing':''} onPointerLeave={()=>setHover(null)} onPointerMove={e=>setHover(nearest(e.currentTarget,e.clientX,e.clientY))} onClick={e=>{const p=nearest(e.currentTarget,e.clientX,e.clientY);if(p)toggle([p.id]);}}>
     {Array.from({length:yMax/10+1},(_,i)=>i*10).map(v=><g key={v}><line className="sc-grid" x1={left} x2={right} y1={sy(v)} y2={sy(v)}/><text className="sc-tick" x={left-8} y={sy(v)+4} textAnchor="end">{v}</text></g>)}
     {xTicks.map(v=><text key={v} className="sc-tick" x={sx(v)} y={bottom+17} textAnchor="middle">{usd(v)}</text>)}
     <text className="sc-axis" x={(left+right)/2} y={height-6} textAnchor="middle">{t('Cost per task (USD, log scale)','Custo por tarefa (USD, escala log)','Coste por tarea (USD, escala log)')}</text>
     <text className="sc-axis" transform={`translate(11 ${(top+bottom)/2}) rotate(-90)`} textAnchor="middle">Score (AA Intelligence Index)</text>
     {visible.map(s=><g key={s.id} opacity={faded(s.id)?.18:1} style={{color:color(s.company)}}>
      {s.points.slice(1).map((p,idx)=>{
       const prev=s.points[idx];
       const lowSeg=isLow(prev.y)||isLow(p.y);
       return <line key={idx} x1={sx(prev.x)} y1={sy(prev.y)} x2={sx(p.x)} y2={sy(p.y)} stroke="currentColor" strokeWidth="1.5" opacity={lowSeg?.3:1}/>;
      })}
      {s.points.map(p=><circle key={p.effort} cx={sx(p.x)} cy={sy(p.y)} r={hover===p?6.5:4.5} fill="currentColor" opacity={isLow(p.y)&&hover!==p?.32:1}/>)}
     </g>)}
     {showPareto&&<path className="sc-pareto" d={path(pareto)}/>}
     {labels.map(({p,x,y,w,px,py,leader})=><g key={p.id} className="sc-hit" role="button" onClick={e=>{e.stopPropagation();toggle([p.id]);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle([p.id]);}}} opacity={faded(p.id)?.18:(isLow(p.y)&&hover?.id!==p.id)?.42:1} tabIndex={0} aria-label={`${p.name}: score ${p.y}, ${usd(p.x)}`} onFocus={()=>setHover(p)} onBlur={()=>setHover(null)}>
      {leader&&<line className="sc-leader" x1={px} y1={py} x2={Math.max(x,Math.min(px,x+w))} y2={y+6}/>}
      <text className="sc-label" x={x} y={y+10}>{p.name}</text>
     </g>)}
    </svg>
    {hover&&<div className="sc-tip" style={{left:Math.min(sx(hover.x)+12,width-210),top:Math.min(sy(hover.y)+12,height-90)}}>
     <strong>{hover.name}</strong>
     <span>{hover.company}{hover.effort?', '+hover.effort:''}</span>
     <span>Score {hover.y}, {usd(hover.x)}/{t('task','tarefa','tarea')}</span>
    </div>}
   </div>
  </div>
  {missing.length>0&&<p className="sc-note">{t('Not plotted (no published cost): ','Fora do gráfico (sem custo publicado): ','Fuera del gráfico (sin coste publicado): ')}{missing.join(', ')}</p>}
 </figure>;
}

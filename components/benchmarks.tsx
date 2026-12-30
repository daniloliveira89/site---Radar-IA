'use client';
import {Fragment,useEffect,useMemo,useRef,useState} from 'react';
import {RefreshCw,ArrowUpRight,ChevronDown,Sparkles,PenLine,Image,Video,Table2,PanelsTopLeft,Box,Star,Cpu} from 'lucide-react';
import initial from '../lib/initial-benchmarks.json';
import initialWebDesign from '../lib/initial-web-design.json';
import initialThreeD from '../lib/initial-3d.json';
import {WEB_DESIGN_LIMIT} from '../lib/web-design';
import {THREE_D_TOOLS} from '../lib/three-d';
import {OPEN_WEIGHT_MODELS} from '../lib/open-weights';
import {formatLongformModel} from '../lib/longform-writing';
import type {Benchmarks,BenchmarkRow,Board} from '../lib/benchmarks';
import {modelAccess} from '../lib/model-access';
import {hasUserPaidModel} from '../lib/my-ais';
import {initialFreeAccess,withFlowImageAccess,writingChatAccess,webDesignChatAccess,type FreeOffer} from '../lib/free-access';
import Brand from './brand';
import ScoreCostChart from './score-cost-chart';
import {useLanguage} from './language';
import {comparisonLimit,freeComparisonLimit,selectComparisonRows,DEFAULT_COMPARISON_MODE,selectNonRedLanguageValueRows,LANGUAGE_TOP_LIMIT,IMAGE_TOP_LIMIT,VIDEO_TOP_LIMIT,MIN_LANGUAGE_SCORE} from '../lib/benchmark-selection';
import {costPerScore,highestScoreAbove,isBelowAnyAbove,isTiedWithBestAbove,filterRedValueRows} from '../lib/benchmark-value';
const unitLabels={text:['task','tarefa'],image:['1,000 images','1.000 imagens'],video:['min','min']};
function costUnit(board:Board,language:string){return (board.evaluation==='arena'||board.evaluation==='eq-bench')&&board.id==='text'?(language==='en'?'1M tokens · 50:50':'1M tokens · 50:50'):unitLabels[board.id]?.[language==='en'?0:1]||'unit';}
function shortCostUnit(board:Board,language:string,is3D=false){if(is3D)return language==='en'?'mo':language==='es'?'mes':'mês';if((board.evaluation==='arena'||board.evaluation==='eq-bench')&&board.id==='text')return '1M';if(board.id==='image')return '1k img';if(board.id==='video')return 'min';return language==='en'?'task':language==='es'?'tarea':'tarefa';}
function money(value:number,locale:string,ratio=false){return new Intl.NumberFormat(locale,{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:ratio?6:2}).format(value);}
const baseModelName=(model:string)=>model.replace(/\s*\([^()]*\)\s*$/,'').trim();
const MODALITY_TABS=new Set(['text','writing','web-design','image','video','3d','open']);
function modalityFromHash(hash:string):string{
 const parts=hash.replace(/^#\/?/,'').split('/');
 return parts[0]?.toLowerCase()==='comparativos'&&parts[1]&&MODALITY_TABS.has(parts[1])?parts[1]:'text';
}
function Plot({board,rows,offers,valueMode=false,is3D=false}:{board:Board,rows:BenchmarkRow[],offers:FreeOffer[],valueMode?:boolean,is3D?:boolean}){
 const {t,language,locale}=useLanguage(),isWeb=board.evaluation==='design-arena',isElo=isWeb||board.evaluation==='arena'||board.id!=='text';
 const isLanguageAA=board.id==='text'&&!isElo;
 const isLowScore=(score:number)=>isLanguageAA&&score<MIN_LANGUAGE_SCORE;
 const hasCost=!isWeb&&(valueMode||rows.some(r=>(is3D?typeof r.costUSD==='number':costPerScore(r,board.id)!==undefined)));
 const formatCost=(cost?:number)=>{if(cost===undefined)return '—';if(is3D&&cost===0)return t('Free','Grátis','Gratis');return money(cost,locale)+'/'+shortCostUnit(board,language,is3D);};
 const costTitle=is3D?t('Starting monthly plan price (USD)','Valor inicial do plano mensal (USD)','Precio inicial del plan mensual (USD)'):`USD / ${costUnit(board,language)}`;
 const [expanded,setExpanded]=useState<ReadonlySet<string>>(new Set());
 const scores=rows.map(r=>r.score),min=isElo?Math.floor((Math.min(...scores)-20)/50)*50:0;
 const max=isElo?Math.ceil((Math.max(...scores)+20)/50)*50:Math.max(100,...scores);
 const formatScore=(score:number)=>new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(score);
 const maxScore=Math.max(...scores),minScore=Math.min(...scores),listRange=maxScore-minScore||1;
 const barBackground=(score:number)=>{
  if(isLowScore(score))return 'color-mix(in srgb, var(--muted) 42%, var(--line))';
  if(score===maxScore)return '#4f46e5';
  const fade=Math.max(0,Math.min(1,(maxScore-score)/listRange));
  return `linear-gradient(90deg, color-mix(in srgb, #4f46e5 ${Math.round(100-45*fade)}%, #a5b4fc), color-mix(in srgb, #4f46e5 ${Math.round(70-55*fade)}%, #e0e7ff))`;
 };
 const meter=(score:number,interval?:string)=><div className="score-meter" title={interval}><span className="score-track" aria-hidden="true"><span style={{width:Math.max(0,Math.min(100,(score-min)/(max-min)*100))+'%',background:barBackground(score)}}/></span><strong>{formatScore(score)}</strong>{interval&&<span className="score-sr-only"> ({interval})</span>}</div>;
 const toggle=(model:string)=>setExpanded(previous=>{const next=new Set(previous);if(next.has(model))next.delete(model);else next.add(model);return next;});
 return <div className={'score-chart'+(valueMode?' score-chart-value':hasCost?' score-chart-cost':'')} tabIndex={0} role="region" aria-label={t('Model comparison','Comparação de modelos')}>
 <table>
 <colgroup><col className="score-model-col"/><col className="score-access-col"/><col/>{valueMode&&<col className="score-ratio-col"/>}</colgroup>
 <thead><tr><th scope="col">{t('Model','Modelo')}</th><th scope="col">{isWeb?t('Company · Access · Battles','Empresa · Acesso · Comparações'):hasCost?t('Company · Access · Cost','Empresa · Acesso · Custo','Empresa · Acceso · Coste'):t('Company · Access','Empresa · Acesso')}</th><th scope="col">{isWeb?'Elo':t('Score','Nota')}{isElo&&<span className="score-range"> {formatScore(min)}–{formatScore(max)}</span>}</th>{valueMode&&<th scope="col">{t('$/Point ↓','$/Ponto ↓')}</th>}</tr></thead>
 <tbody>{rows.map((r,i)=>{
  const a=modelAccess(r.company,r.model,offers,board.id),value=costPerScore(r,board.id);
  const ownedPlan=a.kind==='paid'?hasUserPaidModel(r.company,r.model):null;
  const name=board.evaluation==='eq-bench'?formatLongformModel(r.model):r.model;
  const variants=r.variants&&r.variants.length>1?r.variants:undefined;
  const baseName=variants?baseModelName(name):name;
  const representative=variants?variants[0].label:undefined;
  const isExpanded=!!variants&&expanded.has(r.model);
  const accessTitle=(a as {limitsEn?:string;limitsPt?:string})[language==='en'?'limitsEn':'limitsPt']||(a.kind==='mixed'?t('Free access can have quotas, regional restrictions and different reasoning settings. Open the source for terms.','O acesso grátis pode ter cotas, restrições regionais e configurações de raciocínio diferentes. Abra a fonte para ver as condições.'):t('Open access terms for this model.','Abrir condições de acesso deste modelo.'));
  const below=value!==undefined&&isBelowAnyAbove(rows,i),tie=value!==undefined&&isTiedWithBestAbove(rows,i);
  const ratioTitle=below?t('Lower score than a model above: ','Nota menor que a de um modelo acima: ')+r.score+' < '+highestScoreAbove(rows,i):tie?t('Same score as a model above; none above has a higher score.','Mesma nota de um modelo acima; nenhum acima tem nota maior.'):undefined;
  const interval=r.low!==undefined&&r.high!==undefined?'95% CI: '+formatScore(r.low)+'–'+formatScore(r.high):undefined;
  const showRowCost=is3D?typeof r.costUSD==='number':value!==undefined;
  const lowRow=isLowScore(r.score);
  return <Fragment key={r.model}>
  <tr className={[isExpanded?'score-row-expanded':'',lowRow?'score-low':''].filter(Boolean).join(' ')||undefined}>
   <th scope="row"><div className="score-model"><span className="score-rank" aria-hidden="true">{i+1}</span><Brand name={r.company} small/><strong title={r.model}>{baseName}</strong>{variants&&<span className="score-variant-label">{representative}</span>}{variants&&<button type="button" className={'score-variant-toggle'+(isExpanded?' is-open':'')} aria-expanded={isExpanded} aria-label={isExpanded?t(`Hide ${baseName} variants`,`Ocultar variantes de ${baseName}`):t(`Show ${baseName} variants`,`Mostrar variantes de ${baseName}`)} onClick={()=>toggle(r.model)}><ChevronDown size={15}/></button>}</div></th>
   <td><div className="score-meta"><span>{r.company}{r.preview?t(' · preview',' · prévia'):''}</span><a className={'access-badge '+a.kind+(ownedPlan?' is-owned':'')} href={a.url} target="_blank" rel="noopener noreferrer" title={ownedPlan?t(`Included in your plan (${ownedPlan}) · ${accessTitle}`,`Incluído no seu plano (${ownedPlan}) · ${accessTitle}`):accessTitle}>{ownedPlan&&<Star size={10} fill="currentColor" className="owned-star" aria-hidden="true"/>}{t(a.en,a.pt)}</a>{isWeb&&<><span>·</span><span>{r.samples?.toLocaleString(locale)||'—'}</span></>}{hasCost&&<span className="score-price" title={costTitle}>{showRowCost?formatCost(r.costUSD):'—'}</span>}</div></td>
   <td>{meter(r.score,interval)}</td>
   {valueMode&&<td className={'score-ratio '+(below?'score-regression':tie?'score-tie':'')} title={ratioTitle}>{value===undefined?'—':money(value,locale,true)}</td>}
  </tr>
  {isExpanded&&variants!.slice(1).map(variant=>{
   const variantValue=costPerScore({...r,score:variant.score,costUSD:variant.costUSD,costUnit:r.costUnit},board.id);
   return <tr key={variant.label} className={'score-variant-row'+(isLowScore(variant.score)?' score-low':'')}>
    <th scope="row"><div className="score-model score-variant-model"><span className="score-variant-label">{variant.label}</span></div></th>
    <td>{hasCost&&<div className="score-meta"><span className="score-price" title={costTitle}>{variant.costUSD!==undefined?formatCost(variant.costUSD):'—'}</span></div>}</td>
    <td>{meter(variant.score)}</td>
    {valueMode&&<td className="score-ratio">{variantValue===undefined?'—':money(variantValue,locale,true)}</td>}
   </tr>;
  })}
  </Fragment>;
 })}</tbody></table></div>;
}
export default function Comparisons({onSourceChange}:{onSourceChange?:(source:Board)=>void}={}){
 const {t,locale,language,timeZone,cityName}=useLanguage();
 const [data,setData]=useState<Benchmarks>({...initial as Benchmarks,webDesign:((initial as Benchmarks).webDesign?.rows.length??0)>=WEB_DESIGN_LIMIT?(initial as Benchmarks).webDesign:initialWebDesign as Board,threeD:((initial as Benchmarks).threeD?.rows.length??0)>=3?(initial as Benchmarks).threeD:initialThreeD as Board}),[active,setActive]=useState(()=>typeof window!=='undefined'?modalityFromHash(window.location.hash):'text'),[provider,setProvider]=useState('aa'),[mode,setMode]=useState<string>('top'),[imageMode,setImageMode]=useState('top'),[videoMode,setVideoMode]=useState('top'),[writingMode,setWritingMode]=useState('top'),[writingSource,setWritingSource]=useState('eq-bench'),[longformMode,setLongformMode]=useState('top'),[webMode,setWebMode]=useState('top'),[threeDMode,setThreeDMode]=useState('all'),[loading,setLoading]=useState(false),[table,setTable]=useState(false),[hideRed,setHideRed]=useState(false);
 useEffect(()=>{const sync=()=>setActive(modalityFromHash(window.location.hash));window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync);};},[]);
 const selectModality=(id:string)=>{setActive(id);if(typeof window!=='undefined'){const targetHash=id==='text'?'#comparativos':'#comparativos/'+id;if(window.location.hash!==targetHash){window.history.replaceState(null,'',window.location.pathname+window.location.search+targetHash);}}};
 const [companyFilters,setCompanyFilters]=useState<string[]>([]);
 const [companyMenuOpen,setCompanyMenuOpen]=useState(false);
 const companyMenuRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!companyMenuOpen)return;
  const onPointerDown=(e:MouseEvent)=>{if(companyMenuRef.current&&!companyMenuRef.current.contains(e.target as Node))setCompanyMenuOpen(false);};
  const onKeyDown=(e:KeyboardEvent)=>{if(e.key==='Escape')setCompanyMenuOpen(false);};
  document.addEventListener('mousedown',onPointerDown);
  document.addEventListener('keydown',onKeyDown);
  return()=>{document.removeEventListener('mousedown',onPointerDown);document.removeEventListener('keydown',onKeyDown);};
 },[companyMenuOpen]);
 const toggleCompany=(company:string)=>setCompanyFilters(prev=>prev.includes(company)?prev.filter(c=>c!==company):[...prev,company]);
 const saved=(b?:Board):Board|undefined=>b&&{...b,status:'saved'};
 async function refresh(manual=false){
  setLoading(true);
  try{
   const r=await fetch(import.meta.env.BASE_URL+'data/benchmarks.json'+(manual?'?v='+Date.now():''),{cache:'no-store'});if(!r.ok)throw Error();
   const v=await r.json() as Benchmarks;
   if(v.boards?.every(b=>b.rows?.length))setData(p=>({...v,
    creativeWriting:v.creativeWriting?.rows.length?v.creativeWriting:saved(p.creativeWriting),
    creativeWritingLongform:v.creativeWritingLongform?.rows.length?v.creativeWritingLongform:saved(p.creativeWritingLongform),
    webDesign:(v.webDesign?.rows.length??0)>=WEB_DESIGN_LIMIT?v.webDesign:p.webDesign,
    threeD:v.threeD?.rows.length?v.threeD:p.threeD,
   }));
  }catch{
   setData(p=>({...p,boards:p.boards.map(b=>({...b,status:'saved'})),arenas:p.arenas?.map(b=>({...b,status:'saved'})),creativeWriting:saved(p.creativeWriting),creativeWritingLongform:saved(p.creativeWritingLongform),webDesign:saved(p.webDesign),threeD:saved(p.threeD)}));
  }finally{setLoading(false);}
 }
 useEffect(()=>{refresh();},[]);
 const access=useMemo(()=>withFlowImageAccess(data.freeAccess||initialFreeAccess),[data.freeAccess]);
 const isImage=active==='image',isVideo=active==='video',isWeb=active==='web-design',is3D=active==='3d',isOpen=active==='open',isWriting=active==='writing',isLongform=isWriting&&writingSource==='eq-bench',isArena=!isWeb&&!is3D&&!isOpen&&(isWriting?!isLongform:provider==='arena');
 const offers=useMemo(()=>isWriting?[...writingChatAccess,...access.offers]:isWeb?[...webDesignChatAccess,...access.offers]:access.offers,[isWriting,isWeb,access.offers]);
 const boards=isArena?(data.arenas||[]):data.boards;
 const writingBoard=isLongform?'creativeWritingLongform':'creativeWriting';
 const board=is3D?(data.threeD||(initialThreeD as Board)):isWeb?data.webDesign:isWriting?(data[writingBoard]||(initial as Benchmarks)[writingBoard]):boards.find(b=>b.id===active)||boards[0];
 const companies=useMemo(()=>{
  const best=new Map<string,number>();
  for(const row of board?.rows||[]){
   if(!row.company||row.company==='Não informado')continue;
   const prev=best.get(row.company);
   if(prev===undefined||row.score>prev)best.set(row.company,row.score);
  }
  return [...best.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,10).map(([name])=>name);
 },[board]);
 const selectedCompanies=useMemo(()=>companyFilters.filter(c=>companies.includes(c)),[companyFilters,companies]);
 const filteredRows=useMemo(()=>active==='text'&&selectedCompanies.length>0?(board?.rows||[]).filter(row=>selectedCompanies.includes(row.company)):board?.rows||[],[board,active,selectedCompanies]);
 const viewMode=is3D?threeDMode:isWeb?webMode:isLongform?longformMode:isWriting?writingMode:isImage?imageMode:isVideo?videoMode:mode,valueMode=viewMode==='value'||viewMode==='value-free',freeMode=viewMode==='free'||viewMode==='value-free';
 const topLimit=!isArena&&active==='text'?LANGUAGE_TOP_LIMIT:!isArena&&active==='image'?IMAGE_TOP_LIMIT:active==='video'?VIDEO_TOP_LIMIT:undefined;
 const selectedRows=useMemo(()=>{
  if(!board)return [];
  if(is3D){
   return threeDMode==='free'?board.rows.filter(r=>r.costUSD===0||r.model.includes('Tripo')||r.model.includes('Meshy')||r.model.includes('Genie')||r.model.includes('CSM')||r.model.includes('Sloyd')||r.model.includes('Spline')):board.rows;
  }
  if(isWeb){
   return webMode==='free'?selectComparisonRows(board.rows,'free','text',offers).slice(0,10):board.rows.slice(0,WEB_DESIGN_LIMIT);
  }
  return selectComparisonRows(filteredRows,viewMode,board.id,offers,topLimit,!isArena&&active==='text'?30:undefined);
 },[board,filteredRows,is3D,threeDMode,isWeb,webMode,viewMode,offers,isArena,active,topLimit]);
 const expandedLanguageValue=active==='text'&&!isArena&&viewMode==='value'&&hideRed;
 const rows=useMemo(()=>board?(expandedLanguageValue?selectNonRedLanguageValueRows(filteredRows):filterRedValueRows(selectedRows,board.id,valueMode&&hideRed)):[],[board,filteredRows,selectedRows,valueMode,hideRed,expandedLanguageValue]);
 const sourceMode=isWriting?writingSource:provider;
 const sources=isWriting?[{id:'eq-bench',name:'EQ-Bench Longform'},{id:'arena',name:'Arena'}]:[{id:'aa',name:'Artificial Analysis'},{id:'arena',name:'Arena'}];
 useEffect(()=>{if(board)onSourceChange?.(board);},[board,onSourceChange]);
 const title=(b:Board)=>isOpen?t('Open weight models','Modelos open weight','Modelos open weight'):is3D?t('3D Modeling & Generation','Modelagem e geração 3D','Modelado y generación 3D'):isWeb?t('Web Design','Design de sites','Diseño web'):isWriting?t('Creative Writing','Escrita criativa','Escritura creativa'):b.evaluation==='arena'&&b.id==='text'?t('Text · English','Texto · inglês','Texto · inglés'):b.id==='text'?t('Language & reasoning','Linguagem e raciocínio','Lenguaje y razonamiento'):b.id==='image'?t('Image generation','Criação de imagem','Generación de imagen'):t('Video generation','Criação de vídeo','Generación de vídeo');
 if(!board)return <div className="empty-state">{t('Benchmarks unavailable.','Avaliações indisponíveis.')}</div>;
 return <section className="benchmarks-panel">
 {!isWeb&&!is3D&&!isOpen&&<div className="evaluation-tabs" role="group" aria-label={t('Evaluation source','Fonte de avaliação')}>{sources.map(source=><button key={source.id} aria-pressed={sourceMode===source.id} className={sourceMode===source.id?'active':''} onClick={()=>(isWriting?setWritingSource:setProvider)(source.id)}>{source.name}</button>)}</div>}
 <div className="comparison-toolbar"><div className="modality-tabs" role="group" aria-label={t('Modality','Modalidade')}>{([
   ['text',Sparkles,t('Language','Linguagem','Lenguaje')],
   ['writing',PenLine,t('Creative Writing','Escrita criativa','Escritura creativa')],
   ['web-design',PanelsTopLeft,t('Web Design','Design de sites','Diseño web')],
   ['image',Image,t('Image','Imagem','Imagen')],
   ['video',Video,t('Video','Vídeo','Vídeo')],
   ['3d',Box,t('3D Modeling','Modelagem 3D','Modelado 3D')],
   ['open',Cpu,t('Open','Open','Open')],
 ] as const).map(([id,Icon,label])=><button key={id} className={active===id?'active':''} aria-pressed={active===id} onClick={()=>selectModality(id)}><Icon size={16}/>{label}</button>)}</div>{isWeb&&<a className="ranking-source-link" href={board.source} target="_blank" rel="noopener noreferrer">DesignArena <ArrowUpRight size={13}/></a>}{is3D&&<a className="ranking-source-link" href="https://www.tripo3d.ai/" target="_blank" rel="noopener noreferrer">Tripo3D Hub <ArrowUpRight size={13}/></a>}{!isWeb&&!is3D&&!isOpen&&!isWriting&&!isArena&&<a className="ranking-source-link" href={board.source} target="_blank" rel="noopener noreferrer">Artificial Analysis <ArrowUpRight size={13}/></a>}{(isArena||isLongform)&&<a className="arena-source-link" href={board.source} target="_blank" rel="noopener noreferrer">{isLongform?'EQ-Bench':'Arena'} <ArrowUpRight size={13}/></a>}<button className={'refresh-button compact-refresh '+(loading?'refreshing':'')} disabled={loading} onClick={()=>refresh(true)} aria-label={t('Refresh comparisons','Atualizar comparativos')} title={t('Refresh','Atualizar')}><RefreshCw size={16}/></button></div>
 <div className="benchmark-chart-card dense-chart-card"><div className="benchmark-chart-heading"><h3>{title(board)} {active!=='text'&&<small className="chart-row-count">{isOpen?t(`${OPEN_WEIGHT_MODELS.length} models`,`${OPEN_WEIGHT_MODELS.length} modelos`,`${OPEN_WEIGHT_MODELS.length} modelos`):t(`${rows.length} models`,`${rows.length} modelos`)}</small>}</h3><div className="comparison-filters">{isOpen?null:is3D?<label className="period-select"><select aria-label={t('Model selection','Seleção de modelos')} value={threeDMode} onChange={e=>setThreeDMode(e.target.value)}><option value="all">{t('Top results','Maiores resultados')}</option><option value="free">{t('With free tier / trial','Com plano grátis / teste')}</option></select><ChevronDown size={14}/></label>:isWeb?<label className="period-select"><select aria-label={t('Model selection','Seleção de modelos')} value={webMode} onChange={e=>setWebMode(e.target.value)}><option value="top">{t(`Top ${WEB_DESIGN_LIMIT} results`,`${WEB_DESIGN_LIMIT} maiores resultados`)}</option><option value="free">{t('Top 10 free','Top 10 grátis')}</option></select><ChevronDown size={14}/></label>:<>
  {active==='text'&&<div className="company-multi-select" ref={companyMenuRef}>
   <button type="button" className={'company-multi-trigger'+(selectedCompanies.length>0?' is-filtered':'')} aria-haspopup="listbox" aria-expanded={companyMenuOpen} aria-label={t('Filter by company','Filtrar por empresa','Filtrar por empresa')} onClick={()=>setCompanyMenuOpen(o=>!o)}>
    <span>{selectedCompanies.length===0?t('All companies','Todas as empresas','Todas las empresas'):selectedCompanies.length===1?selectedCompanies[0]:t(`${selectedCompanies.length} companies`,`${selectedCompanies.length} empresas`,`${selectedCompanies.length} empresas`)}</span>
    <ChevronDown size={14} className={companyMenuOpen?'is-open':undefined}/>
   </button>
   {companyMenuOpen&&<div className="company-multi-menu" role="listbox" aria-multiselectable="true" aria-label={t('Top 10 companies','Top 10 empresas','Top 10 empresas')}>
    {selectedCompanies.length>0&&<button type="button" className="company-multi-clear" onClick={()=>setCompanyFilters([])}>{t('Clear selection','Limpar seleção','Limpiar selección')}</button>}
    {companies.map(company=>{const checked=selectedCompanies.includes(company);return <label key={company} className={'company-multi-option'+(checked?' is-checked':'')}>
     <input type="checkbox" checked={checked} onChange={()=>toggleCompany(company)}/>
     <Brand name={company} small/>
     <span>{company}</span>
    </label>;})}
   </div>}
  </div>}
  <label className="period-select"><select aria-label={t('Model selection','Seleção de modelos')} value={viewMode} onChange={e=>(isLongform?setLongformMode:isWriting?setWritingMode:isImage?setImageMode:isVideo?setVideoMode:setMode)(e.target.value)}><option value="companies">{t('One per company','Um por empresa')}</option><option value="top">{t(`Top ${topLimit??comparisonLimit(board.id)} results`,`${topLimit??comparisonLimit(board.id)} maiores resultados`)}</option><option value="free">{isWriting?t('Free models','Modelos grátis'):isArena?t('Verified free models','Modelos grátis verificados'):t(`Top ${freeComparisonLimit(board.id)} free`,`Top ${freeComparisonLimit(board.id)} grátis`)}</option><option value="value">{t('Cost per score','Custo por ponto')}</option><option value="value-free">{t('Cost per score Free','Custo por ponto grátis')}</option></select><ChevronDown size={14}/></label>{valueMode&&<label className="period-select"><select aria-label={t('Score visibility','Visibilidade das notas')} value={hideRed?'hide-red':'all'} onChange={e=>setHideRed(e.target.value==='hide-red')}><option value="all">{t('Show all models','Mostrar todos os modelos')}</option><option value="hide-red">{t('Hide red models','Ocultar modelos em vermelho')}</option></select><ChevronDown size={14}/></label>}
  </>}</div></div>

 {isOpen?<div className="open-weights-view">
  <p className="value-caption">{t('Top open-weight models · AA Intelligence Index, download/VRAM size and supported hardware platforms.','Melhores modelos open weight · AA Intelligence Index, peso em disco/VRAM e plataformas compatíveis.','Mejores modelos open weight · AA Intelligence Index, tamaño en disco/VRAM y plataformas compatibles.')}</p>
  <div className="score-chart open-weights-table" tabIndex={0} role="region" aria-label={t('Open weight models','Modelos open weight','Modelos open weight')}>
   <table>
    <thead><tr>
     <th scope="col">{t('Model','Modelo','Modelo')}</th>
     <th scope="col">{t('Company','Empresa','Empresa')}</th>
     <th scope="col">{t('Disk / VRAM','Peso em disco / VRAM','Tamaño en disco / VRAM')}</th>
     <th scope="col">{t('Platform','Plataforma','Plataforma')}</th>
     <th scope="col">{t('Score','Nota','Puntuación')}</th>
    </tr></thead>
    <tbody>
     {OPEN_WEIGHT_MODELS.map((m,i)=>{
      const maxOpen=Math.max(...OPEN_WEIGHT_MODELS.map(x=>x.score??0),50);
      return <tr key={m.id}>
       <th scope="row">
        <div className="open-model-cell">
         <span className="score-rank" aria-hidden="true">{i+1}</span>
         <Brand name={m.company} small/>
         <div className="open-model-text">
          <a href={m.url} target="_blank" rel="noopener noreferrer"><strong>{m.model}</strong></a>
          <small>{m.focus[language]}</small>
         </div>
        </div>
       </th>
       <td>{m.companyLabel}</td>
       <td className="open-disk-cell">{m.diskSize[language]}</td>
       <td>
        <div className="open-platform-cell">
         <div className="open-platform-tags">{m.platforms.map(p=><span key={p.en} className="open-platform-tag">{p[language]}</span>)}</div>
         <small>{m.viability[language]}</small>
        </div>
       </td>
       <td>
        {m.score!==null?<div className="score-meter">
         <span className="score-track" aria-hidden="true"><span style={{width:`${Math.max(0,Math.min(100,(m.score/maxOpen)*100))}%`}}/></span>
         <strong>{m.score}</strong>
        </div>:<span className="open-score-na">{m.scoreNote?.[language]||t('N/A','N/D','N/D')}</span>}
       </td>
      </tr>;
     })}
    </tbody>
   </table>
  </div>
 </div>:<>
 {board.dataset&&board.publishedAt&&<p className="compact-status">{t('Arena edition','Edição da Arena')} · {new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(board.publishedAt))} · <a href={board.dataset} target="_blank" rel="noopener noreferrer">{t('Official dataset','Dataset oficial')}</a> (CC BY 4.0)</p>}
 {board.status==='saved'&&board.checkedAt&&<p className="compact-status">{t('Saved edition','Coleta salva')} · {new Intl.DateTimeFormat(locale,{dateStyle:'short',timeStyle:'short',timeZone}).format(new Date(board.checkedAt))}</p>}
 {freeMode&&!isWeb&&!is3D&&selectedRows.length<freeComparisonLimit(board.id)&&<p className="compact-status">{isWriting?t(`${selectedRows.length} models with free access in this benchmark.`,`${selectedRows.length} modelos com acesso grátis nesta avaliação.`):t(`${selectedRows.length} verified free models available in this benchmark.`,`${selectedRows.length} modelos com acesso grátis verificado nesta avaliação.`)}</p>}
 {is3D?<p className="value-caption">{t('3D generation Elo · mesh density, UV mapping, PBR texture fidelity & auto-rigging','Elo de geração 3D · densidade de malha, mapeamento UV, texturização PBR e auto-rigging')}</p>:isLongform?<p className="value-caption">{t('Longform fiction · eight chapters · AI-judged score from 0 to 100','Ficção longa · oito capítulos · nota de 0 a 100 dada por IA')}</p>:isWriting?<p className="value-caption">{t('Arena votes on creative prompts, such as stories and other creative texts. It does not evaluate entire books.','Votos da Arena em propostas de escrita, como histórias e outros textos criativos. A avaliação não mede livros completos.')}</p>:isArena&&<p className="value-caption">{t('Human preference','Preferência humana')}{board.id==='text'?' · English':''} · {t('Separate scale from AA','Escala separada da AA')}</p>}
 {valueMode&&(isLongform||board.dataset)&&<p className="free-value-note">{t('API price reference:','Referência de preço da API:')} <a href="https://openrouter.ai/models" target="_blank" rel="noopener noreferrer">OpenRouter</a> · {t('1M tokens (50% input, 50% output). Missing prices show —.','1 milhão de tokens (50% entrada, 50% saída). Preços ausentes aparecem como —.')}</p>}
 {valueMode&&isArena&&!board.dataset&&<p className="free-value-note">{board.id==='text'?t('API reference: 1M tokens, 50% input + 50% output. Compare within this source only.','Referência de API: 1M tokens, 50% entrada + 50% saída. Compare apenas nesta fonte.'):t('Arena publishes no comparable API price for this board. Cost per score is unavailable (—); models remain ordered by score.','A Arena não publica preço de API comparável nesta tabela. Custo por ponto indisponível (—); modelos permanecem ordenados por nota.')}</p>}
 {valueMode&&freeMode&&<p className="free-value-note">{t('Free quotas apply. The API price shown is separate from free access.','Há cotas grátis. O preço de API exibido é separado do acesso grátis.')}</p>}
 {active==='text'&&!isArena&&!freeMode&&<ScoreCostChart rows={selectComparisonRows(filteredRows,'top','text',offers,LANGUAGE_TOP_LIMIT)}/>}
 {rows.length>0?<Plot board={board} rows={rows} offers={offers} valueMode={valueMode} is3D={is3D}/>:<div className="empty-state">{is3D?t('3D modeling comparison is currently unavailable.','O comparativo 3D está indisponível.'):isWeb?t('The DesignArena ranking is temporarily unavailable.','O ranking do DesignArena está temporariamente indisponível.'):isLongform&&!freeMode?t('EQ-Bench Longform is currently unavailable. Try refreshing later.','O EQ-Bench Longform está indisponível. Tente atualizar mais tarde.'):isArena&&!freeMode?t('Arena is currently unavailable. Try refreshing later.','A Arena está indisponível. Tente atualizar mais tarde.'):valueMode?t('No published API prices in this edition.','Nenhum preço de API publicado nesta edição.'):t('No verified free models in this edition.','Nenhum modelo grátis verificado nesta edição.')}</div>}
 
 {is3D&&<div className="three-d-plans-container" style={{marginTop:'28px',paddingTop:'22px',borderTop:'1px solid var(--line)'}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'16px',flexWrap:'wrap',gap:'8px'}}>
   <div>
    <h4 style={{margin:0,fontSize:'16px',fontWeight:650,color:'var(--text)'}}>{t('3D Projects · Plans, Pricing & Features Comparison','Projetos 3D · Comparativo de Planos, Valores e Recursos')}</h4>
    <p style={{margin:'4px 0 0',fontSize:'11px',color:'var(--muted)'}}>{t('Compare monthly subscription plans, free trial allowances and key 3D capabilities across major tools.','Compare planos de assinatura mensais, cotas gratuitas e recursos-chave de modelagem 3D.')}</p>
   </div>
   <span style={{fontSize:'10px',color:'var(--muted)',border:'1px solid var(--line)',borderRadius:'5px',padding:'4px 8px'}}>{t('Direct links to official pricing','Links diretos para preços oficiais')}</span>
  </div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(310px,1fr))',gap:'14px'}}>
   {THREE_D_TOOLS.map(tool=><article key={tool.id} className="price-card" style={{padding:'16px',borderRadius:'10px',border:'1px solid var(--line)',background:'var(--paper)',display:'flex',flexDirection:'column',gap:'12px'}}>
    <header style={{display:'flex',alignItems:'center',gap:'10px'}}>
     <Brand name={tool.company}/>
     <div style={{flex:1,minWidth:0}}>
      <h2 style={{fontSize:'14px',margin:0,fontWeight:600}}>{tool.name}</h2>
      <span style={{fontSize:'11px',color:'var(--muted)'}}>{tool.company} · {t('Score Elo: ','Nota Elo: ')}<strong style={{color:'var(--text)'}}>{tool.score}</strong></span>
     </div>
     <a href={tool.url} target="_blank" rel="noopener noreferrer" aria-label={tool.name} style={{color:'var(--muted)',display:'flex'}}><ArrowUpRight size={16}/></a>
    </header>
    <p style={{fontSize:'11px',lineHeight:1.6,color:'var(--muted)',margin:0}}>
     {language==='en'?tool.highlight.en:tool.highlight.pt}
    </p>
    <div className="price-table" style={{fontSize:'11px',background:'var(--side)',borderRadius:'7px',padding:'8px 10px'}}>
     <table style={{width:'100%',borderCollapse:'collapse'}}>
      <thead>
       <tr style={{borderBottom:'1px solid var(--line)'}}>
        <th style={{textAlign:'left',padding:'4px 2px',fontSize:'10px',color:'var(--muted)'}}>{t('Plan','Plano')}</th>
        <th style={{textAlign:'left',padding:'4px 2px',fontSize:'10px',color:'var(--muted)'}}>{t('Price','Valor')}</th>
        <th style={{textAlign:'left',padding:'4px 2px',fontSize:'10px',color:'var(--muted)'}}>{t('Credits & Key Perks','Créditos e Vantagens')}</th>
       </tr>
      </thead>
      <tbody>
       <tr style={{borderBottom:'1px solid color-mix(in srgb,var(--line) 40%,transparent)'}}>
        <td style={{padding:'6px 2px',fontWeight:600}}>{tool.plans.free.name}</td>
        <td style={{padding:'6px 2px',color:'var(--green)'}}>{tool.plans.free.price}</td>
        <td style={{padding:'6px 2px',fontSize:'10px'}}>
         {language==='en'?tool.plans.free.credits.en:tool.plans.free.credits.pt} · <span style={{color:'var(--muted)'}}>{language==='en'?tool.plans.free.features.en:tool.plans.free.features.pt}</span>
        </td>
       </tr>
       <tr style={{borderBottom:tool.plans.studio?'1px solid color-mix(in srgb,var(--line) 40%,transparent)':'none'}}>
        <td style={{padding:'6px 2px',fontWeight:600}}>{tool.plans.pro.name}</td>
        <td style={{padding:'6px 2px',fontWeight:600}}>{tool.plans.pro.price}</td>
        <td style={{padding:'6px 2px',fontSize:'10px'}}>
         {language==='en'?tool.plans.pro.credits.en:tool.plans.pro.credits.pt} · <span style={{color:'var(--muted)'}}>{language==='en'?tool.plans.pro.features.en:tool.plans.pro.features.pt}</span>
        </td>
       </tr>
       {tool.plans.studio&&<tr>
        <td style={{padding:'6px 2px',fontWeight:600}}>{tool.plans.studio.name}</td>
        <td style={{padding:'6px 2px'}}>{tool.plans.studio.price}</td>
        <td style={{padding:'6px 2px',fontSize:'10px'}}>
         {language==='en'?tool.plans.studio.credits.en:tool.plans.studio.credits.pt} · <span style={{color:'var(--muted)'}}>{language==='en'?tool.plans.studio.features.en:tool.plans.studio.features.pt}</span>
        </td>
       </tr>}
      </tbody>
     </table>
    </div>
    <div style={{display:'flex',flexWrap:'wrap',gap:'6px',marginTop:'auto',paddingTop:'8px',borderTop:'1px solid var(--line)',fontSize:'10px',color:'var(--muted)',alignItems:'center'}}>
     <span>{t('Formats: ','Formatos: ')}<strong style={{color:'var(--text)'}}>{tool.formats.join(', ')}</strong></span>
     {tool.features.autoRigging&&<span style={{marginLeft:'auto',background:'var(--soft)',color:'var(--green)',padding:'2px 6px',borderRadius:'4px'}}>{t('Rigging','Rigging')}</span>}
     {tool.features.retopology&&<span style={{background:'var(--soft)',color:'var(--green)',padding:'2px 6px',borderRadius:'4px'}}>{t('Retopology','Retopologia')}</span>}
    </div>
   </article>)}
  </div>
 </div>}

 {freeMode&&!isWeb&&!is3D&&board.id==='text'&&<div className="unranked-chats"><span>{t('More chats · model to confirm','Mais chats · modelo a confirmar')}</span>{[{company:'xAI',name:'Grok',url:'https://grok.com/'},{company:'Kimi',name:'Kimi',url:'https://www.kimi.com/'}].map(chat=><a key={chat.name} href={chat.url} target="_blank" rel="noopener noreferrer" title={t('The free tier’s exact model was not matched to this benchmark. No score is assigned.','A versão exata do plano grátis não foi identificada nesta avaliação. Nenhuma nota foi atribuída.')}><Brand name={chat.company} small/>{chat.name}<ArrowUpRight size={12}/></a>)}</div>}
 {is3D?<div className="comparison-bottom"><details className="quiet-details benchmark-details"><summary>{t('Details','Detalhes')}</summary><div className="details-body">
  <p>{t('Comparison of generative AI tools and pipelines for 3D modeling, mesh generation, retopology and PBR texturing (such as Tripo3D, Rodin, Meshy, CSM, Trellis). Scores reflect 3D Elo preference in geometric fidelity, UV unwrapping and texture coherence.','Comparativo de ferramentas e pipelines de IA generativa para modelagem 3D, geração de malhas, retopologia e texturização PBR (como Tripo3D, Rodin, Meshy, CSM, Trellis). As notas refletem preferência humana e índices de fidelidade geométrica, UV unwrapping e coerência de texturas.')}</p>
  <p>{t('Plan values and credit quotas are checked against official provider tables in USD. Free tiers provide testing quotas; paid tiers unlock quad retopology, auto-rigging and high-density export in industry standard formats (GLTF, FBX, OBJ, USDZ).','Valores de planos e cotas de créditos são consultados nas tabelas oficiais dos fornecedores em USD. Planos gratuitos oferecem cotas para testes; planos pagos liberam retopologia quad, auto-rigging e exportação em alta densidade nos formatos padrão da indústria (GLTF, FBX, OBJ, USDZ).')}</p>
  <a href="https://www.tripo3d.ai/" target="_blank" rel="noopener noreferrer">{t('Official Tripo3D site','Site oficial Tripo3D')} <ArrowUpRight size={12}/></a>
 </div></details></div>:isWeb?<div className="comparison-bottom"><details className="quiet-details benchmark-details"><summary>{t('Details','Detalhes')}</summary><div className="details-body">
  <p>{t('Top 20 by Elo in the DesignArena Website category, using each model’s best-ranked variant. People compare AI-generated sites without seeing which models made them. Battles are the number of comparisons for each model. The ranking measures voter preference for the generated sites.','Top 20 por Elo na categoria Website do DesignArena, com a variante mais bem colocada de cada modelo. Pessoas comparam sites gerados por IA sem saber quais modelos os criaram. O número de comparações aparece em cada linha. O ranking mede a preferência dos votantes pelos sites gerados.')}</p>
  {board.publishedAt&&<p>{t('Source edition','Edição da fonte')}: {new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone}).format(new Date(board.publishedAt))} · {cityName}</p>}
  <a href={board.methodology} target="_blank" rel="noopener noreferrer">{t('Methodology','Metodologia')} <ArrowUpRight size={12}/></a>
 </div></details></div>:<>
 <div className="comparison-bottom"><details className="quiet-details benchmark-details"><summary>{t('Details','Detalhes')}</summary><div className="details-body">{isLongform?<><p>{t('Models plan, revise and write a story over eight chapters. EQ-Bench scores the chapters and the complete story on criteria including plot, dialogue and character consistency.','Os modelos planejam, revisam e escrevem uma história em oito capítulos. O EQ-Bench avalia os capítulos e a história completa por critérios que incluem enredo, diálogo e consistência dos personagens.')}</p><p>{t('Claude Sonnet 4.6 judges the writing. EQ-Bench’s score is separate from Arena’s human votes. API reference prices come from OpenRouter, separate from free chat access.','Claude Sonnet 4.6 avalia os textos. A nota do EQ-Bench é separada dos votos humanos da Arena. Os preços de referência da API vêm do OpenRouter e são separados do acesso grátis no chat.')}</p>{board.priceCheckedAt&&<p>{t('API prices checked','Preços de API consultados')}: {new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone}).format(new Date(board.priceCheckedAt))} · {cityName}</p>}</>:isArena?<><p>{board.metric}. {isWriting?t('People vote on responses to creative writing prompts without knowing which models wrote them. The score measures preference in this category.','Pessoas votam em respostas a propostas de escrita criativa sem saber quais modelos as escreveram. A nota mede a preferência nesta categoria.'):t('Anonymous head-to-head human votes. These ratings are not the AA Intelligence Index and must not be averaged with AA scores. Text uses the English category; image/video use their own overall boards.','Votos humanos em comparações anônimas. Essas notas não são o índice da AA e não devem ser combinadas com ele. Texto usa a categoria English; imagem/vídeo usam suas próprias tabelas gerais.')}</p><p>{t('Confidence intervals and vote counts indicate uncertainty; preliminary results can change. Free access only matches the checked catalogue; a model being testable on Arena is not proof of a free provider plan. Arena text cost uses its published input/output USD per million tokens with a 50:50 mix. This is not AA cost per task or Arena P50 cost. Missing prices stay as —, including image/video boards that publish no comparable cost. Cost/Elo is a descriptive ratio, not absolute quality per dollar. No prices or scores are imported from AA.','Intervalos de confiança e votos indicam incerteza; resultados preliminares podem mudar. Acesso grátis depende do catálogo verificado; testar na Arena não comprova um plano grátis do fornecedor. O custo de texto usa os preços de entrada/saída por milhão de tokens publicados pela Arena, numa mistura 50:50. Não é o custo por tarefa da AA nem o P50 da Arena. Preços ausentes ficam como —, inclusive nas tabelas de imagem/vídeo sem custo comparável. Custo/Elo é uma razão descritiva, não qualidade absoluta por dólar. Nenhum preço ou nota vem da AA.')}</p>{board.publishedAt&&<p>{t('Source edition','Edição da fonte')}: {new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone}).format(new Date(board.publishedAt))}</p>}</>:<><p>{t('Cost per score Free uses the top verified free models (10 text / 5 image or video), then sorts their published API reference cost per score. Free chat quotas are never converted into a zero API price. Cost per score first selects the 20 highest-scoring language models or the 10 highest-scoring image/video models, then sorts this group by API cost divided by score, ascending. Prices and scores come from the same Artificial Analysis table and check. With Hide red models, the language view checks all priced models before selecting the 20 highest-scoring eligible models. Models without prices remain in the selected group, show — and appear last; free chat quotas and monthly subscriptions are not API prices. Source prices are rounded: $0.00 does not confirm free API access.','Custo por ponto grátis usa os principais modelos grátis verificados (10 de texto / 5 de imagem ou vídeo), ordenados pela referência de custo de API por nota. Cotas grátis de chat não viram preço zero de API. Custo por ponto seleciona primeiro os 20 modelos de linguagem com maior nota ou os 10 de imagem/vídeo com maior nota, e depois ordena esse grupo pelo custo de API dividido pela nota, do menor para o maior. Preços e notas vêm da mesma tabela e consulta da Artificial Analysis. Ao ocultar os vermelhos, a aba de linguagem verifica todos os modelos com preço antes de selecionar os 20 elegíveis de maior nota. Modelos sem preço permanecem no grupo selecionado, mostram — e aparecem no final; cotas de chat grátis e assinaturas mensais não são preços de API. Os preços da fonte são arredondados: US$ 0,00 não confirma acesso grátis à API.')}</p><p>{board.id==='text'?t('Text uses AA cost per task, preserving each reasoning configuration. This ratio is a browsing aid, not a guarantee of cost or accuracy for your task.','Texto usa o custo por tarefa da AA, preservando cada configuração de raciocínio. Essa razão auxilia a comparação; não garante o custo ou a precisão da sua tarefa.'):t('Image uses USD per 1,000 images at 1024×1024/default settings; video uses USD per minute at the evaluated settings (1080p where offered). Elo has an arbitrary origin: cost/Elo is a descriptive ratio, not a literal measure of quality per dollar. Compare only within the same modality.','Imagem usa USD por 1.000 imagens a 1024×1024/configurações padrão; vídeo usa USD por minuto nas configurações avaliadas (1080p quando oferecido). A origem do Elo é arbitrária: custo/Elo é uma razão descritiva, não uma medida literal de qualidade por dólar. Compare apenas dentro da mesma modalidade.')}</p><p><strong>{board.metric}</strong> · {board.id==='text'?t('Reasoning and knowledge tasks.','Tarefas de raciocínio e conhecimento.'):board.id==='image'?t('Text-to-image human preference.','Preferência humana em texto para imagem.'):t('Text-to-video with audio human preference.','Preferência humana em texto para vídeo com áudio.')}</p><p>{board.id==='text'?t('Higher scores indicate stronger performance in the Artificial Analysis reasoning and knowledge tests. Scores are not percentages.','Notas maiores indicam melhor desempenho nos testes de raciocínio e conhecimento da Artificial Analysis. Não são porcentagens.'):t('Elo measures human preference. Confidence intervals are in the score tooltips and data table; small overlapping differences are uncertain. The bars use the range shown above the scores.','Elo mede preferência humana. Os intervalos de confiança estão nos detalhes da nota e na tabela de dados; diferenças pequenas com sobreposição são incertas. As barras usam a faixa indicada acima das notas.')}</p><p>{board.id!=='text'?t('Top 5 free ranks models with recurring no-cost hosted access. Credits, queues, region and account eligibility apply. Free resolution, duration and audio settings may differ from the benchmark. Scores stay exactly as published by Artificial Analysis. One-time trial credits alone do not qualify.','Top 5 grátis ordena modelos com acesso hospedado gratuito recorrente. Há cotas, filas e condições de região e conta. Resolução, duração e áudio gratuitos podem diferir das configurações avaliadas. As notas são as publicadas pela Artificial Analysis. Créditos de teste únicos, sozinhos, não qualificam.'):t('Top 10 free ranks distinct models with verified free hosted access, using the highest evaluated score per model. Free chat plans are checked in provider plan tables. Free API access may be through Google AI Studio or OpenRouter and may require an account. Quotas, regions and reasoning settings can differ. Temporary credit trials and open weights alone do not qualify. Coverage is limited to models present in this benchmark and the checked free catalogues. Grok and Kimi remain linked separately because the consulted sources do not reliably identify the free tier’s evaluated version. Claude plan tables confirm model families; exact effort settings can vary.','Top 10 grátis ordena modelos distintos com acesso hospedado grátis verificado, usando a maior nota avaliada por modelo. Planos de chat grátis são consultados nas tabelas dos fornecedores. A API grátis pode ser pelo Google AI Studio ou OpenRouter e exigir uma conta. Cotas, regiões e configurações de raciocínio podem variar. Créditos de teste e pesos abertos, sozinhos, não qualificam. A cobertura se limita aos modelos presentes nesta avaliação e nos catálogos gratuitos consultados. Grok e Kimi ficam em links separados porque as fontes consultadas não identificam com segurança a versão avaliada no plano grátis. As tabelas do Claude confirmam famílias de modelos; as configurações exatas de esforço podem variar.')}</p>{access.sources.map(s=><p key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name|| (s.id==='router'?'OpenRouter':s.id==='google'?'Google AI Studio':s.id==='openai'?'ChatGPT':s.id==='anthropic'?'Claude':'DeepSeek')}</a> · {s.status==='live'?t('checked','consultado'):t('saved check','consulta salva')} {s.checkedAt?new Intl.DateTimeFormat(locale,{dateStyle:'short',timeStyle:'short',timeZone}).format(new Date(s.checkedAt)):'—'}</p>)}<p>{t('The company filter takes one result per provider. Unverified access stays out of the free ranking. News date limits do not apply to benchmarks.','O filtro por empresa seleciona um resultado por fornecedor. Acesso não verificado fica fora do ranking grátis. O corte de datas das notícias não se aplica aos comparativos.')}</p></>}<a href={board.methodology} target="_blank" rel="noopener noreferrer">{t('Methodology','Metodologia')} <ArrowUpRight size={12}/></a></div></details><button className="quiet-action" onClick={()=>setTable(!table)} aria-expanded={table}><Table2 size={14}/>{table?t('Hide table','Ocultar tabela'):t('Data table','Tabela de dados')}</button></div>
 {table&&<div className="benchmark-table"><table><thead><tr><th>{t('Model','Modelo')}</th><th>{t('Company','Empresa')}</th><th>{t('Score','Pontos')}</th><th>{t('Access','Acesso')}</th>{!isWeb&&<><th>{is3D?t('Plan price (USD/mo)','Valor do plano (USD/mês)','Precio del plan (USD/mes)'):`${t('API cost','Custo de API')} (USD / ${costUnit(board,language)})`}</th>{!is3D&&<th>{t('Cost / score','Custo / nota')}</th>}</>}{isArena&&<th>{t('Votes','Votos')}</th>}{!isLongform&&<th>95% CI</th>}</tr></thead><tbody>{rows.map((r,i)=>{const a=modelAccess(r.company,r.model,offers,board.id);const ownedPlan=a.kind==='paid'?hasUserPaidModel(r.company,r.model):null;const isLanguageAA=active==='text'&&!isArena;return <Fragment key={r.model}><tr className={isLanguageAA&&r.score<MIN_LANGUAGE_SCORE?'score-low':undefined}><td title={r.model}>{isLongform?formatLongformModel(r.model):r.model}</td><td>{r.company}</td><td className={isLongform&&valueMode&&costPerScore(r,board.id)!==undefined?(isBelowAnyAbove(rows,i)?'score-regression':isTiedWithBestAbove(rows,i)?'score-tie':undefined):undefined}>{r.score}</td><td><a className={ownedPlan?'access-badge paid is-owned':undefined} href={a.url} target="_blank" rel="noopener noreferrer" title={ownedPlan?t(`Included in your plan (${ownedPlan})`,`Incluído no seu plano (${ownedPlan})`):undefined}>{ownedPlan&&<Star size={10} fill="currentColor" className="owned-star" aria-hidden="true"/>}{t(a.en,a.pt)}</a></td>{!isWeb&&<><td>{is3D?(typeof r.costUSD==='number'?(r.costUSD===0?t('Free','Grátis','Gratis'):money(r.costUSD,locale)):'—'):(costPerScore(r,board.id)!==undefined?money(r.costUSD!,locale):'—')}</td>{!is3D&&<td className={!valueMode||costPerScore(r,board.id)===undefined?undefined:isBelowAnyAbove(rows,i)?'score-regression':isTiedWithBestAbove(rows,i)?'score-tie':undefined}>{costPerScore(r,board.id)!==undefined?money(costPerScore(r,board.id)!,locale,true):'—'}</td>}</>}{isArena&&<td>{r.samples?.toLocaleString(locale)||'—'}</td>}{!isLongform&&<td>{r.low!==undefined?`${r.low}–${r.high}`:'—'}</td>}</tr>{r.variants&&r.variants.length>1&&r.variants.slice(1).map(variant=>{const variantValue=costPerScore({...r,score:variant.score,costUSD:variant.costUSD,costUnit:r.costUnit},board.id);return <tr key={variant.label} className={'score-variant-row'+(isLanguageAA&&variant.score<MIN_LANGUAGE_SCORE?' score-low':'')}><td className="score-variant-label">{baseModelName(r.model)} ({variant.label})</td><td>{r.company}</td><td>{variant.score}</td><td>—</td>{!isWeb&&<><td>{variant.costUSD!==undefined?money(variant.costUSD,locale):'—'}</td>{!is3D&&<td>{variantValue!==undefined?money(variantValue,locale,true):'—'}</td>}</>}{isArena&&<td>—</td>}{!isLongform&&<td>—</td>}</tr>;})}</Fragment>})}</tbody></table></div>}</>}</>}</div></section>;
}

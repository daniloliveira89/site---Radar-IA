'use client';
import {useEffect,useMemo,useState} from 'react';
import {ArrowUpRight,CircleDollarSign,Clock,Info} from 'lucide-react';
import Brand from './brand';
import {useLanguage} from './language';
import {
 AI_DEMAND_ESTIMATE,DEEPSEEK_PRICING_URL,HOURS_CHECKED_AT,MADRID_TZ,PROVIDER_GUIDES,
 isDeepSeekPeak,isSpainWeekend,nextDeepSeekChange,scheduleZones,seasonForDate,spainDaySchedule,spainOffsetMinutes,
 type DayType,type Season
} from '../lib/ai-hours';

const pad=(n:number)=>String(n).padStart(2,'0');
const range=(start:number,end:number)=>`${pad(start)}:00–${pad(end)}:00`;

export default function AIHours(){
 const {t,language,locale}=useLanguage();
 const [now,setNow]=useState(()=>new Date());
 const [season,setSeason]=useState<Season>(()=>seasonForDate(new Date()));
 const [dayType,setDayType]=useState<DayType>(()=>isSpainWeekend(new Date())?'weekend':'weekday');
 const [pinnedHour,setPinnedHour]=useState<number|null>(null);
 const [hoverHour,setHoverHour]=useState<number|null>(null);
 useEffect(()=>{const id=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(id);},[]);

 const actualSeason=seasonForDate(now),offset=spainOffsetMinutes(now);
 const nowMinutes=(now.getUTCHours()*60+now.getUTCMinutes()+offset)%1440;
 const nowHour=Math.floor(nowMinutes/60);
 const nowHourFloat=nowMinutes/60;
 const peakNow=isDeepSeekPeak(now),weekendNow=isSpainWeekend(now);
 const next=nextDeepSeekChange(now);
 const timeFmt=new Intl.DateTimeFormat(locale,{timeZone:MADRID_TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const weekdayShort=new Intl.DateTimeFormat(locale,{timeZone:MADRID_TZ,weekday:'short'});
 const weekdayLong=new Intl.DateTimeFormat(locale,{timeZone:MADRID_TZ,weekday:'long'});
 const dayKey=new Intl.DateTimeFormat('en-CA',{timeZone:MADRID_TZ,year:'numeric',month:'2-digit',day:'2-digit'});
 const clean=(s:string)=>s.replace(/\.$/,'');
 const nextWhen=dayKey.format(next.at)===dayKey.format(now)
  ?t(`today at ${timeFmt.format(next.at)}`,`hoje às ${timeFmt.format(next.at)}`)
  :`${clean(weekdayShort.format(next.at))}, ${timeFmt.format(next.at)}`;
 const checked=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:MADRID_TZ}).format(new Date(HOURS_CHECKED_AT+'T12:00:00Z'));
 const tzLabel=offset===120?'CEST (UTC+2)':'CET (UTC+1)';

 const hours=useMemo(()=>spainDaySchedule(season,dayType),[season,dayType]);
 const zones=useMemo(()=>scheduleZones(hours),[hours]);
 const peakHours=hours.filter(h=>h.peak).length;
 const peakRanges=zones.filter(z=>z.peak).map(z=>range(z.start,z.end));
 const calmRanges=zones.filter(z=>!z.peak).map(z=>range(z.start,z.end));
 const activeHour=hoverHour??pinnedHour??nowHour;
 const active=hours[activeHour]??hours[0];
 const statusLabel=(peak:boolean)=>peak?t('Peak · full price','Pico · preço cheio'):t('Off-peak · 50% off','Fora de pico · 50% menos');

 return <section className="hours-panel">
  <div className="hours-answer">
   <span className="hours-answer-icon"><CircleDollarSign size={20}/></span>
   <div>
    <h2>{t('Is off-peak cheaper? Only where the provider says so.','Fora do pico é mais barato? Só onde o provedor define isso.')}</h2>
    <p>{t('DeepSeek is the only major provider we checked with a clock-based price: off-peak API calls cost half. OpenAI, Anthropic and Google charge the same standard rate at any hour; their savings come from batch, flex or background modes, not from waiting for a calmer time.','O DeepSeek é o único grande provedor que verificamos com preço por horário: fora de pico, a API custa metade. OpenAI, Anthropic e Google cobram o mesmo valor padrão a qualquer hora; o desconto vem de modos em lote, flex ou em segundo plano, não de esperar por um horário mais calmo.')}</p>
   </div>
  </div>

  <section className="hours-card" aria-labelledby="hours-chart-title">
   <div className="hours-card-head">
    <div>
     <span className="terminal-label">{t('SPAIN TIME · EUROPE/MADRID','HORÁRIO DE ESPANHA · EUROPE/MADRID')}</span>
     <h2 id="hours-chart-title">{t('DeepSeek API: peak vs off-peak','DeepSeek API: pico x fora de pico')}</h2>
     <p className="hours-card-desc">{t('Relative price per token through the day. Off-peak costs 50% of the peak rate.','Preço relativo por token ao longo do dia. Fora de pico custa 50% do valor de pico.')}</p>
    </div>
    <div className="hours-controls">
     <div className="hours-segment" role="group" aria-label={t('Day type','Tipo de dia')}>
      <button type="button" aria-pressed={dayType==='weekday'} className={dayType==='weekday'?'active':''} onClick={()=>setDayType('weekday')}>{t('Weekday','Dia útil')}</button>
      <button type="button" aria-pressed={dayType==='weekend'} className={dayType==='weekend'?'active':''} onClick={()=>setDayType('weekend')}>{t('Weekend','Fim de semana')}</button>
     </div>
     <div className="hours-segment" role="group" aria-label={t('Spanish clock','Horário espanhol')}>
      <button type="button" aria-pressed={season==='winter'} className={season==='winter'?'active':''} onClick={()=>setSeason('winter')}>{t('Winter · UTC+1','Inverno · UTC+1')}</button>
      <button type="button" aria-pressed={season==='summer'} className={season==='summer'?'active':''} onClick={()=>setSeason('summer')}>{t('Summer · UTC+2','Verão · UTC+2')}</button>
     </div>
    </div>
   </div>

   <div className="hours-live" role="status">
    <span className="hours-live-clock"><span className={'hours-pulse '+(peakNow?'peak':'calm')}/><strong>{t('Now in Spain','Agora em Espanha')}</strong><span>{clean(weekdayLong.format(now))}, {timeFmt.format(now)} · {tzLabel}</span></span>
    <span className={'hours-badge '+(peakNow?'peak':'calm')}>{peakNow?t('Peak · full price','Pico · preço cheio'):weekendNow?t('Weekend · off-peak all day','Fim de semana · off-peak todo o dia'):t('Off-peak · 50% off','Fora de pico · 50% menos')}</span>
    <span className="hours-next">{next.toPeak?t('Next peak','Próximo pico'):t('Off-peak starts','Início do fora de pico')}: {nextWhen}</span>
   </div>
   {season!==actualSeason&&<p className="hours-season-note"><Info size={13}/>{season==='summer'?t('Previewing summer time (CEST, UTC+2). Spain is currently on winter time (CET, UTC+1).','A visualizar o horário de verão (CEST, UTC+2). Agora a Espanha está em horário de inverno (CET, UTC+1).'):t('Previewing winter time (CET, UTC+1). Spain is currently on summer time (CEST, UTC+2).','A visualizar o horário de inverno (CET, UTC+1). Agora a Espanha está em horário de verão (CEST, UTC+2).')}</p>}

   <div className="hours-chart">
    <div className="hours-y-axis" aria-hidden="true">
     <span className="y-full">100%</span>
     <span className="y-half">50%</span>
     <span className="y-zero">0</span>
    </div>
    <div className="hours-plot-col">
     <div className={'hours-plot'+(dayType==='weekend'?' is-weekend':'')} role="group" aria-label={t('DeepSeek price by hour in Spain','Preço do DeepSeek por hora em Espanha')}>
      <span className="hours-guide" aria-hidden="true"/>
      {hours.map(({hour,peak})=><button type="button" key={hour}
       className={'hour-col '+(peak?'is-peak':'is-calm')+(activeHour===hour?' is-active':'')+(hour===nowHour?' is-now':'')}
       aria-label={`${range(hour,hour+1)}: ${peak?t('peak, full price','pico, preço cheio'):t('off-peak, 50% of peak price','fora de pico, 50% do preço de pico')}`}
       onMouseEnter={()=>setHoverHour(hour)} onMouseLeave={()=>setHoverHour(null)}
       onFocus={()=>setHoverHour(hour)} onBlur={()=>setHoverHour(null)}
       onClick={()=>setPinnedHour(pinnedHour===hour?null:hour)}>
       <span className="hour-bar" style={{height:peak?'100%':'50%'}}/>
      </button>)}
      <span className={'hours-now-line'+(nowHour===23?' is-end':'')} style={{left:`${(nowHourFloat/24)*100}%`}} aria-hidden="true"><em>{t('NOW','AGORA')}</em></span>
     </div>
     <div className="hours-x-axis" aria-hidden="true">{[0,3,6,9,12,15,18,21,24].map(h=><span key={h}>{pad(h)}</span>)}</div>
    </div>
   </div>

   <div className="hours-readout">
    <Clock size={14}/>
    <strong>{range(activeHour,activeHour+1)}</strong>
    <span className={'hours-badge '+(active.peak?'peak':'calm')}>{statusLabel(active.peak)}</span>
    <span className="hours-readout-detail">{active.peak?t('Full token rate','Valor cheio por token'):t('Half the peak token rate','Metade do valor de pico por token')}</span>
   </div>
   <div className="hours-zones">
    <span><i className="peak"/><strong>{t('Peak','Pico')}:</strong> {peakRanges.length?peakRanges.join(' · '):t('none','nenhum')}</span>
    <span><i className="calm"/><strong>{t('Off-peak','Fora de pico')}:</strong> {calmRanges.join(' · ')} <em>({24-peakHours}h)</em></span>
   </div>
   <div className="hours-card-foot">
    <span>{t('Rule in UTC: Monday–Friday, 01:00–04:00 and 06:00–10:00. Off-peak is half price; weekends and Chinese public holidays are off-peak all day.','Regra em UTC: segunda a sexta, 01:00–04:00 e 06:00–10:00. Fora de pico custa metade; fins de semana e feriados públicos na China são off-peak o dia todo.')}</span>
    <a href={DEEPSEEK_PRICING_URL} target="_blank" rel="noopener noreferrer">{t('DeepSeek pricing','Preços do DeepSeek')} <ArrowUpRight size={13}/></a>
   </div>
  </section>

  <section className="hours-card hours-demand" aria-labelledby="hours-demand-title">
   <div className="hours-card-head">
    <div>
     <span className="terminal-label">{t('ESTIMATE · NOT A MEASUREMENT','ESTIMATIVA · NÃO É MEDIÇÃO')}</span>
     <h2 id="hours-demand-title">{t('Overall AI load by hour','Carga geral das IAs por hora')}</h2>
     <p className="hours-card-desc">{t('Editorial estimate combining the European and American working days. The late-afternoon overlap in Spain tends to be the busiest window. Applies to weekdays; it is not a live measurement.','Estimativa editorial somando o expediente da Europa com o da América: a sobreposição no fim da tarde na Espanha tende a ser o horário mais cheio. Vale para dias úteis; não é uma medição ao vivo.')}</p>
    </div>
   </div>
   <div className="hours-demand-chart" role="img" aria-label={t('Estimated overall AI load through 24 hours in Spain time','Carga geral estimada das IAs ao longo das 24 horas no horário de Espanha')}>
    <div className="hours-demand-bars">
     {AI_DEMAND_ESTIMATE.map((value,hour)=><span key={hour} className={'hours-demand-bar'+(hour===nowHour?' is-now':'')} style={{height:`${value}%`}} title={`${pad(hour)}:00 · ${value}%`}/>)}
    </div>
    <div className="hours-demand-ticks" aria-hidden="true">{[0,3,6,9,12,15,18,21,24].map(h=><span key={h}>{pad(h)}</span>)}</div>
   </div>
   <div className="hours-demand-legend"><span><i/>100% {t('estimated peak','estimativa de pico')}</span><span><i className="now"/>{t('Current Spain hour','Hora atual em Espanha')}</span></div>
  </section>

  <section className="hours-providers" aria-labelledby="hours-providers-title">
   <div className="hours-section-head">
    <div>
     <span className="terminal-label">{t('PROVIDER BY PROVIDER','PROVEDOR POR PROVEDOR')}</span>
     <h2 id="hours-providers-title">{t('Where waiting actually lowers the price','Onde esperar realmente reduz o preço')}</h2>
     <p>{t('Standard API rates and the discounts each provider publishes. Only DeepSeek ties the discount to the clock.','Tarifas padrão da API e os descontos publicados por cada provedor. Só o DeepSeek vincula o desconto ao relógio.')}</p>
    </div>
    <span className="hours-checked">{t('Checked','Verificado')} {checked}</span>
   </div>
   <div className="hours-provider-grid">
    {PROVIDER_GUIDES.map(p=><article key={p.id} className={'hours-provider'+(p.clock?' is-clock':'')}>
     <header>
      <Brand name={p.company}/>
      <div><h3>{p.name}</h3><span>{p.company}</span></div>
      <span className={'hours-tag '+(p.clock?'clock':'flat')}>{p.clock?t('Clock-based price','Preço por horário'):t('Same price all day','Mesmo preço o dia todo')}</span>
     </header>
     <p className="hours-provider-lead">{language==='en'?p.lead:p.leadPt}</p>
     <dl className="hours-rates">
      {p.rows.map((r,i)=><div key={i}><dt>{language==='en'?r.label:r.labelPt}</dt><dd className={'tone-'+r.tone}>{r.tone==='premium'?t('Surcharge','Mais caro'):r.value}</dd></div>)}
     </dl>
     <p className="hours-provider-note">{language==='en'?p.note:p.notePt}</p>
     <footer><a href={p.source} target="_blank" rel="noopener noreferrer">{language==='en'?p.sourceLabel:p.sourceLabelPt} <ArrowUpRight size={13}/></a></footer>
    </article>)}
   </div>
   <div className="hours-chat-note"><Info size={16}/><p>{t('Chat subscriptions (ChatGPT, Claude, Gemini, Grok) are billed monthly, not by the hour. Demand can still affect queues and usage limits.','Assinaturas de chat (ChatGPT, Claude, Gemini, Grok) são cobradas por mês, não por hora. A demanda ainda pode afetar filas e limites de uso.')}</p></div>
  </section>

  <details className="quiet-details page-details hours-method">
   <summary>{t('How this guide is calculated','Como este guia é calculado')}</summary>
   <div className="details-body">
    <p>{t('DeepSeek publishes peak hours in UTC: Monday to Friday, 01:00–04:00 and 06:00–10:00, excluding Chinese public holidays. Off-peak rates are half the peak rates, and all other hours — including weekends and Chinese public holidays — are off-peak.','O DeepSeek publica os horários de pico em UTC: de segunda a sexta, 01:00–04:00 e 06:00–10:00, exceto feriados públicos na China. A tarifa fora de pico é metade da tarifa de pico, e todas as outras horas — incluindo fins de semana e feriados públicos na China — são fora de pico.')}</p>
    <p>{t('In Spain, winter time (CET, UTC+1) puts peak at 02:00–05:00 and 07:00–11:00; summer time (CEST, UTC+2) puts it at 03:00–06:00 and 08:00–12:00. Spain switches on the last Sunday of March and the last Sunday of October, so the chart changes with the season you select.','Na Espanha, o horário de inverno (CET, UTC+1) coloca o pico em 02:00–05:00 e 07:00–11:00; o horário de verão (CEST, UTC+2) coloca em 03:00–06:00 e 08:00–12:00. A Espanha muda no último domingo de março e no último domingo de outubro, por isso o gráfico acompanha a estação selecionada.')}</p>
    <p>{t('The bars show the multiplier inside DeepSeek’s own price table: 100% at peak and 50% off-peak. They are not absolute USD prices or a comparison between providers. The overall load bars are an editorial estimate, not a measurement.','As barras mostram o multiplicador dentro da própria tabela do DeepSeek: 100% no pico e 50% fora de pico. Não são preços absolutos em dólar nem uma comparação entre provedores. As barras de carga geral são uma estimativa editorial, não uma medição.')}</p>
    <p>{t('The live indicator uses the current UTC time and does not check Chinese public holidays; on those dates DeepSeek charges off-peak all day. Peak windows can change; confirm on the official pricing page before scheduling a large job. Hosting also matters: the DeepSeek table does not apply when the model runs on another platform.','O indicador ao vivo usa a hora UTC atual e não consulta feriados públicos na China; nessas datas o DeepSeek cobra fora de pico o dia todo. As janelas de pico podem mudar; confirme na página oficial de preços antes de agendar algo grande. A hospedagem também importa: a tabela do DeepSeek não vale quando o modelo roda em outra plataforma.')}</p>
    <p>{t('OpenAI, Anthropic and Google rates were checked on their official pricing pages on 19 Dec 2026. Standard rates do not vary by hour; the listed discounts depend on the API mode or service tier and on eligible models. Chat apps are billed by subscription, not by API token. Terms can change.','As tarifas de OpenAI, Anthropic e Google foram verificadas nas páginas oficiais de preços em 19/12/2026. As tarifas Standard não variam por horário; os descontos listados dependem do modo ou nível de serviço da API e dos modelos elegíveis. Aplicativos de chat são cobrados por assinatura, não por token de API. As condições podem mudar.')}</p>
    <p>{t('Scope: DeepSeek, OpenAI, Anthropic and Google. xAI (Grok) was not included in this check.','Escopo: DeepSeek, OpenAI, Anthropic e Google. A xAI (Grok) não foi incluída nesta verificação.')}</p>
   </div>
  </details>
 </section>;
}

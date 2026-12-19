'use client';
import {useEffect,useMemo,useState} from 'react';
import {useLanguage} from './language';
import {
 AI_DEMAND_ESTIMATE,
 isSpainWeekend,seasonForDate,spainDaySchedule,spainOffsetMinutes,
 type DayType,type Season
} from '../lib/ai-hours';

const pad=(h:number)=>`${String(h).padStart(2,'0')}:00`;

function ranges(flags:boolean[],want:boolean):string{
 const out:Array<[number,number]>=[];
 let start:number|null=null;
 for(let i=0;i<24;i++){
  if(flags[i]===want&&start===null)start=i;
  if((flags[i]!==want||i===23)&&start!==null){
   const end=flags[i]===want?24:i;
   out.push([start,end%24]);
   start=null;
  }
 }
 if(out.length>1&&out[0][0]===0&&out[out.length-1][1]===0){
  const last=out.pop()!;
  out[0][0]=last[0];
 }
 return out.map(r=>`${pad(r[0])} às ${pad(r[1]===0?24:r[1]).replace('24:00','00:00')}`).join(' · ');
}

export default function AIHours(){
 const {t}=useLanguage();
 const [now,setNow]=useState(()=>new Date());
 const [season,setSeason]=useState<Season>(()=>seasonForDate(new Date()));
 const [dayType,setDayType]=useState<DayType>(()=>isSpainWeekend(new Date())?'weekend':'weekday');
 useEffect(()=>{const id=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(id);},[]);

 const actualSeason=seasonForDate(now);
 const offset=spainOffsetMinutes(now);
 const mh=Math.floor(((now.getUTCHours()*60+now.getUTCMinutes()+offset)%1440)/60);
 const weekendNow=isSpainWeekend(now);
 const realDay:DayType=weekendNow?'weekend':'weekday';

 const hours=useMemo(()=>spainDaySchedule(season,dayType),[season,dayType]);
 const flags=useMemo(()=>hours.map(h=>h.peak),[hours]);
 const peakNow=spainDaySchedule(actualSeason,realDay)[mh]?.peak??false;

 const statusMessage=useMemo(()=>{
  if(weekendNow&&!peakNow)return t('Weekend: off-peak all day.','Fim de semana: vale o dia todo.');
  let next=mh;
  for(let steps=0;steps<48;steps++){
   next=(next+1)%24;
   const peak=spainDaySchedule(actualSeason,realDay)[next].peak;
   if(peak!==peakNow)break;
  }
  return t(`Changes to ${peakNow?'off-peak':'peak'} at ${pad(next)}.`,`Muda para ${peakNow?'vale':'pico'} às ${pad(next)}.`);
 },[weekendNow,peakNow,mh,actualSeason,realDay,t]);

 return <section className="ai-hours-page">
  <h1>{t('When AI is busy and when it is cheap','Quando as IAs estão cheias e quando estão baratas')}</h1>
  <p className="ah-lead">{t('The 24 hours of the day in Spain time. Use it as a guide to push heavy, non-urgent tasks to off-peak hours.','As 24 horas do dia na hora da Espanha. Use como guia para empurrar tarefas pesadas e sem pressa para os horários de vale.')}</p>

  <div className="ah-status" role="status" aria-live="polite">
   <span className="ah-dot" style={{background:peakNow?'var(--ah-peak)':'var(--ah-off)'}}/>
   <b>{t(`Now in Spain (${String(mh).padStart(2,'0')}h): ${peakNow?'peak hours':'off-peak hours'}`,`Agora na Espanha (${String(mh).padStart(2,'0')}h): ${peakNow?'horário de pico':'horário de vale'}`)}</b>
   <span>{statusMessage}</span>
  </div>

  <div className="ah-ctl">
   <div className="ah-seg" role="group" aria-label={t('Time of year','Horário')}>
    <button type="button" data-s="1" aria-pressed={season==='winter'} onClick={()=>setSeason('winter')}>{t('Winter (UTC+1)','Inverno (UTC+1)')}</button>
    <button type="button" data-s="2" aria-pressed={season==='summer'} onClick={()=>setSeason('summer')}>{t('Summer (UTC+2)','Verão (UTC+2)')}</button>
   </div>
   <div className="ah-seg" role="group" aria-label={t('Day type','Tipo de dia')}>
    <button type="button" data-d="w" aria-pressed={dayType==='weekday'} onClick={()=>setDayType('weekday')}>{t('Monday to Friday','Segunda a sexta')}</button>
    <button type="button" data-d="e" aria-pressed={dayType==='weekend'} onClick={()=>setDayType('weekend')}>{t('Weekend or Chinese holiday','Fim de semana ou feriado chinês')}</button>
   </div>
  </div>

  <section className="ah-panel">
   <h2>{t('DeepSeek API price by hour','Preço da API DeepSeek por hora')}</h2>
   <p className="ah-sub">{t('Published by DeepSeek itself: at peak the rate is double the off-peak rate.','Dado publicado pela própria DeepSeek: no pico a tarifa é o dobro da tarifa de vale.')}</p>
   <div className="ah-strip">
    {hours.map(({hour,peak})=>{
     const current=hour===mh&&season===actualSeason&&dayType===realDay;
     return <div key={hour} className={'ah-cell '+(peak?'p':'o')+(current?' now':'')} title={`${pad(hour)} ${peak?t('peak','pico'):t('off-peak','vale')}`}><i/>{String(hour).padStart(2,'0')}</div>;
    })}
   </div>
   <div className="ah-legend">
    <span><i style={{background:'var(--ah-peak)'}}/>{t('Peak (double rate)','Pico (tarifa dobrada)')}</span>
    <span><i style={{background:'var(--ah-off)'}}/>{t('Off-peak (base rate)','Vale (tarifa base)')}</span>
    <span><i style={{outline:'2px solid var(--ah-now)',outlineOffset:'1px'}}/>{t('Now','Agora')}</span>
   </div>
   <div className="ah-wins">
    <div><b style={{color:'var(--ah-off)'}}>{t('Off-peak:','Vale:')}</b> {ranges(flags,false)||'—'}</div>
    <div><b style={{color:'var(--ah-peak)'}}>{t('Peak:','Pico:')}</b> {ranges(flags,true)||t('none, off-peak all day','nenhum, o dia todo é vale')}</div>
   </div>
  </section>

  <section className="ah-panel">
   <h2>{t('Estimated overall AI load','Carga geral estimada das IAs')}</h2>
   <p className="ah-sub">{t('My own estimate, not a measurement. It adds the European and American working days: the overlap of the two, in the late afternoon in Spain, tends to be the busiest time. Applies to weekdays.','Estimativa minha, não é medição. Soma o expediente da Europa com o da América: a sobreposição das duas, no fim da tarde na Espanha, tende a ser o horário mais cheio. Vale para dias úteis.')}</p>
   <div className="ah-bars">
    {AI_DEMAND_ESTIMATE.map((value,hour)=><div key={hour} className={hour===mh?'now':''} style={{height:`${value}%`}} title={pad(hour)}/>)}
   </div>
   <div className="ah-ticks">
    {Array.from({length:24},(_,hour)=><span key={hour}>{String(hour).padStart(2,'0')}</span>)}
   </div>
  </section>

  <section className="ah-panel">
   <h2>{t('What is worth it and what is not','O que vale e o que não vale')}</h2>
   <ul className="ah-notes">
    <li><b>{t('Only DeepSeek has a time-based table.','Só a DeepSeek tem tabela por horário.')}</b> {t('In September 2026 it was the only major first-party API with published hours. For OpenAI, Anthropic and Google, the API price does not change by the hour.','Em setembro de 2026 era a única grande API de primeira mão com horário publicado. Para OpenAI, Anthropic e Google, o preço da API não muda com a hora.')}</li>
    <li><b>{t('Chinese public holidays are also off-peak all day,','Feriados públicos da China também são vale o dia todo,')}</b> {t('even when they fall on Monday to Friday. The page does not know their dates: on a Chinese holiday, use the “Weekend or Chinese holiday” option.','mesmo caindo de segunda a sexta. A página não sabe a data deles: em feriado chinês, use a opção “Fim de semana ou feriado chinês”.')}</li>
    <li><b>{t('App subscriptions (monthly plans)','Assinaturas de app (planos mensais)')}</b> {t('have a fixed price. At a busy time what can get worse is speed or availability, not the bill.','têm preço fixo. Num horário cheio o que pode piorar é a velocidade ou a disponibilidade, não a fatura.')}</li>
    <li><b>{t('Discounts that do not depend on the hour','Descontos que não dependem da hora')}</b> {t('come from the processing mode. I confirmed at OpenAI the Batch (wait of up to 24 hours) and Flex (no latency guarantee), both at half the Standard price on the Luna model. Other modes, such as Google’s, I did not verify: check each company’s pricing page.','vêm do modo de processamento. Confirmei na OpenAI o Batch (espera de até 24 horas) e o Flex (sem garantia de latência), ambos com metade do preço Standard no modelo Luna. Outros modos, como os da Google, não verifiquei: confira a página de preços de cada empresa.')}</li>
    <li><b>{t('Hosting matters:','Hospedagem importa:')}</b> {t('the DeepSeek table does not apply when the model runs on another platform, such as Cursor.','a tabela da DeepSeek não vale quando o modelo roda em outra plataforma, como o Cursor.')}</li>
    <li><b>{t('The hours can change.','Os horários podem mudar.')}</b> {t('DeepSeek has already adjusted the window more than once. Check the pricing page before scheduling anything big.','A DeepSeek já ajustou a janela mais de uma vez. Confira a página de preços antes de agendar algo grande.')}</li>
   </ul>
   <p className="ah-sources"><small>{t('Window used: peak at 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday; weekends and Chinese public holidays are off-peak all day. Sources:','Janela usada: pico às 01:00–04:00 e 06:00–10:00 UTC, de segunda a sexta; fim de semana e feriados públicos da China inteiros em tarifa de vale. Fontes:')}{' '}
    <a href="https://www.requesty.ai/blog/llm-list-price-is-now-a-range-peak-hours-promo-windows-host-floors" target="_blank" rel="noopener">Requesty</a>,{' '}
    <a href="https://dev.to/akaranjkar08/deepseek-v41-flash-1017-peak-vs-off-peak-api-pricing-guide-2mdg" target="_blank" rel="noopener">DEV Community</a>,{' '}
    <a href="https://www.thestandard.com.hk/innovation/article/340702/DeepSeek-applies-off-peak-API-pricing-on-weekends-slashing-bills-by-half" target="_blank" rel="noopener">The Standard</a>.</small></p>
  </section>
 </section>;
}

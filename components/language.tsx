'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';

export type Language='en'|'pt'|'es';

const TIMEZONE_META:Record<Language,{locale:string;htmlLang:string;timeZone:string;timeZoneLabel:string;cityName:string}>={
 en:{locale:'en-US',htmlLang:'en',timeZone:'America/Los_Angeles',timeZoneLabel:'Los Angeles time',cityName:'Los Angeles'},
 pt:{locale:'pt-BR',htmlLang:'pt-BR',timeZone:'America/Sao_Paulo',timeZoneLabel:'Horário de Brasília',cityName:'Brasília'},
 es:{locale:'es-ES',htmlLang:'es',timeZone:'Europe/Madrid',timeZoneLabel:'Horario de Madrid',cityName:'Madrid'},
};

const Context=createContext({
 language:'en' as Language,
 setLanguage:(_v:Language)=>{},
 t:(en:string,_pt:string,_es?:string)=>en,
 locale:'en-US',
 timeZone:'America/Los_Angeles',
 timeZoneLabel:'Los Angeles time',
 cityName:'Los Angeles',
});

export function LanguageProvider({children}:{children:ReactNode}){
 const [language,setLanguage]=useState<Language>('en');
 useEffect(()=>{try{const v=localStorage.getItem('radar-language');if(v==='pt'||v==='en'||v==='es')setLanguage(v);}catch{}},[]);
 function change(v:Language){setLanguage(v);try{localStorage.setItem('radar-language',v);}catch{}}
 const meta=TIMEZONE_META[language];
 useEffect(()=>{document.documentElement.lang=meta.htmlLang;},[meta.htmlLang]);
 const t=(en:string,pt:string,es?:string)=>language==='pt'?pt:language==='es'?(es??en):en;
 return <Context.Provider value={{language,setLanguage:change,t,locale:meta.locale,timeZone:meta.timeZone,timeZoneLabel:meta.timeZoneLabel,cityName:meta.cityName}}>{children}</Context.Provider>;
}

export const useLanguage=()=>useContext(Context);

export const labels:Record<string,string>={'Novidades':'News','Ecossistemas':'Ecosystems','Comparativos':'Compare','Planos':'Plans','Horários':'AI hours','Minhas IAs':'My AIs','Ranking IAs':'My AI Ranking','Não lidas':'Unread','Salvos':'Saved','Fontes':'Sources','Todas':'All','Todos':'All','Modelos':'Models','Imagem':'Image','Vídeo':'Video','Áudio':'Audio','Aplicativos':'Apps','Empresas':'Companies','Novo modelo':'New model','Teste grátis':'Free trial','Ecossistema':'Ecosystem','Assistentes':'Assistants','Imagem e vídeo':'Image & video','Música e voz':'Music & voice','Pesquisa e estudo':'Research & learning','Desenvolvimento':'Development','Produtividade':'Productivity','Modelos e API':'Models & API','Integrações':'Integrations','Ferramenta':'Tool','Produto':'Product','Recurso':'Feature','Modelo':'Model','Plataforma':'Platform','Experimento':'Experiment','Integração':'Integration','Biblioteca':'Library','Ver condições':'Check terms','Plano grátis':'Free','Faixa grátis':'Free tier','Lista de espera':'Waitlist'};

export const labelsEs:Record<string,string>={'Novidades':'Novedades','Ecossistemas':'Ecosistemas','Comparativos':'Comparar','Planos':'Planes','Horários':'Horarios IA','Minhas IAs':'Mis IAs','Ranking IAs':'Mi Ranking IA','Não lidas':'No leídas','Salvos':'Guardados','Fontes':'Fuentes','Todas':'Todas','Todos':'Todos','Modelos':'Modelos','Imagem':'Imagen','Vídeo':'Vídeo','Áudio':'Audio','Aplicativos':'Apps','Empresas':'Empresas','Novo modelo':'Nuevo modelo','Teste grátis':'Prueba gratis','Ecossistema':'Ecosistema','Assistentes':'Asistentes','Imagem e vídeo':'Imagen y vídeo','Música e voz':'Música y voz','Pesquisa e estudo':'Investigación y estudio','Desenvolvimento':'Desarrollo','Produtividade':'Productividad','Modelos e API':'Modelos y API','Integrações':'Integraciones','Ferramenta':'Herramienta','Produto':'Producto','Recurso':'Función','Modelo':'Modelo','Plataforma':'Plataforma','Experimento':'Experimento','Integração':'Integración','Biblioteca':'Biblioteca','Ver condições':'Ver condiciones','Plano grátis':'Gratis','Faixa grátis':'Nivel gratis','Lista de espera':'Lista de espera'};

export function useLabels(){
 const {language}=useLanguage();
 return (s:string)=>{
  if(language==='en')return labels[s]||s;
  if(language==='es')return labelsEs[s]||labels[s]||s;
  return s==='Plano grátis'?'Grátis':s;
 };
}

function FlagBR(){
 return <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
  <rect width="32" height="32" fill="#009b3a"/>
  <polygon points="16,5 28,16 16,27 4,16" fill="#fedf00"/>
  <circle cx="16" cy="16" r="6" fill="#002776"/>
  <path d="M10.5 15.2c3.5-1.2 7.5-.7 11 1.6" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
 </svg>;
}

function FlagUS(){
 return <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
  <rect width="32" height="32" fill="#fff"/>
  <rect y="0" width="32" height="3" fill="#b22234"/>
  <rect y="6" width="32" height="3" fill="#b22234"/>
  <rect y="12" width="32" height="3" fill="#b22234"/>
  <rect y="18" width="32" height="3" fill="#b22234"/>
  <rect y="24" width="32" height="3" fill="#b22234"/>
  <rect y="29" width="32" height="3" fill="#b22234"/>
  <rect width="15" height="15" fill="#3c3b6e"/>
  <circle cx="4" cy="4" r="1" fill="#fff"/><circle cx="8" cy="4" r="1" fill="#fff"/><circle cx="12" cy="4" r="1" fill="#fff"/>
  <circle cx="6" cy="7.5" r="1" fill="#fff"/><circle cx="10" cy="7.5" r="1" fill="#fff"/>
  <circle cx="4" cy="11" r="1" fill="#fff"/><circle cx="8" cy="11" r="1" fill="#fff"/><circle cx="12" cy="11" r="1" fill="#fff"/>
 </svg>;
}

function FlagES(){
 return <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
  <rect width="32" height="32" fill="#aa151b"/>
  <rect y="8" width="32" height="16" fill="#f1bf00"/>
  <rect x="7" y="12.5" width="4.5" height="6.5" rx="1.5" fill="#aa151b" stroke="#854d0e" strokeWidth=".6"/>
 </svg>;
}

export function LanguageFlags(){
 const {language,setLanguage}=useLanguage();
 const options:Array<{id:Language;label:string;icon:ReactNode}>=[
  {id:'pt',label:'Português (Horário de Brasília)',icon:<FlagBR/>},
  {id:'en',label:'English (Los Angeles time)',icon:<FlagUS/>},
  {id:'es',label:'Español (Horario de Madrid)',icon:<FlagES/>},
 ];
 return <div className="language-flags" role="group" aria-label="Site language">
  {options.map(opt=><button key={opt.id} type="button" className={'flag-button'+(language===opt.id?' active':'')} aria-label={opt.label} aria-pressed={language===opt.id} title={opt.label} onClick={()=>setLanguage(opt.id)}>{opt.icon}</button>)}
 </div>;
}

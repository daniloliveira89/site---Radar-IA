import {clean} from './feed.ts';

export const RESET_FEED='https://www.geminireset.net/feed.xml';
export type ResetEvent={title:string;date:string;url:string;announcement:string;description:string};
export type ResetData={checkedAt:string;status:'live'|'saved';event:ResetEvent|null};
export const emptyResetData:ResetData={checkedAt:'',status:'saved',event:null};

function field(item:string,name:string):string{
 return clean(item.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+name+'>','i'))?.[1]||'');
}

export function parseResetFeed(xml:string):ResetEvent|null{
 if(!/<rss\b/i.test(xml)||!/<channel\b/i.test(xml))throw Error('Invalid reset feed');
 const events:ResetEvent[]=[];
 for(const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){
  const item=match[1],url=field(item,'link'),title=field(item,'title');
  const description=field(item,'description'),date=field(item,'pubDate');
  const announcement=description.match(/https:\/\/(?:x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+/i)?.[0];
  if(!/^https:\/\/www\.geminireset\.net\/resets\//i.test(url)||!title||!announcement||!Number.isFinite(Date.parse(date)))continue;
  if(Date.parse(date)>Date.now())continue;
  events.push({title,date:new Date(date).toISOString(),url,announcement,description});
 }
 return events.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0]??null;
}

export async function collectResets(previous:ResetData=emptyResetData):Promise<ResetData>{
 try{
  const response=await fetch(RESET_FEED,{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Reset feed unavailable');
  const xml=await response.text();
  if(xml.length>2_000_000)throw Error('Reset feed too large');
  const event=parseResetFeed(xml);
  if(!event)throw Error('No verified reset in feed');
  if(previous.event&&Date.parse(event.date)<Date.parse(previous.event.date))throw Error('Older feed edition');
  return {checkedAt:new Date().toISOString(),status:'live',event};
 }catch{
  return {...previous,status:'saved'};
 }
}

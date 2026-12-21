import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import webpush from 'web-push';
import {collectResets} from '../lib/antigravity-resets.ts';

export function nextDelivery(state,device,event,now){
 if(state.device!==device){
  return {
   message:{title:'Radar AI · Antigravity',body:'iPhone pareado. Você receberá avisos de novos resets extras anunciados.',tag:'radar-paired'},
   state:{device,since:now,lastAnnouncement:null}
  };
 }
 if(!event || Date.parse(event.date)<=Date.parse(state.since) || event.announcement===state.lastAnnouncement)return null;
 return {
  message:{title:'Antigravity · reset extra anunciado',body:event.title,announcement:event.announcement,tag:'radar-reset-'+event.announcement.split('/').pop()},
  state:{device,since:event.date,lastAnnouncement:event.announcement}
 };
}

async function main(){
 const raw=process.env.RADAR_IPHONE_SUBSCRIPTION;
 if(!raw){console.log('Waiting for iPhone pairing.');return;}
 const sub=JSON.parse(raw);
 const url=new URL(sub.endpoint);
 if(url.protocol!=='https:' || !url.hostname.endsWith('.push.apple.com') || url.username || url.password || url.port)throw Error('Use an iPhone subscription issued by Apple.');
 const statePath='.github/iphone-delivery.json';
 const state=JSON.parse(await readFile(statePath,'utf8'));
 const device=createHash('sha256').update(sub.endpoint).digest('hex');
 const reset=state.device===device?await collectResets():null;
 if(reset?.status==='saved')throw Error('Reset source unavailable. The next check will retry.');
 const delivery=nextDelivery(state,device,reset?.event,new Date().toISOString());
 if(!delivery)return;
 const config=JSON.parse(await readFile('lib/push-config.json','utf8'));
 webpush.setVapidDetails('https://daniloliveira89.github.io/site---Radar-IA/',config.publicKey,process.env.RADAR_PUSH_PRIVATE_KEY);
 try{
  await webpush.sendNotification(sub,JSON.stringify(delivery.message),{TTL:86400,timeout:15000});
 }catch(error){
  throw Error('Apple push delivery failed (HTTP '+(error.statusCode||'unavailable')+'). For 404/410, pair the iPhone again.');
 }
 await writeFile(statePath,JSON.stringify(delivery.state,null,2)+'\n');
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 main().catch(error=>{console.error(error instanceof SyntaxError?'Invalid pairing configuration.':error.message);process.exitCode=1;});
}

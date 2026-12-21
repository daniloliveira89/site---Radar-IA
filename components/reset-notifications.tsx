import {useEffect,useState} from 'react';
import {useLanguage} from './language';
import config from '../lib/push-config.json';

export default function ResetNotifications(){
 const {t}=useLanguage();
 const [registration,setRegistration]=useState<ServiceWorkerRegistration|null>(null);
 const [subscription,setSubscription]=useState<PushSubscription|null>(null);
 const [failed,setFailed]=useState(false),[busy,setBusy]=useState(false),[copied,setCopied]=useState(false);
 const installed=window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & {standalone?:boolean}).standalone;
 const capable='serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
 useEffect(()=>{
  if(!installed||!capable)return;
  let active=true;
  (async()=>{
   await navigator.serviceWorker.register('./reset-worker.js');
   const reg=await navigator.serviceWorker.ready;
   const current=await reg.pushManager.getSubscription();
   if(active){setRegistration(reg);setSubscription(current);}
  })().catch(()=>{if(active)setFailed(true);});
  return ()=>{active=false;};
 },[installed,capable]);
 async function enable(){
  if(!registration)return;
  setBusy(true);setFailed(false);
  try{
   if(await Notification.requestPermission()!=='granted')throw Error();
   setSubscription(await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:config.publicKey}));
  }catch{setFailed(true);}finally{setBusy(false);}
 }
 const pairing=subscription?JSON.stringify(subscription.toJSON()):'';
 return <details className="quiet-details reset-push"><summary>{t('iPhone notifications · Antigravity','Notificações no iPhone · Antigravity','Notificaciones en iPhone · Antigravity')}</summary>
 {!installed||!capable?<p>{t('Requires iOS 16.4 or later. In Safari, tap Share → Add to Home Screen, then open Radar AI from its icon.','Requer iOS 16.4 ou posterior. No Safari, toque em Compartilhar → Adicionar à Tela de Início e abra o Radar AI pelo ícone.','Requiere iOS 16.4 o posterior. En Safari, toca Compartir → Añadir a la pantalla de inicio y abre Radar AI desde su icono.')}</p>:
 subscription?<><p>{t('Pair this iPhone with the repository once. Copy the code, open GitHub below and save it as an Actions secret named','Pareie este iPhone uma vez. Copie o código, abra o GitHub abaixo e salve como segredo do Actions com o nome','Vincula este iPhone una vez. Copia el código, abre GitHub y guárdalo como secreto de Actions con el nombre')} <code>RADAR_IPHONE_SUBSCRIPTION</code>.</p>
 <button className="refresh-button" onClick={()=>navigator.clipboard.writeText(pairing).then(()=>setCopied(true)).catch(()=>setFailed(true))}>{copied?t('Copied','Copiado','Copiado'):t('Copy pairing code','Copiar código de pareamento','Copiar código de vinculación')}</button>{' '}
 <a href="https://github.com/daniloliveira89/site---Radar-IA/settings/secrets/actions/new" target="_blank" rel="noreferrer">GitHub ↗</a>
 {failed&&<textarea readOnly value={pairing} aria-label="Pairing code" onFocus={e=>e.target.select()}/>}
 <p>{t('The next scheduled check sends a confirmation to the paired iPhone.','A próxima verificação agendada enviará uma confirmação ao iPhone pareado.','La próxima comprobación programada enviará una confirmación al iPhone vinculado.')}</p></>:
 <button className="refresh-button" disabled={!registration||busy} onClick={enable}>{t('Enable reset notifications','Ativar notificações de reset','Activar notificaciones de reinicio')}</button>}
 {failed&&!subscription&&<p role="status">{t('Check notification permissions in Settings and reopen the app.','Confira a permissão de notificações nos Ajustes e reabra o app.','Revisa los permisos de notificaciones en Ajustes y vuelve a abrir la app.')}</p>}
 </details>;
}

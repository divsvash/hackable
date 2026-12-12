'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {readBrowser} from './browser.mjs';
import {readDevice,readGraphics} from './device.mjs';
import {canvasSample,audioSample} from './fingerprint.mjs';
import {readConnection} from './connection.mjs';
import {localCandidates} from './rtc.mjs';
import {lookupAddress} from './lookup.mjs';
import {buildReadings} from './readings.mjs';
import Phishing from './Phishing';
import Plug from './Plug';

const AUTO_MS=9000;

function Sun(){return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>}
function Moon(){return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg>}

export default function Page(){
 const [light,setLight]=useState(false);
 const [phase,setPhase]=useState('idle');
 const [shown,setShown]=useState(0);
 const [auto,setAuto]=useState(false);
 const [panel,setPanel]=useState(null);

 const [browser,setBrowser]=useState(null);
 const [device,setDevice]=useState(null);
 const [graphics,setGraphics]=useState(null);
 const [canvas,setCanvas]=useState(null);
 const [audio,setAudio]=useState(null);
 const [rtc,setRtc]=useState(null);
 const [connection,setConnection]=useState(null);
 const [ip,setIp]=useState({status:'idle',data:null});

 useEffect(()=>{
  setDevice(readDevice(navigator));
  setGraphics(readGraphics(document));
 },[]);
 useEffect(()=>{
  const update=()=>setBrowser(readBrowser({nav:navigator,screen:window.screen,ratio:()=>window.devicePixelRatio,timeZone:()=>Intl.DateTimeFormat().resolvedOptions().timeZone}));
  update();
  window.addEventListener('resize',update);
  window.addEventListener('languagechange',update);
  return ()=>{window.removeEventListener('resize',update);window.removeEventListener('languagechange',update)};
 },[]);
 useEffect(()=>{
  const update=()=>setConnection(readConnection(navigator,location,window.isSecureContext));
  update();
  const net=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  net?.addEventListener?.('change',update);
  return ()=>net?.removeEventListener?.('change',update);
 },[]);
 useEffect(()=>{
  let active=true;
  canvasSample(document,window.crypto?.subtle).then(x=>{if(active)setCanvas(x)});
  audioSample(window.OfflineAudioContext||window.webkitOfflineAudioContext,window.crypto?.subtle).then(x=>{if(active)setAudio(x)});
  const controller=new AbortController();
  localCandidates(window.RTCPeerConnection,{signal:controller.signal}).then(x=>{if(active)setRtc(x)});
  return ()=>{active=false;controller.abort()};
 },[]);
 useEffect(()=>{setLight(document.documentElement.dataset.theme==='light')},[]);
 function toggle(){const next=!light;setLight(next);document.documentElement.dataset.theme=next?'light':'dark';try{sessionStorage.setItem('hackable-theme',next?'light':'dark')}catch{}}

 const rows=useMemo(()=>buildReadings({browser,device,graphics,canvas,audio,rtc,connection,ip}),[browser,device,graphics,canvas,audio,rtc,connection,ip]);
 const done=phase==='done';

 function next(){
  setShown(count=>{
   const value=Math.min(rows.length,count+1);
   if(value>=rows.length)setPhase('done');
   return value;
  });
 }
 function start(){setShown(1);setPhase(rows.length===1?'done':'reading')}
 useEffect(()=>{
  if(!auto||phase!=='reading')return;
  const timer=setTimeout(()=>next(),AUTO_MS);
  return ()=>clearTimeout(timer);
 },[auto,phase,shown,rows.length]);

 async function runLookup(){
  if(ip.status==='loading'||ip.status==='ready')return;
  setIp({status:'loading',data:null});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try{setIp({status:'ready',data:await lookupAddress({signal:controller.signal})})}
  catch{setIp({status:'error',data:null})}
  finally{clearTimeout(timer)}
 }

 const current=shown>0?rows[shown-1]:null;

 return <div className={`page ${shown>0?'started':''}`}>
  <header><a href="#main" className="brand" aria-label="divs, skip to the readings">divs.</a>
   <button type="button" className="theme-switch" role="switch" aria-checked={light} aria-label="Light theme" onClick={toggle}><span className="switch-label">{light?'light':'dark'}</span><span className="switch-track"><span className="switch-thumb"/><span className="switch-icon"><Moon/></span><span className="switch-icon"><Sun/></span></span></button>
  </header>
  <main id="main">
   <p className="eyebrow">On the things we give away</p>
   <h1>How <i>hackable</i>{" "}<br/>are you?</h1>

   {phase==='idle'&&<div className="intro">
    <p className="lede">Eleven things this page can read about you, one at a time, as slow as you like. Nothing to type, nothing to install.</p>
    <button type="button" className="start" onClick={start}>start reading me</button>
    <p className="fine">No score at the end. One reading asks a stranger for your IP, and only if you tap it.</p>
   </div>}

   {shown>0&&<>
    <ol className="readings" aria-label="What this page can read">
     {rows.slice(0,shown).map((row,index)=><li key={row.id} className={`reading${row.optional?' optional':''}`}>
      <p className="r-label">{row.label}</p>
      <p className="r-value">{row.value}</p>
      {row.detail&&<p className="r-detail">{row.detail}</p>}
      {row.id==='ip'&&ip.status!=='ready'&&<button type="button" className="inline-action" onClick={runLookup} disabled={ip.status==='loading'}>{ip.status==='loading'?'asking ipapi.co…':'look it up'}</button>}
      <p className="r-how"><span>how we got this</span>{row.how}</p>
     </li>)}
    </ol>
    <p className="sr-only" role="status" aria-live="polite">{current?`${shown} of ${rows.length}: ${current.label}`:''}</p>
   </>}

   {phase==='reading'&&<div className="controls">
    <button type="button" className="next" onClick={next}>next<span>{shown} of {rows.length}</span></button>
    <button type="button" className="auto-toggle" aria-pressed={auto} onClick={()=>setAuto(x=>!x)}>{auto?'auto · on':'auto · off'}</button>
    <button type="button" className="rest" onClick={()=>{setShown(rows.length);setPhase('done')}}>show the rest</button>
   </div>}

   {done&&<div className="after">
    <p className="after-lede">Eleven readings. You clicked once.</p>
    <p>No password, no login, no file. A page you opened a minute ago can start a file on you, and it does not need your permission to do it.</p>
    <p>What it does not have is your name. What it has is a browser that looks familiar and an address to send a reply to. <em>Recognisable is not the same as broken into.</em></p>
    <p className="no-score">There is no score here. A number would tell you how you did. This is not a quiz, and I am not marking it.</p>
    <div className="options">
     <button type="button" aria-expanded={panel==='phishing'} onClick={()=>setPanel(panel==='phishing'?null:'phishing')}>show me how you&apos;d use this</button>
     <button type="button" aria-expanded={panel==='plug'} onClick={()=>setPanel(panel==='plug'?null:'plug')}>what about the wifi and the cable</button>
     <button type="button" aria-expanded={panel==='limits'} onClick={()=>setPanel(panel==='limits'?null:'limits')}>what this page can&apos;t see</button>
    </div>
    {panel==='phishing'&&<Phishing ip={ip}/>}
    {panel==='plug'&&<Plug/>}
    {panel==='limits'&&<section className="panel limits">
     <p>A page reads what the browser hands over. It cannot measure the rest, and I am not going to dress a list of readings up as a clean bill of health.</p>
     <p>Not measured here: the TLS handshake and cipher, a ClientHello fingerprint, whether your DNS resolver leaks, open ports, your router&apos;s settings, whether this device is already compromised. Each of those needs something on the other end of the connection, or control of a network you are on. A static page cannot fake it.</p>
     <p>Where an adblocker eats a sample, you see <em>unavailable</em>. That is a reading too. It means your browser refused, not that there was nothing to find.</p>
     <p className="sources">Background: <a href="https://developer.mozilla.org/en-US/docs/Glossary/Fingerprinting" target="_blank" rel="noreferrer">MDN on fingerprinting</a>.</p>
    </section>}
    <p className="privacy-note">Readings stay in this tab. The one request this page can make is the IP lookup, and only when you tap it: ipapi.co receives your IP and normal request headers, and may log them under its <a href="https://ipapi.co/privacy/" target="_blank" rel="noreferrer">privacy policy</a>. Canvas and audio samples are hashed locally and never sent. Your theme choice lives in this tab&apos;s session storage. Reload and everything resets.</p>
   </div>}
  </main>
  <footer><span>how hackable are you?</span><span>a mirror, not an attack</span></footer>
 </div>
}

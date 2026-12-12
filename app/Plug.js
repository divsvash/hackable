'use client';
import {useState} from 'react';
import {habits,habitResponse} from './habits.mjs';

function Choice({kind}){
 const [value,setValue]=useState('unknown');
 const h=habits[kind];
 return <div className="choice">
  <label htmlFor={`habit-${kind}`}>{h.label}</label>
  <select id={`habit-${kind}`} value={value} onChange={event=>setValue(event.target.value)}>
   {h.options.map(([id,label])=><option key={id} value={id}>{label}</option>)}
  </select>
  <p className="choice-note">Optional. Stays on this page.</p>
  <p className="choice-response" aria-live="polite">{habitResponse(kind,value)}</p>
 </div>
}

export default function Plug(){
 return <section className="panel plug">
  <p>Reading a page has a ceiling. The other way in is you, in a hurry, on hardware you did not choose.</p>
  <p className="aside">I cannot see your cable, your saved networks or the drive on your desk. Answer or don&apos;t; the advice is the same either way.</p>
  <Choice kind="wifi"/>
  <p>Being on the same Wi-Fi does not hand me the contents of properly protected HTTPS. A fake network can still put a login page in front of you. <em>A padlock protects a connection, not the intentions of the page.</em></p>
  <Choice kind="charging"/>
  <p>Not every public socket steals data. That it is possible is not evidence that this one is hostile. <a href="https://www.cisa.gov/news-events/news/applying-secure-design-thinking-events-news" target="_blank" rel="noreferrer">CISA made that point in 2023</a> about juice-jacking claims, and a precaution does not need a horror story.</p>
  <Choice kind="usb"/>
  <p>Unfamiliar hardware does not earn trust by fitting the socket. That is a smaller defence than hiding every detail, and it is the one that works.</p>
  <p className="sources">Practical guidance: <a href="https://www.cisa.gov/resources-tools/training/protect-physical-security-your-digital-devices" target="_blank" rel="noreferrer">CISA on physical security for digital devices</a>.</p>
 </section>
}

'use client';
import {useState} from 'react';
import {lure,lookalikes,languageName} from './phishing.mjs';
import {habits,habitResponse} from './habits.mjs';

export default function Phishing({ip}){
 const [value,setValue]=useState('unknown');
 const ready=ip.status==='ready';
 const draft=lure(ready?{provider:ip.data.provider,area:ip.data.area}:{});
 const rows=lookalikes();
 const lang=typeof Intl!=='undefined'&&Intl.DisplayNames?languageName(navigator.languages?.[0],c=>new Intl.DisplayNames(['en'],{type:'language'}).of(c)):null;
 const message=habits.message;
 return <section className="panel phishing">
  <p>Everything above is reading. This is the writing part, and it is not an exploit. It is a message good enough that you do the work for me.</p>
  <p>First I need a way to reach you. This page has no email and no number, and never asks. I would buy a list, or guess a company&apos;s address format. <em>Cheap and boring.</em></p>
  <p>Here is what I would draft from what this page already has.</p>
  <blockquote className="lure">{draft.text}</blockquote>
  <p className="aside">{draft.personal?<>That sender is your listed provider and that place is the lookup&apos;s guess. Both are estimates, so they are wrong for plenty of people. It barely costs me anything. <em>I only need it to fit a few.</em></>:<>No provider and no area, so I fell back to a generic notice. Less personal, still sendable. A missing reading does not stop this one.</>}{lang&&lang!=='English'?<> Your browser prefers {lang}, so I would write it in that.</>:null}</p>
  <p>Look at what the message does. It names someone you pay, it gives you a deadline, it hands you a link so you don&apos;t stop to think. <em>Nothing in it is technical.</em></p>
  <p>Then the link has to survive a glance. Take <em>google.com</em>.</p>
  <ul className="lookalikes">
   <li><em>{rows[0].shown}</em> swaps the letter l for the digit one. A different, perfectly ordinary name, and it blurs on a phone.</li>
   <li><em>{rows[1].shown}</em> uses Cyrillic o twice. The browser&apos;s own parser reads it as <em>{rows[1].host}</em>, and browsers are built to show mixed-script names in that ugly form, so this one works far less often than it used to.</li>
   <li><em>{rows[2].shown}</em> never touches the real google.com. The name that counts is the end of the address, <em>{rows[2].owner}</em>. Everything in front of it is a label I get to choose.</li>
  </ul>
  <p>I would not need any of that if you were rushed. So, honestly, how do you usually react?</p>
  <div className="choice">
   <label htmlFor="habit-message">{message.label}</label>
   <select id="habit-message" value={value} onChange={event=>setValue(event.target.value)}>
    {message.options.map(([id,label])=><option key={id} value={id}>{label}</option>)}
   </select>
   <p className="choice-note">Optional. Stays on this page.</p>
   <p className="choice-response" aria-live="polite">{habitResponse('message',value)}</p>
  </div>
  <p>What beats me is not spotting the fake. It is <em>not letting the message pick the route.</em> Open the app, or type the address yourself. If the account really has a problem, it will say so there.</p>
  <p>A passkey is worse news for me than a strong password. It is tied to the real site&apos;s domain, so a lookalike page has nothing to sign. A password plus a texted code, I can relay through a fake page while you wait.</p>
  <p className="sources">Nothing was sent. That draft was assembled in your browser from readings that never left it. A real campaign needs a domain, hosting and a way past mail filters, and I am not claiming this would reach you. <a href="https://www.cisa.gov/secure-our-world/recognize-and-report-phishing" target="_blank" rel="noreferrer">CISA on recognising and reporting phishing</a>.</p>
 </section>
}

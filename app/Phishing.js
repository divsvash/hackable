'use client';
import {TypedP} from './LiveBlog';
import {Choice} from './Habits';
import {lure, lookalikes, languageName} from './phishing.mjs';
export default function Phishing({lookup,browser}){
 const ready=lookup.status==='ready';
 const draft=lure(ready?{provider:lookup.data.provider,area:lookup.data.area}:{});
 const rows=lookalikes();
 const lang=browser?.languages?.[0]&&typeof Intl!=='undefined'&&Intl.DisplayNames?languageName(browser.languages[0],c=>new Intl.DisplayNames(['en'],{type:'language'}).of(c)):null;
 return <div className="phishing-flow">
  <TypedP>So far I&apos;ve been reading. Now I&apos;d start writing. <em>Phishing</em> isn&apos;t an exploit. It&apos;s a message good enough that you do the work for me.</TypedP>
  <TypedP>First I need a way to reach you: an email address, a phone number. This page has neither and never asks. I&apos;d buy them from a leaked list, scrape them from a profile, or guess a company&apos;s address format. <em>Cheap and boring.</em> Everything above just makes the message sound like it belongs.</TypedP>
  <TypedP>Here&apos;s what I&apos;d draft from what this page has already read about you.</TypedP>
  <TypedP className="lure" aria-label="A sample phishing text, written by this page and sent nowhere">{draft.text}</TypedP>
  <TypedP>{draft.personal?<>The sender is your listed network provider. The place is the lookup&apos;s guess. Both are estimates, so for some of the people I send this to, they&apos;ll be wrong. That barely costs me anything. <em>I only need it to fit a few.</em></>:<>The lookup didn&apos;t give me a provider and an area, so I fell back to a generic notice. Less personal, still sendable. <em>A missing reading doesn&apos;t stop this one.</em></>}{lang&&lang!=='English'?<> Your browser prefers {lang}, so I&apos;d write it in that.</>:null}</TypedP>
  <TypedP>Look at what the message does. It names someone you pay. It gives a deadline. It hands you a link so you don&apos;t stop to think. <em>Nothing in it is technical.</em></TypedP>
  <TypedP>Then the link has to look right at a glance. I&apos;d register a name close to the real one. Take <em>google.com</em>.</TypedP>
  <TypedP className="lookalike"><em>{rows[0].shown}</em> swaps the letter l for the digit one. It&apos;s a different, perfectly ordinary name, and on a phone it blurs.</TypedP>
  <TypedP className="lookalike"><em>{rows[1].shown}</em> uses Cyrillic o twice. The browser&apos;s own parser reads it as <em>{rows[1].host}</em>. Browsers are built to catch mixed-script names and show that ugly form, so this one works far less often than it used to.</TypedP>
  <TypedP className="lookalike"><em>{rows[2].shown}</em> doesn&apos;t touch the real google.com at all. The name that counts is the end of the address, <em>{rows[2].owner}</em>. Everything in front of it is a label I get to choose.</TypedP>
  <TypedP>I wouldn&apos;t need any of that if you&apos;re rushed. So, honestly, <em>how do you usually react?</em></TypedP>
  <Choice kind="message"/>
  <TypedP>What beats me isn&apos;t spotting the fake. It&apos;s <em>not letting the message pick the route.</em> I wouldn&apos;t open the link. I&apos;d open the app, or type the address myself. If the account really has a problem, it will say so there.</TypedP>
  <TypedP>A passkey is worse news for me than a strong password. It&apos;s tied to the real site&apos;s domain, so a lookalike page has nothing to sign. A password plus a texted code, I can relay through a fake page in real time.</TypedP>
  <TypedP className="phishing-limits">What I haven&apos;t done: sent anything. This page can&apos;t send a message, and it built that text in your browser from readings that never left it. A real campaign needs a domain, hosting and a way past mail filters, and I&apos;m not claiming this draft would reach you or fool you. <a href="https://www.cisa.gov/secure-our-world/recognize-and-report-phishing" target="_blank" rel="noreferrer">CISA on recognising and reporting phishing.</a></TypedP>
 </div>
}

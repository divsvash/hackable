import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('npx',['next','start','-p','3100'],{stdio:'ignore'});
async function ready(){for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:3100/');if(r.ok)return;}catch{} await new Promise(r=>setTimeout(r,250));}throw new Error('server did not start')}
await ready();
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
try{
 for(const [width,height,name] of [[390,844,'390'],[360,800,'360'],[1280,900,'desktop']]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:width<500?2:1,isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3100/',{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(15500);
  await page.screenshot({path:`/downloads/hackable-${name}-final.png`,fullPage:false});
  const result=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,controls:document.querySelectorAll('.controls,.next,.auto-toggle,.rest,.inline-action').length,readingCount:document.querySelectorAll('.reading').length,overflow:document.documentElement.scrollWidth>innerWidth,readText:document.querySelector('.r-value')?.textContent,firstReadFull:!!document.querySelector('.r-how')?.textContent,scrollY}));
  console.log(name,JSON.stringify({...result,errors}));
  if(result.overflow||result.controls||errors.length||result.readingCount<1)throw new Error('visual/UI check failed '+name);
  if(width<500){await page.evaluate(()=>scrollTo(0,320)); const before=await page.evaluate(()=>scrollY); await page.waitForTimeout(1200); const after=await page.evaluate(()=>scrollY); console.log(name,'scroll while typing',before,after); if(before!==after)throw new Error('auto-scroll changed viewport');}
  await page.close();
 }
}finally{await browser.close();server.kill()}

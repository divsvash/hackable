import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

const OUT = '/downloads/hackable-rework';
const server = spawn('npx', ['next', 'start', '-p', '3100'], { stdio: 'ignore' });
async function ready() {
  for (let i = 0; i < 80; i++) {
    try { const r = await fetch('http://127.0.0.1:3100/'); if (r.ok) return } catch {}
    await new Promise(r => setTimeout(r, 400));
  }
  throw Error('server did not start');
}
await ready();
const api = await (await fetch('http://127.0.0.1:3100/api/whoami')).json();
console.log('server endpoint:', JSON.stringify(api));

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const report = {};
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-IN', timezoneId: 'Asia/Calcutta' });
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { const u = r.url(); if (!u.startsWith('http://127.0.0.1:3100')) external.push(u) });
  await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/01-landing-desktop.png` });
  assert.equal(external.length, 0, 'page made a network request before any tap');
  assert.equal(await page.locator('.reading').count(), 0);

  await page.getByRole('button', { name: /start reading me/i }).click();
  await page.waitForTimeout(700);
  assert.equal(await page.locator('.reading').count(), 1);
  await page.screenshot({ path: `${OUT}/02-reading-1-ip-optin.png` });

  const styles = await page.evaluate(() => ({ overflow: getComputedStyle(document.documentElement).overflowY, bodyOverflow: getComputedStyle(document.body).overflowY, touchAction: getComputedStyle(document.body).touchAction }));
  report.scrollStyles = styles;
  assert.equal(styles.overflow, 'visible');
  assert.equal(styles.bodyOverflow, 'visible');

  await page.locator('.inline-action').click();
  await page.waitForFunction(() => !document.querySelector('.inline-action')?.disabled, { timeout: 15000 });
  await page.waitForTimeout(1200);
  const ipValue = await page.locator('.reading').first().locator('.r-value').textContent();
  const ipDetail = await page.locator('.reading').first().locator('.r-detail').textContent().catch(() => null);
  report.ip = { ipValue, ipDetail };
  await page.locator('.reading').first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/03-ip-answered.png` });

  for (let i = 0; i < 14; i++) {
    const next = page.locator('.controls .next');
    if (await next.count() === 0) break;
    await next.click();
    await page.waitForTimeout(220);
    if (i === 4) {
      const y0 = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, 700);
      await page.waitForTimeout(300);
      const y1 = await page.evaluate(() => scrollY);
      report.scrollMidway = { y0, y1, scrolledWhilePlaying: y1 > y0 };
      assert.ok(y1 > y0, 'page would not scroll mid-reading');
      await page.screenshot({ path: `${OUT}/04-midway.png`, fullPage: true });
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(200);
    }
  }
  await page.locator('.after').waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/05-end-of-readings.png`, fullPage: true });
  report.readings = await page.locator('.reading').count();

  await page.getByRole('button', { name: /show me how/i }).click();
  await page.waitForTimeout(600);
  await page.locator('.panel.phishing').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/06-phishing-optional.png` });
  report.lure = (await page.locator('.lure').textContent()).slice(0, 80);

  await page.getByRole('button', { name: /wifi and the cable/i }).click();
  await page.waitForTimeout(500);
  await page.locator('.panel.plug').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/07-plug-optional.png` });

  await page.getByRole('button', { name: /can’t see|can't see/i }).click();
  await page.waitForTimeout(400);
  await page.locator('.panel.limits').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/08-limits-optional.png` });

  await page.getByRole('switch').click();
  await page.waitForTimeout(500);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/09-light-theme.png` });
  await page.locator('.readings .reading').nth(3).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/09b-light-readings.png` });
  report.externalRequests = external;
  report.pageErrors = errors;

  // mobile
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-IN', timezoneId: 'Asia/Calcutta' });
  await phone.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' });
  await phone.evaluate(() => document.fonts.ready);
  await phone.screenshot({ path: `${OUT}/10-phone-landing.png` });
  await phone.getByRole('button', { name: /start reading me/i }).click();
  await phone.waitForTimeout(600);
  await phone.locator('.inline-action').click();
  await phone.waitForFunction(() => !document.querySelector('.inline-action')?.disabled, { timeout: 15000 });
  await phone.waitForTimeout(900);
  for (let i = 0; i < 10; i++) {
    const next = phone.locator('.controls .next');
    if (await next.count() === 0) break;
    await next.click();
    await phone.waitForTimeout(180);
  }
  await phone.locator('.after').waitFor();
  await phone.waitForTimeout(400);
  await phone.screenshot({ path: `${OUT}/11-phone-end.png`, fullPage: true });
  report.phoneOverflow = await phone.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  report.phoneControlsVisible = await phone.locator('.controls').count();

  // failure path: every lookup dead
  const dead = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-IN' });
  await dead.route('**/api/whoami', r => r.fulfill({ status: 502, json: { error: 'no address' } }));
  for (const host of ['ipwho.is', 'ipinfo.io', 'ipapi.co', 'api.ipify.org']) await dead.route(`https://${host}/**`, r => r.abort());
  await dead.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' });
  await dead.getByRole('button', { name: /start reading me/i }).click();
  await dead.waitForTimeout(400);
  await dead.locator('.inline-action').click();
  await dead.waitForFunction(() => document.querySelector('.r-value')?.textContent.includes('answer'), { timeout: 30000 });
  await dead.waitForTimeout(300);
  await dead.screenshot({ path: `${OUT}/12-lookup-failure.png` });
  report.failureValue = await dead.locator('.reading').first().locator('.r-value').textContent();

  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  server.kill();
}

#!/usr/bin/env node
// Browser smoke tests for the static site (needs Playwright + Chromium installed).
//   python3 -m http.server 8080        # from the repo root (or serve dist/)
//   BASE=http://localhost:8080/ node tests/smoke.mjs
import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://localhost:8080/';
const PAGES = readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html')).sort();
const WIDTHS = [360, 390, 768, 1024, 1440];
let failures = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; } else { failures++; console.log(`  ✖ ${msg}`); } };
const section = (t) => console.log(`\n▸ ${t}`);
const seamOf = (p) => p.$eval('.stage, .compare', (e) => parseFloat(e.style.getPropertyValue('--seam')));

const browser = await chromium.launch();

// ---------- layout, console errors, missing resources, noindex ----------
section(`Layout at ${WIDTHS.join('/')}px on ${PAGES.length} pages (overflow, errors, failed requests, noindex, one h1)`);
for (const w of WIDTHS) {
  const mobile = w < 760;
  const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 800 : 900 }, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  for (const path of PAGES) {
    const errs = [];
    page.removeAllListeners();
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('requestfailed', (r) => errs.push(`failed: ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE) && !r.url().endsWith('/404.html')) errs.push(`${r.status()}: ${r.url()}`); });
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(overflow <= 1, `${path} @${w}: page scrolls sideways by ${overflow}px`);
    ok(errs.length === 0, `${path} @${w}: ${errs.join(' | ')}`);
    if (w === 1440) {
      ok(await page.$eval('meta[name="robots"]', (m) => m.content) === 'noindex, nofollow', `${path}: preview noindex missing`);
      ok((await page.$$('h1')).length === 1, `${path}: expected one h1`);
      const noAlt = await page.$$eval('img:not([alt])', (i) => i.length);
      ok(noAlt === 0, `${path}: ${noAlt} images without alt`);
    }
  }
  await ctx.close();
}

// ---------- internal links ----------
section('Internal links and #targets resolve');
{
  const page = await browser.newPage();
  const seen = new Set();
  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    const links = await page.$$eval('a[href]', (as) => as.map((a) => a.href).filter((h) => h.startsWith(location.origin)));
    for (const href of links) {
      const url = new URL(href);
      const key = url.pathname + url.hash;
      if (seen.has(key)) continue;
      seen.add(key);
      const res = await page.request.get(url.origin + url.pathname);
      ok(res.ok(), `${path}: link to ${url.pathname} returns ${res.status()}`);
      if (url.hash) {
        const html = await res.text();
        ok(html.includes(`id="${url.hash.slice(1)}"`), `${path}: link target ${key} has no matching id`);
      }
    }
  }
  await page.close();
}

// ---------- hero: intro, pointer follow, keyboard, project switch ----------
section('Hero stage (desktop): intro sweep, keyboard, pointer, project switch');
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4200);
  const settled = await seamOf(page);
  ok(settled > 30 && settled < 80, `intro should settle mid-way, got ${settled}`);
  await page.focus('.stage-range');
  await page.keyboard.press('Home');
  ok(await seamOf(page) === 0, 'Home key moves the seam to the start');
  ok(await page.$$eval('.browser .pin.is-after', (p) => p.length) === 0, 'no pins are "after" at 0%');
  await page.keyboard.press('End');
  ok(await seamOf(page) === 100, 'End key moves the seam to the end');
  ok(await page.$$eval('.browser .pin', (p) => p.every((x) => x.classList.contains('is-after'))), 'every pin is "after" at 100%');
  const r = await page.$eval('.browser .screen', (e) => e.getBoundingClientRect().toJSON());
  await page.mouse.move(r.x + r.width * 0.07, r.y + r.height * 0.3);
  await page.mouse.move(r.x + r.width * 0.09, r.y + r.height * 0.3, { steps: 4 });
  await page.waitForTimeout(900);
  ok(Math.abs(await seamOf(page) - 9) < 3, 'seam follows the pointer');
  // pin 2 sits at x=7 (pointer kept high, clear of the phone): the seam just past it shows its "after" note in the caption, and nothing floats over the screenshot
  const cap = await page.$eval('.stage-readout', (e) => ({ text: e.textContent, after: e.classList.contains('is-after') }));
  ok(cap.after && cap.text.includes('Says what they do'), `caption explains the nearest pin (${cap.text})`);
  ok(await page.$$eval('.browser .pin.is-active', (p) => p.length === 1 && p[0].dataset.i === '1'), 'only the nearest pin is highlighted');
  ok(await page.$$eval('.pin-note', (n) => n.length) === 0, 'no notes are drawn over the screenshots');
  await page.click('.stage-tabs [data-project="pg"]');
  await page.waitForTimeout(1200);
  ok(await page.$eval('.browser .after', (i) => i.currentSrc.includes('pg-desktop')), 'switching project swaps the screenshots');
  ok(await page.$eval('.stage-case', (a) => a.getAttribute('href')) === 'proglide-academy.html', 'case link follows the project');
  ok(await page.$eval('[data-project="pg"]', (b) => b.getAttribute('aria-pressed')) === 'true', 'project button reports pressed');
  await page.close();
}

section('Hero stage (phone): tap, horizontal drag, vertical scroll is not captured');
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4200);
  ok(await page.$eval('.browser', (e) => getComputedStyle(e).pointerEvents) === 'none', 'phones: the desktop frame is only a backdrop and never takes touches');
  ok(await page.$eval('.stage-notes', (e) => getComputedStyle(e).display) !== 'none', 'phones show the list of changes');
  await page.$eval('.phone', (e) => e.scrollIntoView({ block: 'center' }));
  ok(await page.$eval('.phone .screen', (e) => { const r = e.getBoundingClientRect(); return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.phone'); }), 'phones: the phone sits in front of the desktop frame');
  const r = await page.$eval('.phone .screen', (e) => e.getBoundingClientRect().toJSON());
  await page.touchscreen.tap(r.x + r.width * 0.9, r.y + r.height / 2);
  await page.waitForTimeout(700);
  ok(await seamOf(page) > 80, 'a tap moves the seam to the tap point');
  ok(await page.$eval('.screen', (e) => getComputedStyle(e).touchAction) === 'pan-y', 'screens leave vertical scrolling to the browser');
  await ctx.close();
}

// ---------- menus ----------
section('Services menu (popover) and phone dock');
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + 'work.html');
  await page.click('.nav button.navlink');
  ok(await page.$eval('#svc-menu', (e) => e.matches(':popover-open')), 'Services opens its menu');
  ok(await page.$eval('.nav button.navlink', (e) => e.getAttribute('aria-expanded')) === 'true', 'aria-expanded reflects the open menu');
  await page.keyboard.press('Escape');
  ok(!(await page.$eval('#svc-menu', (e) => e.matches(':popover-open'))), 'Escape closes the menu');
  ok(await page.$eval('.nav a[href="work.html"]', (e) => e.getAttribute('aria-current')) === 'page', 'current page is marked');
  await page.close();
  const ctx = await browser.newContext({ viewport: { width: 375, height: 700 }, isMobile: true, hasTouch: true });
  const m = await ctx.newPage();
  await m.goto(BASE + 'about.html');
  ok(await m.$eval('.dock', (e) => getComputedStyle(e).display) === 'grid', 'dock shows on phones');
  await m.tap('.dock button');
  ok(await m.$eval('#svc-menu', (e) => e.matches(':popover-open')), 'dock Services opens the menu');
  await m.tap('#svc-menu a[href="website-design.html"]');
  await m.waitForURL(/website-design/);
  ok(true, 'menu link navigates');
  await ctx.close();
}

// ---------- case studies ----------
section('Case studies: comparison slider, sticky screens, annotated pins');
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + 'impressive-finishes.html', { waitUntil: 'networkidle' });
  await page.focus('.compare-range');
  await page.keyboard.press('Home');
  ok(await page.$eval('.compare', (e) => parseFloat(e.style.getPropertyValue('--seam'))) === 0, 'comparison slider responds to the keyboard');
  const steps = await page.$$('.story-step');
  await steps[3].scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  ok(await page.$$eval('.story-screen figure', (f) => f.findIndex((x) => x.classList.contains('is-active'))) === 3, 'sticky screen follows the step in view');
  await page.hover('.annotated-list li:nth-child(2)');
  ok(await page.$eval('.annotated-shot .pin:nth-child(2)', (e) => e.classList.contains('is-active')), 'hovering a note highlights its pin');
  await page.close();
}

// ---------- reduced motion ----------
section('Reduced motion: content visible, no intro sweep');
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  ok(await page.$eval('.stage', (e) => getComputedStyle(e).opacity) === '1', 'stage is visible immediately');
  ok(await seamOf(page) === 58, 'seam is placed without animating');
  ok(await page.$eval('.hero h1 .line > span', (e) => getComputedStyle(e).transform) === 'none', 'headline is not offset');
  await ctx.close();
}

section('Without JavaScript: content is never hidden');
{
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BASE);
  ok(await page.$eval('.stage', (e) => getComputedStyle(e).opacity) === '1', 'stage visible without JS');
  ok(await page.$eval('.hero h1 .line > span', (e) => getComputedStyle(e).transform) === 'none', 'headline visible without JS');
  await ctx.close();
}

// ---------- contact form ----------
section('Contact form: validation, intent, honest preview state');
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  let posted = false;
  page.on('request', (r) => { if (r.method() === 'POST') posted = true; });
  await page.goto(BASE + 'contact.html?intent=project');
  ok(await page.$eval('input[value="project"]', (e) => e.checked), '?intent=project preselects the project path');
  ok(await page.$eval('.btn-label', (e) => e.textContent) === 'Send project details', 'button label follows the intent');
  await page.click('button[type="submit"]');
  ok(await page.evaluate(() => document.activeElement.id) === 'f-name', 'focus moves to the first invalid field');
  ok(await page.$eval('#f-email', (e) => e.getAttribute('aria-invalid')) === 'true', 'invalid email is flagged');
  await page.fill('#f-name', 'Test Person');
  await page.fill('#f-email', 'test@example.com');
  await page.fill('#f-website', 'not a url');
  await page.click('button[type="submit"]');
  ok((await page.$eval('#f-website-error', (e) => e.textContent)).length > 0, 'bad website address is explained');
  await page.fill('#f-website', 'example.com');
  await page.click('button[type="submit"]');
  ok((await page.$eval('.form-status', (e) => e.textContent)).includes('nothing was sent'), 'preview mode says nothing was sent');
  ok(!posted, 'preview mode makes no network request');
  await page.close();
}

await browser.close();
console.log(`\n${failures ? '✖' : '✔'} ${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);

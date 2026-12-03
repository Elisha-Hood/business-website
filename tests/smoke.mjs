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
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
let failures = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; } else { failures++; console.log(`  ✖ ${msg}`); } };
const section = (t) => console.log(`\n▸ ${t}`);
const seamOf = (p, sel = '[data-cmp=d]') => p.$eval(sel, (e) => parseFloat(e.style.getPropertyValue('--p')));

// The default launch usually has no WebGL, so most checks run against the CSS fallback for the light;
// a second browser with software WebGL checks the light itself.
const browser = await chromium.launch();
const glBrowser = await chromium.launch({ args: GL });

// ---------- layout, console errors, missing resources, noindex ----------
section(`Layout at ${WIDTHS.join('/')}px on ${PAGES.length} pages (overflow, errors, failed requests, noindex, one h1, alt text)`);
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
    const cramped = await page.$$eval('.top > *', (els) => {
      const rs = els.filter((e) => e.offsetWidth && getComputedStyle(e).position !== 'absolute').map((e) => e.getBoundingClientRect());
      return rs.some((a, i) => rs.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom && b.top < a.bottom));
    });
    ok(!cramped, `${path} @${w}: header items overlap`);
    if (path === 'index.html') {
      // the tilted devices must not cover the intro, the buttons or the project switch
      const covered = await page.evaluate(() => {
        const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const devices = [...document.querySelectorAll('.stage .phone, .stage .laptop')].map((e) => e.getBoundingClientRect());
        return [...document.querySelectorAll('.hero-copy > *, .takes button')].filter((e) => devices.some((d) => hit(d, e.getBoundingClientRect()))).map((e) => e.className || e.tagName);
      });
      ok(covered.length === 0, `home @${w}: the hero devices cover ${covered.join(', ')}`);
    }
    if (w === 1440) {
      ok(await page.$eval('meta[name="robots"]', (m) => m.content) === 'noindex, nofollow', `${path}: preview noindex missing`);
      ok((await page.$$('h1')).length === 1, `${path}: expected one h1`);
      const noAlt = await page.$$eval('img:not([alt])', (i) => i.length);
      ok(noAlt === 0, `${path}: ${noAlt} images without alt`);
      ok(await page.$eval('canvas.silk', (c) => c.getAttribute('aria-hidden')) === 'true', `${path}: the light canvas is hidden from assistive tech`);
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

// ---------- the light ----------
section('The light: WebGL on, CSS fallback when the GPU context is lost');
{
  const page = await glBrowser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const on = await page.evaluate(() => !document.documentElement.classList.contains('no-silk'));
  ok(on, 'WebGL light runs when available');
  ok(await page.$eval('canvas.silk', (c) => c.width > 0 && c.width < innerWidth), 'light renders below native resolution');
  await page.evaluate(() => { const gl = document.querySelector('canvas.silk').getContext('webgl'); gl.getExtension('WEBGL_lose_context').loseContext(); });
  await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.documentElement.classList.contains('no-silk')), 'losing the GPU context switches to the CSS light');
  ok(errs.length === 0, `no errors around context loss: ${errs.join(' | ')}`);
  await page.close();
  const fb = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await fb.goto(BASE, { waitUntil: 'networkidle' });
  const hasGL = await fb.evaluate(() => !!document.createElement('canvas').getContext('webgl'));
  if (!hasGL) ok(await fb.evaluate(() => document.documentElement.classList.contains('no-silk')), 'without WebGL the page uses the CSS light');
  await fb.close();
}

// ---------- hero ----------
section('Hero stage (desktop): sweep, keyboard, pins, drag, project switch');
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  ok(await page.$eval('.hero-title', (e) => getComputedStyle(e).opacity) === '1', 'headline is visible from the first frame');
  await page.waitForTimeout(4200);
  const settled = await seamOf(page);
  ok(settled > 30 && settled < 80, `opening sweep settles mid-way, got ${settled}`);
  await page.focus('#seam');
  await page.keyboard.press('Home');
  ok(await seamOf(page) === 0, 'Home key shows all of the new site');
  ok(await page.$$eval('[data-pins] li', (p) => p.length === 3 && p.every((x) => x.classList.contains('is-after'))), 'every pin reads "after" at 0%');
  ok(await page.$$eval('[data-readout] li.is-after', (p) => p.length) === 3, 'the readout under the stage follows the pins');
  await page.keyboard.press('End');
  ok(await seamOf(page) === 100, 'End key shows all of the old site');
  ok(await page.$$eval('[data-pins] li.is-after', (p) => p.length) === 0, 'no pin reads "after" at 100%');
  ok(await seamOf(page, '[data-cmp=m]') === 100, 'the phone follows the laptop');
  const r = await page.$eval('[data-cmp=d]', (e) => e.getBoundingClientRect().toJSON());
  await page.mouse.move(r.x + r.width * 0.8, r.y + r.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width * 0.3, r.y + r.height * 0.3, { steps: 6 });
  await page.mouse.up();
  ok(Math.abs(await seamOf(page) - 30) < 4, 'dragging moves the seam');
  await page.click('.takes [data-project="pg"]');
  await page.waitForTimeout(1400);
  ok(await page.$eval('[data-img=after-d]', (i) => i.currentSrc.includes('pg-desktop')), 'switching project swaps the screenshots');
  ok(await page.$eval('[data-case]', (a) => a.getAttribute('href')) === 'proglide-academy.html', 'story link follows the project');
  ok(await page.$eval('[data-project="pg"]', (b) => b.getAttribute('aria-pressed')) === 'true', 'project button reports pressed');
  ok((await page.$eval('[data-readout]', (e) => e.textContent)).includes('viewfinder'), 'readout lists the new project’s changes');
  ok((await page.$eval('[data-range-label]', (e) => e.textContent)).includes('sketch'), 'slider label describes the new comparison');
  await page.close();
}

section('Hero stage (phone): tap, sideways drag only, vertical scroll left to the browser');
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4200);
  ok(await page.$eval('.cmp', (e) => getComputedStyle(e).touchAction) === 'pan-y', 'screens leave vertical scrolling to the browser');
  await page.$eval('[data-stage]', (e) => e.scrollIntoView({ block: 'center' }));
  const r = await page.$eval('[data-cmp=d]', (e) => e.getBoundingClientRect().toJSON());
  await page.touchscreen.tap(r.x + r.width * 0.85, r.y + r.height * 0.3);
  await page.waitForTimeout(700);
  ok(await seamOf(page) > 75, 'a tap moves the seam to the tap point');
  ok(await page.$eval('[data-readout]', (e) => getComputedStyle(e).display) !== 'none', 'phones show the list of changes');
  const box = await page.$eval('.stage', (e) => e.getBoundingClientRect().toJSON());
  ok(box.width > 300, `the stage has real width on phones (${box.width}px)`);
  await ctx.close();
}

// ---------- chapters ----------
section('Work chapters: stepping, chapter list, project switch');
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  ok(await page.$eval('[data-count]', (e) => e.textContent) === '1 of 5', 'starts on the first chapter');
  await page.click('[data-step="1"]');
  await page.waitForTimeout(300);
  ok(await page.$eval('[data-count]', (e) => e.textContent) === '2 of 5', 'next steps forward');
  ok(await page.$eval('[data-ch="1"]', (e) => e.getAttribute('aria-pressed')) === 'true', 'chapter list follows');
  await page.click('[data-step="-1"]'); await page.click('[data-step="-1"]');
  await page.waitForTimeout(300);
  ok(await page.$eval('[data-count]', (e) => e.textContent) === '5 of 5', 'previous wraps round');
  await page.click('[data-reel-project="pg"]');
  await page.waitForTimeout(300);
  ok(await page.$eval('[data-reel-case]', (a) => a.getAttribute('href')) === 'proglide-academy.html', 'story link follows the project');
  ok((await page.$eval('[data-plate-cap]', (e) => e.textContent)).includes('drone'), 'caption describes the new project');
  await page.close();
}

// ---------- menus ----------
section('Services menu (popover) and the phone menu');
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
  ok(!(await m.isVisible('.nav-list a[href="work.html"]')), 'phone menu starts closed');
  await m.tap('.menu-btn');
  ok(await m.$eval('.menu-btn', (e) => e.getAttribute('aria-expanded')) === 'true', 'menu button reports open');
  ok(await m.isVisible('#svc-menu a[href="website-design.html"]'), 'services are listed inside the phone menu');
  await m.keyboard.press('Escape');
  ok(await m.$eval('.menu-btn', (e) => e.getAttribute('aria-expanded')) === 'false', 'Escape closes the phone menu');
  await m.tap('.menu-btn');
  await m.tap('#svc-menu a[href="website-design.html"]');
  await m.waitForURL(/website-design/);
  ok(true, 'menu link navigates');
  await ctx.close();
}

// ---------- case studies ----------
section('Case studies: comparison slider, chapters');
for (const path of ['impressive-finishes.html', 'proglide-academy.html']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.focus('.cmp-wide .cmp-range');
  await page.keyboard.press('Home');
  ok(await seamOf(page, '.cmp-wide') === 0, `${path}: comparison slider responds to the keyboard`);
  ok(/ of \d/.test(await page.$eval('[data-count]', (e) => e.textContent)), `${path}: chapters render`);
  ok(await page.$$eval('[data-reel-project]', (b) => b.length) === 0, `${path}: chapters stay on this project`);
  await page.close();
}

// ---------- motion ----------
section('Pause motion: toggles, persists, and reduced motion is honoured');
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.click('.top [data-motion]');
  ok(await page.evaluate(() => document.documentElement.classList.contains('still')), 'the header button pauses motion');
  ok(await page.$eval('.top [data-motion]', (b) => b.getAttribute('aria-pressed')) === 'true', 'it reports pressed');
  await page.goto(BASE + 'work.html');
  ok(await page.evaluate(() => document.documentElement.classList.contains('still')), 'the choice carries to the next page');
  ok(await page.$eval('.foot [data-motion-text]', (b) => b.textContent) === 'Play motion', 'the footer control agrees');
  await page.click('.foot [data-motion-text]');
  ok(!(await page.evaluate(() => document.documentElement.classList.contains('still'))), 'the footer control resumes motion');
  await page.close();

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const rm = await ctx.newPage();
  await rm.goto(BASE, { waitUntil: 'networkidle' });
  await rm.waitForTimeout(400);
  ok(await rm.evaluate(() => document.documentElement.classList.contains('still')), 'reduced motion starts still');
  ok(await seamOf(rm) === 58, 'seam is placed without animating');
  ok(await rm.$eval('.hero-title .ln > span', (e) => getComputedStyle(e).translate) === 'none', 'headline is not offset');
  ok(await rm.$eval('#work-title', (e) => getComputedStyle(e).opacity) === '1', 'section headings are visible without scrolling to them');
  await ctx.close();
}

section('Without JavaScript: content is never hidden');
{
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BASE);
  ok(await page.$eval('.stage', (e) => getComputedStyle(e).opacity) === '1', 'stage visible without JS');
  ok(await page.$eval('.hero-title .ln > span', (e) => getComputedStyle(e).translate) === 'none', 'headline visible without JS');
  ok(await page.$eval('#work-title', (e) => getComputedStyle(e).opacity) === '1', 'headings visible without JS');
  ok(await page.isVisible('.reel-nojs'), 'the work section links to both stories without JS');
  await page.goto(BASE + 'impressive-finishes.html');
  ok(await page.isVisible('.reel-nojs'), 'case study chapters are listed without JS');
  await ctx.close();
}

// ---------- contact form ----------
section('Contact form: validation, intent, review hand-off, honest preview state');
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  let posted = false;
  page.on('request', (r) => { if (r.method() === 'POST') posted = true; });
  await page.goto(BASE);
  await page.fill('#ask-site', 'example.com');
  await page.click('.ask button[type="submit"]');
  await page.waitForURL(/contact\.html/);
  ok(await page.$eval('#f-website', (e) => e.value) === 'example.com', 'the review field hands the address to the contact form');
  ok(await page.$eval('input[value="review"]', (e) => e.checked), 'and chooses the review path');
  await page.goto(BASE + 'contact.html?intent=project');
  ok(await page.$eval('input[value="project"]', (e) => e.checked), '?intent=project preselects the project path');
  ok(await page.$eval('.btn-label', (e) => e.textContent) === 'Send project details', 'button label follows the intent');
  await page.click('#contact-form button[type="submit"]');
  ok(await page.evaluate(() => document.activeElement.id) === 'f-name', 'focus moves to the first invalid field');
  ok(await page.$eval('#f-email', (e) => e.getAttribute('aria-invalid')) === 'true', 'invalid email is flagged');
  await page.fill('#f-name', 'Test Person');
  await page.fill('#f-email', 'test@example.com');
  await page.fill('#f-website', 'not a url');
  await page.click('#contact-form button[type="submit"]');
  ok((await page.$eval('#f-website-error', (e) => e.textContent)).length > 0, 'bad website address is explained');
  await page.fill('#f-website', 'example.com');
  await page.click('#contact-form button[type="submit"]');
  ok((await page.$eval('.form-status', (e) => e.textContent)).includes('nothing was sent'), 'preview mode says nothing was sent');
  ok(!posted, 'preview mode makes no network request');
  await page.close();
}

await browser.close();
await glBrowser.close();
console.log(`\n${failures ? '✖' : '✔'} ${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);

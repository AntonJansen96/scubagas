// Run from the repository root with Chrome installed:
// deno run -A --no-lock tests/regression.js
// Pass a Git revision to also compare screenshots and outputs against that version.
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import pixelmatch from 'npm:pixelmatch@7.1.0';
import { PNG } from 'npm:pngjs@7.0.0';
import { chromium } from 'npm:playwright-core@1.56.1';

const revision = Deno.args[0];
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] });

async function run(reference) {
  const page = await browser.newPage();
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = '* { transition: none !important; }';
    document.head.append(style);
  }));
  const errors = [];
  const snapshots = new Map();
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  // Serve static assets in memory, without a running development server.
  const assets = new Map();
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname.endsWith('/') ? url.pathname.slice(1) + 'index.html' : url.pathname.slice(1);
    if (url.origin !== 'http://localhost' || path === 'favicon.ico') return route.abort();
    if (!assets.has(path)) {
      if (reference) {
        const file = await new Deno.Command('git', { args: ['show', revision + ':' + path] }).output();
        assert(file.success, path);
        assets.set(path, file.stdout);
      } else {
        assets.set(path, await Deno.readFile(path));
      }
    }
    const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', md: 'text/plain', wasm: 'application/wasm' };
    await route.fulfill({ body: Buffer.from(assets.get(path)), contentType: types[path.split('.').pop()] || 'application/octet-stream' });
  });

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    const snapshot = async name => {
      if (revision) snapshots.set(width + '-' + name, await capture(page));
    };
    await checkDashboard(page, width, snapshot);
  }
  await checkNavigation(page);
  await checkInvalidInputs(page);
  await checkResponsiveLayout(page);
  if (!reference) await checkCoolPropPreload(page);
  assert.deepEqual(errors, []);
  await page.close();
  return snapshots;
}

const viewports = [[390, 844], [1280, 720], [320, 568], [1050, 768], [1051, 768], [1920, 1080]];

async function capture(page) {
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const output = await page.evaluate(() => ({
    hash: location.hash,
    layout: [...document.querySelectorAll('header, .presets, .settings, .calculator, .result, .number-field, dialog[open], #depth-chart-plot, .site-footer')].map(element => element.getBoundingClientRect().toJSON()),
    values: [...document.querySelectorAll('input')].map(input => [input.value, input.checked, input.disabled]),
    results: [...document.querySelectorAll('output, #message, #envelope-limit, .depth-chart-legend')].map(el => el.textContent),
  }));
  const screenshot = await page.screenshot({ animations: 'disabled', fullPage: true });
  return { output, screenshot };
}

async function checkDashboard(page, width, snapshot) {
  const mobile = width <= 1050;
  await page.goto('http://localhost/?width=' + width);
  assert.equal(await page.textContent('#maximum'), '56.6 m');
  assert.equal(await page.textContent('#safe-envelope'), '0.0 – 30.0 m');
  await snapshot('air');
  if (mobile) {
    await page.click('.mobile-site-info');
    await page.click('[aria-controls="about-dialog"]');
    await page.click('#about-dialog .close-button');
    await page.click('#mobile-site-dialog .close-button');
  }
  await page.click('[data-oxygen="50"]');
  assert.equal(await page.textContent('#deco-maximum'), '22.0 mdeco');
  await snapshot('deco');
  await page.click('[data-oxygen="18"][data-helium="45"]');
  assert.equal(await page.inputValue('#nitrogen'), '37');
  await snapshot('trimix');
  if (width !== 390 && width !== 1280) return;

  await checkCharts(page, snapshot);
  await checkControls(page, mobile, snapshot);
}

async function checkCharts(page, snapshot) {
  for (const selector of ['[data-chart-result="minimum"]', '[data-chart-result="maximum"]',
    '[data-depth-chart="narcosis"]', '[data-depth-chart="density"]', '[data-depth-chart="envelope"]',
    '[data-depth-chart="dalton"]:visible']) {
    await page.click(selector);
    await page.waitForSelector('#depth-chart-information p');
    await page.locator('#depth-chart-slider').press('Home');
    assert.equal(await page.textContent('#depth-chart-depth'), '0 m');
    await page.locator('#depth-chart-slider').press('ArrowRight');
    await snapshot(selector);
    await page.click('#depth-chart-dialog .close-button');
  }
}

async function checkControls(page, mobile, snapshot) {
  await page.click('[data-info="Oxygen"]');
  await page.waitForSelector('#information-content p');
  await snapshot('oxygen');
  await page.keyboard.press('Escape');
  if (mobile) {
    await page.click('.mixture-bar-button');
    await page.locator('[data-mixture-gas="oxygen"] input').press('ArrowUp');
    assert.equal(await page.inputValue('#oxygen'), '19');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#oxygen').value === '18');
    await page.click('#oxygen');
    await page.fill('#number-slider-value', '19.5');
    await page.click('#number-slider-form button');
  } else {
    await page.fill('#oxygen', '19,5');
    await page.press('#oxygen', 'Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), '');
  }
  assert.equal(await page.inputValue('#nitrogen'), '35.5');
  if (mobile) await page.click('.mobile-settings-button');
  await page.check('#hydrogen-toggle');
  await snapshot('settings');
  await page.click('#open-parameters');
  await snapshot('parameters');
  await page.fill('#parameter-gas-temperature', '20');
  await page.click('#parameters-form .parameter-apply');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.equal(await page.inputValue('#hydrogen'), '38');
  await page.waitForURL(/gasTemperature=20/);
  await snapshot('hydrogen');
  if (mobile) {
    await page.click('#hydrogen');
    await page.fill('#number-slider-value', '40');
    await page.click('#number-slider-form button');
    assert.equal(await page.inputValue('#helium'), '57');
    await page.click('#hydrogen');
    await page.fill('#number-slider-value', '38');
    await page.click('#number-slider-form button');
  } else {
    await page.click('[aria-label="Increase hydrogen"]');
    assert.equal(await page.inputValue('#helium'), '58');
    await page.click('[aria-label="Decrease hydrogen"]');
  }
  await page.reload();
  assert.equal(await page.inputValue('#helium'), '59');
  await page.click('label:has([value="imperial"])');
  await page.click('label:has([value="fraction"])');
  assert.equal(await page.inputValue('#max-end'), '100');
  assert.equal(await page.inputValue('#oxygen'), '0.03');
  await snapshot('imperial');
  await page.click('h1 a');
  await page.waitForURL('**/#units=imperial');
  assert.equal(await page.inputValue('#oxygen'), '21');
  await page.click('label:has([value="metric"])');
  if (mobile) await page.click('.mobile-settings-button');
  await page.click('[data-optimize-mix]:visible');
  await snapshot('optimizer');
  await page.fill('#optimize-depth', '300');
  await page.press('#optimize-depth', 'Enter');
  assert.match(await page.textContent('#optimize-result'), /No mixture/);
  await page.fill('#optimize-depth', '100');
  await page.press('#optimize-depth', 'Enter');
  assert.equal(await page.inputValue('#oxygen'), '12');
  assert.equal(await page.inputValue('#helium'), '74');
  await page.click('h1 a');
  assert.equal(await page.inputValue('#oxygen'), '21');
  assert.equal(await page.inputValue('#nitrogen'), '79');
}

async function checkResponsiveLayout(page) {
  await page.click('[data-chart-result="maximum"]');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const first = width <= 1050 ? '.depth-chart-column' : '#depth-chart-information';
    await page.waitForSelector('.depth-chart-layout > ' + first + ':first-child');
    await page.waitForSelector('#depth-chart-information p');
    assert.equal(await page.locator('#mobile-envelope .safe-envelope').count(), width <= 1050 ? 1 : 0);
  }
}

async function checkNavigation(page) {
  async function checkMobileToolbar(width) {
    if (width > 1050) return;
    const sizes = await page.locator('.toolbar .units').evaluateAll(groups => groups.map(group => ({
      width: group.getBoundingClientRect().width,
      buttons: [...group.querySelectorAll('a, label span')].map(button => ({
        text: button.textContent,
        width: button.getBoundingClientRect().width,
        height: button.getBoundingClientRect().height,
        fontSize: getComputedStyle(button).fontSize,
        scrollWidth: button.scrollWidth,
        fits: button.scrollWidth <= button.clientWidth,
      })),
    })));
    assert.equal(sizes[0].width, sizes[1].width);
    for (const button of sizes.flatMap(group => group.buttons)) {
      assert.equal(button.width, sizes[0].buttons[0].width);
      assert.equal(button.height, sizes[0].buttons[0].height);
      assert.equal(button.fontSize, width <= 360 ? '11px' : '13px');
      assert(button.fits, `Toolbar button text fits at ${width}px: ${JSON.stringify(button)}`);
    }
  }
  for (const width of [320, 390, 1051, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('http://localhost/');
    assert.equal(await page.locator('.page-navigation [aria-current="page"]').textContent(), 'Gas calculator');
    assert.equal(await page.locator('#helium').isEnabled(), true);
    assert.equal(await page.evaluate(() => location.hash), '');
    await checkMobileToolbar(width);
    assert.equal(await page.isVisible('.blend-mix-button'), width > 1050);
    assert.equal(await page.isVisible('.mobile-blend-mix-button'), width <= 1050);
    if (width <= 1050) {
      const card = await page.locator('.results .result').nth(2).boundingBox();
      const blend = await page.locator('.mobile-blend-mix-button').boundingBox();
      assert.equal(blend.x, card.x);
      assert(Math.abs(blend.width - card.width) < 1);
      assert(blend.y >= card.y + card.height);
    }
    if (width > 1050) {
      const layout = await page.evaluate(() => {
        const blend = document.querySelector('.blend-mix-button');
        const optimize = document.querySelector('.desktop-only-optimize');
        const rect = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
        const before = rect('.tank');
        const button = rect('.blend-mix-button');
        const optimizer = rect('.desktop-only-optimize');
        const units = rect('.control-heading .units');
        const color = getComputedStyle(blend).backgroundColor;
        const resultColor = getComputedStyle(document.querySelector('.result')).backgroundColor;
        const sameFont = getComputedStyle(blend).font === getComputedStyle(optimize).font;
        blend.style.display = 'none';
        const after = rect('.tank');
        blend.style.removeProperty('display');
        return { before, after, button, optimizer, units, color, resultColor, sameFont };
      });
      assert.deepEqual(layout.before, layout.after);
      assert.equal(layout.button.width, 110);
      assert.equal(layout.button.height, 34);
      assert.equal(layout.button.width, layout.optimizer.width);
      assert.equal(layout.button.height, layout.optimizer.height);
      assert.equal(layout.color, layout.resultColor);
      assert(layout.sameFont);
      assert.equal(layout.button.top, layout.optimizer.top);
      assert.equal(layout.button.bottom, layout.optimizer.bottom);
      assert.equal(layout.button.top + layout.button.height / 2, layout.units.top + layout.units.height / 2);
      assert(layout.button.bottom <= layout.before.top);
    }
    await page.click(width > 1050 ? '.blend-mix-button' : '.mobile-blend-mix-button');
    await page.waitForURL('**/blending/');
    assert.equal(await page.locator('.page-navigation [aria-current="page"]').textContent(), 'Gas blender');
    await checkMobileToolbar(width);
    await page.click('.page-navigation a[href="/"]');
    await page.waitForURL('http://localhost/');
    assert.equal(await page.textContent('#safe-envelope'), '0.0 – 30.0 m');
  }
  await page.goto('http://localhost/#mode=technical&oxygen=18&helium=45');
  assert.equal(await page.inputValue('#helium'), '45');
  assert.equal(await page.inputValue('#oxygen'), '18');
  assert.equal(await page.evaluate(() => location.hash), '#oxygen=18&helium=45');
}

async function checkInvalidInputs(page) {
  await page.goto('http://localhost/?edge');
  await page.fill('#oxygen', '70');
  await page.fill('#helium', '31');
  assert.equal(await page.inputValue('#nitrogen'), '');
  assert.equal(await page.textContent('#safe-envelope'), '—');
  await page.fill('#helium', '30');
  assert.equal(await page.textContent('#narcosis-maximum'), 'No limit');
  await page.fill('#oxygen', '0');
  assert.equal(await page.textContent('#maximum'), '—');
  await page.fill('#oxygen', '20.56');
  assert.equal(await page.inputValue('#oxygen'), '20.6');
  await page.press('#oxygen', 'ArrowUp');
  assert.equal(await page.inputValue('#oxygen'), '21.6');
  await page.fill('#max-end', '35');
  await page.waitForURL(/end=35/);
  await page.fill('#max-end', '30');
  await page.waitForFunction(() => !location.hash.includes('end='));
  await page.click('#open-parameters');
  await page.fill('#parameter-max-ppo2', '1.8');
  await page.click('#parameters-form .parameter-apply');
  assert(await page.isVisible('#parameters-dialog'));
  await page.click('#parameters-form .parameter-reset');
  await page.click('#parameters-form .parameter-apply');
  assert(!await page.isVisible('#parameters-dialog'));
}

async function checkCoolPropPreload(page) {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.coolPropPreload = { workers: 0, ready: false, documentState: null };
    window.Worker = class extends NativeWorker {
      constructor(url, options) {
        super(url, options);
        window.coolPropPreload.workers++;
        this.addEventListener('message', ({ data }) => {
          if (data.type === 'ready') window.coolPropPreload.ready = true;
        });
      }
      postMessage(data, ...args) {
        if (data.type === 'preload') window.coolPropPreload.documentState = document.readyState;
        return super.postMessage(data, ...args);
      }
    };
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost/?coolprop-preload');
  await page.waitForFunction(() => window.coolPropPreload.ready, undefined, { timeout: 20000 });
  assert.equal(await page.evaluate(() => window.coolPropPreload.documentState), 'complete');
  assert(await page.isHidden('#coolprop-preview'));
  assert.equal(await page.textContent('#safe-envelope'), '0.0 – 30.0 m');

  async function optimizeAt(depth, mobile = false) {
    if (mobile) await page.click('.mobile-settings-button');
    await page.click('[data-optimize-mix]:visible');
    await page.fill('#optimize-depth', String(depth));
    await page.click('#optimize-form .parameter-apply');
    await page.waitForFunction(() => !document.querySelector('#optimize-dialog').open
      || !document.querySelector('#optimize-form .parameter-apply').disabled, undefined, { timeout: 30000 });
  }

  // This density limit separates the ideal and HEOS whole-percent optima at 80 m.
  await page.fill('#max-gas-density', '5.15');
  await optimizeAt(80);
  assert.equal(await page.inputValue('#oxygen'), '15');
  assert.equal(await page.inputValue('#helium'), '66');

  await page.click('#open-parameters');
  await page.click('label:has([name="gasModel"][value="coolprop"])');
  await page.click('#parameters-form .parameter-apply');
  await page.waitForSelector('#coolprop-preview a');
  assert.match(await page.textContent('#density-maximum'), /^\d+\.\d m$/);
  await optimizeAt(80);
  assert(await page.isHidden('#optimize-dialog'));
  assert.equal(await page.inputValue('#oxygen'), '15');
  assert.equal(await page.inputValue('#helium'), '65');
  assert.equal(await page.inputValue('#hydrogen'), '0');
  await page.waitForSelector('#coolprop-preview a');
  assert.match(await page.textContent('#coolprop-preview'), /CoolProp 8\.2\.0 HEOS/);
  assert(await page.evaluate(() => calculationState.densityDepth >= 80
    && calculationState.narcosisDepth >= 80 && calculationState.depths.maximum >= 83
    && calculationState.realGasResult.backend === 'HEOS'));
  await page.fill('#helium', '64');
  await page.waitForSelector('#coolprop-preview a');
  assert(await page.evaluate(() => calculationState.densityDepth < 80));

  await page.setViewportSize({ width: 390, height: 844 });
  await optimizeAt(80, true);
  assert(await page.isHidden('#optimize-dialog'));
  assert.equal(await page.inputValue('#helium'), '65');
  await page.waitForSelector('#coolprop-preview a');
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.fill('#max-gas-density', '5.2');
  await optimizeAt(300);
  assert(await page.isHidden('#optimize-dialog'));
  assert(Number(await page.inputValue('#hydrogen')) > 0);
  assert(await page.evaluate(() => calculationState.densityDepth >= 300
    && calculationState.narcosisDepth >= 300 && calculationState.depths.maximum >= 303));
  const previous = await page.inputValue('#helium');
  await optimizeAt(350);
  assert.match(await page.textContent('#optimize-result'), /No mixture/);
  assert.equal(await page.inputValue('#helium'), previous);
  await page.click('#optimize-dialog .close-button');
  await page.uncheck('#hydrogen-toggle');
  await page.click('[data-oxygen="32"]');
  await page.waitForSelector('#coolprop-preview a');
  assert.equal(await page.evaluate(() => window.coolPropPreload.workers), 1);
}

try {
  const expected = revision && await run(true);
  const actual = await run(false);
  if (expected) {
    const differences = [];
    for (const [name, { output, screenshot }] of expected) {
      assert.deepEqual(actual.get(name).output, output, name);
      const before = PNG.sync.read(screenshot);
      const after = PNG.sync.read(actual.get(name).screenshot);
      assert.equal(after.width, before.width);
      assert.equal(after.height, before.height);
      // Chrome can rasterize the same antialiased edge slightly differently between runs.
      const changed = pixelmatch(before.data, after.data, null, before.width, before.height,
        { threshold: 0.08, includeAA: true });
      if (changed) {
        differences.push(name);
      }
    }
    assert.deepEqual(differences, [], 'Screenshot differences: ' + differences.join(', '));
    console.log(expected.size + ' screenshots and output snapshots matched ' + revision);
  }
  console.log('Desktop and mobile checks passed.');
} finally {
  await browser.close();
}

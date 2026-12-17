// Run against next start, using the same external Playwright setup as verify-production.mjs.
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.PLAYWRIGHT_MODULE_PATH;
const playwright = await import(modulePath ? pathToFileURL(path.join(modulePath, "index.mjs")).href : "playwright");
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3203";
const slugs = ["husnalogy", "tara", "epic-elites", "prichat"];
const screenshots = process.env.TEST_OUTPUT;
const engine = process.env.TEST_ENGINE || "chromium";
const browser = await playwright[engine].launch({ executablePath: process.env.TEST_BROWSER_PATH });
const errors = [];

async function open(viewport, reduced = false, hash = "work") {
  const page = await browser.newPage({ viewport, hasTouch: viewport.width < 600, reducedMotion: reduced ? "reduce" : "no-preference" });
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base + "/#" + hash);
  await page.waitForSelector('[data-intro="complete"]');
  await page.getByRole("button", { name: "Reject optional" }).click();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function check(page, index) {
  const slug = slugs[index];
  const active = page.locator(`[data-screen="${slug}"][data-front="true"]`);
  await active.waitFor({ timeout: 5000 });
  await active.locator("img").evaluate(img => img.decode());
  assert.equal(await page.locator("[data-project-index]").nth(index).getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('#work a[aria-label^="View project"]').getAttribute("href"), "/work/" + slug);
  assert.equal(await page.locator('#work a[target="_blank"]').count(), 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.ok(await page.locator("#work video").count() <= 1);
}

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await open(viewport, false, "home");
    await page.waitForSelector("#work[data-orbit]");
    const circle = page.locator("[data-work-circle]");
    const origin = await circle.boundingBox();
    assert.ok(origin.x < viewport.width / 5 && origin.y > viewport.height * .8);
    const opening = page.locator("#work [data-opening]");
    for (const fraction of [.25, .6, .25, 0]) {
      await page.evaluate(t => scrollTo({ top: innerHeight * t, behavior: "instant" }), fraction);
      await page.waitForFunction(t => {
        const stage = document.querySelector("#work [data-opening]");
        if (!stage) return false;
        const radius = parseFloat(stage.style.getPropertyValue("--radius"));
        const diagonal = Math.hypot(innerWidth, innerHeight);
        return t === 0 ? radius < 1 : t < .5 ? radius > 0 && radius < diagonal * .3 : radius > diagonal * .55;
      }, fraction);
      const bounds = await opening.locator(":scope > div").first().boundingBox();
      assert.ok(Math.abs(bounds.y) < 2);
    }
    if (viewport.width < 600) await circle.tap();
    else await circle.click();
    await page.waitForURL("**/#work");
    await opening.waitFor({ state: "detached" });
    await check(page, 0);
    const controls = page.locator("[data-project-index]");
    // Drag across the front link without accidentally opening the case study.
    const y = viewport.height * .44;
    if (viewport.width > 600) {
      await page.mouse.move(viewport.width * .65, y);
      await page.mouse.down();
      await page.mouse.move(viewport.width * .35, y, { steps: 14 });
      await page.mouse.up();
      await check(page, 1);
      await page.mouse.move(viewport.width * .04, 15);
    } else if (engine === "chromium") {
      const client = await page.context().newCDPSession(page);
      for (const direction of [1, -1]) {
        for (let i = 0; i <= 12; i++) {
          await client.send("Input.dispatchTouchEvent", {
            type: i === 0 ? "touchStart" : "touchMove",
            touchPoints: [{ x: viewport.width / 2 + direction * (90 - i * 15), y }],
          });
        }
        await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await check(page, direction === 1 ? 1 : 0);
        await page.waitForTimeout(800);
      }
      await client.detach();
    }
    await page.waitForTimeout(800);
    assert.equal(page.url(), base + "/#work");
    for (const i of [0, 1, 2, 3, 2]) {
      await page.locator("#work").evaluate((el, index) => {
        const distance = el.offsetHeight - el.firstElementChild.offsetHeight;
        window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + distance * (index + .5) / 4, behavior: "instant" });
      }, i);
      await check(page, i);
      const front = await page.locator('[data-front="true"]').boundingBox();
      const others = await page.locator('[data-front="false"]').evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().width));
      assert.ok(front.width > Math.max(...others));
      assert.ok(Math.abs(front.x + front.width / 2 - viewport.width / 2) < viewport.width * .08);
      if (screenshots) {
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(screenshots, `orbit-${viewport.width}-${slugs[i]}.png`) });
      }
    }
    await controls.last().click();
    await check(page, 3);
    await controls.last().press("Home");
    await check(page, 0);
    await controls.first().press("ArrowRight");
    await check(page, 1);
    await page.locator('#work a[aria-label^="View project"]').click();
    await page.waitForURL("**/work/tara");
    await page.locator("#case-tara-title").waitFor();
    await page.getByRole("link", { name: /Selected work/ }).first().click();
    await page.waitForURL("**/#work");
    await page.locator('#work a[href="#about"]').click();
    await page.waitForFunction(() => Math.abs(document.querySelector("#about").getBoundingClientRect().top) < 160);
    await page.close();
  }

  const still = await open({ width: 320, height: 568 }, true);
  assert.equal(await still.locator("[data-orbit]").count(), 0);
  for (const i of slugs.keys()) {
    await still.locator("[data-project-index]").nth(i).click();
    await check(still, i);
  }
  assert.equal(await still.locator("#work video").count(), 0);
  await still.close();

  for (const id of ["about", "skills", "contact"]) {
    const page = await open({ width: 1280, height: 720 }, false, id);
    await page.waitForFunction(id => Math.abs(document.getElementById(id).getBoundingClientRect().top) < 160, id, { timeout: 4000 });
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(engine, "orbit, reverse scroll, controls, links, reduced motion and deep links passed");
} finally {
  await browser.close();
}

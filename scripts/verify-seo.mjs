// Run against a production build with the same Playwright setup as verify-work-orbit.mjs.
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.PLAYWRIGHT_MODULE_PATH;
const { chromium } = await import(modulePath ? pathToFileURL(path.join(modulePath, "index.mjs")).href : "playwright");
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3203";
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sodiol-sayem.vercel.app").origin;
const cases = ["/work/husnalogy", "/work/tara", "/work/epic-elites", "/work/prichat"];
const paths = ["/", "/faq", "/privacy-policy", ...cases];

async function get(route, type) {
  const response = await fetch(base + route, { redirect: "manual" });
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get("content-type"), type, route);
  return response;
}

const robots = await (await get("/robots.txt", /^text\/plain/)).text();
assert.match(robots, /User-agent: \*\s+Allow: \//i);
assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
const guide = await get("/llms.txt", /^text\/plain/);
assert.match(guide.headers.get("x-robots-tag"), /noindex/);
const text = await guide.text();
const xml = await (await get("/sitemap.xml", /xml/)).text();
const browser = await chromium.launch({ executablePath: process.env.TEST_BROWSER_PATH });
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const entries = await page.evaluate(source => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    if (doc.querySelector("parsererror")) throw Error("Invalid sitemap XML");
    return [...doc.querySelectorAll("url")].map(node => ({
      url: node.querySelector("loc").textContent,
      images: [...node.getElementsByTagName("image:loc")].map(image => image.textContent),
    }));
  }, xml);
  assert.deepEqual(entries.map(entry => entry.url).sort(), paths.map(route => origin + route).sort());
  const images = new Set(entries.flatMap(entry => entry.images));
  assert.ok(images.size >= cases.length + 2);
  const titles = new Set();
  const descriptions = new Set();
  for (const route of paths) {
    const url = origin + route;
    assert.equal((await page.goto(base + route)).status(), 200, route);
    const meta = key => page.locator('meta[name="' + key + '"],meta[property="' + key + '"]').getAttribute("content", { timeout: 2000 });
    assert.ok(await page.locator("main").isVisible(), route);
    assert.equal(await page.locator("h1").count(), 1, route);
    assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href, url);
    assert.match(await meta("robots"), /^index, follow/);
    assert.equal(new URL(await meta("og:url")).href, url);
    assert.equal(await meta("og:title"), await page.title());
    assert.equal(await meta("og:description"), await meta("description"));
    const image = await meta("og:image");
    assert.equal(await meta("twitter:image"), image);
    images.add(image);
    titles.add(await page.title());
    descriptions.add(await meta("description"));
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
    const node = type => graph.find(item => item["@type"] === type);
    assert.equal(node("Person").name, "Sodiol Sayem");
    assert.equal(node("WebSite").author["@id"], node("Person")["@id"]);
    if (route === "/") {
      assert.equal(node("ProfilePage").mainEntity["@id"], node("Person")["@id"]);
      assert.equal(node("ItemList").numberOfItems, cases.length);
      for (const slug of cases) {
        assert.ok(await page.locator('a[href="' + slug + '"]').count(), slug);
        assert.ok(text.includes(origin + slug), slug);
      }
      for (const [anchor] of text.matchAll(/#[a-z]+(?=\))/g)) assert.ok(await page.locator(anchor).count(), anchor);
    } else {
      assert.equal(node("BreadcrumbList").itemListElement.at(-1).item, url);
    }
    if (cases.includes(route)) {
      assert.equal(node("Article").url, url);
      assert.equal(node("Article").author["@id"], node("Person")["@id"]);
      assert.deepEqual(entries.find(entry => entry.url === url).images, [image]);
    }
    if (route === "/faq") {
      const questions = node("FAQPage").mainEntity;
      assert.deepEqual(await page.locator("details summary").allTextContents(), questions.map(q => q.name));
      const answers = await page.locator("details p").allTextContents();
      questions.forEach((q, i) => assert.ok(answers[i].startsWith(q.acceptedAnswer.text)));
    }
  }
  assert.equal(titles.size, paths.length);
  assert.equal(descriptions.size, paths.length);
  for (const image of images) {
    assert.equal(new URL(image).origin, origin);
    await (await get(new URL(image).pathname, /^image\//)).body.cancel();
  }
  for (const route of ["/thank-you", "/missing-page", "/work/missing-case"]) {
    const missing = route !== "/thank-you";
    assert.equal((await page.goto(base + route)).status(), missing ? 404 : 200, route);
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    if (missing) assert.equal(await page.locator('link[rel="canonical"],meta[property="og:url"]').count(), 0);
  }
  console.log("Verified", paths.length, "public pages without JavaScript,", images.size, "images, structured data and noindex routes.");
} finally {
  await browser.close();
}

for (const [from, to] of Object.entries({
  "/about": "/#about", "/projects": "/#work", "/work": "/#work",
  "/projects/tara": "/work/tara", "/projects/epicelites": "/work/epic-elites", "/work/epicelites": "/work/epic-elites",
})) {
  const response = await fetch(base + from, { redirect: "manual" });
  assert.equal(response.status, 308, from);
  assert.equal(response.headers.get("location"), to, from);
}
for (const asset of ["/projects/husnalogy.webp", "/projects/epicelites.png"]) {
  await (await get(asset, /^image\//)).body.cancel();
}
console.log("Verified permanent redirects and project assets.");

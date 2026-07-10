import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the complete portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]*lang="pt-BR"/i);
  assert.match(html, /<title>Jainel Santana — Desenvolvedor Full Stack<\/title>/i);
  assert.match(html, /Transformo complexidade/);
  assert.match(html, /FeedRH/);
  assert.match(html, /id="projetos"/);
  assert.match(html, /id="contato"/);
  assert.match(html, /application\/ld\+json/i);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("keeps dynamic GitHub data and SEO routes in the product", async () => {
  const [githubSource, layout, packageJson] = await Promise.all([
    readFile(new URL("../lib/github.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(githubSource, /api\.github\.com\/users\/jainelsantana\/repos/);
  assert.match(githubSource, /fallbackProjects/);
  assert.match(layout, /openGraph/);
  assert.match(layout, /application\/ld\+json/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);

  await Promise.all([
    access(new URL("../app/sitemap.ts", import.meta.url)),
    access(new URL("../app/robots.ts", import.meta.url)),
    access(new URL("../app/manifest.ts", import.meta.url)),
    access(new URL("../public/og.png", import.meta.url)),
  ]);

  await assert.rejects(access(new URL("../app/_sites-preview", import.meta.url)));
});

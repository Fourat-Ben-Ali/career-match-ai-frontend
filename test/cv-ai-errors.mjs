import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const ui = await preview({ preview: { host: "127.0.0.1", port: 5190, strictPort: true } });
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
const expected = [
  [403, "Confirm the AI request"],
  [429, "Daily AI limit reached"],
  [502, "response could not be verified"],
  [503, "Local AI is unavailable"],
  [504, "Ollama took too long"],
];

try {
  for (const [status, message] of expected) {
    const page = await browser.newPage();
    try {
      await page.addInitScript(() => sessionStorage.setItem("careermatch.access", "browser-fixture"));
      let requests = 0;
      await page.route("**/api/v1/**", async route => {
        const path = new URL(route.request().url()).pathname.slice("/api/v1/".length);
        const fixtures = {
          "auth/me": { firstName: "Browser", lastName: "Test", email: "cv@example.org" },
          "profile": {
            fullName: "Browser Test", email: "cv@example.org", phone: "", location: "",
            headline: "Software developer", summary: "Tested software with TypeScript and SQL.",
            skills: [{ name: "TypeScript", level: "Advanced" }, { name: "SQL", level: "Advanced" }],
            experience: [], education: [], projects: [], certifications: [], languages: [],
          },
          "templates": { templates: [], defaultTemplateId: "builtin-classic" },
          "resume-targets": [],
          "resumes": [],
        };
        const headers = {
          "Access-Control-Allow-Origin": "http://127.0.0.1:5190",
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Allow-Headers": "authorization, content-type",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        };
        if (route.request().method() === "OPTIONS") return route.fulfill({status: 204, headers});
        if (path === "ai/cv-review") {
          requests++;
          assert.equal(route.request().postDataJSON().consent, true);
          return route.fulfill({ status, headers, json: { message: "Simulated backend failure" } });
        }
        return route.fulfill({ headers, json: fixtures[path] ?? {} });
      });
      await page.goto("http://127.0.0.1:5190/app/resume-builder");
      await page.getByRole("button", { name: "Generate draft", exact: true }).click();
      const ai = page.getByRole("region", { name: "AI suggestions" });
      const summary = page.locator("textarea").filter({visible:true}).first();
      const before = await summary.inputValue();
      assert.match(before, /Tested software/);
      const button = ai.getByRole("button", { name: "Get AI suggestions", exact: true });
      assert.equal(requests, 0);
      await button.click();
      await ai.getByText(message, { exact: false }).waitFor({ timeout: 8000 });
      assert.equal(requests, 1);
      assert.equal(await summary.inputValue(), before);
      await summary.fill(before + " Updated.");
      assert.equal(await summary.inputValue(), before + " Updated.");
      assert.equal(await button.isEnabled(), true);
      console.log(status + " — message, retry and editable draft OK");
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
  await new Promise((resolve, reject) => ui.httpServer.close(error => error ? reject(error) : resolve()));
}

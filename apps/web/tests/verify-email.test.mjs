import { test } from "node:test"; import assert from "node:assert/strict"; import { readFile } from "node:fs/promises";
// Phase 7B regression: a valid verification link hung on "Please wait…"
// because fetch had no timeout and the busy state only cleared when the
// request settled. These source checks pin the fix in place.
test("api requests time out instead of hanging the UI", async () => {
  const api = await readFile(new URL("../src/lib/api.ts", import.meta.url), "utf8");
  assert.match(api, /REQUEST_TIMEOUT_MS = 20000/);
  assert.match(api, /AbortController/);
  assert.match(api, /controller\.abort\(\)/);
  assert.match(api, /clearTimeout\(timer\)/);
  assert.match(api, /ApiError\(0, "The request timed out/);
});
test("verify-email confirm guards double submit and always ends busy", async () => {
  const auth = await readFile(new URL("../src/routes/Auth.tsx", import.meta.url), "utf8");
  assert.match(auth, /inFlight\.current/);
  assert.match(auth, /finally \{ inFlight\.current = false; \}/);
  assert.match(auth, /r\?\.emailVerified/);
  assert.match(auth, /Your email is verified\./);
  assert.match(auth, /may already be verified/);
});

import assert from "node:assert/strict";
import { after, afterEach, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Use the project's TypeScript and JSX transforms. No local configuration or network is needed.
const vite = await createServer({
  configFile: false, envFile: false, envDir: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const api = await vite.ssrLoadModule("src/Action/action.ts");
const { adminBaseUrl, default: config } = await vite.ssrLoadModule("src/coreFIles/config.ts");
const { clearSession, getSession, setSession, subscribeSession } = await vite.ssrLoadModule("src/coreFIles/session.ts");
const { validateCredentials, buildNotification } = await vite.ssrLoadModule("src/coreFIles/validation.ts");
const { ProfileContent, mediaUrl } = await vite.ssrLoadModule("src/component/UserProfile.tsx");
config.API_URL = adminBaseUrl("https://test.invalid/");
const login = { email: "admin@example.com", token: "opaque", expires_at: new Date(Date.now() + 60000).toISOString() };
const originalFetch = globalThis.fetch;
const id = "6740a884cc8ea02d615d1001";
const reply = (status, data, message = "Test", headers) => Response.json({ status, message, data }, { status, headers });
const calls = [];
function respondWith(response) {
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    return response;
  };
}
afterEach(() => {
  clearSession();
  globalThis.fetch = originalFetch;
  calls.length = 0;
});
after(() => vite.close());

test("admin prefix appears once for origins, optional prefixes and trailing slashes", () => {
  for (const suffix of ["", "/", "/api", "/api/", "/api/admin", "/api/admin//"]) {
    assert.equal(adminBaseUrl("https://test.invalid" + suffix), "https://test.invalid/api/admin");
  }
  assert.equal(adminBaseUrl(), "/api/admin");
});

test("email and UTF-8 password validation respect the limits", () => {
  const valid = { email: "  a@example.com ", password: "é".repeat(36) };
  assert.deepEqual(validateCredentials(valid), {});
  assert.ok(validateCredentials({ ...valid, password: valid.password + "!" }).password);
  assert.ok(validateCredentials({ ...valid, password: "a".repeat(11) }).password);
  assert.ok(validateCredentials({ ...valid, email: "a".repeat(250) + "@example.com" }).email);
});

test("login sends only normalized email and unmodified password, without an authorization header", async () => {
  const password = " Test password ";
  respondWith(reply(200, login));
  const result = await api.adminLogin({ email: " Admin@EXAMPLE.com ", password, other: true });
  assert.deepEqual(result, login);
  assert.equal(calls[0].url, "https://test.invalid/api/admin/login");
  assert.equal(calls[0].headers.has("Authorization"), false);
  assert.equal(calls[0].headers.get("Content-Type"), "application/json");
  assert.deepEqual(JSON.parse(calls[0].body), { email: login.email, password });
});

test("creating a second admin and handling a duplicate preserve the current session", async () => {
  setSession(login);
  const values = { email: " NEW@example.com ", password: " some password " };
  respondWith(reply(201, { email: "new@example.com" }));
  await api.createAdmin(values);
  assert.equal(calls[0].headers.get("Authorization"), "Bearer opaque");
  assert.deepEqual(JSON.parse(calls[0].body), { email: "new@example.com", password: values.password });
  respondWith(reply(409, {}, "Duplicate"));
  await assert.rejects(api.createAdmin(values), { status: 409, message: "Duplicate" });
  assert.deepEqual(getSession(), login);
});

test("only protected 401s end the active session, with no refresh request", async () => {
  setSession(login);
  respondWith(reply(401, {}, "Invalid credentials."));
  await assert.rejects(api.adminLogin({ email: login.email, password: "wrong password" }), { status: 401 });
  assert.deepEqual(getSession(), login);
  respondWith(reply(401, {}));
  await assert.rejects(api.getDashboard(), { status: 401 });
  assert.equal(getSession(), null);
  await assert.rejects(api.getUsers({}, false), { status: 401 });
  assert.equal(calls.length, 2);
});

test("a delayed 401 from a previous session cannot sign out a newly signed-in admin", async () => {
  setSession(login);
  respondWith(reply(401, {}));
  const pending = api.getDashboard();
  const replacement = { ...login, token: "replacement" };
  setSession(replacement);
  await assert.rejects(pending, { status: 401 });
  assert.deepEqual(getSession(), replacement);
});

test("HTTP status takes precedence over the envelope and validation messages reach the form", async () => {
  setSession(login);
  respondWith(Response.json({ status: 200, message: "Invalid ID", data: {} }, { status: 400 }));
  await assert.rejects(api.suspendUser("bad"), { status: 400, message: "Invalid ID" });
  assert.deepEqual(getSession(), login);
  respondWith(reply(200, null));
  await assert.rejects(api.getDashboard(), /missing data/);
});

test("expired sessions are rejected and the timer notifies subscribers", async () => {
  assert.throws(() => setSession({ ...login, expires_at: "invalid" }), /expired/);
  setSession({ ...login, expires_at: new Date(Date.now() + 25).toISOString() });
  let expired = false;
  const unsubscribe = subscribeSession(() => { expired = !getSession(); });
  await delay(55);
  unsubscribe();
  assert.equal(expired, true);
});

test("both lists encode plus signs and send all server controls", async () => {
  setSession(login);
  const query = { search: "alice+qa@example.com", page: 2, limit: 20, sort_by: "name", sort_order: "asc" };
  for (const reported of [false, true]) {
    respondWith(reply(200, { users: [], totalPages: 0 }));
    await api.getUsers(query, reported);
    const url = new URL(calls.at(-1).url);
    assert.equal(url.pathname, reported ? "/api/admin/reported-users" : "/api/admin/users");
    assert.match(url.search, /alice%2Bqa/);
    for (const [key, value] of Object.entries(query)) assert.equal(url.searchParams.get(key), String(value));
  }
});

test("detail 404, suspension and logout use the expected paths without a request body", async () => {
  setSession(login);
  respondWith(reply(404, {}));
  await assert.rejects(api.getUser(id), { status: 404 });
  respondWith(reply(200, { user_id: id, status: "banned" }));
  assert.equal((await api.suspendUser(id)).status, "banned");
  respondWith(reply(200, {}));
  await api.logout();
  assert.deepEqual(calls.map(call => [call.method, new URL(call.url).pathname, call.body]), [
    ["GET", "/api/admin/user/" + id, undefined],
    ["POST", "/api/admin/reported-users/" + id + "/suspend", undefined],
    ["POST", "/api/admin/logout", undefined],
  ]);
});

test("profiles handle incomplete records, map answers, sort questions and escape user text", () => {
  const html = renderToStaticMarkup(createElement(ProfileContent, { user: {
    name: "<script>", status: null, date_of_birth: "2000/03/04",
    lovetype_answers: [
      { question_id: null, selected_option: "F" },
      { question_id: { question_number: 2, question_text: "Second", option_b_label: "N", option_b_text: "Intuition" }, selected_option: "N" },
      { question_id: { question_number: 1, question_text: "First", option_a_label: "E", option_a_text: "Outgoing" }, selected_option: "E" },
    ],
    loveq_answers: [{ question_id: { order: 2 }, rating: 5 }, { question_id: { order: 1 }, rating: 9 }],
  } }));
  assert.match(html, /Unknown/);
  assert.match(html, /2000-03-04/);
  assert.match(html, /First.*Outgoing.*Second.*Intuition.*Question unavailable/);
  assert.match(html, /9\/10.*5\/10/);
  assert.match(html, /&lt;script&gt;/);
  assert.equal(mediaUrl("javascript:alert(1)"), undefined);
});

test("profile galleries accept single URLs, arrays and encoded lists and count only safe photos", () => {
  const a = "https://example.invalid/a.jpg";
  const b = "https://example.invalid/b.jpg";
  for (const [photos, count] of [
    [a, 1], [[a, b], 2], [JSON.stringify([a, b]), 2],
    [[null, {}, "javascript:alert(1)", a], 1],
    [undefined, 0], [null, 0], ["", 0], [{}, 0], [false, 0], ["[broken", 0],
  ]) {
    for (const gallery of ["public", "private"]) {
      const user = { [gallery + "_profile_pictures"]: photos };
      const html = renderToStaticMarkup(createElement(ProfileContent, { user }));
      const label = gallery === "public" ? "Public" : "Private";
      assert.ok(html.includes(`${label} photos (${count})`));
      assert.equal(html.split(`alt="${label} photo `).length - 1, count);
      assert.equal(html.includes('alt="Profile photo 1"'), gallery === "public" && count > 0);
      assert.doesNotMatch(html, /javascript:|\[object Object\]/);
    }
  }
});

test("profiles render grouped matches and legacy single values alongside ordinary lists", () => {
  const html = renderToStaticMarkup(createElement(ProfileContent, { user: {
    lovetype_matches: { Male: ["INFP", "INTP"], Female: ["ENFP"] },
    love_traits: "Observant",
  } }));
  assert.match(html, /Male.*INFP, INTP.*Female.*ENFP/);
  assert.match(html, /Observant/);
  const regular = renderToStaticMarkup(createElement(ProfileContent, { user: {
    lovetype_matches: ["INFP", "ENFP"], love_traits: ["Kind", "Patient"],
  } }));
  assert.match(regular, /INFP, ENFP/);
  assert.match(regular, /Kind, Patient/);
});

test("a malformed optional field does not hide the rest of a profile", () => {
  const html = renderToStaticMarkup(createElement(ProfileContent, { user: {
    name: "Test member", city: { unexpected: true }, date_of_birth: 1234, location: { coordinates: {} },
    public_profile_pictures: {}, private_profile_pictures: [null, "javascript:alert(1)"],
    profile_questions: [null, { question: "Breakfast", answer: "Tea" }, { answer: { unexpected: true } }],
    lovetype_answers: [null, { question_id: null, selected_option: "F" }],
    loveq_answers: [null, { question_id: null, rating: 8 }],
    love_traits: { unexpected: true }, is_email_verified: false, step_count: 0,
  } }));
  assert.match(html, /Test member/);
  assert.match(html, /Breakfast.*Tea/);
  assert.match(html, /Question unavailable.*F.*8\/10/);
  assert.match(html, /Step<\/dt><dd>0/);
  assert.match(html, /Email verified<\/dt><dd>No/);
  assert.doesNotMatch(html, /javascript:|\[object Object\]|<img/);
});

test("non-array answer collections fall back to empty sections", () => {
  const html = renderToStaticMarkup(createElement(ProfileContent, { user: {
    profile_questions: "invalid", lovetype_answers: {}, loveq_answers: false,
  } }));
  assert.equal(html.match(/No answers yet\./g)?.length, 3);
});

test("push payloads require exactly one audience, unique valid IDs and trimmed text", () => {
  const message = { title: "Title", body: "Text" };
  assert.deepEqual(buildNotification(" Title ", " Text ", "all", [id]), { ...message, all: true });
  assert.deepEqual(buildNotification("Title", "Text", "selected", [id, id]), { ...message, user_ids: [id] });
  for (const ids of [[], ["bad"], Array.from({ length: 501 }, (_, i) => i.toString(16).padStart(24, "0"))]) {
    assert.throws(() => buildNotification("Title", "Text", "selected", ids));
  }
  assert.throws(() => buildNotification("Title", "Text", "", [id]));
  assert.throws(() => buildNotification(" ", "Text", "all", []));
  assert.throws(() => buildNotification("Title", "x".repeat(501), "all", []));
});

test("partial success and failed pushes keep counts and never auto-retry", async () => {
  setSession(login);
  const message = buildNotification("Title", "Text", "all", []);
  respondWith(reply(200, { sent: 1, failed: 1 }));
  assert.deepEqual(await api.sendNotification(message), { sent: 1, failed: 1 });
  for (const status of [409, 502]) {
    const data = { sent: 0, failed: status === 502 ? 2 : 0 };
    respondWith(reply(status, data));
    await assert.rejects(api.sendNotification(message), { status, data });
  }
  respondWith(new Response("not JSON"));
  await assert.rejects(api.sendNotification(message), /unreadable/);
  assert.equal(calls.length, 4);
});

test("network failures never trigger a second notification", async () => {
  setSession(login);
  let attempts = 0;
  globalThis.fetch = async () => {
    attempts += 1;
    throw new TypeError("Network error");
  };
  await assert.rejects(api.sendNotification(buildNotification("Title", "Text", "all", [])),
    { status: 0, message: "Unable to reach the API." });
  assert.equal(attempts, 1);
});

test("Retry-After pauses protected requests but still allows authenticated logout and login", async () => {
  setSession(login);
  respondWith(reply(429, {}, "Slow down", { "Retry-After": "60" }));
  await assert.rejects(api.getDashboard(), { status: 429 });
  await assert.rejects(api.getUser(id), { status: 429 });
  assert.equal(calls.length, 1);

  respondWith(reply(200, {}));
  await api.logout();
  assert.equal(calls[1].url, "https://test.invalid/api/admin/logout");
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].headers.get("Authorization"), "Bearer opaque");
  assert.equal(calls[1].body, undefined);
  await assert.rejects(api.getDashboard(), { status: 429 });

  respondWith(reply(200, login));
  await api.adminLogin({ email: login.email, password: "test password" });
  assert.equal(calls.length, 3);
});

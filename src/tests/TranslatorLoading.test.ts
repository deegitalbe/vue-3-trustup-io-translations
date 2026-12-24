import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { I18nFactory } from "../lib/factories";
import { Translator } from "../lib/translation";
import { Locales } from "../lib/api/endpoints";

type Reply = (signal: AbortSignal) => Promise<Response>;

const LIVE = { "be-fr": { greeting: "Bonjour live" } };
const LOCAL = { "be-fr": { greeting: "Bonjour local" } };

const json =
  (body: unknown): Reply =>
  () =>
    Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
const raw =
  (body: string, status = 200): Reply =>
  () =>
    Promise.resolve(new Response(body, { status }));
const blocked: Reply = () =>
  Promise.reject(new TypeError("net::ERR_BLOCKED_BY_CLIENT"));
const hanging: Reply = (signal) =>
  new Promise((_, reject) =>
    signal.addEventListener("abort", () =>
      reject(new DOMException("aborted", "AbortError"))
    )
  );
const delayed =
  (ms: number, reply: Reply): Reply =>
  (signal) =>
    new Promise((resolve) => setTimeout(resolve, ms)).then(() => reply(signal));

const serve = (live: Reply, local: Reply) =>
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init: { signal: AbortSignal }) =>
      (url.startsWith("https://translations.trustup.io") ? live : local)(
        init.signal
      )
    )
  );

const translator = () =>
  new Translator({ appName: "worksite-app", i18n: new I18nFactory().create() });

const settle = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const greeting = (subject: Translator) => subject.t("greeting");

beforeEach(() => {
  vi.spyOn(Locales.prototype, "index").mockResolvedValue([]);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("live translations are unusable", () => {
  test.each([
    ["hangs", hanging],
    [
      "answers a 200 HTML block page",
      raw("<html>request has been blocked</html>"),
    ],
    ["answers an empty object", json({})],
    ["answers truncated JSON", raw('{"be-fr": {"greeting": "Bon')],
    ["answers 403", raw("Forbidden", 403)],
    ["is blocked by the browser", blocked],
  ])("the build file is displayed when the live file %s", async (_, live) => {
    serve(live, json(LOCAL));
    const subject = translator();

    await subject.init();

    expect(greeting(subject)).toBe("Bonjour local");
    expect(subject.loader.isLoading).toBe(false);
  });
});

test("the live file is displayed when both files answer", async () => {
  serve(json(LIVE), json(LOCAL));
  const subject = translator();

  await subject.init();
  await settle();

  expect(greeting(subject)).toBe("Bonjour live");
});

test("the live file replaces the build file once it arrives", async () => {
  serve(delayed(50, json(LIVE)), json(LOCAL));
  const subject = translator();

  await subject.init();
  expect(greeting(subject)).toBe("Bonjour local");

  await settle(100);
  expect(greeting(subject)).toBe("Bonjour live");
});

test("the build file never replaces the live file", async () => {
  serve(json(LIVE), delayed(50, json(LOCAL)));
  const subject = translator();

  await subject.init();
  await settle(100);

  expect(greeting(subject)).toBe("Bonjour live");
});

test("loading ends with keys and an error when no file is usable", async () => {
  serve(blocked, raw("Not found", 404));
  const subject = translator();

  await subject.init();

  expect(greeting(subject)).toBe("greeting");
  expect(subject.loader.isLoading).toBe(false);
  expect(console.error).toHaveBeenCalledOnce();
});

test("loading ends after the timeout when no file answers", async () => {
  vi.useFakeTimers();
  serve(hanging, hanging);
  const subject = translator();

  const initialization = subject.init();
  await vi.advanceTimersByTimeAsync(5000);
  await initialization;

  expect(subject.loader.isLoading).toBe(false);
});

test("translations do not wait for the available locales", async () => {
  vi.spyOn(Locales.prototype, "index").mockReturnValue(
    new Promise(() => undefined)
  );
  serve(json(LIVE), json(LOCAL));
  const subject = translator();

  await subject.init();

  expect(greeting(subject)).toBe("Bonjour live");
});

test("initializing twice loads the files once", async () => {
  serve(json(LIVE), json(LOCAL));
  const subject = translator();

  await Promise.all([subject.init(), subject.init()]);

  expect(fetch).toHaveBeenCalledTimes(2);
});

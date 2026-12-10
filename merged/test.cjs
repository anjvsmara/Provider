async function runTests(core, bundle) {
  const passed = [];
  function check(condition, label) { if (!condition) throw Error("FAIL: " + label); passed.push(label); }
  const logger = { log() {}, error() {}, warn() {} };
  const make = new Function(core + "\nreturn createMergedProvider;")();
  const meta = "https://kitsu.io/api/edge/anime/123";
  let calls = 0, other = 0, started = 0;
  const stream = (url, quality, headers) => ({ name: "Host", title: "Title", url, quality, headers });
  const a = stream("https://example.com/a.mp4", "720p", { Referer: "https://example.com/" });
  const b = stream("https://example.com/b.mp4", "1080p");
  const factories = [
    { name: "Kuro", movies: false, make: f => ({ onSettings: () => [{ key: "workerToken" }], getStreams: async () => { started++; const r = await f(meta); if (JSON.parse(await r.text()).data.id !== "123") throw Error("text"); await f("https://example.com/a"); return [a, null, { title: "DEBUG", url: "https://example.com/debug" }]; } }) },
    { name: "Hido", movies: true, make: f => ({ getStreams: async () => { started++; const r = await f(meta); if ((await r.json()).data.id !== "123") throw Error("json"); await f("https://example.com/a"); return [b, { ...a, headers: { referer: "https://example.com/" } }, { ...a, headers: { Referer: "https://different.example/" } }]; } }) },
    { name: "Same", movies: true, make: f => ({ getStreams: async () => { started++; await f(meta); throw Error("synthetic provider failure"); } }) }
  ];
  const api = make(factories, async url => {
    if (url === meta) { calls++; if (started < 3 && calls === 1) throw Error("not parallel"); }
    else other++;
    return { status: 200, ok: true, text: async () => JSON.stringify({ data: { id: "123" } }) };
  }, logger);
  const tv = await api.getStreams("kitsu:123:1", "tv", 1, 1);
  check(calls === 1 && started === 3, "parallel engines share one Kitsu request");
  check(other === 2, "non-Kitsu requests remain independent");
  check(tv.length === 3 && tv[0].quality === "1080p", "quality sort, dedupe and failure isolation");
  check(tv.some(s => s.headers && s.headers.Referer === "https://different.example/"), "distinct playback headers preserved");
  check(tv.some(s => s.name.startsWith("Kuro |")) && tv[0].name.startsWith("Hido |"), "source labels preserved");
  check(api.onSettings()[0].key === "workerToken", "Kuro settings passthrough");
  const before = started;
  const movie = await api.getStreams("kitsu:123", "movie", 1, null);
  check(started - before === 2 && movie.every(s => !s.name.startsWith("Kuro |")), "movie skips TV-only engine");
  check(calls === 2, "metadata cache is request-scoped");
  // Load the actual full bundle in both runtime export modes using an offline fetch stub.
  const offline = async () => { throw Error("offline test: no network"); };
  const common = { exports: {} };
  new Function("module", "global", "fetch", "console", "SCRAPER_SETTINGS", bundle)(common, {}, offline, logger, {});
  check(typeof common.exports.getStreams === "function" && typeof common.exports.onSettings === "function", "full bundle CommonJS exports");
  const glob = {};
  new Function("global", "fetch", "console", "SCRAPER_SETTINGS", bundle)(glob, offline, logger, {});
  check(typeof glob.getStreams === "function" && glob.onSettings().some(s => s.key === "workerToken"), "full bundle global exports and real settings");
  check((await glob.getStreams("invalid-id", "tv", 1, 1)).length === 0, "full bundle rejects invalid ID");
  check((await glob.getStreams("kitsu:123:1", "tv", 1, 1)).length === 0, "full bundle handles offline sources");
  return passed;
}

const fs = require("node:fs");
const path = require("node:path");
runTests(fs.readFileSync(path.join(__dirname, "core.js"), "utf8"), fs.readFileSync(path.join(__dirname, "anime.js"), "utf8")).then(passed => { for (const p of passed) console.log("PASS " + p); console.log(passed.length + "/" + passed.length + " PASS"); }).catch(err => { console.error(err); process.exitCode = 1; });

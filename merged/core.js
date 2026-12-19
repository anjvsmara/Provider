// Request-scoped orchestration. The original provider files remain the source of truth.
function createMergedProvider(factories, nativeFetch, logger) {
  function sharedFetch() {
    const pending = new Map();
    return function fetchForRequest(url, options) {
      const key = typeof url === "string" && /^https:\/\/kitsu\.io\/api\/edge\/anime\/\d+$/.test(url) ? url : null;
      if (!key || (options && options.method && String(options.method).toUpperCase() !== "GET") || (options && options.body != null)) return nativeFetch(url, options);
      if (!pending.has(key)) {
        const promise = Promise.resolve().then(async function () {
          const opts = Object.assign({}, options || {});
          opts.headers = Object.assign({}, opts.headers || {}, { Accept: "application/vnd.api+json" });
          const response = await nativeFetch(url, opts);
          const body = await response.text();
          return { status: response.status, ok: typeof response.ok === "boolean" ? response.ok : response.status >= 200 && response.status < 300, body: body };
        });
        pending.set(key, promise);
        promise.then(function (r) { if (!r.ok && pending.get(key) === promise) pending.delete(key); }, function () { if (pending.get(key) === promise) pending.delete(key); });
      }
      return pending.get(key).then(function (r) {
        return { status: r.status, ok: r.ok, text: async function () { return r.body; }, json: async function () { return JSON.parse(r.body); } };
      });
    };
  }
  function resolution(item) {
    const match = String(item.quality || "").match(/^(\d{3,4})p$/i);
    return match ? Number(match[1]) : 0;
  }
  function keyFor(item) {
    const headers = item.headers || {};
    const normalized = Object.keys(headers).map(function (k) { return [k.toLowerCase(), String(headers[k])]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    return JSON.stringify([item.url, normalized]);
  }
  async function getStreams(id, type, season, episode) {
    const fetchForRequest = sharedFetch();
    const active = factories.filter(function (entry) { return String(type) !== "movie" || entry.movies; });
    const results = await Promise.allSettled(active.map(function (entry) {
      return Promise.resolve().then(async function () {
        const engine = entry.make(fetchForRequest);
        const result = await engine.getStreams(id, type, season, episode);
        return Array.isArray(result) ? result : [];
      });
    }));
    const streams = [];
    results.forEach(function (result, i) {
      const name = active[i].name;
      if (result.status !== "fulfilled") {
        // Do not log raw exceptions: they might contain signed URLs or credentials.
        logger.log("[Anime Merge] " + name + ": provider failed");
        return;
      }
      // Validate before choosing a quality, so invalid/debug entries cannot suppress 720p.
      let candidates = result.value.filter(function (item) {
        return item && typeof item.url === "string" && /^https?:\/\//i.test(item.url) && !/^DEBUG$/i.test(String(item.title || "")) && !/test-videos\.co\.uk/i.test(item.url);
      });
      if (name === "Hido") {
        const preferred = candidates.some(function (item) { return resolution(item) === 1080; }) ? 1080 : 720;
        candidates = candidates.filter(function (item) { return resolution(item) === preferred; });
      }
      let count = 0;
      candidates.forEach(function (item) {
        const stream = Object.assign({}, item, {
          name: name + " | " + (item.name || item.title || "Stream"),
          title: name + " | " + (item.title || item.name || "Stream")
        });
        streams.push({ stream: stream, index: streams.length }); count++;
      });
      logger.log("[Anime Merge] " + name + ": " + count + " stream(s)");
    });
    streams.sort(function (a, b) { return resolution(b.stream) - resolution(a.stream) || a.index - b.index; });
    const seen = new Set();
    return streams.filter(function (entry) {
      const key = keyFor(entry.stream);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).map(function (entry) { return entry.stream; });
  }
  function onSettings() {
    const kuro = factories.find(function (entry) { return entry.name === "Kuro"; });
    const provider = kuro && kuro.make(nativeFetch);
    return provider && typeof provider.onSettings === "function" ? provider.onSettings() : [];
  }
  return { getStreams: getStreams, onSettings: onSettings };
}

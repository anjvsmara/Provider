// Test-only provider for the CC BY 3.0 Big Buck Bunny sample.
// (c) copyright 2008, Blender Foundation / www.bigbuckbunny.org
// Source: https://test-videos.co.uk/bigbuckbunny/mp4-h264
const PAGE = "https://test-videos.co.uk/bigbuckbunny/mp4-h264";
const ORIGIN = "https://test-videos.co.uk";
const TEST_IDS = new Set(["10378", "tmdb:10378", "tt1254207", "imdb:tt1254207", "tvdb:12352"]);

function findSamples(html) {
  const found = new Map();
  const re = /<a\b[^>]*?\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  for (const match of String(html).matchAll(re)) {
    const raw = match[1] || match[2] || match[3];
    let link;
    try { link = new URL(raw, PAGE); } catch (_) { continue; }
    if (link.origin !== ORIGIN || link.search || link.hash || link.username || link.password) continue;
    // Only small, ten-second H.264 test clips; never build a URL that was not present.
    const file = /^\/vids\/bigbuckbunny\/mp4\/h264\/(1080|720|360)\/Big_Buck_Bunny_\1_10s_1MB\.mp4$/.exec(link.pathname);
    if (!file || found.has(file[1])) continue;
    found.set(file[1], {
      name: "Open Video Probe",
      title: "Big Buck Bunny - 10s test clip | CC BY 3.0 | Blender Foundation",
      quality: file[1] + "p",
      url: link.href
    });
  }
  return [...found.values()].sort((a,b) => parseInt(b.quality,10)-parseInt(a.quality,10));
}

async function getStreams(id,type,season,episode) {
  if (type !== "movie" || !TEST_IDS.has(String(id).toLowerCase())) return [];
  const start = Date.now();
  try {
    const r = await fetch(PAGE);
    if (r.status !== 200) {
      console.log("[OpenVideoProbe] SOURCE_HTTP_" + r.status);
      return [];
    }
    const list = findSamples(await r.text());
    console.log("[OpenVideoProbe] HTTP 200 | found=" + list.length +
      " | qualities=" + list.map(x=>x.quality).join(",") +
      " | elapsedMs=" + (Date.now()-start));
    return list;
  } catch (e) {
    console.log("[OpenVideoProbe] FAILED | " + String(e && e.message || e).slice(0,120));
    return [];
  }
}

if (typeof module !== "undefined" && module.exports) module.exports = {getStreams, findSamples};
else global.getStreams = getStreams;

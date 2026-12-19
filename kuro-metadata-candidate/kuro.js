const t = "https://kuroproxy.anjvsmara.workers.dev", e = "https://kuronime.sbs", n = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
let r = [];
const i = ["dsvplay.com", "vidhidevip.com", "callistanise.com", "vidhidepro", "vidhide", "krakenfiles.com"], a = ["pixeldrain.com", "mp4upload.com"];
function s(t) { const e = (t || "").toLowerCase(); return i.some(t => e.indexOf(t) >= 0); }
function o(t) { return t.reduce((t, e) => t.concat(e), []); }
function l(t) {
    return t.replace(/&#(\d+);/g, (t, e) => {
        try {
            return String.fromCodePoint(Number(e));
        }
        catch (t) {
            return "";
        }
    }).replace(/&#x([0-9a-f]+);/gi, (t, e) => {
        try {
            return String.fromCodePoint(parseInt(e, 16));
        }
        catch (t) {
            return "";
        }
    }).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
}
function c(t) { return l(t.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim(); }
function f(t, e) { const n = new RegExp("(?:^|\\s)" + e + "\\s*=\\s*[\"']([^\"']*)[\"']", "i"), r = t.match(n); return r ? l(r[1]) : null; }
function d(t) { const e = String(t || "").match(/(\d{3,4})\s*p/i); return e ? e[1] + "p" : "Auto"; }
function p(t) { const e = t.match(/\b(2160|1440|1080|720|480|360|240)\b/); return e ? e[1] + "p" : "Auto"; }
async function m(t, e) {
    const r = e || {}, i = await fetch(t, { ...r, headers: { "User-Agent": n, ...r.headers || {} } });
    if (i.status >= 400)
        throw new Error(`HTTP ${i.status} for ${t}`);
    return i.text();
}
async function h(e) {
    try {
        return await async function (e) { const r = await fetch(t + "/decrypt", { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": n }, body: JSON.stringify({ encoded: e }) }); return r.status >= 400 ? null : JSON.parse(await r.text()); }(e);
    }
    catch (t) {
        return null;
    }
}
function b(t) { return t.replace(/\\(['"\\])/g, "$1"); }
function y(t) {
    const e = t.match(/\}\s*\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(['"])((?:\\.|(?!\5)[^\\])*)\5\.split\('\|'\)/);
    if (!e)
        return t;
    try {
        const t = b(e[2]), n = parseInt(e[3], 10);
        let r = parseInt(e[4], 10);
        const i = b(e[6]).split("|"), a = t => (t < n ? "" : a(Math.floor(t / n))) + (t % n > 35 ? String.fromCharCode(t % n + 29) : (t % n).toString(36));
        let s = t;
        for (; r--;)
            if (i[r]) {
                const t = a(r), e = i[r];
                s = s.replace(new RegExp("\\b" + t + "\\b", "g"), () => e);
            }
        return s;
    }
    catch (e) {
        return t;
    }
}
function w(t) {
    const e = t.split("?")[0].toLowerCase();
    if (e.endsWith(".html") || e.endsWith(".htm"))
        return !1;
    const n = e.split("/");
    return !(n.length < 4 || "" === n[3]) && (e.endsWith(".m3u8") || e.endsWith(".mp4") || e.indexOf("mime=video/mp4") >= 0 || e.indexOf("mime=video%2fmp4") >= 0 || e.indexOf("googlevideo") >= 0 || e.indexOf("bloggerusercontent") >= 0 || e.indexOf("pixeldrain.com/api/file/") >= 0);
}
function S(t, e, r) {
    const i = d(r || p(t));
    if (t.indexOf("pixeldrain.com") >= 0)
        return function (t, e) { const r = t.match(/(?:u|api\/file)\/([a-zA-Z0-9_-]+)/); return r ? { name: "Pixeldrain", title: `Kuronime - Pixeldrain (${e})`, url: `https://pixeldrain.com/api/file/${r[1]}`, quality: e, headers: { "User-Agent": n } } : null; }(t, i);
    if (w(t)) {
        const r = function (t) { const e = (t || "").toLowerCase(); return e.indexOf("pixeldrain.com") >= 0 ? "Pixeldrain" : e.indexOf("mp4upload.com") >= 0 ? "Mp4Upload" : e.indexOf("googlevideo") >= 0 ? "Google" : e.indexOf("blogger") >= 0 || e.indexOf("blogspot") >= 0 ? "Blogger" : "Kuronime"; }(t);
        return { name: r, title: `Kuronime - ${r} (${i})`, url: t, quality: i, headers: { Referer: e, "User-Agent": n } };
    }
    return null;
}
function O(t) { return { name: t.slice(0, 400), title: "DEBUG", url: "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4", quality: "360p" }; }
const x = ["240p", "360p", "480p"], v = ["720p", "1080p"];
function k(t) { const e = new Set, n = t.filter(t => !e.has(t.url) && (e.add(t.url), !0)); return n.some(t => v.indexOf(t.quality) >= 0) ? n.filter(t => x.indexOf(t.quality) < 0) : n; }
async function N(t, e, r) {
    const i = S(t, e, r);
    if (i)
        return [i];
    if (t.indexOf("mp4upload.com") >= 0) {
        const i = await async function (t, e, r) {
            try {
                const i = await m(t, { headers: { Referer: e } }), a = y(i), s = a.match(/player\.src\(\s*["']([^"']+)["']\)/) || a.match(/src\s*:\s*["'](https?:\/\/[^"']+\.mp4[^"']*)["']/) || i.match(/player\.src\(\s*["']([^"']+)["']\)/);
                if (!s)
                    return null;
                const o = s[1];
                if (0 !== o.indexOf("http"))
                    return null;
                const l = d(r || p(o));
                return { name: "Mp4Upload", title: "Kuronime - Mp4Upload (" + l + ")", url: o, quality: l, headers: { Referer: "https://www.mp4upload.com/", "User-Agent": n } };
            }
            catch (t) {
                return null;
            }
        }(t, e, r);
        if (i)
            return [i];
        return [];
    }
    try {
        const n = y(await m(t, { headers: { Referer: e } })).replace(/\\\//g, "/"), i = [];
        for (const e of function (t) {
            const e = [], n = /<(iframe|video|source)\b[^>]*>/gi;
            let r;
            for (; null !== (r = n.exec(t));) {
                const t = f(r[0], "src") || f(r[0], "data-src");
                t && 0 === t.indexOf("http") && e.push(t.trim());
            }
            const i = new RegExp("https?:\\/\\/[^\"'\\s<]+?(?:\\.m3u8|\\.mp4)(?!\\w)|https?:\\/\\/[^\"'\\s<]+?(?:googlevideo|blogger|blogspot|bloggerusercontent|pixeldrain)[^\"'\\s<]*", "gi");
            for (; null !== (r = i.exec(t));)
                e.push(r[0]);
            return e;
        }(n)) {
            const n = S(e, t, r);
            n && i.push(n);
        }
        return i;
    }
    catch (t) {
        return [];
    }
}
function A(t) {
    const e = [], n = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
    let r;
    for (; null !== (r = n.exec(t));)
        e.push({ tag: "<a" + r[1] + ">", inner: r[2] });
    return e;
}
function I(t) {
    for (const e of A(t)) {
        const t = f(e.tag, "href");
        if (!t || t.indexOf("/anime/") < 0)
            continue;
        const n = (e.inner.match(/<img\b[^>]*>/i) || [""])[0], r = (e.inner.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i) || ["", ""])[1], i = f(e.tag, "title") || c(r) || f(n, "alt") || c(e.inner);
        if (i)
            return { title: i.trim(), url: t.trim() };
    }
    return null;
}
async function T(t) {
    const e = function (t) { return String(t || "").replace(/\(\s*\d{4}\s*\)/g, " ").replace(/[:.~!?'"’‘“”`]/g, " ").replace(/\s+/g, " ").trim(); }(t);
    if (!e)
        return [];
    let n = await P(e);
    if (0 === n.length) {
        const t = e.split(" ").filter(t => t.length > 0);
        t.length > 3 && (n = await P(t.slice(0, 3).join(" ")));
    }
    return n;
}
let SC = new Map;
async function P(t) {
    if (SC.has(t))
        return SC.get(t);
    const p = PR(t);
    SC.set(t, p);
    if (SC.size > 40)
        SC.delete(SC.keys().next().value);
    try {
        return await p;
    }
    catch (e) {
        throw SC.delete(t), e;
    }
}

// Current public catalog schema observed in the earlier metadata audit.
// Only read the catalog app payload; do not process player/source fields.
function KIT_APP_PAGE(html) {
    if (typeof html !== "string" || !html.trim() || html.length > 5*1024*1024)
        return {state:"invalid"};
    const tags = /<!--[\s\S]*?-->|<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>/gi;
    let payload;
    for (const match of html.matchAll(tags)) {
        if (match[1] === undefined) continue;
        const attrs = new Map();
        const re = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/g;
        for (const a of match[1].matchAll(re)) {
            const key=a[1].toLowerCase();
            if (!attrs.has(key)) attrs.set(key,a[2]??a[3]??a[4]??"");
        }
        if (attrs.get("data-page") !== "app" || String(attrs.get("type")).toLowerCase() !== "application/json") continue;
        if (payload !== undefined) return {state:"invalid"};
        payload=match[2];
    }
    if (payload === undefined) return {state:"legacy"};
    try {
        const page=JSON.parse(payload);
        if (!page || !page.props || typeof page.props !== "object" || Array.isArray(page.props)) return {state:"invalid"};
        if (page.props.isLocked === true || page.props.isPreview === true) return {state:"restricted"};
        return {state:"ok",page};
    } catch (_) { return {state:"invalid"}; }
}
function KIT_CATALOG_PATH(href) {
    if (typeof href !== "string" || href.includes("\\")) return null;
    const origin = new URL(e).origin;
    const raw = href.startsWith(origin + "/") ? href.slice(origin.length) : href;
    const m = /^\/anime\/([^/?#]+)\/?$/.exec(raw);
    if (!m || !/^(?:\p{L}|\p{N}|[-_]|%[0-9a-f]{2})+$/iu.test(m[1])) return null;
    try {
        const slug=decodeURIComponent(m[1]);
        if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) return null;
        return {slug,url:origin+raw};
    } catch (_) { return null; }
}
function KIT_CATALOG_SEARCH(html) {
    const p=KIT_APP_PAGE(html);
    if (p.state !== "ok") return {state:p.state,records:[]};
    if (p.page.component !== "archive/Show" || !Array.isArray(p.page.props.anime))
        return {state:"invalid",records:[]};
    const rows=p.page.props.anime;
    const bySlug=new Map(), conflicts=new Set();
    let skipped=0;
    for (const row of rows) {
        const path=row && KIT_CATALOG_PATH(row.href);
        const title=row && typeof row.title === "string" ? row.title.trim() : "";
        if (!path || !title) { skipped++; continue; }
        const item={title,url:path.url};
        if (bySlug.has(path.slug)) {
            if (bySlug.get(path.slug).title !== title) conflicts.add(path.slug);
        } else bySlug.set(path.slug,item);
    }
    for (const slug of conflicts) bySlug.delete(slug);
    return {state:skipped||conflicts.size?"partial":"ok",records:[...bySlug.values()],input:rows.length,skipped,conflicts:conflicts.size};
}
async function PR(t) {
    const html = await m(`${e}/?s=${encodeURIComponent(t)}`, { headers: { Referer: e } });
    const current = KIT_CATALOG_SEARCH(html);
    if (current.state !== "legacy") {
        console.log("[Kuro Metadata] catalog=" + current.state + " rows=" + (current.input??0) + " accepted=" + current.records.length);
        if (current.state === "restricted") throw Error("Akses metadata katalog dibatasi situs");
        if (current.state === "invalid") throw Error("Format metadata katalog tidak dikenali");
        return current.records;
    }
    const n = html.split(/<div[^>]*\bid=["']sidebar["']/i)[0], r = [], i = /<article\b[^>]*class="[^"]*\bbs\b[^"]*"[^>]*>([\s\S]*?)<\/article>/gi;
    let a;
    for (; null !== (a = i.exec(n));) {
        const t = I(a[1]);
        t && r.push(t);
    }
    for (const t of A(n)) {
        if (!/\bseries\b/.test(f(t.tag, "class") || ""))
            continue;
        const e = f(t.tag, "href");
        if (!e || e.indexOf("/anime/") < 0)
            continue;
        const n = f(t.tag, "title") || c(t.inner);
        n && r.push({ title: n.trim(), url: e.trim() });
    }
    const s = new Set;
    return r.filter(t => !s.has(t.url) && (s.add(t.url), !0));
}
async function _(t) {
    const n = KIT_SHOW_CACHE.get(t) || await m(t, { headers: { Referer: e } }), r = n.search(/class="[^"]*bixbox[^"]*bxcl/), i = r >= 0 ? n.slice(r) : n, a = [], s = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
    let o;
    for (; null !== (o = s.exec(i));) {
        const t = A(o[1]).find(t => (f(t.tag, "href") || "").indexOf("/nonton-") >= 0);
        if (!t)
            continue;
        const e = f(t.tag, "href"), n = c(t.inner), r = n.match(/Episode\s+(\d+(?:\.\d+)?)/i);
        a.push({ title: n, episodeNum: r ? parseFloat(r[1]) : null, url: e.trim() });
    }
    return a;
}

function HOME_SLUG(t) {
    return String(t || "").toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
async function HOME_EPISODE(titles, episode) {
    try {
        const html = await m(e + "/", { headers: { Referer: e } });
        const wanted = new Set((titles || []).map(HOME_SLUG).filter(Boolean));
        for (const a of A(html)) {
            const href = f(a.tag, "href");
            if (!href) continue;
            const path = href.split("?")[0].split("#")[0];
            const match = path.match(/\/nonton-(.+)-episode-(\d+(?:\.\d+)?)(?:\/|$)/i);
            if (!match || Number(match[2]) !== Number(episode)) continue;
            if (!wanted.has(HOME_SLUG(match[1]))) continue;
            return {
                title: c(a.inner) || f(a.tag, "title") || match[1],
                episodeNum: Number(match[2]),
                url: new URL(href, e).href
            };
        }
    } catch (err) {}
    return null;
}
async function R(t, e, n) {
    const r = [], i = /<iframe\b[^>]*>/gi;
    let a;
    for (; null !== (a = i.exec(t));) {
        const t = (f(a[0], "src") || f(a[0], "data-src") || "").trim();
        0 !== t.indexOf("http") || n.has(t) || s(t) || r.push(t);
    }
    return o(await Promise.all(r.map(t => N(t, e))));
}
function U(t) { return (String(t || "").match(/^https?:\/\/([^\/]+)/) || [])[1] || "?"; }
async function $(t) {
    const n = await m(t, { headers: { Referer: e } }), i = n.match(/var\s+_0xa100d42aa\s*=\s*["']([^"']+)["']/);
    if (!i)
        return "halaman episode tidak punya sumber video", k(await R(n, t, new Set));
    let l;
    try {
        const n = await m("https://animeku.org/api/v9/sources", { method: "POST", headers: { "Content-Type": "application/json", Origin: e, Referer: t, Accept: "application/json, text/plain, */*" }, body: JSON.stringify({ id: i[1] }) });

        l = JSON.parse(n);

    }
    catch (e) {
        return "API sumber gagal: " + e.message, k(await R(n, t, new Set));
    }
    const u = l.mirror ? await h(l.mirror) : null;

    u || ("mirror tidak bisa di-decode");
    const c = function (t) {
        const e = [];
        if (!t)
            return e;
        if (t.embed)
            for (const n in t.embed) {
                const r = t.embed[n];
                for (const t in r) {
                    const i = r[t];
                    i && 0 === i.indexOf("http") && e.push({ url: i, quality: n });
                }
            }
        for (const n of ["filelions", "blog", "raw"]) {
            const r = t[n];
            r && 0 === r.indexOf("http") && e.push({ url: r, quality: "Auto" });
        }
        return e;
    }(u);
    r = c.map(t => U(t.url));
    const f = c.filter(t => !s(t.url) && function (t) { const e = (t || "").toLowerCase(); return a.some(t => e.indexOf(t) >= 0) || w(t); }(t.url));
    if (0 === f.length)
        return c.length > 0 ? "semua host diskip/tidak didukung: " + r.join(",") : u && ("mirror kosong"), k(await R(n, t, new Set));
    let d = [];
    const fast = f
        .filter(e => e.url.indexOf("pixeldrain.com") >= 0 || w(e.url))
        .map(e => S(e.url, t, e.quality))
        .filter(Boolean);

    if (fast.length) {
        d = fast;
    } else {
        const mp4 = f.filter(e => e.url.indexOf("mp4upload.com") >= 0);
        d = o(await Promise.all(
            mp4.map(e => N(e.url, t, e.quality).catch(() => []))
        ));
    }
    if (0 === d.length) {
        "host terdaftar tapi gagal di-resolve (kemungkinan mati/diubah): " + f.map(t => U(t.url)).join(",");
        const e = new Set(f.map(t => t.url));
        d = await R(n, t, e);
    }
    return k(d);
}
const q = { 30984: { 17: 50 } }, K = t + "/mapping";
const KIT_SEA = /(?:\b(\d+)(?:st|nd|rd|th)\s+season\b)|(?:\bseason\s*(\d+)\b)|(?:第\s*(\d+)\s*期)/i;
function KIT_SEASON(t) {
    const value = String(t || "");
    if (/\bfinal\s+season\b/i.test(value))
        return "final";
    const q = value.match(KIT_SEA);
    return q ? Number(q[1] || q[2] || q[3]) : null;
}
function KIT_RESULT_SEASON(item) {
    const titleSeason = KIT_SEASON(item && item.title);
    if (titleSeason != null) return titleSeason;
    return KIT_SEASON(String(item && item.url || "").replace(/[-_]+/g, " "));
}
function KIT_ANCHOR_KEY(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function KIT_PART(t) { const q = String(t || "").match(/\bpart\s*(\d+)\b/i); return q ? Number(q[1]) : null; }
function KIT_BASE(t) {
    return String(t || "")
        .replace(/\(\s*\d{4}\s*\)/g, " ")
        .replace(/\s*\([^)]*\)/g, " ")
        .replace(/\b(?:the\s+)?final\s+season\b/gi, " ")
        .replace(/thousand[\s-]*year[\s-]*blood[\s-]*war/gi, " sennen kessen hen ")
        .replace(/\b\d+(?:st|nd|rd|th)\s+season\b|\bseason\s*\d+\b|subtitle\s*indonesia|sub\s*indo/gi, " ")
        .replace(/第\s*\d+\s*期/g, " ")
        .replace(/[:.~!?'"’‘“”`\-–—,\[\]]/g, " ")
        .replace(/\s+/g, " ")
        .toLowerCase()
        .trim();
}
function KIT_QUERY(t) {
    return String(t || "")
        .replace(/\b(\d+)(?:st|nd|rd|th)\s+season\b/gi, "Season $1")
        .replace(/thousand[\s-]*year[\s-]*blood[\s-]*war/gi, "Sennen Kessen-hen");
}
function KIT_KEY(x) { return String(x || "").replace(/\s+/g, ""); }
function KIT_PICK(results, titles) {
    const entrySeason = titles.map(KIT_SEASON).find(x => x != null) || 1;
    const entryPart = titles.map(KIT_PART).find(x => x != null) ?? null;
    const bases = [];
    titles.forEach((title, index) => {
        const value = KIT_BASE(title);
        if (value && !bases.some(x => x.value === value))
            bases.push({ value, index });
    });

    let best = null;
    const full = new Map();
    KIT_AMBIG = null;

    const oneEdit = (a, b) => {
        if (Math.abs(a.length - b.length) > 1) return false;
        let i = 0, j = 0, edits = 0;
        while (i < a.length && j < b.length) {
            if (a[i] === b[j]) {
                i++; j++;
            } else {
                if (++edits > 1) return false;
                if (a.length > b.length) i++;
                else if (b.length > a.length) j++;
                else { i++; j++; }
            }
        }
        return edits + ((i < a.length || j < b.length) ? 1 : 0) <= 1;
    };

    for (const r of results) {
        const ps = KIT_RESULT_SEASON(r);
        const part = KIT_PART(r.title);

        if (!(ps === entrySeason || (ps == null && entrySeason === 1)))
            continue;
        if (entryPart != null && part != null && part !== entryPart)
            continue;

        const anchors = titles
            .filter(title => KIT_SEASON(title) === entrySeason)
            .map(KIT_ANCHOR_KEY)
            .filter(Boolean);

        const candidateKey = KIT_ANCHOR_KEY(
            String(r.title || "") + " " +
            String(r.url || "").replace(/[-_]+/g, " ")
        );

        if (anchors.some(key => candidateKey.includes(key))) {
            const anchorBase = KIT_BASE(r.title);
            const anchorKey = KIT_KEY(anchorBase);
            if (anchorBase) {
                full.set(anchorKey, { item: r, score: 3 });
                if (!best || best.score < 3)
                    best = { item: r, score: 3 };
            }
            continue;
        }

        const rb = KIT_BASE(r.title);
        if (!rb)
            continue;

        const rKey = KIT_KEY(rb);
        const rWords = rb.split(" ");
        const rSet = new Set(rWords);

        for (const b of bases) {
            let score;

            if (KIT_KEY(b.value) === rKey) {
                score = 3 - b.index * 0.01;
            } else {
                const bWords = b.value.split(" ");
                const bSet = new Set(bWords);
                const entryInPage =
                    bWords.filter(w => rSet.has(w)).length / bWords.length;
                const pageInEntry =
                    rWords.filter(w => bSet.has(w)).length / rWords.length;

                const nearMatch =
                    bWords.length >= 3 &&
                    bWords.length === rWords.length &&
                    bWords.filter((w, i) => w === rWords[i]).length === bWords.length - 1 &&
                    bWords.some((w, i) => w !== rWords[i] && oneEdit(w, rWords[i]));

                if (entryInPage < 0.8 || pageInEntry < 0.8) {
                    if (!nearMatch) continue;
                }

                score = nearMatch
                    ? 2.5 - b.index * 0.001
                    : Math.min(entryInPage, pageInEntry) - b.index * 0.001;
            }

            if (score >= 0.999) {
                const old = full.get(rKey);
                if (!old || score > old.score)
                    full.set(rKey, { item: r, score });
            }

            if (!best || score > best.score)
                best = { item: r, score };
        }
    }

    if (full.size) {
        const ranked = [...full.values()].sort((a, b) => b.score - a.score);
        const highest = ranked[0].score;
        const tied = ranked.filter(x => Math.abs(x.score - highest) < 0.0001);

        if (tied.length > 1) {
            KIT_AMBIG = tied.map(x => x.item);
            return null;
        }

        return ranked[0].item;
    }

    return best ? best.item : null;
}

const KIT_OVERRIDE = {
    "11": "Naruto Kecil",
    "49444": "Bleach: Sennen Kessen-hen Final Part",
};
const KIT_EPISODE_OFFSET = {
    "45619": 12,
};
let KIT_AMBIG = null;

// D1 pilot: optional metadata corroboration only, never a playback URL source.
const KIT_STAGE_ENDPOINT = "https://anime-resolver-lab-stage.anjvsmara.workers.dev/v1/stage-match";
function onSettings() {
    return [{type:"text",key:"stageEngineToken",label:"Metadata staging token (opsional)",placeholder:"Masukkan token staging di perangkat",description:"Token STAGE_ENGINE_TOKEN untuk pencocokan identitas saja. Kosongkan untuk memakai pencocokan lama. Jangan gunakan D1 API token."}];
}
function KIT_STAGE_TOKEN() {
    const token = typeof SCRAPER_SETTINGS !== "undefined" && SCRAPER_SETTINGS && SCRAPER_SETTINGS.stageEngineToken;
    return typeof token === "string" ? token.trim() : "";
}
function KIT_STAGE_SLUG(url) {
    try {
        const u = new URL(url, e);
        if (u.origin !== new URL(e).origin || u.username || u.password || u.search || u.hash) return null;
        const m = /^\/anime\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/i.exec(u.pathname);
        return m ? m[1].toLowerCase() : null;
    } catch (_) { return null; }
}
function KIT_STAGE_ELIGIBLE(body, catalogId) {
    if (!body || body.catalogId !== catalogId || body.mode !== "staging-metadata" ||
        body.metadataSource !== "supplied_kitsu_metadata") return null;
    const match = body.match;
    if (!match || match.status !== "matched" || match.stop !== false ||
        match.next !== "metadata_verification" || typeof match.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(match.slug) ||
        !Array.isArray(match.candidates)) return null;
    const candidates = match.candidates.filter(x => x && x.status === "eligible" && x.evidenceLevel === "captured_metadata");
    if (candidates.length !== 1 || candidates[0].slug !== match.slug) return null;
    return match.slug;
}
async function KIT_STAGE_MATCH(kitId, kit) {
    const token = KIT_STAGE_TOKEN();
    if (token.length < 24 || !kit || !kit.kitsuJson) return null;
    const catalogId = "kitsu:" + kitId;
    let timer;
    try {
        const request = (async () => {
            const response = await fetch(KIT_STAGE_ENDPOINT, {
                method:"POST", redirect:"manual",
                headers:{Authorization:"Bearer " + token,"Content-Type":"application/json"},
                body:JSON.stringify({catalogId,kitsuJson:kit.kitsuJson})
            });
            if (response.status !== 200) return null;
            const body = JSON.parse(await response.text());
            const slug = KIT_STAGE_ELIGIBLE(body,catalogId);
            console.log("[Kuro Metadata] index=" + (slug ? "corroborated" : "inconclusive"));
            return slug;
        })();
        // The original path must remain usable even if the staging Worker is slow.
        return await Promise.race([request,new Promise(resolve => {timer=setTimeout(() => resolve(null),1000);})]);
    } catch (_) {
        console.log("[Kuro Metadata] index unavailable; existing matcher retained");
        return null;
    } finally { if (timer != null) clearTimeout(timer); }
}
// A captured metadata hint is never a synthetic result or proof of current presence.
// When a current search result conflicts with it, require the existing detail check
// to independently agree; otherwise do not choose an uncertain identity.
async function KIT_STAGE_RECONCILE(pick, results, titles, expectedType, movieAliases, slug, verify = KIT_VERIFY) {
    if (!slug || !pick) return {pick,conflict:false};
    if (KIT_STAGE_SLUG(pick.url) === slug) return {pick,conflict:false};
    const current = results.filter(r => r && KIT_STAGE_SLUG(r.url) === slug);
    if (!current.length) {
        // Incomplete search/index: do not treat lack of a current result as proof.
        console.log("[Kuro Metadata] captured hint absent from current results; existing matcher retained");
        return {pick,conflict:false};
    }
    const candidates = [pick,...current].filter((r,i,all) => all.findIndex(x => x.url === r.url) === i);
    const confirmed = await verify(candidates,titles,expectedType,movieAliases);
    if (confirmed && KIT_STAGE_SLUG(confirmed.url) === slug) {
        console.log("[Kuro Metadata] current detail and index agree");
        return {pick:confirmed,conflict:false};
    }
    console.log("[Kuro Metadata] conflicting identity evidence; no automatic selection");
    return {pick:null,conflict:true};
}
async function KIT_STAGE_RECOVER(results,titles,expectedType,movieAliases,slug,ambiguous=KIT_AMBIG,checked=KIT_SHOW_CACHE,verify=KIT_VERIFY) {
    if (!slug || ambiguous) return null;
    const current = results.filter(r => r && KIT_STAGE_SLUG(r.url) === slug);
    if (current.length !== 1 || checked.has(current[0].url)) return null;
    // One extra metadata detail check only if the original bounded verifier did
    // not inspect this actual search result. Never synthesize a page or guess.
    const result = await verify(current,titles,expectedType,movieAliases);
    if (result && KIT_STAGE_SLUG(result.url) === slug) {
        console.log("[Kuro Metadata] previously uninspected identity confirmed");
        return result;
    }
    return null;
}
function KIT_STAGE_RESULTS(items) {
    // The baseline reports errors by returning a public demo video. Never treat
    // that diagnostic placeholder as a playable result for the requested title.
    return Array.isArray(items) ? items.filter(x => {
        if (!x || typeof x.url !== "string") return false;
        if (x.title === "DEBUG" || /^https?:\/\/test-videos\.co\.uk\//i.test(x.url)) {
            console.log("[Kuro Metadata] " + String(x.name || "No result").slice(0,400));
            return false;
        }
        return /^https?:\/\//i.test(x.url);
    }) : [];
}

async function KIT_TITLES(kitId) {
    if (KIT_OVERRIDE[kitId])
        return { titles: [KIT_OVERRIDE[kitId]], type: null };
    const raw = JSON.parse(await m("https://kitsu.io/api/edge/anime/" + kitId));
    const at = raw.data.attributes || {};
    const kitsuJson = {data:{id:raw.data.id,type:raw.data.type,attributes:{
        canonicalTitle:at.canonicalTitle,titles:at.titles,abbreviatedTitles:at.abbreviatedTitles,
        subtype:at.subtype,showType:at.showType,startDate:at.startDate,episodeCount:at.episodeCount
    }}};
    const names = at.titles || {};
    const cand = [names.en_jp, at.canonicalTitle, names.en].concat(at.abbreviatedTitles || [])
        .filter(x => x && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(x));
    const type = String(at.subtype || at.showType || "").trim().toLowerCase();
    return {
        titles: [...new Set(cand)],
        movieAlias: names.en || names.en_us || null,
        type: type || null,
        kitsuJson
    };
}
async function KIT_SEARCH(titles) {
    const seen = new Set();
    const queries = [];
    for (const q of titles.flatMap(x => [x, KIT_QUERY(x)])) {
        const key = q.toLowerCase().replace(/\s+/g, " ").trim();
        if (!key || seen.has(key))
            continue;
        seen.add(key);
        queries.push(q);
    }
    const parts = await Promise.all(queries.slice(0, 4).map(q => T(q)));
    const seenUrl = new Set();
    return [].concat(...parts).filter(x => !seenUrl.has(x.url) && seenUrl.add(x.url));
}
function KIT_DEBUG(results, titles) {
    const title = titles[0] || "judul dari Kitsu";
    const candidates = results.slice(0, 3).map(item => item.title).filter(Boolean);
    if (!results.length)
        return "Anime tidak ditemukan di Kuronime: " + title;
    return "Judul belum cocok di Kuronime: " + title
        + (candidates.length ? " | Kandidat pencarian: " + candidates.join(" / ") : "");
}
let KIT_SHOW_CACHE = new Map();
function KIT_ALT_TEXT(html) {
    const text = String(html || "")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ");
    const hit = text.match(/\bJudul\s*:/i);
    if (!hit)
        return "";
    const rest = text.slice(hit.index + hit[0].length);
    const stop = rest.search(/\b(?:Genre|Status|Studio|Tayang|Season|Tipe|Durasi|Released|Updated)\s*:/i);
    return KIT_KEY(KIT_BASE(stop < 0 ? rest.slice(0, 400) : rest.slice(0, stop)));
}
function KIT_PAGE_TYPE(html) {
    const text = String(html || "")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ");
    const hit = text.match(/\bTipe\s*:\s*(TV|Movie)\b/i);
    return hit ? hit[1].toLowerCase() : null;
}
function KIT_ENTRY_SEASON(titles) {
    return titles.map(KIT_SEASON).find(x => x != null) || 1;
}

function KIT_PAGE_TEXT(html) {
    return KIT_ANCHOR_KEY(
        String(html || "")
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/&nbsp;|&#160;/gi, " ")
            .replace(/&amp;/gi, "&")
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&quot;/gi, '"')
            .replace(/\s+/g, " ")
    );
}

async function KIT_VERIFY(results, titles, expectedType, movieAliases) {
    const entrySeason = KIT_ENTRY_SEASON(titles);
    const entryPart = titles.map(KIT_PART).find(x => x != null) ?? null;

    const anchors = [...new Set(titles
        .map(KIT_ANCHOR_KEY)
        .filter(k => k.length >= (expectedType === "movie" ? 8 : 18)))];

    if (!anchors.length)
        return null;

    const cands = results.filter(r => {
        if (expectedType === "movie") return true;
        const ps = KIT_RESULT_SEASON(r);
        const part = KIT_PART(r.title);
        return (ps === entrySeason || ps == null)
            && (entryPart == null || part == null || part === entryPart);
    }).slice(0, expectedType === "movie" ? 12 : 8);

    const checked = await Promise.all(cands.map(async r => {
        try {
            const html = await m(r.url, { headers: { Referer: e } });
            KIT_SHOW_CACHE.set(r.url, html);

            const pageType = KIT_PAGE_TYPE(html);
            ;
            if (expectedType === "movie") {
                ;
            }
            if (expectedType && pageType !== expectedType)
                return null;

            const pageKey = KIT_PAGE_TEXT(html);
            const anchorHits = anchors.filter(k => pageKey.includes(k));
            if (expectedType === "movie") {
                ;
            }
            if (anchorHits.length) return r;

            if (expectedType === "movie" && movieAliases && movieAliases.length) {
                const alt = KIT_ALT_TEXT(html);
                ;
                ;
                ;
                ;
                ;

                const generic = new Set(["demon", "slayer", "kimetsu", "no", "yaiba", "the", "movie"]);

                for (const alias of movieAliases) {
                    const words = KIT_BASE(alias).split(" ")
                        .filter(w => w.length >= 3 && !generic.has(w));

                    for (let i = 0; i < words.length - 1; i++) {
                        const phrase = KIT_ANCHOR_KEY(words[i] + words[i + 1]);
                        if (phrase.length >= 10 && alt.includes(phrase))
                            return r;
                    }
                }
            }
            return null;
        }
        catch (err) {
            return null;
        }
    }));

    const hits = checked.filter(Boolean);

    if (hits.length > 1) {
        KIT_AMBIG = hits;
        return null;
    }

    KIT_AMBIG = null;
    return hits.length === 1 ? hits[0] : null;
}

async function KIT(raw, epParam) {
    try {
        const mm = String(raw).match(/^kitsu:(\d+)(?::(\d+))?/i);
        const ep = mm[2] ? Number(mm[2]) : (epParam == null ? null : Number(epParam));
        const siteEpisode = ep + (KIT_EPISODE_OFFSET[mm[1]] || 0);
        if (!ep)
            return [O("Nomor episode tidak terbaca dari ID Kitsu")];
        const kit = await KIT_TITLES(mm[1]);
        const titles = kit.titles;
        KIT_SHOW_CACHE = new Map();
        const [res, indexSlug] = await Promise.all([KIT_SEARCH(titles), KIT_STAGE_MATCH(mm[1],kit)]);
        let pick = KIT_PICK(res, titles);
        if (!pick) {
            KIT_AMBIG = null;
            pick = await KIT_VERIFY(res, titles, kit.type);
        }
        if (!pick) pick = await KIT_STAGE_RECOVER(res,titles,kit.type,[],indexSlug);
        if (pick) {
            const review = await KIT_STAGE_RECONCILE(pick,res,titles,kit.type,[],indexSlug);
            if (review.conflict) return [O("Identitas judul berbeda antara index dan metadata situs")];
            pick = review.pick;
        }
        if (!pick) {
            if (KIT_AMBIG)
                return [O("Ada beberapa judul yang cocok: " + KIT_AMBIG.map(x => x.title).join(" / "))];
            return [O(KIT_DEBUG(res, titles))];
        }
        const eps = await _(pick.url);
        let hit = eps.find(x => x.episodeNum === siteEpisode);
        if (!hit) {
            hit = await HOME_EPISODE(titles.concat([pick.title]), siteEpisode);
        }
        if (!hit) {
            const nums = eps
                .map(x => x.episodeNum)
                .filter(x => Number.isFinite(x));
            const range = nums.length
                ? Math.min(...nums) + "–" + Math.max(...nums)
                : null;

            return [O(nums.length
                ? "Judul ditemukan: " + pick.title
                    + " | Episode " + siteEpisode + " (Kitsu " + ep + ") tidak tersedia di Kuronime"
                    + " | Episode terbaca: " + nums.length
                    + " | Rentang nomor: " + range
                : "Judul ditemukan: " + pick.title
                    + " | Daftar episode tidak tersedia atau tidak terbaca di Kuronime")];
        }
        const st = await $(hit.url);
        return st.length ? st : [O("Episode ditemukan, tetapi link stream tidak tersedia")];
    }
    catch (e) {
        return [O("Pencarian gagal: " + e.message)];
    }
}

async function KIT_MOVIE(raw) {
    try {
        const mm = String(raw).match(/^kitsu:(\d+)(?::\d+)?$/i);
        if (!mm)
            return [O("ID movie Kitsu tidak valid")];

        const kit = await KIT_TITLES(mm[1]);
        if (kit.type && kit.type !== "movie")
            return [O("Data Kitsu bukan anime movie: " + kit.type)];

        const titles = kit.titles || [];
        if (!titles.length)
            return [O("Judul movie dari Kitsu kosong")];

        const movieAliases = [kit.movieAlias].filter(Boolean);
        ;

        KIT_SHOW_CACHE = new Map();
        const [results,indexSlug] = await Promise.all([KIT_SEARCH(titles), KIT_STAGE_MATCH(mm[1],kit)]);
        let pick = await KIT_VERIFY(results, titles, "movie", movieAliases);
        if (!pick) pick = await KIT_STAGE_RECOVER(results,titles,"movie",movieAliases,indexSlug);
        if (pick) {
            const review = await KIT_STAGE_RECONCILE(pick,results,titles,"movie",movieAliases,indexSlug);
            if (review.conflict) return [O("Identitas movie berbeda antara index dan metadata situs")];
            pick = review.pick;
        }

        if (!pick) {
            if (KIT_AMBIG)
                return [O("Movie memiliki beberapa kandidat: " +
                    KIT_AMBIG.map(x => x.title).join(" / "))];
            return [O(KIT_DEBUG(results, titles))];
        }

        const html = KIT_SHOW_CACHE.get(pick.url) ||
            await m(pick.url, { headers: { Referer: e } });

        const watch = A(html).map(a => ({
            url: f(a.tag, "href"),
            title: c(a.inner)
        })).find(x =>
            x.url &&
            /\/nonton-/i.test(x.url) &&
            /episode\s*movie|nonton/i.test(x.title)
        );

        if (!watch)
            return [O("Halaman movie ditemukan, tetapi link Nonton tidak ditemukan: " + pick.title)];

        const watchUrl = new URL(watch.url, pick.url).href;
        const streams = await $(watchUrl);

        if (!Array.isArray(streams))
            return [O("Parser movie tidak menghasilkan daftar stream")];

        const valid = streams.filter(x =>
            x && typeof x.url === "string" &&
            /^https?:\/\//i.test(x.url) &&
            !/test-videos\.co\.uk/i.test(x.url)
        );

        return valid.length
            ? valid
            : [O("Halaman movie ditemukan, tetapi stream valid belum tersedia")];

    } catch (err) {
        return [O("Movie gagal diproses: " + err.message)];
    }
}

async function X(id, type, season, episode) {
    const raw = String(id);
    if (!/^kitsu:\d+(?::\d+)?$/i.test(raw)) {
        console.log("[Kuro Metadata] ID tidak didukung: Kuro membutuhkan ID Kitsu");
        return [];
    }
    const result = String(type) === "movie" ? await KIT_MOVIE(raw) : await KIT(raw,episode);
    return KIT_STAGE_RESULTS(result);
}

"undefined" != typeof module && module.exports
    ? (module.exports = { getStreams: X, onSettings, KIT_STAGE_ELIGIBLE, KIT_STAGE_SLUG, KIT_STAGE_RESULTS, KIT_STAGE_MATCH, KIT_STAGE_RECONCILE, KIT_STAGE_RECOVER, KIT_CATALOG_SEARCH, KIT_APP_PAGE })
    : (global.getStreams = X, global.onSettings = onSettings);

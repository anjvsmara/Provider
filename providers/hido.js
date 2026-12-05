const t = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
    n = ["mirrored.to", "dsvplay.com", "vidhidevip.com", "callistanise.com", "vidhidepro", "vidhide", "krakenfiles.com"],
    KIT_BASE_URL = "https://v10.hidoristream.online";

function i(t) { if (!t)
    return ""; const e = t.replace(/\s+/g, ""); try {
    if ("function" == typeof atob)
        return atob(e);
}
catch (t) { } try {
    return function (t) { let e = "", n = 0; for (; n < t.length;) {
        const i = t[n++];
        let r;
        r = i < 128 ? i : i >= 192 && i < 224 ? (31 & i) << 6 | 63 & t[n++] : i >= 224 && i < 240 ? (15 & i) << 12 | (63 & t[n++]) << 6 | 63 & t[n++] : (7 & i) << 18 | (63 & t[n++]) << 12 | (63 & t[n++]) << 6 | 63 & t[n++], r >= 65536 ? (r -= 65536, e += String.fromCharCode(55296 + (r >> 10), 56320 + (1023 & r))) : e += String.fromCharCode(r);
    } return e; }(function (t) { const e = []; let n = 0, i = 0; for (let r = 0; r < t.length; r++) {
        const s = t.charAt(r);
        if ("=" === s)
            break;
        const o = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".indexOf(s);
        o < 0 || (n = 16777215 & (n << 6 | o), i += 6, i >= 8 && (i -= 8, e.push(n >> i & 255)));
    } return e; }(e));
}
catch (t) {
    return "";
} }

function r(t) { const message=String(t).slice(0,400); console.log("[Hido] "+message); return {name:message,title:"DEBUG",url:"https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4",quality:"360p"}; }

async function s(e, n) { const i = n || {}, r = "undefined" != typeof AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(1e4) : void 0, s = await fetch(e, { ...i, signal: r, headers: { "User-Agent": t, ...i.headers || {} } }); if (s.status >= 400)
    throw new Error(`HTTP ${s.status} for ${e}`); return s.text(); }

function o(t) { return (t || "").replace(/&#(\d+);/g, (t, e) => { try {
    return String.fromCodePoint(Number(e));
}
catch (t) {
    return "";
} }).replace(/&#x([0-9a-f]+);/gi, (t, e) => { try {
    return String.fromCodePoint(parseInt(e, 16));
}
catch (t) {
    return "";
} }).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " "); }

function a(t) { return o((t || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim(); }

function l(t, e) { const n = new RegExp("(?:^|\\s)" + e + "\\s*=\\s*[\"']([^\"']*)[\"']", "i"), i = (t || "").match(n); return i ? o(i[1]) : null; }

function c(t) { if (!t)
    return null; const e = String(t).match(/\b(2160|1440|1080|720|480|360|240)\s*p?\b/i); return e ? e[1] + "p" : null; }

function u(t) { return (t || "").replace(/\b(Sub(\s*)?(title)?\s*Indonesia|Subtitle\s*Indonesia|Sub\s*Indo)\b/gi, "").replace(/\s+/g, " ").trim(); }



function p(t) { const e = [], n = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi; let i; for (; null !== (i = n.exec(t));)
    e.push({ tag: "<a" + i[1] + ">", inner: i[2] }); return e; }

async function g(path) {
    const url = /^https?:\/\//i.test(path)
        ? path
        : KIT_BASE_URL.replace(/\/$/, "") + "/" + String(path || "").replace(/^\//, "");
    const html = await s(url, { headers: { Referer: KIT_BASE_URL + "/" } });
    return { html, url };
}

const y = new Map();
async function b(t) {
    const key = String(t || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (y.has(key)) return y.get(key);

    const task = (async () => {
        const { html } = await g("/?s=" + encodeURIComponent(t));
        // Utamakan container kartu hasil, bukan wrapper induk .postbody.
        const listStart = html.search(/class=["'][^"']*\blistupd\b[^"']*["']/i);
        const fallbackStart = html.search(/class=["'][^"']*(?:postbody|result|main-content)[^"']*["']/i);
        const start = listStart >= 0 ? listStart : fallbackStart;
        if (start < 0) return [];
        const open = html.lastIndexOf("<",start);
        const tail = html.slice(open);
        const tag = tail.match(/^<([a-z][a-z0-9]*)\b/i);
        if(!tag)return [];
        const pattern=new RegExp("<(/?)"+tag[1]+"\\b[^>]*>","gi");
        let depth=0,close=-1,m;
        while((m=pattern.exec(tail))){
            depth+=m[1]?-1:1;
            if(depth===0){close=pattern.lastIndex;break;}
        }
        if(close<0)return [];
        const area=tail.slice(0,close);

        const out = [];
        const seen = new Set();
        const add = (href, title) => {
            if (!href || !/(?:\/anime\/|\/series\/)/i.test(href)) return;
            let clean = href;
            if (clean.startsWith("/")) clean = KIT_BASE_URL.replace(/\/$/, "") + clean;
            if (!clean.startsWith(KIT_BASE_URL+"/") || !/^\/(?:anime|series)\/[^/?#]+\/?$/i.test(clean.slice(KIT_BASE_URL.length))) return;
            clean=clean.replace(/\/+$/,"")+"/";
            if(seen.has(clean))return;

            let name = u(title || "");
            if (!name) {
                let slug = clean.split(/[?#]/)[0].split("/").filter(Boolean).pop() || "";
                try { slug = decodeURIComponent(slug); } catch (_) {}
                name = slug.replace(/[-_]+/g, " ");
            }
            name = name.replace(/\s+/g, " ").trim();
            if (name) {
                seen.add(clean);
                out.push({ title: name, url: clean });
            }
        };

        const articles = /<article\b[^>]*>([\s\S]*?)<\/article>/gi;
        let match;
        while ((match = articles.exec(area))) {
            const article = match[1];
            for (const link of p(article)) {
                const href = l(link.tag, "href") || "";
                if (!/(?:\/anime\/|\/series\/)/i.test(href)) continue;
                const imgAlt = (link.inner.match(/<img\b[^>]*\balt=["']([^"']+)["']/i) || [])[1];
                const heading = article.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/i)
                    || article.match(/<div[^>]*class="[^"]*\btt\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
                add(href, l(link.tag, "title") || a(heading ? heading[1] : "") || imgAlt || a(link.inner));
            }
        }

        // Fallback untuk tema yang tidak membungkus kartu hasil dengan elemen <article>.
        if (!out.length) {
            for (const link of p(area)) {
                const href = l(link.tag, "href") || "";
                if (!/(?:\/anime\/|\/series\/)/i.test(href)) continue;
                const imgAlt = (link.inner.match(/<img\b[^>]*\balt=["']([^"']+)["']/i) || [])[1];
                add(href, l(link.tag, "title") || imgAlt || a(link.inner));
            }
        }
        return out;
    })();

    y.set(key, task);
    if (y.size > 40) y.delete(y.keys().next().value);
    try {
        return await task;
    } catch (err) {
        y.delete(key);
        throw err;
    }
}

async function w(t) {
 const q=String(t||"").replace(/×/g,"x").replace(/\(\s*\d{4}\s*\)/g," ").replace(/[:.~!?'"’‘“”`\-–—]/g," ").replace(/\s+/g," ").trim();
 if(!q)return [];
 // Tidak memperlebar pencarian otomatis dengan tiga kata pertama.
 return b(q);
}

async function S(t, showCache) { const e = (showCache && showCache.get(t)) || (await g(t)).html; let n = ""; const i = e.search(/class="[^"]*(?:eplister|bxcl|episodelist)[^"]*"/i); if (i >= 0) {
    const t = e.slice(i), r = t.search(/class="[^"]*(?:sidebar|widgets|footer|comment)[^"]*"/i);
    n = r > 0 ? t.slice(0, r) : t.slice(0, 15e3);
} const r = []; if (!n)
    for (const t of p(e)) {
        const e = l(t.tag, "href") || "";
        if (!/episode|\/nonton-/i.test(e) || !e.startsWith("http"))
            continue;
        const n = a(t.inner), i = n.match(/(?:episode|eps?|ep)\s*(\d+(?:\.\d+)?)/i) || e.match(/episode-?(\d+(?:\.\d+)?)/i);
        r.push({ title: n, episodeNum: i ? parseFloat(i[1]) : null, url: e });
    } const s = /<li\b[^>]*>([\s\S]*?)<\/li>/gi; let o; for (; n && null !== (o = s.exec(n));) {
    const t = p(o[1]).find(t => { const e = l(t.tag, "href") || ""; return e.startsWith("http") && (e.indexOf("episode") >= 0 || e.indexOf("/nonton-") >= 0 || /\d/.test(a(t.inner))); });
    if (!t)
        continue;
    const e = l(t.tag, "href");
    if (!e)
        continue;
    const n = a(t.inner), i = n.match(/(?:episode|eps?|ep)\s*(\d+(?:\.\d+)?)/i) || e.match(/(?:episode|eps?|ep)-?(\d+(?:\.\d+)?)/i);
    r.push({ title: n, episodeNum: i ? parseFloat(i[1]) : null, url: e });
} const c = new Set; return r.filter(t => !(!t.url || c.has(t.url)) && (c.add(t.url), !0)); }

function x(t) { const e = (t || "").toLowerCase().trim(); if (!e.startsWith("http") || function (t) { const e = (t || "").toLowerCase(); return n.some(t => e.indexOf(t) >= 0); }(e))
    return !1; return !!(e.includes("hidoristream") || e.includes("ayokunjungi") || e.includes("storagehidori") || e.includes("stotagehidori") || e.includes("storeghido") || e.includes("createmyakun123")) && (!(/\/stream\/?$/i.test(e) || /\/files\/?$/i.test(e) || /\/media\/?$/i.test(e) || /\/stream-vid\/?$/i.test(e)) && (e.includes(".m3u8") || e.includes(".mp4") || /\/stream\/[a-z0-9_-]+/i.test(e) || /\/stream-vid\/[a-z0-9_-]+/i.test(e) || /\/files\/[a-z0-9_-]+/i.test(e) || /\/media\/[a-z0-9_-]+/i.test(e))); }

function k(e, n, i, movieMode) { if (!x(e) || !e.toLowerCase().includes("storeghido"))
    return null; const r = n || function (t) { const e = (t || "").match(/(?:_|\/|\.|\b)(2160|1440|1080|720|480|360|240)(?:p|_|\/|\.|\b)/i); return e ? e[1] + "p" : "Auto"; }(e), s = function (t) { const e = (t || "").toLowerCase(); return e.includes("ayokunjungi") ? "Hidori (Server 1)" : e.includes("storeghido") || e.includes("stotagehidori") || e.includes("storagehidori") ? "Hidori (Server 2)" : "Hidori Direct"; }(e); return { name: s, title: `${s} (${r})`, url: e, quality: r, headers: { Referer: i, "User-Agent": t } }; }

async function $(t, movieMode) { const { html: e, url: n } = await g(t), r = []; let s = e; const o = /<option[^>]+value=["']([A-Za-z0-9+/=]{20,})["']/gi; let u; for (; null !== (u = o.exec(e));) {
    const t = i(u[1]);
    t && t.includes("http") && (s += "\n" + t);
} const f = /<(?:div|tr|li|p)\b[^>]*class="[^"]*(?:soraddl|soraurlx|dlbox|download|mirror|server)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|tr|li|p)>/gi; let d; for (; null !== (d = f.exec(s));) {
    const t = d[1], e = c(t);
    for (const i of p(t)) {
        const t = l(i.tag, "href") || l(i.tag, "value");
        if (t && t.startsWith("http")) {
            const s = k(t, c(a(i.inner)) || e, n, movieMode);
            s && r.push(s);
        }
    }
} const h = /<option\b[^>]*value=["']([^"']+)["'][^>]*>([\s\S]*?)<\/option>/gi; let m; for (; null !== (m = h.exec(s));) {
    let t = m[1].trim();
    const e = c(a(m[2])) || c(t);
    if (t.startsWith("http")) {
        const i = k(t, e, n, movieMode);
        i && r.push(i);
    }
} const y = /<iframe\b[^>]*>/gi; let b; for (; null !== (b = y.exec(s));) {
    const t = l(b[0], "data-litespeed-src") || l(b[0], "data-src") || l(b[0], "src");
    if (t && t.startsWith("http")) {
        const e = k(t, null, n, movieMode);
        e && r.push(e);
    }
} const w = /https?:\/\/[^"'\s<>]+?(?:\.m3u8|\.mp4|\/stream\/[a-zA-Z0-9_-]+|\/stream-vid\/[a-zA-Z0-9_-]+|\/files\/[a-zA-Z0-9_-]+|\/media\/[a-zA-Z0-9_-]+)(?:\?[^"'\s<>]*)?/gi; let v; for (; null !== (v = w.exec(s));) {
    const t = k(v[0], null, n, movieMode);
    t && r.push(t);
} const S = new Map; for (const t of r) {
    if (!t || !t.url)
        continue;
    const e = t.url.trim().replace(/\/$/, "");
    if (S.has(e)) {
        "Auto" === S.get(e).quality && "Auto" !== t.quality && S.set(e, t);
    }
    else
        S.set(e, t);
} return Array.from(S.values()).sort((a, b) => {
    const rank = q => q === "1080p" ? 10000 : (parseInt(q, 10) || 0);
    return rank(b.quality) - rank(a.quality);
}); }

const KIT_SEA = /(?:\b(\d+)(?:st|nd|rd|th)\s+season\b)|(?:\bseason\s*(\d+)\b)|(?:第\s*(\d+)\s*期)/i;
function KIT_SEASON(t) {
    const value = String(t || "");
    const numeric = value.match(KIT_SEA);
    if (numeric)
        return Number(numeric[1] || numeric[2] || numeric[3]);
    const roman = value.match(/\b(II|III|IV|V)\s*$/i);
    if (!roman)
        return null;
    return ({ II: 2, III: 3, IV: 4, V: 5 })[roman[1].toUpperCase()];
}
function KIT_RESULT_SEASON(item) {
    const titleSeason = KIT_SEASON(item && item.title);
    if (titleSeason != null) return titleSeason;
    return KIT_SEASON(String(item && item.url || "").replace(/[-_]+/g, " "));
}
function KIT_ANCHOR_KEY(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function KIT_TRAILING_SEASON(t) {
    const match = String(t || "").match(/\s+(\d+)\s*$/);
    return match ? Number(match[1]) : null;
}
function KIT_BASE(t, confirmedSeason) {
    let value = String(t || "");
    if (confirmedSeason != null && KIT_TRAILING_SEASON(value) === Number(confirmedSeason))
        value = value.replace(/\s+(?:season\s+)?\d+\s*$/i, " ");
    return value
        .replace(/\(\s*\d{4}\s*\)/g, " ")
        .replace(/thousand[\s-]*year[\s-]*blood[\s-]*war/gi, " sennen kessen hen ")
        .replace(/\b\d+(?:st|nd|rd|th)\s+season\b|\bseason\s*\d+\b|\bpart\s*\d+\b|subtitle\s*indonesia|sub\s*indo/gi, " ")
        .replace(/\s+\b(?:II|III|IV|V)\s*$/i, " ")
        .replace(/第\s*\d+\s*期/g, " ")
        .replace(/[:.~!?'"’‘“”\x60\-–—,\[\]]/g, " ")
        .replace(/\s+/g, " ")
        .toLowerCase()
        .trim();
}
function KIT_QUERY(t) {
    // Normalisasi format season ordinal dan angka Romawi ke format pencarian situs.
    return String(t || "")
        .replace(/\b(\d+)(?:st|nd|rd|th)\s+season\b/gi, "Season $1")
        .replace(/\b(II|III|IV|V)\s*$/i, (_, roman) => "Season " + ({ II: 2, III: 3, IV: 4, V: 5 })[roman.toUpperCase()])
        .replace(/thousand[\s-]*year[\s-]*blood[\s-]*war/gi, "Sennen Kessen-hen");
}
function KIT_KEY(x) { return String(x || "").replace(/\s+/g, ""); }
// Pencocokan judul dua arah: kata entri harus ada di halaman, dan kata halaman harus ada di entri.
// Ini mencegah "Naruto" cocok dengan "Boruto: Naruto Next Generations" atau "Naruto Shippuden".
// Judul yang sama persis (abaikan spasi/tanda baca) selalu diterima.
function KIT_TITLE_KEY(value) {
    return u(String(value || "")).normalize("NFKC").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
        .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"");
}
function KIT_QUALIFIERS(value) {
    const text = u(String(value || "")).normalize("NFKC").replace(/[-_]+/g," ").trim();
    const season = /\bfinal\s+season\b/i.test(text) ? "final" : KIT_SEASON(text);
    const trailing = text.match(/^(.+\p{L})\s+(\d{1,2})$/u);
    const part = text.match(/\b(?:part|cour)\s*(\d+)\b/i);
    return {season:season ?? (trailing ? Number(trailing[2]) : null),part:part ? Number(part[1]) : null};
}
function KIT_SIGNATURE(value) {
    const q=KIT_QUALIFIERS(value);
    let text=u(String(value||"")).normalize("NFKC").replace(/[-_]+/g," ");
    if(q.season!==null)text=text.replace(/\b(?:the\s+)?final\s+season\b|\b\d+(?:st|nd|rd|th)\s+season\b|\bseason\s*\d+\b|第\s*\d+\s*期/gi," ").replace(/\s+(?:II|III|IV|V|\d{1,2})\s*$/i," ");
    text=text.replace(/\b(?:part|cour)\s*\d+\b/gi," ").replace(/\(\s*\d{4}\s*\)/g," ");
    return {key:KIT_TITLE_KEY(text),season:q.season,part:q.part};
}
function KIT_IDENTITY(candidate,titles,primary) {
    const want=titles.map(KIT_SIGNATURE).filter(x=>x.key);
    const reqSeason=want.find(x=>x.season!==null)?.season ?? 1;
    const reqPart=want.find(x=>x.part!==null)?.part ?? null;
    const actual=KIT_SIGNATURE(primary || candidate);
    const alias=KIT_SIGNATURE(candidate);
    if(!alias.key || (actual.season??alias.season??1)!==reqSeason || (actual.part??alias.part??null)!==reqPart)return false;
    if(actual.season!==null && alias.season!==null && actual.season!==alias.season)return false;
    if(actual.part!==null && alias.part!==null && actual.part!==alias.part)return false;
    return want.some(x=>x.key===alias.key && (x.season===null || x.season===reqSeason) && (x.part===null || x.part===reqPart));
}
function KIT_PICK(results,titles,requestState) {
    const exact=results.filter(item=>KIT_IDENTITY(item.title,titles,item.title));
    requestState.ambig=exact.length>1?exact:null;
    requestState.bestScore=exact.length===1?1:0;
    return exact.length===1?exact[0]:null;
}
function KIT_METADATA_TITLES(at) {
    const names = at.titles || {};
    const values = [names.en_jp, at.canonicalTitle, names.en, names.en_us, ...Object.values(names),
        ...(Array.isArray(at.abbreviatedTitles) ? at.abbreviatedTitles : []),
        ...(Array.isArray(at.synonyms) ? at.synonyms : []),
        typeof at.slug === "string" ? at.slug.replace(/[-_]+/g," ") : ""];
    const seen = new Set();
    return values.filter(x => typeof x === "string" && x.trim()).map(x => x.trim()).filter(x => {
        const key = KIT_TITLE_KEY(x);
        if (!key || seen.has(key)) return false;
        seen.add(key); return true;
    });
}
async function KIT_TITLES(kitId) {
    const at = JSON.parse(await s("https://kitsu.io/api/edge/anime/" + kitId)).data.attributes || {};
    return KIT_METADATA_TITLES(at);
}
function KIT_SHORT_QUERY(title) {
    const raw = String(title || "").trim();
    if (!raw) return "";
    const colon = raw.indexOf(":");
    if (colon > 0) {
        const head = raw.slice(0, colon).trim();
        if (head.split(/\s+/).length >= 4) return head;
    }
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length >= 9) {
        const prefix = words.slice(0, 7).join(" ");
        const season = KIT_SEASON(raw);
        return season != null && KIT_SEASON(prefix) == null ? prefix + " Season " + season : prefix;
    }
    return "";
}
async function KIT_SEARCH(titles) {
    const showCache=new Map(),results=[],seenUrl=new Set(),seenQuery=new Set();
    const state={ambig:null,bestScore:0};
    const full=titles.slice(0,8);
    const variants=titles.flatMap(title=>{
        const words=String(title).trim().split(/[\s-]+/).filter(Boolean);
        return [KIT_QUERY(title),KIT_SHORT_QUERY(title),words.length>=4?words.slice(-3).join(" "):"",words.length>=4?words.slice(0,3).join(" "):""];
    });
    const queries=[];
    for(const q of full.concat(variants)) {
        const key=KIT_TITLE_KEY(q);
        if(!key||seenQuery.has(key))continue;
        seenQuery.add(key);queries.push(q);
        if(queries.length>=12)break;
    }
    for(let i=0;i<queries.length;i+=3){
        const batches=await Promise.all(queries.slice(i,i+3).map(q=>w(q)));
        for(const batch of batches)for(const item of batch||[])if(item.url&&!seenUrl.has(item.url)){seenUrl.add(item.url);results.push(item);}
        const pick=KIT_PICK(results,titles,state);
        if(pick||state.ambig)return {results,pick,ambig:state.ambig,showCache};
    }
    return {results,pick:null,ambig:null,showCache};
}
function KIT_DEBUG(results, titles, movie = false) {
    const title = titles[0] || "judul dari Kitsu";
    const candidates = results.slice(0, 3).map(item => item.title).filter(Boolean);
    if (!results.length)
        return (movie ? "Film" : "Anime") + " tidak ada di situs: " + title;
    return "Judul belum cocok: " + title
        + (candidates.length ? " | Kandidat pencarian: " + candidates.join(" / ") : "");
}
// Ambil daftar "Judul:" (judul alternatif, termasuk Inggris) dari halaman anime Kuronime.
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
function KIT_ENTRY_SEASON(titles) {
    return titles.map(KIT_SEASON).find(x => x != null) ?? null;
}
// Dipakai hanya jika pencocokan judul utama gagal: buka maksimal 2 kandidat yang season-nya cocok,
// lalu cek apakah daftar "Judul:" halamannya memuat judul Kitsu (termasuk judul Inggris).
function KIT_PAGE_TITLE(html) {
    const source = String(html || "")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ");

    const match =
        source.match(/<h1\b[^>]*class=["'][^"']*entry-title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i) ||
        source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);

    if (!match) return "";

    const title = match[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/&(?:#8220|#8221|ldquo|rdquo);/gi, '"');

    return KIT_KEY(KIT_BASE(title));
}

// Fallback sangat terbatas: hanya membentuk URL episode langsung dari halaman anime yang sudah cocok.
function KIT_EPISODE_MATCH(item, titles, ep) {
    if (!item || Number(item.episodeNum) !== Number(ep)) return false;
    const urlSlug = String(item.url || "").split(/[?#]/)[0].split("/").filter(Boolean).pop() || "";
    const candidates = [item.title, urlSlug.replace(/[-_]+/g, " ")].filter(Boolean);
    const wanted = titles.map(title => KIT_KEY(KIT_BASE(title))).filter(key => key.length >= 8);
    return candidates.some(candidate => {
        const core = KIT_KEY(KIT_BASE(String(candidate).replace(/\b(?:episode|eps?|ep)\s*0*\d+(?:\.\d+)?[\s\S]*$/i, " ")));
        if (!core) return false;
        return wanted.some(key => {
            if (core.includes(key) || key.includes(core)) return true;
            const a = [...new Set(key.match(/[a-z0-9]+/g) || [])];
            const b = [...new Set(core.match(/[a-z0-9]+/g) || [])];
            if (a.length < 2 || b.length < 2) return false;
            const bs = new Set(b);
            return a.filter(word => bs.has(word)).length / a.length >= 0.9;
        });
    });
}

// Hindari bergantung pada global URL: beberapa embedded JS runtime Nuvio tidak mengeksposnya.
function KIT_ABSOLUTE_URL_PARTS(value) {
    const match = String(value || "").trim().match(/^([a-z][a-z0-9+.-]*:\/\/[^/?#]+)(\/[^?#]*)?(?:[?#][\s\S]*)?$/i);
    return match ? { origin: match[1], pathname: match[2] || "/" } : null;
}
function KIT_DIRECT_EPISODE_URL(item, ep) {
    const parts = KIT_ABSOLUTE_URL_PARTS(item && item.url);
    if (!parts || !Number.isFinite(Number(ep)) || Number(ep) < 1) return "";
    let slug = parts.pathname.replace(/^\/(?:anime|series)\//i, "/").replace(/\/+$/, "");
    slug = slug.slice(slug.lastIndexOf("/") + 1);
    slug = slug.replace(/-subtitle-indonesia$/i, "");
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) return "";
    return parts.origin + "/" + slug + "-episode-" + Number(ep) + "-subtitle-indonesia/";
}
function KIT_DIRECT_EPISODE_VALID(html, url, titles, ep) {
    const parts = KIT_ABSOLUTE_URL_PARTS(url);
    if (!parts || !parts.pathname.toLowerCase().includes("-episode-" + Number(ep) + "-")) return false;
    const source = String(html || "")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ");
    const candidates = [];
    const headings = /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi;
    const docTitles = /<title\b[^>]*>([\s\S]*?)<\/title>/gi;
    let match;
    while ((match = headings.exec(source))) candidates.push(match[1]);
    while ((match = docTitles.exec(source))) candidates.push(match[1]);
    return candidates.some(candidate => {
        const raw = o(candidate.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
        const episodeMatch = raw.match(/\b(?:episode|eps?|ep)\s*0*(\d+(?:\.\d+)?)/i);
        return !!episodeMatch && Number(episodeMatch[1]) === Number(ep);
    });
}
async function KIT_DIRECT_EPISODE(item, titles, ep) {
    const url = KIT_DIRECT_EPISODE_URL(item, ep);
    if (!url) return null;
    try {
        const page = await g(url);
        if (!KIT_DIRECT_EPISODE_VALID(page.html, page.url, titles, ep)) return null;
        return { url: page.url, html: page.html };
    } catch (_) {
        return null;
    }
}

async function KIT_VERIFY(results,titles,showCache) {
    const wanted=titles.map(KIT_SIGNATURE).filter(x=>x.key);
    const season=wanted.find(x=>x.season!==null)?.season??1;
    const part=wanted.find(x=>x.part!==null)?.part??null;
    const cands=results.filter(item=>{
        const q=KIT_QUALIFIERS(item.title);
        return (q.season??1)===season && (q.part??null)===part;
    }).map(item=>{
        const words=u(item.title).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>=3);
        const score=Math.max(0,...titles.map(title=>{
            const set=new Set(u(title).toLowerCase().split(/[^\p{L}\p{N}]+/u));
            return words.filter(x=>set.has(x)).length;
        }));
        return {item,score};
    }).sort((a,b)=>b.score-a.score).slice(0,6);
    const checked=await Promise.all(cands.map(async ({item})=>{
        try{
            const html=(await g(item.url)).html;
            showCache.set(item.url,html);
            const clean=String(html).replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ");
            const head=clean.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
            if(!head)return null;
            const primary=a(head[1]);
            const aliases=[primary];
            // Animestream stores the alternative names in .alter in the main series header.
            // Restrict the lookup to the header, never recommendations or episode rows.
            const infoStart=clean.search(/<div\b[^>]*\bclass=["'][^"']*\binfox\b[^"']*["'][^>]*>/i);
            if(infoStart>=0){
                const tail=clean.slice(infoStart,infoStart+30000);
                const limit=tail.search(/<div\b[^>]*\bclass=["'][^"']*\b(?:info-content|synp|epcheck|eplister|listupd)\b[^"']*["'][^>]*>/i);
                const header=limit>=0?tail.slice(0,limit):"";
                const re=/<(span|div|p)\b[^>]*\bclass=["'][^"']*\balter\b[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi;
                let match;
                while((match=re.exec(header)))aliases.push(...a(match[2]).split(/[,;、，|]+/).map(x=>x.trim()).filter(Boolean));
            }
            const text=a(clean);
            const alt=text.match(/(?:^|\s)(?:Judul(?:\s+Alternatif)?|Alternative\s+Titles?|Synonyms)\s*:\s*(.+?)(?=\s+(?:Genre|Status|Studio|Tayang|Season|Tipe|Durasi|Released|Updated)\s*:|$)/i);
            if(alt)aliases.push(...alt[1].slice(0,500).split(/[,;、，|]+/).map(x=>x.trim()));
            return aliases.some(alias=>KIT_IDENTITY(alias,titles,primary))?{...item,title:primary}:null;
        }catch(_){return null;}
    }));
    const hits=checked.filter(Boolean);
    return hits.length>1?{ambiguous:hits}:hits.length===1?{item:hits[0]}:null;
}
async function KIT(raw, epParam) {
    try {
        const mm = String(raw).match(/^kitsu:(\d+)(?::(\d+))?/i);
        const ep = mm[2] ? Number(mm[2]) : (epParam == null ? null : Number(epParam));
        if (!ep)
            return [r("Nomor episode tidak valid")];
        const titles = await KIT_TITLES(mm[1]);
        const search = await KIT_SEARCH(titles);
        const res = search.results;
        let pick = search.pick;
        if (!pick && search.ambig)
            return [r("Ada beberapa judul yang cocok: " + search.ambig.map(x => x.title).join(" / "))];
        if (!pick) {
            const verified = await KIT_VERIFY(res, titles, search.showCache);
            if (verified && verified.ambiguous)
                return [r("Ada beberapa judul yang cocok: " + verified.ambiguous.map(x => x.title).join(" / "))];
            pick = verified && verified.item;
        }
        if (!pick)
            return [r(KIT_DEBUG(res, titles))];
        const eps = await S(pick.url, search.showCache);
        const hit = eps.find(x => KIT_EPISODE_MATCH(x, titles.concat([pick.title]), ep));
        if (!hit) {
            // Fallback hanya saat indeks episode normal gagal; judul dan nomor episode wajib cocok.
            const direct = await KIT_DIRECT_EPISODE(pick, titles, ep);
            if (!direct) {
                if (!eps.length)
                    return [r("Daftar episode belum tersedia: " + pick.title)];
                return [r("Episode " + ep + " belum tersedia: " + pick.title + " (tersedia " + eps.length + " episode)")];
            }
            const directStreams = await $(direct.url);
            return directStreams.length ? directStreams : [r("Episode ditemukan, tetapi link stream tidak tersedia")];
        }
        const st = await $(hit.url);
        return st.length ? st : [r("Episode ditemukan, tetapi link stream tidak tersedia")];
    }
    catch (e) {
        return [r("Pencarian gagal: " + e.message)];
    }
}

async function KIT_MOVIE(raw) {
    try {
        const mm = String(raw).match(/^kitsu:(\d+)/i);
        if (!mm) return [r("ID Kitsu tidak valid")];

        const kitId = mm[1];
        const data = JSON.parse(await s("https://kitsu.io/api/edge/anime/" + kitId)).data || {};
        const at = data.attributes || {};

        if (String(at.subtype || "").toLowerCase() !== "movie")
            return [r("ID Kitsu bukan film")];

        const titles = KIT_METADATA_TITLES(at);

        if (!titles.length) return [r("Judul film dari Kitsu tidak tersedia")];

        const search = await KIT_SEARCH(titles);
        let pick = search.pick;

        if (!pick && search.ambig)
            return [r("Ada beberapa judul yang cocok: " +
                search.ambig.map(x => x.title).join(" / "))];

        if (!pick) {
            const verified = await KIT_VERIFY(search.results, titles, search.showCache);
            if (verified && verified.ambiguous)
                return [r("Ada beberapa judul yang cocok: " +
                    verified.ambiguous.map(x => x.title).join(" / "))];
            pick = verified && verified.item;
        }

        if (!pick) return [r(KIT_DEBUG(search.results, titles, true))];

        let html = search.showCache.get(pick.url);
        if (!html) html = (await g(pick.url)).html;

        const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let m, watchUrl = "";

        while ((m = re.exec(html))) {
            const label = a(m[2]);
            if (!/episode\s*movie/i.test(label)) continue;

            try {
                watchUrl = new URL(m[1], pick.url).href;
                break;
            } catch (_) {}
        }

        if (!watchUrl)
            return [r("Film ditemukan, tetapi link episode tidak tersedia: " + pick.title)];

        const streams = await $(watchUrl, true);
        return streams.length ? streams :
            [r("Film ditemukan, tetapi link stream tidak tersedia")];
    } catch (e) {
        return [r("Pencarian gagal: " + e.message)];
    }
}

async function _(id, type, season, episode) {
    if (String(type) === "movie") {
        const streams = await KIT_MOVIE(id);
        return Array.isArray(streams) ? streams.filter(Boolean) : [];
    }
    if (!/^kitsu:/i.test(String(id))) {
        return [r("ID Kitsu tidak valid")];
    }
    const streams = await KIT(id, episode);
    return Array.isArray(streams) ? streams.filter(Boolean) : [];
}

"undefined" != typeof module && module.exports
  ? (module.exports = { getStreams: _ })
  : (global.getStreams = _);

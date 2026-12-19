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
function O(t) { console.log("[Kuro Experimental] "+String(t).slice(0,400)); return null; }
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
function KURO_SEARCH_PARSE(html) {
    const match = String(html).match(/<script\b(?=[^>]*\bdata-page=["']app["'])(?=[^>]*\btype=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/i);
    if (!match) throw new Error('Format halaman pencarian tidak dikenal');
    const page = JSON.parse(match[1]);
    if (page.component !== 'archive/Show' || !Array.isArray(page.props && page.props.anime)) throw new Error('Data pencarian tidak tersedia');
    if (page.props.isLocked === true) throw new Error('Pencarian dibatasi situs');
    const seen = new Set();
    const result = [];
    for (const item of page.props.anime) {
        if (!item || typeof item.title !== 'string' || typeof item.href !== 'string') continue;
        const title = item.title.trim();
        const path = item.href.startsWith(e + '/') ? item.href.slice(e.length) : item.href;
        if (!title || !/^\/anime\/[a-z0-9%_-]+\/?$/i.test(path)) continue;
        const url = e + path.replace(/\/$/, '');
        if (seen.has(url)) continue;
        seen.add(url);
        result.push({ title, url, type: item.type });
    }
    return result;
}
async function PR(t) {
    return KURO_SEARCH_PARSE(await m(e + "/anime?q=" + encodeURIComponent(t), {headers:{Referer:e}}));
}

function KURO_EP_LINK(href, base=e) {
    try {
        const url = new URL(href, base);
        if (url.origin !== new URL(e).origin) return null;
        const path = url.pathname.replace(/\/+$/, "");
        const match = path.match(/^\/(?:nonton-)?(.+)-episode-(\d+(?:\.\d+)?)(?:-subtitle-indonesia)?$/i);
        if (!match || match[1].includes("/")) return null;
        return {slug: match[1], episodeNum: Number(match[2]), url: url.href};
    } catch (_) { return null; }
}
// Temporary compatibility fallback for unavailable D1 during migration.
// Remove after the deployed alias row has been verified.
function KURO_EP_METADATA_ALIAS(html, showUrl) {
    try {
        const page = new URL(showUrl,e);
        if (page.origin !== new URL(e).origin || page.search || page.hash ||
            page.pathname.replace(/\/+$/,"") !== "/anime/one-piece-op") return null;
        const anime = KURO_META_PAGE(html,{url:showUrl});
        if (!anime || anime.slug !== "one-piece-op" ||
            KURO_META_KEY(anime.title) !== "onepiece" ||
            String(anime.type||"").toLowerCase() !== "tv") return null;
        return "one-piece";
    } catch (_) { return null; }
}
function KURO_EP_METADATA_ANCHORS(html) {
    const out=[];
    // Quote-aware, for the observed catalog only. An attribute class may contain >.
    const pattern=/<!--[\s\S]*?-->|<script\b(?:"[^"]*"|'[^']*'|[^'">])*?>[\s\S]*?<\/script\s*>|<a\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/a\s*>/gi;
    for(const match of String(html).matchAll(pattern)){
        if(match[1]===undefined)continue;
        out.push({tag:"<a"+match[1]+">",inner:match[2]});
    }
    return out;
}
function KURO_EP_LIST(html, showUrl, alias = null) {
    const slug = new URL(showUrl, e).pathname.replace(/\/+$/, "").split("/").pop();
    const seen = new Set();
    const anchors=alias ? KURO_EP_METADATA_ANCHORS(html) : A(html);
    const records=anchors.flatMap(anchor => {
        const hit = KURO_EP_LINK(f(anchor.tag, "href"), showUrl);
        if (!hit || (HOME_SLUG(hit.slug) !== HOME_SLUG(slug) &&
                     (!alias || HOME_SLUG(hit.slug)!==alias)) || seen.has(hit.url)) return [];
        seen.add(hit.url);
        return [{title: c(anchor.inner) || f(anchor.tag,"title") || hit.slug, episodeNum: hit.episodeNum, url: hit.url}];
    });
    if(alias) console.log("[Kuro Metadata] verified episode catalog alias; numbered entries="+records.length);
    return records;
}

function KURO_EP_ALIAS_HINT(anime, slug, body) {
    if (!anime || !body || body.status !== "matched" || anime.slug !== slug ||
        body.showSlug !== slug || typeof body.showTitle !== "string" ||
        !KURO_META_KEY(anime.title) || KURO_META_KEY(anime.title) !== KURO_META_KEY(body.showTitle) ||
        String(anime.type||"").toLowerCase() !== "tv" || body.mediaType !== "tv" ||
        typeof body.episodeSlug !== "string" || body.episodeSlug.length > 200 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.episodeSlug)) return null;
    return body.episodeSlug;
}
async function KURO_EP_RESOLVE_LIST(html,showUrl) {
    const regular=KURO_EP_LIST(html,showUrl);
    if(regular.length)return regular;
    const slug=KIT_STAGE_SLUG(showUrl);
    if(!slug||slug.length>200)return regular;
    let anime;
    try {anime=KURO_META_PAGE(html,{url:showUrl});} catch (_) {return regular;}
    if(!anime||String(anime.type||"").toLowerCase()!=="tv")return regular;
    let timer,alias=null,available=false;
    try {
        const request=(async()=>{
            const response=await fetch(KIT_STAGE_ALIAS_ENDPOINT+"?showSlug="+encodeURIComponent(slug),{
                method:"GET",redirect:"manual"
            });
            if(response.status!==200)return null;
            const body=JSON.parse(await response.text());
            if(body.showSlug!==slug||!["matched","not_found"].includes(body.status))return null;
            return body;
        })();
        const body=await Promise.race([request,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1000);})]);
        if(body){available=true;alias=KURO_EP_ALIAS_HINT(anime,slug,body);}
    } catch (_) {} finally {if(timer!=null)clearTimeout(timer);}
    if(!available)alias=KURO_EP_METADATA_ALIAS(html,showUrl);
    if(alias)console.log("[Kuro Metadata] episode alias source="+(available?"D1":"temporary fallback"));
    return alias?KURO_EP_LIST(html,showUrl,alias):regular;
}
async function _(t) {
    const n = KIT_SHOW_CACHE.get(t) || await m(t, { headers: { Referer: e } });
    return KURO_EP_RESOLVE_LIST(n,t);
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
            const hit = KURO_EP_LINK(href,e);
            if (!hit || hit.episodeNum !== Number(episode) || !wanted.has(HOME_SLUG(hit.slug))) continue;
            return {
                title: c(a.inner) || f(a.tag, "title") || hit.slug,
                episodeNum: hit.episodeNum,
                url: hit.url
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
const EXP_WORKER = "https://kuro-player-test.anjvsmara.workers.dev";
function onSettings() {
    return [
      {type:"info",label:"Only use for media you have permission to integrate. This dedicated Worker token is stored in app settings; the current UI may show it as plain text."},
      {type:"text",key:"workerToken",label:"Dedicated Worker token",isPassword:true,description:"Use only the scoped PROBE_TOKEN; never a Cloudflare account token."}
    ];
}
function EXP_TOKEN() {
    const cfg=typeof SCRAPER_SETTINGS==="object"&&SCRAPER_SETTINGS?SCRAPER_SETTINGS:{};
    return typeof cfg.workerToken==="string"?cfg.workerToken.trim():"";
}
async function $(episodeUrl) {
    const prefix="https://kuronime.sbs";
    if(typeof episodeUrl!=="string"||!episodeUrl.startsWith(prefix+"/"))throw Error("URL episode tidak valid");
    const path=episodeUrl.slice(prefix.length);
    const hit=path.match(/^\/([a-z0-9]+(?:-[a-z0-9]+)*)-episode-(\d+(?:\.\d+)?)-subtitle-indonesia$/);
    if(!hit)throw Error("Format episode belum didukung");
    const token=EXP_TOKEN();
    if(token.length<24)throw Error("Token Worker belum diatur");
    const response=await fetch(EXP_WORKER+"/resolve",{method:"POST",redirect:"manual",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({path})});
    if(response.status===401)throw Error("Token Worker ditolak");
    if(response.status===403||response.status===428)throw Error("Akses episode tidak diizinkan atau perlu verifikasi");
    if(response.status!==200)throw Error("Worker gagal (HTTP "+response.status+")");
    const data=JSON.parse(await response.text());
    if(data.result!=="EMBED_URL_OK")return [];
    if(data.animeSlug!==hit[1]||data.episodeSlug!==path.slice(1)||Number(data.episode)!==Number(hit[2]))throw Error("Identitas episode tidak cocok");
    if(!Array.isArray(data.embeds))return [];
    const streams=[];
    for(const item of data.embeds) {
      if(!item||item.host!=="pixeldrain"||!["1080p","720p"].includes(item.quality)||typeof item.embed!=="string")continue;
      if(!/^https:\/\/pixeldrain\.com\/u\/[a-zA-Z0-9_-]+(?:\?embed)?$/.test(item.embed))continue;
      const stream=S(item.embed,episodeUrl,item.quality);
      if(stream)streams.push(stream);
    }
    return k(streams);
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


const KIT_EPISODE_OFFSET = {
    "45619": 12,
};
let KIT_AMBIG = null;
// D1 pilot: optional metadata corroboration only, never a playback URL source.
const KIT_STAGE_ENDPOINT = "https://anime-resolver-lab-stage.anjvsmara.workers.dev/v1/metadata-match";
const KIT_STAGE_ALIAS_ENDPOINT = "https://anime-resolver-lab-stage.anjvsmara.workers.dev/v1/catalog-alias";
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
    if (!kit || !kit.kitsuJson) return null;
    const catalogId = "kitsu:" + kitId;
    let timer;
    try {
        const request = (async () => {
            const response = await fetch(KIT_STAGE_ENDPOINT, {
                method:"POST", redirect:"manual",
                headers:{"Content-Type":"application/json"},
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

function KIT_STAGE_NEEDED(pick,results,titles) {
    if (!results.length) return false;
    if (!pick) return true;
    const exact=results.filter(r=>titles.some(title=>KURO_META_EQ(title,r.title)));
    const unique=new Set(exact.map(r=>KIT_STAGE_SLUG(r.url)||r.url));
    return !(unique.size===1 && titles.some(title=>KURO_META_EQ(title,pick.title)) && unique.has(KIT_STAGE_SLUG(pick.url)||pick.url));
}

async function KIT_TITLES(kitId) {
    const raw = JSON.parse(await m("https://kitsu.io/api/edge/anime/" + kitId));
    const at = raw.data.attributes || {};
    const kitsuJson = {data:{id:raw.data.id,type:raw.data.type,attributes:{
        canonicalTitle:at.canonicalTitle,titles:at.titles,abbreviatedTitles:at.abbreviatedTitles,
        subtype:at.subtype,showType:at.showType,startDate:at.startDate,episodeCount:at.episodeCount
    }}};
    const names = at.titles || {};
    const cand = [names.en_jp, at.canonicalTitle, names.en, names.en_us, ...Object.values(names),
        ...(Array.isArray(at.abbreviatedTitles) ? at.abbreviatedTitles : []),
        ...(Array.isArray(at.synonyms) ? at.synonyms : []),
        typeof at.slug === "string" ? at.slug.replace(/-/g," ") : ""]
        .filter(x => typeof x === "string" && x.trim()).map(x=>x.trim());
    const type = String(at.subtype || at.showType || "").trim().toLowerCase();
    return {
        titles: cand.filter((x,i)=>cand.findIndex(y=>KURO_META_KEY(y)===KURO_META_KEY(x))===i),
        movieAlias: names.en || names.en_us || null,
        type: type || null,
        kitsuJson
    };
}

function KURO_META_KEY(value) {
    return String(value||"").normalize("NFKC").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"");
}

// Full title equality after rewriting only explicit numeric season notation.
// Do not drop suffixes, parts, years, or substitute similar keywords.
function KURO_META_EQ(a,b) {
    const ak=KURO_META_KEY(a), bk=KURO_META_KEY(b);
    if (!ak || !bk) return false;
    if (ak === bk) return true;
    const as=KIT_SEASON(a), bs=KIT_SEASON(b);
    if (!Number.isSafeInteger(as) || as<=0 || as!==bs || KIT_PART(a)!==KIT_PART(b)) return false;
    const canonical=x=>KURO_META_KEY(String(x).replace(/\b(\d+)(?:st|nd|rd|th)\s+season\b/gi,"Season $1"));
    return canonical(a)===canonical(b);
}
function KIT_NOTATION_REVIEW(results,titles) {
    const literal=results.some(item=>titles.some(title=>KURO_META_KEY(title)===KURO_META_KEY(item.title)));
    if (literal) return null; // retain the existing exact-title path
    const equivalent=results.filter(item=>titles.some(title=>KURO_META_EQ(title,item.title)));
    return equivalent.length ? equivalent : null;
}
function KURO_META_ALIASES(anime) {
    return [anime.title,anime.english,anime.japanese,...(Array.isArray(anime.synonyms)?anime.synonyms:[])].filter(x=>typeof x==="string").flatMap(x=>x.split(/[,;、，|]+/).concat([x])).map(x=>x.trim()).filter(Boolean);
}
function KURO_META_MATCH(anime,titles,expectedType) {
    if(!anime||typeof anime.title!=="string")return false;
    if(expectedType && String(anime.type||"").toLowerCase()!==expectedType)return false;
    const season= titles.map(KIT_SEASON).find(x=>x!=null)??1;
    const part=titles.map(KIT_PART).find(x=>x!=null)??null;
    const actualSeason=KIT_SEASON(anime.title);
    const actualPart=KIT_PART(anime.title);
    if(actualSeason!=null&&actualSeason!==season || actualPart!=null&&actualPart!==part)return false;
    return KURO_META_ALIASES(anime).some(alias=>{
        if(!titles.some(title=>KURO_META_EQ(title,alias)))return false;
        return (actualSeason??KIT_SEASON(alias)??1)===season && (actualPart??KIT_PART(alias)??null)===part;
    });
}
function KURO_META_PAGE(html,item) {
    const match=String(html).match(/<script\b(?=[^>]*\bdata-page=["']app["'])(?=[^>]*\btype=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/i);
    if(!match)return null;
    const page=JSON.parse(match[1]);
    if(page.props?.isLocked===true || page.props?.isPreview===true)return null;
    const anime=page.props?.anime;
    const slug=String(item.url||"").match(/\/anime\/([^/?#]+)\/?$/i)?.[1];
    if(!slug||!anime||Array.isArray(anime)||anime.slug!==slug)return null;
    return anime;
}
async function KIT_SEARCH(titles) {
    const seen=new Set(),queries=[];
    const add=q=>{
        const key=KURO_META_KEY(q);
        if(key&&!seen.has(key)){seen.add(key);queries.push(q);}
    };
    titles.slice(0,6).forEach(q=>{add(q);add(KIT_QUERY(q));});
    const results=[],urls=new Set();
    const merge=parts=>{for(const item of [].concat(...parts))if(!urls.has(item.url)){urls.add(item.url);results.push(item);}};
    merge(await Promise.all(queries.slice(0,6).map(q=>T(q))));
    if(results.some(item=>titles.some(title=>KURO_META_EQ(title,item.title))))return results;
    const fallback=[], roots=[];
    for(const title of titles){
        const root=title.replace(/\b(?:the\s+)?final\s+season\b|\b\d+(?:st|nd|rd|th)\s+season\b|\bseason\s*\d+\b|\b(?:part|cour)\s*\d+\b|第\s*\d+\s*期/gi," ").replace(/\s+/g," ").trim();
        if(root&&KURO_META_KEY(root)!==KURO_META_KEY(title))roots.push(root);
        const words=root.split(/\s+/).filter(Boolean);
        if(words.length>=2){
            const tail=words[words.length-1];
            if(KURO_META_KEY(tail).length>=6)fallback.push(tail);
            if(words.length>=3)fallback.push(words.slice(-2).join(" "));
        }
    }
    const start=queries.length;
    roots.forEach(add);
    fallback.forEach(add);
    const useful=queries.slice(start).filter(q=>!/^(?:(?:\d+(?:st|nd|rd|th)?|season|part|cour|final)\s*)+$/i.test(q));
    merge(await Promise.all(useful.slice(0,3).map(q=>T(q))));
    return results;
}
function KIT_DEBUG(results, titles, movie = false) {
    const title = titles[0] || "judul dari Kitsu";
    const candidates = results.slice(0, 3).map(item => item.title).filter(Boolean);
    if (!results.length)
        return (movie ? "Film" : "Anime") + " tidak ada di situs: " + title;
    return "Judul belum cocok: " + title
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

async function KIT_VERIFY(results,titles,expectedType,movieAliases) {
    const season=titles.map(KIT_SEASON).find(x=>x!=null)??1;
    const part=titles.map(KIT_PART).find(x=>x!=null)??null;
    const candidates=results.filter(item=>{
        const ps=KIT_RESULT_SEASON(item),pp=KIT_PART(item.title);
        return (ps==null||ps===season)&&(pp==null||pp===part)&&(!item.type||!expectedType||String(item.type).toLowerCase()===expectedType);
    }).map(item=>{
        const words=String(item.title).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>=3);
        const score=Math.max(0,...titles.map(title=>{const set=new Set(title.toLowerCase().split(/[^\p{L}\p{N}]+/u));return words.filter(x=>set.has(x)).length;}));
        return {item,score};
    }).sort((a,b)=>b.score-a.score).slice(0,8);
    const checked=await Promise.all(candidates.map(async ({item})=>{
        try{
            const html=await m(item.url,{headers:{Referer:e}});
            const anime=KURO_META_PAGE(html,item);
            if(!KURO_META_MATCH(anime,titles,expectedType))return null;
            KIT_SHOW_CACHE.set(item.url,html);
            return item;
        }catch(_){return null;}
    }));
    const hits=checked.filter(Boolean);
    KIT_AMBIG=hits.length>1?hits:null;
    return hits.length===1?hits[0]:null;
}
async function KIT(raw, epParam) {
    try {
        const mm = String(raw).match(/^kitsu:(\d+)(?::(\d+))?/i);
        const ep = mm[2] ? Number(mm[2]) : (epParam == null ? null : Number(epParam));
        const siteEpisode = ep + (KIT_EPISODE_OFFSET[mm[1]] || 0);
        if (!ep)
            return [O("Nomor episode tidak valid")];
        const kit = await KIT_TITLES(mm[1]);
        const titles = kit.titles;
        KIT_SHOW_CACHE = new Map();
        const res = (await KIT_SEARCH(titles)).filter(item=>!kit.type||!item.type||String(item.type).toLowerCase()===kit.type);
        let pick = KIT_PICK(res, titles);
        const notationReview=KIT_NOTATION_REVIEW(res,titles);
        if (notationReview) {
            console.log("[Kuro Metadata] full-title season notation candidates="+notationReview.length+"; detail verification required");
            pick=null;
        }
        // A fuzzy title is only a candidate; verify a structured alias before using it.
        if(pick&&!titles.some(title=>KURO_META_KEY(title)===KURO_META_KEY(pick.title))) {
            const exactSeason=titles.some(title=>KIT_SEASON(title)!=null&&KIT_SEASON(title)===KIT_RESULT_SEASON(pick)&&KIT_KEY(KIT_BASE(title))===KIT_KEY(KIT_BASE(pick.title))&&KIT_PART(title)===KIT_PART(pick.title));
            if(!exactSeason)pick=null;
        }
        const indexCandidate=pick ?? (notationReview?.length===1 ? notationReview[0] : null);
        const needsReview=KIT_STAGE_NEEDED(indexCandidate,res,titles);
        const stagePromise=needsReview ? KIT_STAGE_MATCH(mm[1],kit) : Promise.resolve(null);
        if (!needsReview) console.log("[Kuro Metadata] index skipped: " + (res.length ? "unique exact/equivalent live title" : "no live candidates"));
        if (!pick) {
            KIT_AMBIG = null;
            // Prefer the complete, equivalent title; generic Season 2 matches
            // are not relevant unless the usual matcher has no such candidate.
            pick = await KIT_VERIFY(notationReview||res, titles, kit.type);
        }
        const indexSlug=await stagePromise;
        if (!pick) pick=await KIT_STAGE_RECOVER(res,titles,kit.type,[],indexSlug);
        if (pick) {
            const review=await KIT_STAGE_RECONCILE(pick,res,titles,kit.type,[],indexSlug);
            if (review.conflict) return [O("Identitas judul berbeda antara index dan metadata situs")];
            pick=review.pick;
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
                ? "Episode " + ep + " belum tersedia: " + pick.title + " | Nomor di situs: " + siteEpisode
                    + " | Episode terbaca: " + nums.length
                    + " | Rentang nomor: " + range
                : "Daftar episode belum tersedia: " + pick.title)];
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
            return [O("ID Kitsu tidak valid")];

        const kit = await KIT_TITLES(mm[1]);
        if (kit.type && kit.type !== "movie")
            return [O("ID Kitsu bukan film: " + kit.type)];

        const titles = kit.titles || [];
        if (!titles.length)
            return [O("Judul film dari Kitsu tidak tersedia")];

        const movieAliases = [kit.movieAlias].filter(Boolean);
        ;

        KIT_SHOW_CACHE = new Map();
        const results = await KIT_SEARCH(titles);
        const pick = await KIT_VERIFY(results, titles, "movie", movieAliases);

        if (!pick) {
            if (KIT_AMBIG)
                return [O("Ada beberapa judul yang cocok: " +
                    KIT_AMBIG.map(x => x.title).join(" / "))];
            return [O(KIT_DEBUG(results, titles, true))];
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
            return [O("Film ditemukan, tetapi link episode tidak tersedia: " + pick.title)];

        const watchUrl = new URL(watch.url, pick.url).href;
        const streams = await $(watchUrl);

        if (!Array.isArray(streams))
            return [O("Film ditemukan, tetapi link stream tidak tersedia")];

        const valid = streams.filter(x =>
            x && typeof x.url === "string" &&
            /^https?:\/\//i.test(x.url) &&
            !/test-videos\.co\.uk/i.test(x.url)
        );

        return valid.length
            ? valid
            : [O("Film ditemukan, tetapi link stream tidak tersedia")];

    } catch (err) {
        return [O("Pencarian gagal: " + err.message)];
    }
}

async function X(id,type,season,episode) {
    if(String(type)==="movie") {O("Film belum didukung versi eksperimen");return [];}
    if(!/^kitsu:\d+(?::\d+)?$/i.test(String(id))) {O("ID Kitsu tidak valid");return [];}
    if(EXP_TOKEN().length<24) {O("Token Worker belum diatur");return [];}
    const streams=await KIT(id,episode);
    return Array.isArray(streams)?streams.filter(Boolean):[];
}
if(typeof module!=="undefined"&&module.exports)module.exports={getStreams:X,onSettings,KIT_STAGE_ELIGIBLE,KIT_STAGE_SLUG,KIT_STAGE_MATCH,KIT_STAGE_RECONCILE,KIT_STAGE_RECOVER,KIT_STAGE_NEEDED,KURO_META_EQ,KURO_META_MATCH,KIT_NOTATION_REVIEW,KURO_EP_LIST,KURO_EP_METADATA_ALIAS,KURO_EP_ALIAS_HINT,KURO_EP_RESOLVE_LIST};
else {global.getStreams=X;global.onSettings=onSettings;}


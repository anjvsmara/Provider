const PROVIDER_NAME = "AnikotoTV";
const TMDB_API_KEY = "12a2dcb7267c7e76ad531ee5435fe12c";

// Keys from megaplay.buzz/lib/e1-player.min.js
const SOURCE_ENC_KEY = "i?LMTAx0Q6,:}50U";
const SOURCE_ENC_IV = "W0;27ToaUpl_P%'c";
const CDN_TOKEN_SECRET = "MpCdnT0k3n!9f2K#xQ7vL5mR8wN1pY4s";
const CDN_TOKEN_TTL_SEC = 90;

// --- Pure JS UTF-8 / Base64URL helpers (Hermes / React Native / Node compatible) ---
function utf8Encode(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c < 0x80) {
      bytes.push(c);
    } else if (c < 0x800) {
      bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const c2 = str.charCodeAt(++i);
      const cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
      bytes.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    } else {
      bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
  }
  return new Uint8Array(bytes);
}

function utf8Decode(bytes) {
  let out = "";
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++];
    if (b0 < 0x80) {
      out += String.fromCharCode(b0);
    } else if ((b0 & 0xe0) === 0xc0) {
      const b1 = bytes[i++] & 0x3f;
      out += String.fromCharCode(((b0 & 0x1f) << 6) | b1);
    } else if ((b0 & 0xf0) === 0xe0) {
      const b1 = bytes[i++] & 0x3f;
      const b2 = bytes[i++] & 0x3f;
      out += String.fromCharCode(((b0 & 0x0f) << 12) | (b1 << 6) | b2);
    } else {
      const b1 = bytes[i++] & 0x3f;
      const b2 = bytes[i++] & 0x3f;
      const b3 = bytes[i++] & 0x3f;
      let cp = ((b0 & 0x07) << 18) | (b1 << 12) | (b2 << 6) | b3;
      cp -= 0x10000;
      out += String.fromCharCode(0xd800 | (cp >> 10), 0xdc00 | (cp & 0x3ff));
    }
  }
  return out;
}

const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function b64UrlDecode(str) {
  let s = String(str).replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  const out = [];
  for (let i = 0; i < s.length; i += 4) {
    const a = B64_CHARS.indexOf(s[i]);
    const b = B64_CHARS.indexOf(s[i + 1]);
    const c = i + 2 < s.length ? B64_CHARS.indexOf(s[i + 2]) : -1;
    const d = i + 3 < s.length ? B64_CHARS.indexOf(s[i + 3]) : -1;
    out.push((a << 2) | (b >> 4));
    if (c !== -1) out.push(((b & 15) << 4) | (c >> 2));
    if (d !== -1) out.push(((c & 3) << 6) | d);
  }
  return new Uint8Array(out);
}

function b64UrlEncode(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_CHARS[a >> 2];
    out += B64_CHARS[((a & 3) << 4) | (b >> 4)];
    if (i + 1 < bytes.length) out += B64_CHARS[((b & 15) << 2) | (c >> 6)];
    if (i + 2 < bytes.length) out += B64_CHARS[c & 63];
  }
  return out.replace(/\+/g, "-").replace(/\//g, "_");
}

// --- Pure JS AES-256-CBC Decrypt ---
const AES_SBOX = new Uint8Array([
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
]);
const AES_INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++) AES_INV_SBOX[AES_SBOX[i]] = i;

const AES_RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];

function gmul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p;
}

function aes256ExpandKey(keyBytes) {
  const w = new Uint8Array(240);
  w.set(keyBytes.subarray(0, 32));
  let bytesGenerated = 32;
  let rconIdx = 0;
  const temp = new Uint8Array(4);
  while (bytesGenerated < 240) {
    for (let i = 0; i < 4; i++) temp[i] = w[bytesGenerated - 4 + i];
    if (bytesGenerated % 32 === 0) {
      const t = temp[0];
      temp[0] = AES_SBOX[temp[1]] ^ AES_RCON[rconIdx++];
      temp[1] = AES_SBOX[temp[2]];
      temp[2] = AES_SBOX[temp[3]];
      temp[3] = AES_SBOX[t];
    } else if (bytesGenerated % 32 === 16) {
      for (let i = 0; i < 4; i++) temp[i] = AES_SBOX[temp[i]];
    }
    for (let i = 0; i < 4; i++) {
      w[bytesGenerated] = w[bytesGenerated - 32] ^ temp[i];
      bytesGenerated++;
    }
  }
  return w;
}

function aes256DecryptBlock(block, w) {
  const s = new Uint8Array(block);
  const addRoundKey = (r) => {
    const off = r * 16;
    for (let i = 0; i < 16; i++) s[i] ^= w[off + i];
  };
  const invShiftRows = () => {
    let t;
    t = s[13]; s[13] = s[9]; s[9] = s[5]; s[5] = s[1]; s[1] = t;
    t = s[2]; s[2] = s[10]; s[10] = t;
    t = s[6]; s[6] = s[14]; s[14] = t;
    t = s[3]; s[3] = s[7]; s[7] = s[11]; s[11] = s[15]; s[15] = t;
  };
  const invSubBytes = () => {
    for (let i = 0; i < 16; i++) s[i] = AES_INV_SBOX[s[i]];
  };
  const invMixColumns = () => {
    for (let c = 0; c < 4; c++) {
      const i = c * 4;
      const a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
      s[i]     = gmul(a0, 14) ^ gmul(a1, 11) ^ gmul(a2, 13) ^ gmul(a3, 9);
      s[i + 1] = gmul(a0, 9)  ^ gmul(a1, 14) ^ gmul(a2, 11) ^ gmul(a3, 13);
      s[i + 2] = gmul(a0, 13) ^ gmul(a1, 9)  ^ gmul(a2, 14) ^ gmul(a3, 11);
      s[i + 3] = gmul(a0, 11) ^ gmul(a1, 13) ^ gmul(a2, 9)  ^ gmul(a3, 14);
    }
  };

  addRoundKey(14);
  for (let r = 13; r >= 1; r--) {
    invShiftRows();
    invSubBytes();
    addRoundKey(r);
    invMixColumns();
  }
  invShiftRows();
  invSubBytes();
  addRoundKey(0);
  return s;
}

function aes256CbcDecrypt(ciphertext, keyBytes, ivBytes) {
  const w = aes256ExpandKey(keyBytes);
  const out = new Uint8Array(ciphertext.length);
  let prev = ivBytes;
  for (let off = 0; off < ciphertext.length; off += 16) {
    const block = ciphertext.subarray(off, off + 16);
    const dec = aes256DecryptBlock(block, w);
    for (let i = 0; i < 16; i++) out[off + i] = dec[i] ^ prev[i];
    prev = block;
  }
  const pad = out[out.length - 1];
  if (pad < 1 || pad > 16) throw new Error("Invalid PKCS7 padding");
  for (let i = out.length - pad; i < out.length; i++) {
    if (out[i] !== pad) throw new Error("Invalid PKCS7 padding");
  }
  return out.subarray(0, out.length - pad);
}

// --- Pure JS SHA-256 & HMAC-SHA256 ---
const SHA256_K = new Uint32Array([
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
]);

function sha256(msgBytes) {
  const len = msgBytes.length;
  const bitLenHi = Math.floor((len * 8) / 0x100000000);
  const bitLenLo = (len * 8) >>> 0;
  const padLen = ((len + 9 + 63) & ~63);
  const padded = new Uint8Array(padLen);
  padded.set(msgBytes);
  padded[len] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padLen - 8, bitLenHi, false);
  dv.setUint32(padLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outDv = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => outDv.setUint32(idx * 4, val, false));
  return out;
}

function hmacSha256(keyBytes, msgBytes) {
  let k = keyBytes;
  if (k.length > 64) k = sha256(k);
  const ipad = new Uint8Array(64);
  const opad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    const b = i < k.length ? k[i] : 0;
    ipad[i] = b ^ 0x36;
    opad[i] = b ^ 0x5c;
  }
  const inner = new Uint8Array(64 + msgBytes.length);
  inner.set(ipad);
  inner.set(msgBytes, 64);
  const innerHash = sha256(inner);
  const outer = new Uint8Array(64 + 32);
  outer.set(opad);
  outer.set(innerHash, 64);
  return sha256(outer);
}

function padBytes(str, len) {
  const src = utf8Encode(String(str));
  const out = new Uint8Array(len);
  out.set(src.subarray(0, Math.min(len, src.length)));
  return out;
}

function decryptSourcesEnc(encStr) {
  const key = padBytes(SOURCE_ENC_KEY, 32);
  const iv = padBytes(SOURCE_ENC_IV, 16);
  const plain = aes256CbcDecrypt(b64UrlDecode(encStr), key, iv);
  const parsed = JSON.parse(utf8Decode(plain));
  if (!parsed || typeof parsed.file !== "string") {
    throw new Error("Invalid enc payload");
  }
  return parsed;
}

function attachCdnToken(url, streamType) {
  let finalUrl = url;
  if ((streamType === "sub" || streamType === "dub") && /\/master\.m3u8(?:\?|$)/i.test(finalUrl) && !/[?&]t=/.test(finalUrl)) {
    finalUrl += (finalUrl.indexOf("?") >= 0 ? "&" : "?") + "t=" + encodeURIComponent(streamType);
  }
  if (/[?&]token=/.test(finalUrl)) return finalUrl;
  const match = String(finalUrl).match(/\/([a-f0-9]{32})\/([a-f0-9]{32})\//i);
  if (match) {
    const pathKey = match[1].toLowerCase() + "/" + match[2].toLowerCase();
    const exp = Math.floor(Date.now() / 1000) + CDN_TOKEN_TTL_SEC;
    const payload = exp + "|" + pathKey;
    const payloadBytes = utf8Encode(payload);
    const sig = hmacSha256(utf8Encode(CDN_TOKEN_SECRET), payloadBytes);
    const token = b64UrlEncode(payloadBytes) + "." + b64UrlEncode(sig);
    finalUrl += (finalUrl.indexOf("?") >= 0 ? "&" : "?") + "token=" + encodeURIComponent(token);
  }
  return finalUrl;
}

// --- TMDB, Kitsu & Anime ID mapping ---
async function getTMDBTitle(id, type) {
  const mediaType = type === "tv" || type === "series" ? "tv" : "movie";
  let url = `https://api.themoviedb.org/3/${mediaType}/${id}?api_key=${TMDB_API_KEY}`;

  if (String(id).startsWith("tt")) {
    url = `https://api.themoviedb.org/3/find/${id}?external_source=imdb_id&api_key=${TMDB_API_KEY}`;
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (mediaType === "tv" && data.tv_results && data.tv_results.length > 0) {
          return { title: data.tv_results[0].name, numericId: data.tv_results[0].id };
        } else if (mediaType === "movie" && data.movie_results && data.movie_results.length > 0) {
          return { title: data.movie_results[0].title, numericId: data.movie_results[0].id };
        }
      }
    } catch (_) {}
    return { title: null, numericId: null };
  }

  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return {
        title: mediaType === "tv" ? data.name : data.title,
        numericId: id
      };
    }
  } catch (_) {}
  return { title: null, numericId: null };
}

async function getTMDBSeasonName(tvId, season) {
  const url = `https://api.themoviedb.org/3/tv/${tvId}/season/${season}?api_key=${TMDB_API_KEY}`;
  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return data.name;
    }
  } catch (_) {}
  return null;
}

async function aniListBridge(searchTitle) {
  const query = `
    query ($search: String) {
      Media (search: $search, type: ANIME) {
        id
        idMal
      }
    }
  `;
  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ query, variables: { search: searchTitle } })
    });
    const data = await res.json();
    if (data && data.data && data.data.Media) {
      return {
        malId: data.data.Media.idMal,
        aniId: data.data.Media.id,
        absEp: null
      };
    }
  } catch (_) {}
  return null;
}

async function getKitsuMapping(kitsuId, episode) {
  try {
    const mapRes = await fetch(`https://kitsu.io/api/edge/anime/${kitsuId}/mappings`, {
      headers: { "Accept": "application/vnd.api+json" }
    });
    if (mapRes.ok) {
      const mapData = await mapRes.json();
      if (Array.isArray(mapData.data)) {
        let malId = null;
        let aniId = null;
        for (const item of mapData.data) {
          const attr = item && item.attributes;
          if (!attr) continue;
          if (attr.externalSite === "myanimelist/anime" && attr.externalId) {
            malId = attr.externalId;
          } else if (attr.externalSite === "anilist/anime" && attr.externalId) {
            aniId = attr.externalId;
          }
        }
        if (malId || aniId) {
          return { malId, aniId, absEp: episode };
        }
      }
    }

    const animeRes = await fetch(`https://kitsu.io/api/edge/anime/${kitsuId}`, {
      headers: { "Accept": "application/vnd.api+json" }
    });
    if (animeRes.ok) {
      const animeData = await animeRes.json();
      const attr = animeData && animeData.data && animeData.data.attributes;
      const title = attr && (attr.canonicalTitle || (attr.titles && (attr.titles.en || attr.titles.en_jp)));
      if (title) {
        console.log(`[${PROVIDER_NAME}] Kitsu Title: ${title}`);
        const aniData = await aniListBridge(title);
        if (aniData) {
          aniData.absEp = episode;
          return aniData;
        }
      }
    }
  } catch (_) {}
  return null;
}

async function getMalId(tmdbId, type, season, episode) {
  const kitsuMatch = String(tmdbId).match(/^kitsu:(\d+)(?::(\d+))?/i);
  if (kitsuMatch) {
    const kitsuId = kitsuMatch[1];
    const kitsuEp = kitsuMatch[2] ? parseInt(kitsuMatch[2], 10) : (episode || 1);
    return getKitsuMapping(kitsuId, kitsuEp);
  }

  try {
    let url = `https://arm.haglund.dev/api/v2/tmdb?id=${tmdbId}`;
    if (type === "tv" || type === "series") {
      url += `&s=${season}&e=${episode}`;
    }
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.mal || data.mal_id || data.anilist || data.ani_id) {
        return {
          malId: data.mal || data.mal_id,
          aniId: data.anilist || data.ani_id,
          absEp: data.episode || episode
        };
      }
    }
  } catch (_) {}

  const tmdbInfo = await getTMDBTitle(tmdbId, type);
  let title = tmdbInfo.title;
  const numericId = tmdbInfo.numericId;

  if (title) {
    if ((type === "tv" || type === "series") && season > 1 && numericId) {
      const seasonName = await getTMDBSeasonName(numericId, season);
      if (seasonName) {
        title = seasonName.toLowerCase().includes(title.toLowerCase())
          ? seasonName
          : `${title} ${seasonName}`;
      } else {
        title = `${title} Season ${season}`;
      }
    }
    console.log(`[${PROVIDER_NAME}] TMDB Title: ${title}`);
    const aniData = await aniListBridge(title);
    if (aniData) {
      aniData.absEp = episode;
      return aniData;
    }
  }
  return null;
}

// --- HLS Extractor ---
async function extractHLS(embedUrl, domain, streamType) {
  try {
    const pageRes = await fetch(embedUrl, {
      headers: { "Referer": `https://${domain}/` }
    });
    if (!pageRes.ok) return null;

    const html = await pageRes.text();
    const idMatch = html.match(/data-id=["'](\d+)["']/);
    if (!idMatch) return null;

    const dataId = idMatch[1];
    const prefix = embedUrl.includes("/videojs/") ? "/videojs" : "";
    const sMatch = embedUrl.match(/[?&]s=([a-z0-9_-]+)/i);
    const sParam = sMatch ? `&s=${encodeURIComponent(sMatch[1])}` : "";
    const sourcesUrl = `https://${domain}${prefix}/stream/getSources?id=${dataId}${sParam}`;

    const srcRes = await fetch(sourcesUrl, {
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        "Referer": embedUrl
      }
    });
    if (!srcRes.ok) return null;

    const data = await srcRes.json();

    let rawFile = null;
    if (data.sources && data.sources.file) {
      rawFile = data.sources.file;
    } else if (typeof data.enc === "string" && data.enc.length > 0) {
      const decrypted = decryptSourcesEnc(data.enc);
      rawFile = decrypted.file;
    }

    if (!rawFile) return null;

    const streamUrl = attachCdnToken(rawFile, streamType);
    const streamHeaders = {
      "Referer": `https://${domain}/`,
      "Origin": `https://${domain}`
    };
    const subtitles = [];
    if (Array.isArray(data.tracks)) {
      for (const track of data.tracks) {
        if ((track.kind === "captions" || track.kind === "subtitles") && track.file) {
          subtitles.push({
            url: track.file,
            lang: track.label || "Unknown",
            headers: streamHeaders
          });
        }
      }
    }

    return {
      url: streamUrl,
      subtitles,
      headers: streamHeaders
    };
  } catch (err) {
    console.error(`[${PROVIDER_NAME}] Extractor Error for ${domain}:`, err.message);
  }
  return null;
}

async function getStreams(tmdbId, type, season, episode) {
  try {
    console.log(`[${PROVIDER_NAME}] Fetching: ${tmdbId} S${season} E${episode}`);
    const mapped = await getMalId(tmdbId, type, season, episode);
    if (!mapped || (!mapped.malId && !mapped.aniId)) {
      console.log(`[${PROVIDER_NAME}] Exhausted all mapping bridges. Could not resolve ID.`);
      return [];
    }

    const hasMal = !!mapped.malId;
    const targetId = hasMal ? mapped.malId : mapped.aniId;
    const idType = hasMal ? "mal" : "ani";
    const epNum = type === "movie" ? 1 : (mapped.absEp || episode);
    console.log(`[${PROVIDER_NAME}] Mapped to ${idType.toUpperCase()} ID: ${targetId} | Ep: ${epNum}`);

    const sPad = String(season || 1).padStart(2, "0");
    const ePad = String(epNum || 1).padStart(2, "0");
    const epLabel = type === "movie" ? "" : ` S${sPad}E${ePad}`;

    const servers = [
      { id: "Vidstream-1", domain: "megaplay.buzz", path: "/videojs/stream", query: "" },
      { id: "VidPlay", domain: "vidtube.site", path: "/stream", query: "" },
      { id: "Vidstream-2", domain: "megaplay.buzz", path: "/stream", query: "" },
      { id: "HD-2", domain: "megaplay.buzz", path: "/stream", query: "?s=bcdn" }
    ];

    const results = await Promise.all(
      servers.map(async (srv) => {
        const subUrl = `https://${srv.domain}${srv.path}/${idType}/${targetId}/${epNum}/sub${srv.query}`;
        const subRes = await extractHLS(subUrl, srv.domain, "sub");
        if (!subRes) return null;
        return {
          name: srv.id,
          quality: "1080p",
          title: `${PROVIDER_NAME}${epLabel} (SUB)`,
          url: subRes.url,
          subtitles: subRes.subtitles,
          headers: subRes.headers
        };
      })
    );

    const streams = results.filter(Boolean);
    console.log(`[${PROVIDER_NAME}] Returning ${streams.length} direct SUB stream URLs.`);
    return streams;
  } catch (err) {
    console.error(`[${PROVIDER_NAME}] Fatal Error:`, err);
    return [];
  }
}

async function search(_query) {
  return [];
}

async function getCatalog(_params) {
  return [];
}

async function getItemDetails(_id) {
  return [];
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams, search, getCatalog, getItemDetails };
} else {
  globalThis.getStreams = getStreams;
}

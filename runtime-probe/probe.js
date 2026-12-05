async function getStreams() {
  const results = [];
  const c = typeof crypto !== "undefined" ? crypto : null;
  const s = c && c.subtle;
  async function check(name, fn) {
    try { await fn(); results.push(name + ": PASS"); }
    catch (e) { results.push(name + ": FAIL (" + String(e && e.message || e).slice(0,80) + ")"); }
  }
  await check("ECDH", async function() {
    if (!s) throw Error("crypto.subtle unavailable");
    const a = await s.generateKey({name:"ECDH",namedCurve:"P-256"},false,["deriveBits"]);
    const b = await s.generateKey({name:"ECDH",namedCurve:"P-256"},false,["deriveBits"]);
    const x = new Uint8Array(await s.deriveBits({name:"ECDH",public:b.publicKey},a.privateKey,256));
    const y = new Uint8Array(await s.deriveBits({name:"ECDH",public:a.publicKey},b.privateKey,256));
    if(x.length !== 32 || x.some((v,i)=>v!==y[i])) throw Error("key mismatch");
  });
  await check("HKDF", async function() {
    if (!s) throw Error("crypto.subtle unavailable");
    const k = await s.importKey("raw", new Uint8Array(32), "HKDF", false, ["deriveBits"]);
    const out = new Uint8Array(await s.deriveBits({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(16),info:new Uint8Array([1,2,3])},k,256));
    if(out.length!==32) throw Error("unexpected length");
  });
  await check("AES-GCM AAD", async function() {
    if (!s) throw Error("crypto.subtle unavailable");
    const key = await s.importKey("raw",new Uint8Array(32),{name:"AES-GCM"},false,["encrypt","decrypt"]);
    const iv = new Uint8Array(12);
    const data = new Uint8Array([1,2,3]);
    const params = {name:"AES-GCM",iv:iv,additionalData:new Uint8Array([4,5,6]),tagLength:128};
    const enc = await s.encrypt(params,key,data);
    const dec = new Uint8Array(await s.decrypt(params,key,enc));
    if(dec.length!==data.length || dec.some((v,i)=>v!==data[i])) throw Error("roundtrip mismatch");
    let rejected = false;
    try { await s.decrypt({...params,additionalData:new Uint8Array([7,8,9])},key,enc); } catch(e) { rejected=true; }
    if(!rejected) throw Error("AAD not authenticated");
  });
  const name = results.join(" | ");
  console.log("[RUNTIME PROBE] " + name);
  return [{name:name,title:"PUBLIC TEST ONLY",quality:"360p",url:"https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4"}];
}
if(typeof module!=="undefined" && module.exports) module.exports={getStreams};
else global.getStreams=getStreams;

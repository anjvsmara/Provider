const test = require("node:test");
const assert = require("node:assert/strict");
const {KIT_STAGE_ELIGIBLE:eligible,KIT_STAGE_SLUG:slug,KIT_STAGE_MATCH:match,KIT_STAGE_RECONCILE:reconcile,getStreams} = require("./kuro.js");
const id="kitsu:7442", name="shingeki-no-kyojin";
const body={catalogId:id,mode:"staging-metadata",metadataSource:"supplied_kitsu_metadata",match:{status:"matched",stop:false,next:"metadata_verification",slug:name,candidates:[{slug:name,status:"eligible",evidenceLevel:"captured_metadata"}]}};
const show={url:"/anime/"+name,title:"A"},other={url:"/anime/other",title:"B"};
test("only captured, unique metadata is accepted",()=>{
  assert.equal(eligible(body,id),name);
  assert.equal(eligible({...body,catalogId:"kitsu:2"},id),null);
  assert.equal(eligible({...body,match:{...body.match,status:"ambiguous"}},id),null);
  assert.equal(eligible({...body,match:{...body.match,candidates:[{...body.match.candidates[0],evidenceLevel:"historical_candidate"}]}},id),null);
});
test("same-origin current candidate URL only",()=>{
  assert.equal(slug(show.url),name);
  assert.equal(slug("https://other.example/anime/"+name),null);
  assert.equal(slug("/anime/"+name+"?x=1"),null);
  assert.equal(slug("/nonton-other-episode-1"),null);
  assert.equal(slug("https://kuronime.sbs/anime/one-piece-op"),"one-piece-op");
  assert.equal(slug("https://kuronime.sbs.evil.invalid/anime/one-piece-op"),null);
  assert.equal(slug("https://kuronime.sbs@evil.invalid/anime/one-piece-op"),null);
  assert.equal(slug("https://kuronime.sbs/anime/one-piece-op#foo"),null);
  const original=global.URL;
  try{
    global.URL=class {constructor(){throw Error("URL polyfill unavailable")}};
    assert.equal(slug("https://kuronime.sbs/anime/one-piece-op"),"one-piece-op");
  }finally{global.URL=original;}
});
test("unsupported or invalid ID keeps original working entrypoint behavior",async()=>{
  assert.deepEqual(await getStreams("bad","tv",1,1),[]);
  assert.deepEqual(await getStreams("kitsu:1","movie"),[]);
});
test("stage request is tokenless, scoped and uses only supplied metadata",async()=>{
  const previous=global.fetch;
  const originalSettings=global.SCRAPER_SETTINGS;
  let calls=0;
  global.fetch=async (url,opts)=>{
    calls++;
    assert.equal(url,"https://anime-resolver-lab-stage.anjvsmara.workers.dev/v1/metadata-match");
    assert.equal(opts.redirect,"manual");
    assert.equal(opts.headers.Authorization,undefined);
    assert.deepEqual(JSON.parse(opts.body),{catalogId:id,kitsuJson:{data:{id:"7442"}}});
    return {status:200,text:async()=>JSON.stringify(body)};
  };
  try{
    global.SCRAPER_SETTINGS={};
    assert.equal(await match("7442",{}),null);
    assert.equal(await match("7442",{kitsuJson:{data:{id:"7442"}}}),name);
    assert.equal(calls,1);
    global.fetch=async()=>({status:503,text:async()=>""});
    assert.equal(await match("7442",{kitsuJson:{data:{id:"7442"}}}),null);
  }finally{global.fetch=previous;global.SCRAPER_SETTINGS=originalSettings;}
});
test("matching or missing hint preserves original; verified contradiction is not guessed",async()=>{
  const never=()=>{throw Error("unexpected review")};
  assert.deepEqual(await reconcile(show,[show],[],"tv",[],name,never),{pick:show,conflict:false});
  assert.deepEqual(await reconcile(other,[other],[],"tv",[],name,never),{pick:other,conflict:false});
  assert.deepEqual(await reconcile(other,[other,show],[],"tv",[],name,async list=>{assert.equal(list.length,2);return show}),{pick:show,conflict:false});
  assert.deepEqual(await reconcile(other,[other,show],[],"tv",[],name,async()=>null),{pick:null,conflict:true});
  assert.deepEqual(await reconcile(null,[other,show],[],"tv",[],name,never),{pick:null,conflict:false});
});
test("recovery considers only one real previously uninspected nonambiguous result",async()=>{
  const {KIT_STAGE_RECOVER:recover}=require("./kuro.js");
  let calls=0;
  const check=async rows=>{calls++;assert.deepEqual(rows,[show]);return show};
  assert.equal(await recover([show,other],[],"tv",[],name,null,new Map(),check),show);
  assert.equal(await recover([other],[],"tv",[],name,null,new Map(),check),null);
  assert.equal(await recover([show,other],[],"tv",[],name,[show,other],new Map(),check),null);
  assert.equal(await recover([show],[],"tv",[],name,null,new Map([[show.url,"html"]]),check),null);
  assert.equal(calls,1);
});
test("index skipped for exact unique title and empty search; reviewed only for uncertainty",()=>{
  const {KIT_STAGE_NEEDED:needed}=require("./kuro.js");
  const fx={title:"FX Senshi Kurumi-chan",url:"/anime/fx-senshi-kurumi-chan"};
  assert.equal(needed(fx,[fx,other],["FX Senshi Kurumi-chan","FX Fighter Kurumi-chan"]),false);
  assert.equal(needed(null,[],["Example"]),false);
  assert.equal(needed(null,[fx],["FX Senshi Kurumi-chan"]),true);
  assert.equal(needed(other,[other,fx],["FX Senshi Kurumi-chan"]),true);
  assert.equal(needed(fx,[fx,{...fx,url:"/anime/other-remake"}],["FX Senshi Kurumi-chan"]),true);
});
test("user-reported Aoashi mismatch: explicit ordinal vs numeric season and spacing",()=>{
  const {KURO_META_EQ:eq,KURO_META_MATCH:detail,KIT_NOTATION_REVIEW:review,KIT_STAGE_NEEDED:needed}=require("./kuro.js");
  const titles=["Aoashi 2nd Season","アオアシ 第2期"];
  const good={title:"Ao Ashi Season 2",url:"/anime/ao-ashi-season-2",type:"TV"};
  assert.equal(eq(titles[0],good.title),true);
  assert.equal(eq("Aoashi Season 1",good.title),false);
  assert.equal(eq("Aoashi 2nd Season Part 2",good.title),false);
  assert.equal(eq("Aoashi 2nd Season", "Ao Ashi Season 2 Special"),false);
  assert.equal(eq("Rewrite Season 2",good.title),false);
  assert.equal(eq("Aoashi",good.title),false);
  assert.deepEqual(review([{title:"Rewrite Season 2",url:"/anime/rewrite-season-2"},good],titles),[good]);
  assert.equal(detail({title:good.title,type:"TV"},titles,"tv"),true);
  assert.equal(review([good],["Aoashi Season 2"]),null);
  assert.equal(detail({title:good.title,type:"Movie"},titles,"tv"),false);
  assert.equal(needed(good,[good],titles),false);
});
test("verified alias accepts observed episode-number metadata only",()=>{
  const {KURO_EP_LIST:list}=require("./kuro.js");
  const show="https://kuronime.sbs/anime/one-piece-op";
  const actual='<a class="[&>svg]:size-4" href="/one-piece-episode-1180-subtitle-indonesia">1180</a>';
  const unrelated='<a href="/one-piece-movie-episode-1180-subtitle-indonesia">Other</a>';
  const foreign='<a href="https://unrelated.invalid/one-piece-episode-1180-subtitle-indonesia">Other</a>';
  const html=actual+unrelated+foreign+actual;
  assert.deepEqual(list(html,show),[]);
  assert.deepEqual(list(html,show,"one-piece").map(x=>x.episodeNum),[1180]);
  assert.deepEqual(list(actual,"https://kuronime.sbs/anime/one-piece-remake"),[]);
  assert.deepEqual(list('<a href="/ordinary-show-episode-7-subtitle-indonesia">7</a>'+actual,"https://kuronime.sbs/anime/ordinary-show").map(x=>x.episodeNum),[7]);
});
test("generic D1 alias checks current metadata; ordinary catalog needs no alias request",async()=>{
  const {KURO_EP_ALIAS_HINT:hint,KURO_EP_RESOLVE_LIST:resolve}=require("./kuro.js");
  const slug="example-list", show="https://kuronime.sbs/anime/"+slug;
  const anime={slug,title:"Example",type:"TV"};
  const html='<script data-page="app" type="application/json">'+JSON.stringify({props:{anime}})+'</script>';
  const body={status:"matched",showSlug:slug,showTitle:"Example",mediaType:"tv",episodeSlug:"example"};
  assert.equal(hint(anime,slug,body),"example");
  assert.equal(hint({...anime,title:"Other"},slug,body),null);
  assert.equal(hint(anime,slug,{...body,showSlug:"other"}),null);
  assert.equal(hint(anime,slug,{...body,episodeSlug:"other/path"}),null);
  const prev=global.fetch;
  let calls=0;
  global.fetch=async(url,opts)=>{
    calls++;
    assert.equal(url,"https://anime-resolver-lab-stage.anjvsmara.workers.dev/v1/catalog-alias?showSlug="+slug);
    assert.equal(opts.headers,undefined);
    return {status:200,text:async()=>JSON.stringify(body)};
  };
  try {
    assert.deepEqual((await resolve(html+'<a href="/example-list-episode-1">1</a>',show)).map(x=>x.episodeNum),[1]);
    assert.equal(calls,0);
    assert.deepEqual((await resolve(html+'<a href="/example-episode-2">2</a>',show)).map(x=>x.episodeNum),[2]);
    assert.equal(calls,1);
    const locked=html.replace('"props":{','"props":{"isLocked":true,');
    assert.deepEqual(await resolve(locked+'<a href="/example-episode-2">2</a>',show),[]);
    assert.equal(calls,1);
  }finally{global.fetch=prev;}
});
test("alias uses D1 only; unavailable or missing D1 does not guess",async()=>{
  const {KURO_EP_RESOLVE_LIST:resolve}=require("./kuro.js");
  const show="https://kuronime.sbs/anime/one-piece-op";
  const html='<script data-page="app" type="application/json">'+JSON.stringify({props:{isPreview:false,anime:{slug:"one-piece-op",title:"One Piece",type:"TV"}}})+'</script><a href="/one-piece-episode-1180">1180</a>';
  const prev=global.fetch;
  try {
    global.fetch=async()=>({status:503});
    assert.deepEqual(await resolve(html,show),[]);
    global.fetch=async()=>({status:200,text:async()=>JSON.stringify({status:"not_found",showSlug:"one-piece-op"})});
    assert.deepEqual(await resolve(html,show),[]);
    global.fetch=async()=>({status:200,text:async()=>JSON.stringify({status:"matched",showSlug:"one-piece-op",showTitle:"One Piece",mediaType:"tv",episodeSlug:"one-piece"})});
    assert.deepEqual((await resolve(html,show)).map(x=>x.episodeNum),[1180]);
  }finally{global.fetch=prev;}
});
test("1080p only, with 720p fallback after link validation",()=>{
  const best=require("./kuro.js").KURO_BEST_QUALITY;
  const low={quality:"720p",url:"a"},high={quality:"1080p",url:"b"};
  assert.deepEqual(best([low,high]),[high]);
  assert.deepEqual(best([high,low]),[high]);
  assert.deepEqual(best([low,low]),[low]);
  assert.deepEqual(best([high]),[high]);
  assert.deepEqual(best([low,{...high,url:"a"}]),[{...high,url:"a"}]);
  assert.deepEqual(best([]),[]);
});
test("player omits authorization even with old settings and prefers 1080p",async()=>{
  const previous=global.fetch,settings=global.SCRAPER_SETTINGS;
  const path="/example-episode-1-subtitle-indonesia";
  try {
    global.SCRAPER_SETTINGS={workerToken:"old-value-must-not-be-used"};
    global.fetch=async(url,opts)=>{
      assert.equal(new Headers(opts.headers).has("authorization"),false);
      assert.deepEqual(JSON.parse(opts.body),{path});
      return Response.json({result:"EMBED_URL_OK",animeSlug:"example",episodeSlug:path.slice(1),episode:1,
        embeds:["720p","1080p"].map(quality=>({host:"pixeldrain",quality,embed:"https://pixeldrain.com/u/"+quality}))});
    };
    const streams=await require("./kuro.js").resolvePlayer("https://kuronime.sbs"+path);
    assert.deepEqual(streams.map(s=>s.quality),["1080p"]);
  }finally{global.fetch=previous;global.SCRAPER_SETTINGS=settings;}
});

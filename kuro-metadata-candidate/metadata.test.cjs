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
});
test("unsupported or invalid ID keeps original working entrypoint behavior",async()=>{
  assert.deepEqual(await getStreams("bad","tv",1,1),[]);
  assert.deepEqual(await getStreams("kitsu:1","movie"),[]);
});
test("stage request is optional, scoped and uses only supplied metadata",async()=>{
  const previous=global.fetch;
  const originalSettings=global.SCRAPER_SETTINGS;
  let calls=0;
  global.fetch=async (url,opts)=>{
    calls++;
    assert.equal(url,"https://anime-resolver-lab-stage.anjvsmara.workers.dev/v1/stage-match");
    assert.equal(opts.redirect,"manual");
    assert.equal(opts.headers.Authorization,"Bearer 123456789012345678901234");
    assert.deepEqual(JSON.parse(opts.body),{catalogId:id,kitsuJson:{data:{id:"7442"}}});
    return {status:200,text:async()=>JSON.stringify(body)};
  };
  try{
    global.SCRAPER_SETTINGS={};
    assert.equal(await match("7442",{kitsuJson:{data:{id:"7442"}}}),null);
    global.SCRAPER_SETTINGS={stageEngineToken:"123456789012345678901234"};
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
test("verified One Piece catalog alias accepts its observed episode-number metadata only",()=>{
  const {KURO_EP_LIST:list,KURO_EP_METADATA_ALIAS:alias}=require("./kuro.js");
  const show="https://kuronime.sbs/anime/one-piece-op";
  const app=(over={},props={})=>'<script data-page="app" type="application/json">'+JSON.stringify({props:{anime:{slug:"one-piece-op",title:"One Piece",type:"TV",...over},...props}})+'</script>';
  const actual='<a class="[&>svg]:size-4" href="/one-piece-episode-1180-subtitle-indonesia">1180</a>';
  const unrelated='<a href="/one-piece-movie-episode-1180-subtitle-indonesia">Other</a>';
  const foreign='<a href="https://unrelated.invalid/one-piece-episode-1180-subtitle-indonesia">Other</a>';
  const html=app()+actual+unrelated+foreign+actual;
  assert.equal(alias(html,show),"one-piece");
  assert.deepEqual(list(html,show).map(x=>x.episodeNum),[1180]);
  assert.equal(alias(app({title:"Different"})+actual,show),null);
  assert.equal(alias(app({type:"Movie"})+actual,show),null);
  assert.equal(alias(app({}, {isLocked:true})+actual,show),null);
  assert.equal(alias(app({}, {isPreview:true})+actual,show),null);
  assert.equal(alias(app()+actual,"https://unrelated.invalid/anime/one-piece-op"),null);
  assert.deepEqual(list(app({slug:"one-piece-remake"})+actual,"https://kuronime.sbs/anime/one-piece-remake"),[]);
  assert.deepEqual(list('<a href="/ordinary-show-episode-7-subtitle-indonesia">7</a>'+actual,"https://kuronime.sbs/anime/ordinary-show").map(x=>x.episodeNum),[7]);
});

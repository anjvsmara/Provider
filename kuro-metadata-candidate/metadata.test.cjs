const test = require("node:test");
const assert = require("node:assert/strict");
const {KIT_STAGE_ELIGIBLE:eligible,KIT_STAGE_SLUG:slug,KIT_STAGE_RESULTS:results,KIT_STAGE_MATCH:match,KIT_STAGE_RECONCILE:reconcile,getStreams} = require("./kuro.js");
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
test("diagnostic demo is not a video result, invalid id returns empty",async()=>{
  const good={url:"https://example.com/open-sample.mp4",quality:"720p"};
  assert.deepEqual(results([good,null,{title:"DEBUG",url:"https://example.com/debug.mp4"},{url:"https://test-videos.co.uk/sample.mp4"}]),[good]);
  assert.deepEqual(await getStreams("bad","tv",1,1),[]);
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
test("current catalog app payload replaces legacy-card-only search",()=>{
  const {KIT_CATALOG_SEARCH:parse}=require("./kuro.js");
  const html=(anime,extra={},component="archive/Show")=>'<script class="[&>svg]" TYPE="application/json" data-page="app">'+JSON.stringify({component,props:{anime,...extra}})+'</script>';
  const row={title:"FX Senshi Kurumi-chan",href:"/anime/fx-senshi-kurumi-chan"};
  const x=parse(html([row,{title:"Other",href:"https://other.example/anime/no"},{title:"Traversal",href:"/anime/x/../evil"}]));
  assert.equal(x.state,"partial");
  assert.deepEqual(x.records,[{title:row.title,url:"https://kuronime.sbs/anime/fx-senshi-kurumi-chan"}]);
  assert.equal(parse(html([])).state,"ok");
  assert.equal(parse(html([])).records.length,0);
  assert.equal(parse(html([row],{isLocked:true})).state,"restricted");
  assert.equal(parse(html([row],{isPreview:true})).records.length,0);
  assert.equal(parse(html([row],{},"unknown")).state,"invalid");
  assert.equal(parse("<html>legacy markup</html>").state,"legacy");
  assert.equal(parse(html([row])+html([row])).state,"invalid");
  assert.equal(parse(html([row,{...row,title:"Wrong title"}])).records.length,0);
});

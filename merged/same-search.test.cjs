const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(process.env.SAME_SOURCE || path.join(__dirname,'../providers/same.js'),'utf8');
async function run({html,title='One Piece',type='TV',slug='one-piece',duplicate=false,missing=false,empty=false,delay=0}={}){
  const calls=[],m={exports:{}};
  const card=s=>'<article class="animepost"><a href="/anime/'+s+'/"><h2>'+title+'</h2></a></article>';
  async function fetch(url){
    const u=new URL(url);
    const kind=u.hostname==='kitsu.io'?'Kitsu':u.hostname==='graphql.anilist.co'?'AniList':u.search?'search':'detail';
    calls.push(kind);
    if(delay)await new Promise(r=>setTimeout(r,delay));
    if(kind==='Kitsu')return Response.json({data:{attributes:{canonicalTitle:title,subtype:type}}});
    if(kind==='AniList')return Response.json({data:{Media:{title:{english:'Example Alpha'},synonyms:['Example Beta','Example Gamma','Example Delta','Example Epsilon']}}});
    if(kind==='search')return new Response(html ?? (card(slug)+(duplicate?card('alternate'):'')));
    return new Response(missing?'':'<a href="https://v2.samehadaku.how/'+slug+'-episode-1180/">Episode 1180</a>');
  }
  const extract=async()=>{calls.push('extract');return empty?[]:[{url:'https://example.org/result'}]};
  Function('module','fetch','console','extract',source+'\nextractStreamsFromEpisode=extract;')(m,fetch,{log(){}},extract);
  const out=await m.exports.getStreams('kitsu:12:1180',type==='TV'?'tv':'movie',1,1180);
  return {calls,out};
}
if(process.env.BENCH)run({delay:150}).then(r=>console.log(r.calls,r.out.length));
else {
  test('exact TV title and episode skip enrichment',async()=>{
    const r=await run();assert.deepEqual(r.calls,['Kitsu','search','detail','extract']);assert.equal(r.out.length,1);
  });
  for(const options of [{type:'movie'},{title:'Example Season 2'},{title:'Example Part 2'},{duplicate:true},{missing:true},{slug:'other'},{empty:true}]){
    test('full search retained '+JSON.stringify(options),async()=>{
      const {calls}=await run(options);
      assert.ok(calls.includes('AniList'));
      if(options.empty||options.missing)assert.equal(calls.filter(x=>x==='detail').length,1);
      if(options.empty)assert.equal(calls.filter(x=>x==='extract').length,1);
    });
  }
}
// Reconstructed card layout. Episode hrefs are synthetic, not a live capture.
const episodeCards=(origin,slug='one-piece')=>{
  const card=(title,path)=>'<article class="animepost"><a href="'+origin+path+'"><h2>'+title+'</h2></a></article>';
  return card('One Piece [BATCH] Part 2','/batch/one-piece-part-2/')+
    Array.from({length:17},(_,i)=>card('One Piece Episode '+(1180-i),'/'+slug+'-episode-'+(1180-i)+'-subtitle-indonesia/')).join('')+
    card('One Piece: Heroines Episode Special','/one-piece-heroines-episode-special/')+
    card('One Piece: Heroines','/anime/one-piece-heroines/');
};
if(!process.env.BENCH){
  test('alternate Same host, repeated episode cards, batch and spin-off',async()=>{
    const r=await run({html:episodeCards('https://v1.samehadaku.si')});
    assert.deepEqual(r.calls,['Kitsu','search','detail','extract']);
    assert.equal(r.out.length,1);
  });
  test('unrecognized origin and mismatching slug never trigger early success',async()=>{
    for(const html of [episodeCards('https://v1.samehadaku.si.invalid'),episodeCards('https://v1.samehadaku.si','one-piece-heroines')]){
      assert.ok((await run({html})).calls.includes('AniList'));
    }
  });
}

const WORKER = "https://kuro-player-test.anjvsmara.workers.dev";
const SAMPLE = "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4";
function onSettings() {
  return [{type:"info",label:"Synthetic test only. Never enter a real token."},{type:"text",key:"probeValue",label:"Test value",placeholder:"kuro-test",description:"Enter exactly kuro-test. This is not a secret."}];
}
async function getStreams() {
  const result = [];
  const settings = typeof SCRAPER_SETTINGS === "object" && SCRAPER_SETTINGS ? SCRAPER_SETTINGS : {};
  const ready = settings.probeValue === "kuro-test";
  result.push(ready ? "Settings PASS" : "Settings FAIL");
  try {
    const response = await fetch(WORKER + "/health");
    const data = JSON.parse(await response.text());
    result.push(response.status === 200 && data.ok === true && data.mode === "isolated-probe" ? "Health PASS" : "Health FAIL");
  } catch (_) { result.push("Health FAIL"); }
  if (ready) {
    try {
      const response = await fetch(WORKER + "/probe", {method:"POST",headers:{Authorization:"Bearer kuro-test"}});
      result.push(response.status === 401 ? "Dummy auth PASS" : "Dummy auth FAIL (" + response.status + ")");
    } catch (_) { result.push("Dummy auth FAIL"); }
  } else { result.push("Dummy auth SKIP"); }
  return [{name:result.join(" | "),title:"PUBLIC VIDEO TEST ONLY",quality:"360p",url:SAMPLE}];
}
if(typeof module!=="undefined" && module.exports) module.exports={getStreams,onSettings};
else {global.getStreams=getStreams;global.onSettings=onSettings;}

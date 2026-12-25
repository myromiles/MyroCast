"use strict";

function scanMyroVideos() {
  const found = [];
  for (const element of document.querySelectorAll("video")) {
    let url = element.currentSrc || element.src || "";
    if (!/^https?:/i.test(url)) {
      const source = [...element.querySelectorAll("source")].find(s => /^https?:/i.test(s.src));
      url = source?.src || "";
    }
    if (!url) continue;
    found.push({
      url,
      title: document.title || "Video",
      width: element.videoWidth || 0,
      height: element.videoHeight || 0,
      duration: Number.isFinite(element.duration) ? element.duration : 0,
      kind: "VIDEO",
      mime: element.getAttribute("type") || "video/*"
    });
  }
  browser.runtime.sendMessage({type:"myro-dom-videos", videos:found}).catch(()=>{});
}

let scanTimer;
const scheduleScan = () => {
  clearTimeout(scanTimer);
  scanTimer = setTimeout(scanMyroVideos, 400);
};
new MutationObserver(scheduleScan).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:["src"]});
for (const event of ["loadedmetadata","durationchange","play"]) document.addEventListener(event, scheduleScan, true);
scanMyroVideos();

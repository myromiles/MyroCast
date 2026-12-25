"use strict";

let videos = [];
let panel;

function openMyroCast(video) {
  const params = new URLSearchParams({
    url: video.url,
    title: video.title || "Video",
    mime: video.mime || "video/*"
  });
  // This deep link is handled by the MYRO CAST Android companion.
  window.location.href = "myrocast://cast?" + params.toString();
}

function render() {
  if (!panel) {
    panel = document.createElement("section");
    Object.assign(panel.style, {
      position:"fixed", zIndex:"2147483647", right:"12px", bottom:"12px",
      width:"min(340px, calc(100vw - 24px))", maxHeight:"55vh", overflow:"auto",
      background:"#171923", color:"#fff", borderRadius:"14px", padding:"12px",
      font:"14px system-ui", boxShadow:"0 4px 24px #0008"
    });
    document.documentElement.appendChild(panel);
  }
  panel.replaceChildren();
  const heading = document.createElement("strong");
  heading.textContent = "MYRO CAST · " + videos.length + " Quelle(n)";
  panel.appendChild(heading);
  const close = document.createElement("button");
  close.textContent = "Schließen";
  close.style.cssText = "float:right";
  close.onclick = () => panel.remove();
  panel.appendChild(close);
  for (const video of videos) {
    const button = document.createElement("button");
    button.textContent = (video.title || new URL(video.url).pathname.split("/").pop() || "Video") + " · " + (video.kind || "VIDEO");
    button.style.cssText = "display:block;width:100%;margin-top:9px;padding:12px;text-align:left;border:0;border-radius:9px;background:#30364a;color:white";
    button.onclick = () => openMyroCast(video);
    panel.appendChild(button);
  }
  if (!videos.length) {
    const empty = document.createElement("p");
    empty.textContent = "Auf dieser Seite wurden noch keine direkt erreichbaren Videoquellen gefunden.";
    panel.appendChild(empty);
  }
}

browser.runtime.onMessage.addListener(message => {
  if (message.type === "myro-videos") {
    videos = message.videos || [];
    if (panel?.isConnected) render();
  }
  if (message.type === "myro-toggle") render();
});
browser.runtime.sendMessage({type:"myro-get-videos"}).then(items => { videos = items || []; }).catch(()=>{});

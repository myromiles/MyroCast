"use strict";

const tabs = new Map();
const MEDIA_TYPES = {
  "application/vnd.apple.mpegurl": "HLS",
  "application/x-mpegurl": "HLS",
  "application/dash+xml": "DASH",
  "video/mp4": "MP4",
  "video/webm": "WebM"
};

function getItems(tabId) {
  if (!tabs.has(tabId)) tabs.set(tabId, new Map());
  return tabs.get(tabId);
}

browser.webRequest.onHeadersReceived.addListener((details) => {
  if (details.tabId < 0) return;
  const header = (details.responseHeaders || []).find(h => h.name.toLowerCase() === "content-type");
  const mime = header?.value?.split(";")[0]?.trim().toLowerCase() || "";
  const url = details.url;
  const ext = new URL(url).pathname.split(".").pop().toLowerCase();
  const kind = MEDIA_TYPES[mime] || ({m3u8:"HLS", mpd:"DASH", mp4:"MP4", webm:"WebM"}[ext]);
  if (!kind || !/^https?:/i.test(url)) return;
  const items = getItems(details.tabId);
  if (!items.has(url) && items.size < 30) {
    items.set(url, {url, kind, mime: mime || "video/*", title: null});
    browser.tabs.sendMessage(details.tabId, {type:"myro-videos", videos:[...items.values()]}).catch(()=>{});
  }
}, {urls:["<all_urls>"], types:["media","xmlhttprequest","other"]}, ["responseHeaders"]);

browser.runtime.onMessage.addListener((message, sender) => {
  if (!sender.tab) return;
  const items = getItems(sender.tab.id);
  if (message.type === "myro-dom-videos") {
    for (const video of message.videos || []) {
      if (!/^https?:/i.test(video.url)) continue;
      const old = items.get(video.url) || {};
      items.set(video.url, {...old, ...video, kind: old.kind || video.kind || "VIDEO"});
    }
    browser.tabs.sendMessage(sender.tab.id, {type:"myro-videos", videos:[...items.values()]}).catch(()=>{});
  }
  if (message.type === "myro-get-videos") return Promise.resolve([...items.values()]);
});

browser.tabs.onRemoved.addListener(tabId => tabs.delete(tabId));
browser.browserAction.onClicked.addListener(tab => browser.tabs.sendMessage(tab.id, {type:"myro-toggle"}).catch(()=>{}));

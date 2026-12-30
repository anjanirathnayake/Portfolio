"use strict";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const nav = $("#nav");
const menu = $(".menu-toggle");
const toast = $(".toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
}
function closeMenu() {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open menu");
}
menu.addEventListener("click", () => {
  if (nav.classList.contains("open")) return closeMenu();
  nav.classList.add("open");
  menu.setAttribute("aria-expanded", "true");
  menu.setAttribute("aria-label", "Close menu");
});
$$("nav a").forEach(a => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
$("#year").textContent = new Date().getFullYear();
function updateScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $(".scroll-progress").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  let current = "home";
  for (const id of ["home", "about", "journey", "work", "contact"]) {
    if (document.getElementById(id).getBoundingClientRect().top <= 160) current = id;
  }
  if (max > 0 && scrollY >= max-10) current = "contact";
  $$("nav a").forEach(a => {
    const active = a.hash === "#" + current;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateScroll, {passive:true});
window.addEventListener("resize", updateScroll);
updateScroll();
function configureLink(el, url, message, options={}) {
  if (url) {
    el.href = url;
    if (options.external) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
    if (options.download) el.setAttribute("download", "");
  } else {
    el.addEventListener("click", e => { e.preventDefault(); notify(message); });
  }
}
// CV opens in a themed preview. Downloading is a separate, explicit action.
const cvDialog = $("#cv-dialog");
const cvPreview = $("#cv-preview");
let cvReturnFocus = null;
function openCV(trigger) {
  cvReturnFocus = trigger;
  const hasCV = typeof portfolioData.cv === "string" && portfolioData.cv.trim() !== "";
  $("#cv-empty").hidden = hasCV;
  $("#cv-document").hidden = !hasCV;
  cvPreview.replaceChildren();
  if (hasCV) {
    $("#cv-download").href = portfolioData.cv;
    $("#cv-open-pdf").href = portfolioData.cv;
    // Optional rendered pages provide a reliable in-page preview on mobile Safari.
    const pages = Array.isArray(portfolioData.cvPages) ? portfolioData.cvPages : [];
    if (pages.length) {
      pages.forEach((src, index) => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "Anjani Rathnayake — CV page " + (index + 1);
        img.loading = index === 0 ? "eager" : "lazy";
        img.className = "cv-page";
        cvPreview.append(img);
      });
    } else {
      const frame = document.createElement("iframe");
      frame.src = portfolioData.cv;
      frame.title = "Anjani Rathnayake — CV preview";
      cvPreview.append(frame);
    }
  } else {
    $("#cv-download").removeAttribute("href");
    $("#cv-open-pdf").removeAttribute("href");
  }
  cvDialog.showModal();
  cvDialog.scrollTop = 0;
}
$$("[data-cv]").forEach(el => el.addEventListener("click", event => {
  event.preventDefault();
  openCV(el);
}));
$("#close-cv-dialog").addEventListener("click", () => cvDialog.close());
cvDialog.addEventListener("click", event => {
  if (event.target !== cvDialog) return;
  const rect = cvDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) cvDialog.close();
});
cvDialog.addEventListener("close", () => {
  cvPreview.replaceChildren();
  cvReturnFocus?.focus();
});
$$("[data-social]").forEach(el => configureLink(el, portfolioData.social[el.dataset.social], "This social profile will be linked soon.", {external:true}));
const email = $("[data-email]");
configureLink(email, portfolioData.email ? "mailto:" + portfolioData.email : "", "My email address will be added here soon.");
if (portfolioData.email) email.firstChild.textContent = portfolioData.email + " ";
const grid = $("#project-grid");
const dialog = $("#project-dialog");
let lastFocus;
function make(tag, className="", text="") {
  const el=document.createElement(tag);
  if(className) el.className=className;
  if(text) el.textContent=text;
  return el;
}
function tagsInto(el, tags) {
  el.replaceChildren(...tags.map(tag=>make("span","",tag)));
}
function openProject(project, button) {
  lastFocus=button;
  $("#dialog-title").textContent=project.title;
  $("#dialog-category").textContent=project.label;
  $("#dialog-description").textContent=project.description;
  tagsInto($("#dialog-tags"),project.tags);
  const link=$("#dialog-link"), note=$("#dialog-note");
  link.hidden=!project.url;
  // Explicit display override: .btn uses inline-flex.
  link.style.display=project.url ? "inline-flex" : "none";
  if(project.url) link.href=project.url; else link.removeAttribute("href");
  note.textContent=project.url ? "" : "Project link coming soon.";
  dialog.showModal();
}
$("#close-dialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener("close",()=>lastFocus?.focus());
// Local video quick view. Only the chosen video is loaded; changing or
// closing the viewer stops playback and releases the media resource.
const videoDialog = $("#video-dialog");
const videoList = $("#video-list");
const videoViewer = $("#video-viewer");
const videoPlayer = $("#portfolio-video");
const resizeVideo = $("#resize-video");
const fullscreenVideo = $("#fullscreen-video");
let videoReturnFocus = null;
let videoTileFocus = null;
function stopVideo() {
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  videoPlayer.removeAttribute("poster");
  videoPlayer.load();
}
function resetVideoSize() {
  videoDialog.classList.remove("expanded");
  resizeVideo.textContent = "Expand";
  resizeVideo.setAttribute("aria-pressed", "false");
}
function showVideoList() {
  stopVideo();
  resetVideoSize();
  videoViewer.hidden = true;
  videoList.hidden = false;
  $("#video-status").textContent = "";
  $("#video-dialog-title").textContent = "Selected videos";
}
function showVideo(item, tile) {
  videoTileFocus = tile;
  stopVideo();
  videoList.hidden = true;
  videoViewer.hidden = false;
  $("#video-title").textContent = item.title;
  $("#video-status").textContent = "";
  $("#video-dialog-title").textContent = "Now viewing";
  videoPlayer.setAttribute("aria-label", item.title);
  videoPlayer.poster = item.poster;
  videoPlayer.src = item.src;
  videoPlayer.load();
  $("#back-to-videos").focus();
}
function openVideoGallery(project, trigger) {
  videoReturnFocus = trigger;
  videoTileFocus = null;
  showVideoList();
  videoList.replaceChildren();
  for (const item of project.videos) {
    const tile = make("button", "video-tile");
    tile.type = "button";
    const preview = make("div", "video-tile-preview");
    const img = make("img");
    img.src = item.poster;
    img.alt = "";
    const play = make("span", "video-play-icon", "▶");
    play.setAttribute("aria-hidden", "true");
    const duration = make("span", "video-duration", item.duration);
    preview.append(img, play, duration);
    const detail = make("div", "video-tile-info");
    detail.append(make("span", "video-tile-title", item.title), make("span", "video-tile-link", "Watch video ↗"));
    tile.append(preview, detail);
    tile.addEventListener("click", () => showVideo(item, tile));
    videoList.append(tile);
  }
  videoDialog.showModal();
}
$("#close-video-dialog").addEventListener("click", () => videoDialog.close());
$("#back-to-videos").addEventListener("click", () => {
  showVideoList();
  videoTileFocus?.focus();
});
resizeVideo.addEventListener("click", () => {
  const expanded = videoDialog.classList.toggle("expanded");
  resizeVideo.textContent = expanded ? "Reduce size" : "Expand";
  resizeVideo.setAttribute("aria-pressed", String(expanded));
});
fullscreenVideo.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (videoPlayer.requestFullscreen && document.fullscreenEnabled) {
      await videoPlayer.requestFullscreen();
    } else if (typeof videoPlayer.webkitEnterFullscreen === "function") {
      videoPlayer.webkitEnterFullscreen();
    } else if (videoPlayer.webkitRequestFullscreen) {
      videoPlayer.webkitRequestFullscreen();
    } else {
      if (!videoDialog.classList.contains("expanded")) resizeVideo.click();
      $("#video-status").textContent = "Fullscreen is unavailable here. The viewer is expanded.";
    }
  } catch {
    if (!videoDialog.classList.contains("expanded")) resizeVideo.click();
    $("#video-status").textContent = "Fullscreen is unavailable here. The viewer is expanded.";
  }
});
videoPlayer.addEventListener("error", () => {
  if (!videoViewer.hidden && videoPlayer.getAttribute("src")) {
    $("#video-status").textContent = "This video could not be loaded. Please check the video file or try another browser.";
  }
});
videoDialog.addEventListener("click", event => {
  if (event.target !== videoDialog) return;
  const bounds = videoDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) videoDialog.close();
});
videoDialog.addEventListener("close", () => {
  showVideoList();
  videoReturnFocus?.focus();
});
// Social media creative gallery, with full-size artwork and document pages.
const creativeDialog = $("#creative-dialog");
const creativeList = $("#creative-list");
const creativeViewer = $("#creative-viewer");
const creativeImage = $("#creative-image");
const resizeCreative = $("#resize-creative");
let creativeReturnFocus = null;
let creativeTileFocus = null;
let currentCreative = null;
let creativePage = 0;
function resetCreativeSize() {
  creativeDialog.classList.remove("expanded");
  resizeCreative.textContent = "Expand";
  resizeCreative.setAttribute("aria-pressed", "false");
}
function showCreativeList() {
  resetCreativeSize();
  creativeViewer.hidden = true;
  creativeList.hidden = false;
  creativeImage.removeAttribute("src");
  currentCreative = null;
  $("#creative-dialog-title").textContent = "Selected designs";
}
function updateCreativePage() {
  if (!currentCreative) return;
  const pages = currentCreative.pages;
  creativeImage.src = pages[creativePage];
  creativeImage.alt = currentCreative.title + (pages.length > 1 ? " — page " + (creativePage + 1) : "");
  $("#creative-original").href = pages[creativePage];
  $("#creative-pages").hidden = pages.length <= 1;
  $("#creative-page-count").textContent = (creativePage + 1) + " / " + pages.length;
  $("#prev-creative-page").disabled = creativePage === 0;
  $("#next-creative-page").disabled = creativePage === pages.length - 1;
}
function showCreative(item, tile) {
  creativeTileFocus = tile;
  currentCreative = item;
  creativePage = 0;
  creativeList.hidden = true;
  creativeViewer.hidden = false;
  $("#creative-dialog-title").textContent = "Design preview";
  $("#creative-title").textContent = item.title;
  $("#creative-label").textContent = item.label;
  const pdf = $("#creative-pdf");
  pdf.hidden = !item.pdf;
  if (item.pdf) pdf.href = item.pdf;
  else pdf.removeAttribute("href");
  updateCreativePage();
  creativeDialog.scrollTop = 0;
  $("#back-to-creatives").focus();
}
function openCreativeGallery(project, trigger) {
  creativeReturnFocus = trigger;
  creativeTileFocus = null;
  showCreativeList();
  creativeList.replaceChildren();
  for (const item of project.creatives) {
    const tile = make("button", "video-tile creative-tile");
    tile.type = "button";
    const preview = make("div", "video-tile-preview creative-tile-preview");
    const img = make("img");
    img.src = item.poster;
    img.alt = "";
    img.loading = "lazy";
    const badge = make("span", "video-duration", item.pdf ? "PDF" : "Image");
    preview.append(img, badge);
    const detail = make("div", "video-tile-info");
    detail.append(make("span", "video-tile-title", item.title), make("span", "video-tile-link", item.pdf ? "View document ↗" : "View design ↗"));
    tile.append(preview, detail);
    tile.addEventListener("click", () => showCreative(item, tile));
    creativeList.append(tile);
  }
  creativeDialog.showModal();
  creativeDialog.scrollTop = 0;
}
$("#close-creative-dialog").addEventListener("click", () => creativeDialog.close());
$("#back-to-creatives").addEventListener("click", () => {
  showCreativeList();
  creativeTileFocus?.focus();
});
resizeCreative.addEventListener("click", () => {
  const expanded = creativeDialog.classList.toggle("expanded");
  resizeCreative.textContent = expanded ? "Reduce size" : "Expand";
  resizeCreative.setAttribute("aria-pressed", String(expanded));
});
$("#prev-creative-page").addEventListener("click", () => {
  if (currentCreative && creativePage > 0) { creativePage--; updateCreativePage(); }
});
$("#next-creative-page").addEventListener("click", () => {
  if (currentCreative && creativePage < currentCreative.pages.length - 1) { creativePage++; updateCreativePage(); }
});
creativeDialog.addEventListener("click", event => {
  if (event.target !== creativeDialog) return;
  const bounds = creativeDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) creativeDialog.close();
});
creativeDialog.addEventListener("close", () => {
  showCreativeList();
  creativeReturnFocus?.focus();
});
function renderProjects(filter="all") {
  grid.replaceChildren();
  for(const project of portfolioData.projects.filter(p=>filter==="all"||p.category===filter)) {
    const card=make("article","project-card");
    const hasVideos=Array.isArray(project.videos) && project.videos.length>0;
    const hasCreatives=Array.isArray(project.creatives) && project.creatives.length>0;
    const hasGallery=hasVideos || hasCreatives;
    const openGallery=(trigger)=>hasVideos?openVideoGallery(project,trigger):openCreativeGallery(project,trigger);
    const visual=make(hasGallery?"button":"div","project-visual "+project.style+(hasGallery?" video-project-cover":"")+(hasCreatives?" creative-project-cover":""));
    if (hasGallery) {
      visual.type="button";
      visual.setAttribute("aria-label","Open "+project.title+" gallery");
      visual.addEventListener("click",()=>openGallery(visual));
    }
    if(project.image) {
      const img=make("img"); img.src=project.image; img.alt=project.title+" preview"; img.loading="lazy";
      img.addEventListener("error",()=>{img.remove();visual.append(make("span","mark",project.mark));},{once:true});
      visual.append(img);
    } else {
      const mark=make("span","mark",project.mark);mark.setAttribute("aria-hidden","true");visual.append(mark);
    }
    if (hasGallery) {
      const coverOverlay=make("span","video-cover-overlay");
      const icon=make("span","video-play-icon",hasVideos?"▶":"↗");
      icon.setAttribute("aria-hidden","true");
      const count=hasVideos?project.videos.length+" videos":project.creatives.length+" designs";
      coverOverlay.append(icon, make("span","cover-video-count",count));
      visual.append(coverOverlay);
    }
    const body=make("div","project-body");
    const tags=make("div","tags");tagsInto(tags,project.tags);
    const action=make("div","project-action");
    const button=make("button","project-open",hasGallery?"Quick view ↗":"View details ↗");button.type="button";
    button.addEventListener("click",()=>hasGallery?openGallery(button):openProject(project,button));
    action.append(button);
    if(project.url) {
      const a=make("a","project-open","Open project ↗");a.href=project.url;a.target="_blank";a.rel="noopener noreferrer";action.append(a);
    }
    body.append(make("span","category",project.label),make("h3","",project.title),make("p","",project.description),tags,action);
    card.append(visual,body);grid.append(card);
  }
  if(!grid.childElementCount)grid.append(make("p","","No projects in this category yet."));
}
$$(".filter").forEach(button=>button.addEventListener("click",()=>{
  $$(".filter").forEach(item=>{const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active));});
  renderProjects(button.dataset.filter);
}));
renderProjects();

// Subtle cursor parallax + scroll-linked rotation. Everything is decorative,
// and reduced-motion preferences disable it automatically.
(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const precisePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let pointerX = 0, pointerY = 0, frame = 0;
  function paint() {
    frame = 0;
    if (reduced.matches) {
      root.style.setProperty("--pointer-x", "0px");
      root.style.setProperty("--pointer-y", "0px");
      root.style.setProperty("--scroll-y", "0px");
      root.style.setProperty("--scroll-turn", "0deg");
      return;
    }
    const maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
    root.style.setProperty("--pointer-x", pointerX.toFixed(2) + "px");
    root.style.setProperty("--pointer-y", pointerY.toFixed(2) + "px");
    root.style.setProperty("--scroll-y", (Math.sin(progress * Math.PI * 2) * 40).toFixed(2) + "px");
    root.style.setProperty("--scroll-turn", (progress * 180).toFixed(2) + "deg");
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function resetPointer() { pointerX = 0; pointerY = 0; queue(); }
  window.addEventListener("pointermove", event => {
    if (reduced.matches || !precisePointer.matches || event.pointerType !== "mouse") return;
    pointerX = (event.clientX / Math.max(innerWidth, 1) - .5) * 46;
    pointerY = (event.clientY / Math.max(innerHeight, 1) - .5) * 46;
    queue();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", resetPointer);
  window.addEventListener("blur", resetPointer);
  window.addEventListener("scroll", queue, {passive: true});
  window.addEventListener("resize", queue, {passive: true});
  if (reduced.addEventListener) reduced.addEventListener("change", resetPointer);
  if (precisePointer.addEventListener) precisePointer.addEventListener("change", resetPointer);
  queue();
})();

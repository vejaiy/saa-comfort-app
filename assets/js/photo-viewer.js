/* ============================================================
   SAA Comfort Air LLC — Photo viewer (Round 131, 2026-12-22)
   "Could not open picture when clicked" (Edge on Windows and iPhone):
   the job / event photo thumbnails had no click handler at all. This
   adds one tap-to-enlarge viewer for every thumbnail on the page —
   Job Card and Event Photos / Receipts (.jb-photo-thumb) and the
   Inspection / serial-plate photos (.svc-thumb) — using one delegated
   listener, so thumbnails drawn later are covered too.
   - tap a thumbnail -> full-screen viewer (fits the screen, never cropped)
   - swipe or ‹ › / arrow keys -> previous / next photo in the same group
   - X, Esc, or tap the dark background -> close (the Event card behind
     stays exactly as it was)
   - "Open original" opens the full-size image in a new tab
   The small × on a thumbnail still deletes, as before.
   ============================================================ */
(function () {
  if (window.saaPhotoViewerLoaded) return;
  window.saaPhotoViewerLoaded = true;

  const THUMB_SEL = ".jb-photo-thumb img, .svc-thumb img";
  let overlay, imgEl, countEl, openEl, prevBtn, nextBtn;
  let list = [], idx = 0, startX = null;

  function build() {
    overlay = document.createElement("div");
    overlay.className = "saa-pv";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Photo viewer");
    overlay.innerHTML =
      '<div class="saa-pv-bar"><span class="saa-pv-count"></span>' +
      '<a class="saa-pv-open" target="_blank" rel="noopener">Open original</a>' +
      '<button type="button" class="saa-pv-close" aria-label="Close">&times;</button></div>' +
      '<button type="button" class="saa-pv-nav saa-pv-prev" aria-label="Previous photo">&#8249;</button>' +
      '<img class="saa-pv-img" alt="Photo">' +
      '<button type="button" class="saa-pv-nav saa-pv-next" aria-label="Next photo">&#8250;</button>';
    document.body.appendChild(overlay);
    imgEl = overlay.querySelector(".saa-pv-img");
    countEl = overlay.querySelector(".saa-pv-count");
    openEl = overlay.querySelector(".saa-pv-open");
    prevBtn = overlay.querySelector(".saa-pv-prev");
    nextBtn = overlay.querySelector(".saa-pv-next");

    overlay.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target === overlay || e.target.classList.contains("saa-pv-close")) close();
      else if (e.target === prevBtn) show(idx - 1);
      else if (e.target === nextBtn) show(idx + 1);
    });
    overlay.addEventListener("touchstart", (e) => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    overlay.addEventListener("touchend", (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener("keydown", (e) => {
      if (overlay.hidden) return;
      if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.stopImmediatePropagation(); show(idx - 1); }
      else if (e.key === "ArrowRight") { e.stopImmediatePropagation(); show(idx + 1); }
    }, true);
  }

  function show(i) {
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    const src = list[idx];
    imgEl.src = src;
    openEl.href = src;
    countEl.textContent = list.length > 1 ? (idx + 1) + " / " + list.length : "";
    const multi = list.length > 1;
    prevBtn.hidden = nextBtn.hidden = !multi;
  }

  function open(startImg) {
    if (!overlay) build();
    const group = startImg.closest(".jb-photo-thumb, .svc-thumb");
    const holder = group && group.parentElement;
    const imgs = holder ? Array.from(holder.querySelectorAll(THUMB_SEL)) : [startImg];
    list = imgs.map((im) => im.currentSrc || im.src).filter(Boolean);
    const at = imgs.indexOf(startImg);
    overlay.hidden = false;
    document.documentElement.classList.add("saa-pv-open");
    show(at < 0 ? 0 : at);
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    imgEl.removeAttribute("src");
    document.documentElement.classList.remove("saa-pv-open");
  }

  document.addEventListener("click", (e) => {
    const img = e.target && e.target.closest ? e.target.closest(THUMB_SEL) : null;
    if (!img) return;
    e.preventDefault();
    e.stopPropagation();
    open(img);
  }, true);
})();

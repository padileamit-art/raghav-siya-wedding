/**
 * Royal Indian Wedding Invitation — Core Interactive Application
 * Hydrates from window.WEDDING_CONFIG and powers countdown, celebrations,
 * swipeable gallery, RSVP, hashtag copy, sharing, QR code modal, and music.
 */
(function () {
  "use strict";

  const cfg = window.WEDDING_CONFIG || {};

  function getByPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  function hydrateTextFromConfig() {
    document.querySelectorAll("[data-config]").forEach(function (el) {
      const val = getByPath(cfg, el.getAttribute("data-config"));
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    const monogram = document.getElementById("monogramInitials");
    if (monogram && cfg.couple && cfg.couple.initials) {
      monogram.textContent = cfg.couple.initials;
    }

    const gtkMap = document.getElementById("gtkMapLink");
    if (gtkMap && cfg.goodToKnow && cfg.goodToKnow.where) {
      gtkMap.href = cfg.goodToKnow.where.mapUrl;
    }

    const storyWrap = document.getElementById("loveStoryParagraphs");
    if (storyWrap && cfg.loveStory && Array.isArray(cfg.loveStory.paragraphs)) {
      storyWrap.innerHTML = "";
      cfg.loveStory.paragraphs.forEach(function (text, idx) {
        if (idx > 0) {
          const div = document.createElement("div");
          div.className = "story-heart-divider";
          div.setAttribute("aria-hidden", "true");
          div.textContent = "❦";
          storyWrap.appendChild(div);
        }
        const p = document.createElement("p");
        p.className = idx === 0 ? "story-p story-p--dropcap" : "story-p";
        p.textContent = text;
        storyWrap.appendChild(p);
      });
    }
  }

  /* ------------------------------------------------------------------------
     NAVIGATION DRAWER
  ------------------------------------------------------------------------- */
  function initNavDrawer() {
    const toggleBtn = document.getElementById("menuToggleBtn");
    const drawer = document.getElementById("navDrawer");
    if (!toggleBtn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggleBtn.addEventListener("click", function () {
      setOpen(!drawer.classList.contains("is-open"));
    });

    drawer.querySelectorAll("[data-close-drawer]").forEach(function (el) {
      el.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     BACKGROUND INDIAN WEDDING MUSIC CONTROLLER
     Starts only after explicit visitor interaction.
  ------------------------------------------------------------------------- */
  function createMusicController() {
    const audio = document.getElementById("weddingAudio");
    const btn = document.getElementById("musicToggleBtn");
    if (!audio || !btn) return { startIfAllowed: function () {} };

    if (cfg.music && cfg.music.src) {
      audio.setAttribute("src", cfg.music.src);
      audio.volume = typeof cfg.music.volume === "number" ? cfg.music.volume : 0.52;
      audio.loop = cfg.music.loop !== false;
    }

    function syncUI(playing) {
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.setAttribute("aria-label", playing ? "मंगल संगीत थांबवा" : "मंगल संगीत सुरू करा");
    }

    function play() {
      if (!audio.src) return;
      const promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise
          .then(function () {
            syncUI(true);
          })
          .catch(function () {
            syncUI(false);
          });
      } else {
        syncUI(!audio.paused);
      }
    }

    function pause() {
      audio.pause();
      syncUI(false);
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (audio.paused) {
        play();
      } else {
        pause();
      }
    });

    return {
      startOnInteraction: function () {
        if (audio.paused) {
          play();
        }
      }
    };
  }

  /* ------------------------------------------------------------------------
     LIVE WEDDING COUNTDOWN
  ------------------------------------------------------------------------- */
  function initCountdown() {
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minsEl = document.getElementById("cdMinutes");
    const secsEl = document.getElementById("cdSeconds");
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const targetMs = new Date((cfg.countdown && cfg.countdown.targetIso) || "2027-12-12T19:30:00+05:30").getTime();

    const marathiDigits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
    function toMarathi(str) {
      return String(str).replace(/\d/g, function (d) {
        return marathiDigits[Number(d)];
      });
    }

    function pad(num, len) {
      return String(num).padStart(len || 2, "0");
    }

    function tick() {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      daysEl.textContent = toMarathi(days);
      hoursEl.textContent = toMarathi(pad(hours));
      minsEl.textContent = toMarathi(pad(mins));
      secsEl.textContent = toMarathi(pad(secs));
    }

    tick();
    window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     PAGE 10 — WEDDING CELEBRATIONS RENDERER
  ------------------------------------------------------------------------- */
  function createCrownSvg() {
    return (
      '<svg class="ceremony-crown-svg" viewBox="0 0 280 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M12 58 C34 52, 50 42, 66 39 C78 37, 86 28, 100 24 C112 20, 122 10, 140 4 C158 10, 168 20, 180 24 C194 28, 202 37, 214 39 C230 42, 246 52, 268 58 Z" fill="#C89B54" stroke="#7A4C19" stroke-width="1.3"/>' +
      '<path d="M28 58 C48 52, 64 44, 78 42 C90 40, 98 32, 110 28 C122 24, 130 16, 140 11 C150 16, 158 24, 170 28 C182 32, 190 40, 202 42 C216 44, 232 52, 252 58" fill="none" stroke="#FCE5B0" stroke-width="0.9"/>' +
      '<path d="M108 50 Q124 38 140 28 Q156 38 172 50" fill="none" stroke="#7A4C19" stroke-width="1"/>' +
      '<circle cx="140" cy="36" r="5.5" fill="#652225" stroke="#FCE5B0" stroke-width="1"/>' +
      '<circle cx="102" cy="46" r="2.6" fill="#FCE5B0"/>' +
      '<circle cx="178" cy="46" r="2.6" fill="#FCE5B0"/>' +
      "</svg>"
    );
  }

  function renderCelebrations() {
    const container = document.getElementById("celebrationsList");
    if (!container || !cfg.celebrations || !Array.isArray(cfg.celebrations.events)) return;

    container.innerHTML = "";

    cfg.celebrations.events.forEach(function (ev) {
      const block = document.createElement("article");
      block.className = "ceremony-block reveal-up";

      let timingsHtml = "";
      if (Array.isArray(ev.timings) && ev.timings.length) {
        const rows = ev.timings
          .map(function (t) {
            return (
              '<span class="ceremony-timing-time">' + escapeHtml(t.time) + "</span>" +
              '<span class="ceremony-timing-name">' + escapeHtml(t.label) + "</span>"
            );
          })
          .join("");
        timingsHtml =
          '<span class="ceremony-meta-label">कार्यक्रम</span>' +
          '<div class="ceremony-meta-value ceremony-timings-list">' + rows + "</div>";
      }

      const venueSub = ev.venueSub
        ? '<span class="ceremony-meta-sub">' + escapeHtml(ev.venueSub) + "</span>"
        : "";

      block.innerHTML =
        '<div class="ceremony-art-frame">' +
          '<img src="' + escapeAttr(ev.illustration) + '" alt="' + escapeAttr(ev.title + " शाही भारतीय विवाह चित्र") + '" loading="lazy" />' +
        "</div>" +
        '<div class="ceremony-card-wrap">' +
          createCrownSvg() +
          '<div class="ceremony-card">' +
            '<p class="ceremony-date-script">' + escapeHtml(ev.date) + "</p>" +
            '<h3 class="ceremony-title">' + escapeHtml(ev.title) + "</h3>" +
            '<div class="ceremony-meta-grid">' +
              '<span class="ceremony-meta-label">वेळ</span>' +
              '<div class="ceremony-meta-value">' + escapeHtml(ev.time) + "</div>" +
              '<span class="ceremony-meta-label">ठिकाण</span>' +
              '<div class="ceremony-meta-value">' + escapeHtml(ev.venue) + venueSub + "</div>" +
              '<span class="ceremony-meta-label">पेहराव</span>' +
              '<div class="ceremony-meta-value">' + escapeHtml(ev.attire) + "</div>" +
              timingsHtml +
            "</div>" +
            '<p class="ceremony-desc">' + escapeHtml(ev.description) + "</p>" +
            '<a class="ceremony-map-btn" href="' + escapeAttr(ev.mapUrl) + '" target="_blank" rel="noopener noreferrer">' +
              "ठिकाण पहा <span aria-hidden='true'>→</span>" +
            "</a>" +
          "</div>" +
        "</div>";

      container.appendChild(block);
    });
  }

  /* ------------------------------------------------------------------------
     PAGE 11 — OUR GALLERY CAROUSEL WITH PEEK & SWIPE
  ------------------------------------------------------------------------- */
  function initGallery() {
    const photos = (cfg.gallery && cfg.gallery.photos) || [];
    const thumbsHost = document.getElementById("galleryScatterThumbs");
    const track = document.getElementById("galleryTrack");
    const viewport = document.getElementById("galleryViewport");
    const captionEl = document.getElementById("galleryCaption");
    const counterEl = document.getElementById("galleryCounter");
    const prevBtn = document.getElementById("galleryPrevBtn");
    const nextBtn = document.getElementById("galleryNextBtn");
    if (!photos.length || !track || !viewport) return;

    if (thumbsHost) {
      thumbsHost.innerHTML = photos
        .slice(0, 6)
        .map(function (p) {
          return '<div class="scatter-thumb"><img src="' + escapeAttr(p.src) + '" alt="" loading="lazy" /></div>';
        })
        .join("");
    }

    track.innerHTML = photos
      .map(function (p, i) {
        return (
          '<div class="gallery-slide' + (i === 0 ? " is-active" : "") + '" data-index="' + i + '">' +
            '<img src="' + escapeAttr(p.src) + '" alt="' + escapeAttr(p.alt || p.caption || "") + '" loading="lazy" />' +
          "</div>"
        );
      })
      .join("");

    let current = 0;
    const slides = Array.from(track.querySelectorAll(".gallery-slide"));

    function updatePosition() {
      const vpWidth = viewport.clientWidth;
      const slideWidth = slides[0].getBoundingClientRect().width;
      const offset = (vpWidth - slideWidth) / 2 - current * slideWidth;
      track.style.transform = "translate3d(" + offset + "px, 0, 0)";

      slides.forEach(function (s, idx) {
        s.classList.toggle("is-active", idx === current);
      });

      if (captionEl) captionEl.textContent = photos[current].caption || "";
      if (counterEl) counterEl.textContent = current + 1 + " / " + photos.length;
    }

    function goTo(index) {
      current = (index + photos.length) % photos.length;
      updatePosition();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(current - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(current + 1);
      });
    }

    slides.forEach(function (slide, idx) {
      slide.addEventListener("click", function () {
        if (idx !== current) goTo(idx);
      });
    });

    // Touch / pointer swipe gestures
    let startX = 0;
    let isDragging = false;

    viewport.addEventListener("pointerdown", function (e) {
      isDragging = true;
      startX = e.clientX;
    });

    window.addEventListener("pointerup", function (e) {
      if (!isDragging) return;
      isDragging = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 36) {
        goTo(dx < 0 ? current + 1 : current - 1);
      }
    });

    window.addEventListener("resize", updatePosition);
    window.requestAnimationFrame(updatePosition);
  }

  /* ------------------------------------------------------------------------
     PAGE 12 — RSVP FORM (EXPLICITLY CONFIGURED SUBMISSION ONLY)
  ------------------------------------------------------------------------- */
  function initRsvpForm() {
    const form = document.getElementById("rsvpForm");
    const statusEl = document.getElementById("rsvpStatusMsg");
    if (!form || !statusEl) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      statusEl.classList.remove("is-error");

      const data = new FormData(form);
      const name = (data.get("name") || "").toString().trim();
      const attendance = (data.get("attendance") || "").toString().trim();
      const phone = (data.get("phone") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const song = (data.get("song") || "").toString().trim();
      const message = (data.get("message") || "").toString().trim();

      if (!name) {
        statusEl.classList.add("is-error");
        statusEl.textContent = "कृपया प्रतिसाद पाठवण्यापूर्वी आपले नाव लिहा.";
        return;
      }

      if (!attendance) {
        statusEl.classList.add("is-error");
        statusEl.textContent = "कृपया आपली उपस्थिती निवडा.";
        return;
      }

      const payload = {
        name: name,
        attendance: attendance,
        phone: phone,
        email: email,
        song: song,
        message: message,
        submittedAt: new Date().toISOString()
      };

      const rsvpCfg = cfg.rsvp || {};
      const method = rsvpCfg.method || "mailto";

      if (method === "endpoint" && rsvpCfg.endpointUrl) {
        statusEl.textContent = "आपला प्रतिसाद पाठवत आहोत...";
        try {
          const resp = await fetch(rsvpCfg.endpointUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload)
          });
          if (!resp.ok) {
            throw new Error("Server returned status " + resp.status);
          }
          statusEl.textContent = "धन्यवाद, " + name + ". आपला प्रतिसाद नोंदवला गेला आहे.";
          form.reset();
        } catch (err) {
          statusEl.classList.add("is-error");
          statusEl.textContent = "नियोजित सर्व्हरवर प्रतिसाद पाठवता आला नाही (" + err.message + "). कृपया थेट संपर्क साधा.";
        }
        return;
      }

      const summaryLines = [
        "विवाह निमंत्रण प्रतिसाद — " + ((cfg.couple && cfg.couple.groomFirst) || "राघव") + " आणि " + ((cfg.couple && cfg.couple.brideFirst) || "सिया"),
        "नाव: " + name,
        "उपस्थिती: " + attendance,
        phone ? "फोन: " + phone : "",
        email ? "ईमेल: " + email : "",
        song ? "संगीत गाण्याची विनंती: " + song : "",
        message ? "शुभेच्छा संदेश: " + message : ""
      ].filter(Boolean);

      if (method === "whatsapp" && rsvpCfg.whatsappNumber) {
        const cleanNum = rsvpCfg.whatsappNumber.replace(/[^\d]/g, "");
        const waUrl = "https://wa.me/" + cleanNum + "?text=" + encodeURIComponent(summaryLines.join("\n"));
        window.open(waUrl, "_blank", "noopener,noreferrer");
        statusEl.textContent = name + " यांचा व्हॉट्सॲप संदेश तयार झाला आहे — पाठवण्यासाठी कृपया व्हॉट्सॲपमध्ये Send दाबा.";
        return;
      }

      if (method === "mailto" && rsvpCfg.emailTo) {
        const subject = "विवाह प्रतिसाद: " + name + " (" + attendance + ")";
        const mailtoUrl =
          "mailto:" +
          encodeURIComponent(rsvpCfg.emailTo) +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(summaryLines.join("\n"));
        window.location.href = mailtoUrl;
        statusEl.textContent = rsvpCfg.emailTo + " साठी ईमेल मसुदा तयार केला आहे — कृपया ईमेल पाठवा.";
        return;
      }

      statusEl.classList.add("is-error");
      statusEl.textContent = "wedding-config.js मध्ये RSVP पाठवण्याचे ठिकाण अद्याप सेट केलेले नाही.";
    });
  }

  /* ------------------------------------------------------------------------
     PAGE 13 & 14 — HASHTAG COPY, SHARING & OFFLINE QR CODE GENERATOR
  ------------------------------------------------------------------------- */
  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function initHashtagAndSharing() {
    const copyHashtagBtn = document.getElementById("copyHashtagBtn");
    const hashtagText = document.getElementById("hashtagText");
    if (copyHashtagBtn && hashtagText) {
      const originalLabel = copyHashtagBtn.textContent;
      copyHashtagBtn.addEventListener("click", function () {
        copyToClipboard(hashtagText.textContent.trim()).then(function () {
          copyHashtagBtn.textContent = "कॉपी झाले!";
          window.setTimeout(function () {
            copyHashtagBtn.textContent = originalLabel;
          }, 2200);
        });
      });
    }

    const inviteUrl = window.location.href.split("#")[0];
    const shareText = (cfg.closing && cfg.closing.shareMessage) || "राघव आणि सिया यांच्या शुभविवाह सोहळ्यास आपली स्नेहपूर्ण उपस्थिती प्रार्थनीय आहे!";
    const fullShare = shareText + " " + inviteUrl;

    const copyBtn = document.getElementById("shareCopyBtn");
    const waBtn = document.getElementById("shareWhatsappBtn");
    const emailBtn = document.getElementById("shareEmailBtn");
    const smsBtn = document.getElementById("shareSmsBtn");
    const nativeBtn = document.getElementById("shareNativeBtn");
    const qrBtn = document.getElementById("shareQrBtn");
    const feedback = document.getElementById("shareFeedback");

    function showFeedback(msg) {
      if (!feedback) return;
      feedback.textContent = msg;
      window.setTimeout(function () {
        if (feedback.textContent === msg) feedback.textContent = "";
      }, 2800);
    }

    if (waBtn) {
      waBtn.href = "https://wa.me/?text=" + encodeURIComponent(fullShare);
    }
    if (emailBtn) {
      emailBtn.href =
        "mailto:?subject=" +
        encodeURIComponent("शाही विवाह निमंत्रण: राघव आणि सिया") +
        "&body=" +
        encodeURIComponent(fullShare);
    }
    if (smsBtn) {
      smsBtn.href = "sms:?&body=" + encodeURIComponent(fullShare);
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyToClipboard(inviteUrl).then(function () {
          showFeedback("निमंत्रणाची लिंक कॉपी केली आहे.");
        });
      });
    }

    if (nativeBtn) {
      nativeBtn.addEventListener("click", function () {
        if (navigator.share) {
          navigator
            .share({
              title: document.title,
              text: shareText,
              url: inviteUrl
            })
            .catch(function () {});
        } else {
          copyToClipboard(inviteUrl).then(function () {
            showFeedback("लिंक कॉपी केली आहे.");
          });
        }
      });
    }

    // QR Code Modal
    const modal = document.getElementById("qrModal");
    const qrCanvas = document.getElementById("qrCanvas");
    const qrUrlText = document.getElementById("qrUrlText");
    const qrDownloadBtn = document.getElementById("qrDownloadBtn");

    function closeQr() {
      if (modal) modal.hidden = true;
    }

    if (qrBtn && modal && qrCanvas) {
      qrBtn.addEventListener("click", function () {
        if (qrUrlText) qrUrlText.textContent = inviteUrl;
        drawQrCodeToCanvas(qrCanvas, inviteUrl);
        modal.hidden = false;
      });

      modal.querySelectorAll("[data-close-qr]").forEach(function (el) {
        el.addEventListener("click", closeQr);
      });
    }

    if (qrDownloadBtn && qrCanvas) {
      qrDownloadBtn.addEventListener("click", function () {
        const a = document.createElement("a");
        a.download = "raghav-siya-wedding-qr.png";
        a.href = qrCanvas.toDataURL("image/png");
        a.click();
      });
    }
  }

  /* ------------------------------------------------------------------------
     STANDARD QR CODE ENCODER (Version 1–6 Byte Mode, ECC-L, Zero External Deps)
  ------------------------------------------------------------------------- */
  function drawQrCodeToCanvas(canvas, text) {
    const matrix = buildQrMatrix(text);
    const size = matrix.length;
    const quiet = 3;
    const total = size + quiet * 2;
    const scale = Math.max(4, Math.floor(canvas.width / total));
    const dim = total * scale;
    canvas.width = dim;
    canvas.height = dim;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFF9F5";
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#4D191E";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
  }

  function buildQrMatrix(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    // Version table for ECC-L (data codewords, ecc codewords)
    const specs = [
      { v: 1, size: 21, data: 19, ecc: 7, align: [] },
      { v: 2, size: 25, data: 34, ecc: 10, align: [6, 18] },
      { v: 3, size: 29, data: 55, ecc: 15, align: [6, 22] },
      { v: 4, size: 33, data: 80, ecc: 20, align: [6, 26] },
      { v: 5, size: 37, data: 108, ecc: 26, align: [6, 30] },
      { v: 6, size: 41, data: 136, ecc: 18, blocks: 2, align: [6, 34] }
    ];
    let spec = specs.find(function (s) {
      return bytes.length + 2 <= s.data;
    }) || specs[4];

    const bits = [];
    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }

    pushBits(0b0100, 4); // Byte mode
    pushBits(Math.min(bytes.length, spec.data - 2), 8);
    bytes.slice(0, spec.data - 2).forEach(function (b) {
      pushBits(b, 8);
    });
    pushBits(0, Math.min(4, spec.data * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let val = 0;
      for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
      dataCodewords.push(val);
    }
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (dataCodewords.length < spec.data) {
      dataCodewords.push(padBytes[pIdx++ % 2]);
    }

    const eccCodewords = rsCompute(dataCodewords, spec.ecc);
    const allCodewords = dataCodewords.concat(eccCodewords);
    const stream = [];
    allCodewords.forEach(function (cw) {
      for (let i = 7; i >= 0; i--) stream.push((cw >> i) & 1);
    });

    const n = spec.size;
    const mat = Array.from({ length: n }, function () {
      return Array(n).fill(null);
    });
    const isFunc = Array.from({ length: n }, function () {
      return Array(n).fill(false);
    });

    function setFunc(r, c, val) {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        mat[r][c] = val ? 1 : 0;
        isFunc[r][c] = true;
      }
    }

    function placeFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inBox && (border || core));
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, n - 7);
    placeFinder(n - 7, 0);

    // Alignment pattern for v >= 2
    if (spec.align.length === 2) {
      const ac = spec.align[1];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const val = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFunc(ac + dr, ac + dc, val);
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Dark module & reserve format info
    setFunc(n - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, n - 1 - i, false);
      if (i < 7) setFunc(n - 1 - i, 8, false);
    }

    // Place data bits in zig-zag
    let bitIdx = 0;
    let upward = true;
    for (let col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < n; step++) {
        const r = upward ? n - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) {
            const bit = bitIdx < stream.length ? stream[bitIdx++] : 0;
            // Apply mask 0: (r + c) % 2 === 0
            mat[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
      upward = !upward;
    }

    // Format string for ECC-L (01) + Mask 0 (000) -> 0b01000 with BCH + mask 101010000010010 = 0x77C4
    const fmt = 0x77c4;
    for (let i = 0; i < 6; i++) {
      const b = (fmt >> (14 - i)) & 1;
      mat[8][i] = b;
      mat[n - 1 - i][8] = b;
    }
    mat[8][7] = (fmt >> 8) & 1;
    mat[8][8] = (fmt >> 7) & 1;
    mat[7][8] = (fmt >> 6) & 1;
    for (let i = 0; i < 6; i++) mat[5 - i][8] = (fmt >> (5 - i)) & 1;
    for (let i = 0; i < 8; i++) mat[8][n - 8 + i] = (fmt >> (7 - i)) & 1;
    mat[n - 7][8] = (fmt >> 8) & 1;

    return mat;
  }

  function rsCompute(data, nsym) {
    const gfExp = new Array(512);
    const gfLog = new Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      gfExp[i] = x;
      gfLog[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];

    function gfMul(a, b) {
      if (a === 0 || b === 0) return 0;
      return gfExp[gfLog[a] + gfLog[b]];
    }

    let gen = [1];
    for (let i = 0; i < nsym; i++) {
      const next = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], gfExp[i]);
      }
      gen = next;
    }

    const res = data.concat(new Array(nsym).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  /* ------------------------------------------------------------------------
     HTML ESCAPING HELPERS
  ------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     BOOTSTRAP
  ------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    hydrateTextFromConfig();
    renderCelebrations();
    initNavDrawer();
    initCountdown();
    initGallery();
    initRsvpForm();
    initHashtagAndSharing();

    const music = createMusicController();
    if (window.WeddingAnimations) {
      window.WeddingAnimations.initScrollOpening(function () {
        music.startOnInteraction();
      });
      window.WeddingAnimations.initRevealObservers();
      window.WeddingAnimations.initMandapDoorTransition();
    }
  });
})();

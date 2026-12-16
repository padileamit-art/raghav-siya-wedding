/**
 * Subtle Scroll-Triggered & Royal Architectural Reveal Animations
 * Matches the smooth unroll, mandap door opening, and gentle section reveals
 * observed in reference video 516384.mp4.
 */
(function () {
  "use strict";

  function initScrollOpening(onOpenCallback) {
    const overlay = document.getElementById("scrollOpeningOverlay");
    if (!overlay) return;

    let opened = false;
    function unroll() {
      if (opened) return;
      opened = true;
      overlay.classList.add("is-opening");
      document.body.classList.remove("scroll-locked");

      if (typeof onOpenCallback === "function") {
        onOpenCallback();
      }

      window.setTimeout(function () {
        overlay.classList.add("is-dismissed");
      }, 1300);
    }

    overlay.addEventListener("click", unroll);
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        unroll();
      }
    });
  }

  function initRevealObservers() {
    const revealEls = document.querySelectorAll(".reveal-up, .reveal-fade");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initMandapDoorTransition() {
    const mandapSection = document.getElementById("loveStorySection");
    const doors = document.getElementById("mandapDoors");
    if (!mandapSection || !doors) return;

    const openDoors = function () {
      doors.classList.add("is-open");
    };

    doors.addEventListener("click", openDoors);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              window.setTimeout(openDoors, 320);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      observer.observe(mandapSection);
    } else {
      openDoors();
    }
  }

  window.WeddingAnimations = {
    initScrollOpening: initScrollOpening,
    initRevealObservers: initRevealObservers,
    initMandapDoorTransition: initMandapDoorTransition
  };
})();

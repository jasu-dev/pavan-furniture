/* ==========================================================================
   PAVAN FURNITURE — shared script
   ========================================================================== */

/* --------------------------------------------------------------------------
   BUSINESS DETAILS — fill these in once and every page updates.
   Leave phone or email as "" to keep that line hidden on the site.
   -------------------------------------------------------------------------- */
const SITE = {
  // WhatsApp number in international format, digits only (e.g. "919876543210").
  // Once set, every enquiry button and the floating button open WhatsApp.
  whatsapp: "916375616624",

  // Phone number as it should be displayed (e.g. "+91 98765 43210").
  phone: "+91 63756 16624",

  // Enquiry email address (e.g. "hello@pavanfurniture.com").
  email: "",

  // Showroom address on one line. Add the street and landmark for a precise address.
  address: "Thelasar, Churu, Rajasthan 331021, India",

  // Google Maps embed link: Google Maps → Share → Embed a map → copy the src="..." URL.
  mapEmbedUrl: ""
};

(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  const waNumber = SITE.whatsapp.replace(/\D/g, "");
  const waLink = (message) =>
    "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message);

  /* ---------- Fill in business details ---------- */
  document.querySelectorAll("[data-site]").forEach((el) => {
    const key = el.dataset.site;
    const value = SITE[key];
    if (!value) return;
    el.textContent = value;
    const row = el.closest("[data-site-row]");
    if (row) row.hidden = false;
    const link = el.closest("a[data-site-link]");
    if (link) {
      if (key === "phone") link.href = "tel:" + value.replace(/[^\d+]/g, "");
      if (key === "email") link.href = "mailto:" + value;
    }
  });

  /* ---------- WhatsApp links ---------- */
  // General WhatsApp buttons (floating button, CTA buttons).
  document.querySelectorAll(".js-wa").forEach((el) => {
    if (!waNumber) return; // falls back to the link already in the HTML (contact form)
    el.href = waLink(el.dataset.msg || "Hello Pavan Furniture, I would like to make an enquiry.");
    el.target = "_blank";
    el.rel = "noopener";
  });

  // Product enquiry buttons.
  document.querySelectorAll(".js-enquire").forEach((el) => {
    const product = el.dataset.product;
    if (waNumber) {
      el.href = waLink(
        "Hello Pavan Furniture, I am interested in the " + product +
        ". Please share the price, sizes and availability."
      );
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.href = "contact.html?product=" + encodeURIComponent(product) + "#enquiry";
    }
  });

  /* ---------- Header shadow on scroll ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Products: highlight current category in the sticky bar ---------- */
  const catLinks = document.querySelectorAll(".catalogue-nav a");
  if (catLinks.length && "IntersectionObserver" in window) {
    const byId = {};
    catLinks.forEach((a) => (byId[a.getAttribute("href").slice(1)] = a));
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          catLinks.forEach((a) => a.classList.remove("active"));
          const link = byId[entry.target.id];
          if (link) {
            link.classList.add("active");
            const bar = link.closest("ul");
            bar.scrollTo({ left: link.offsetLeft - 16, behavior: "smooth" });
          }
        });
      },
      { rootMargin: "-35% 0px -60% 0px" }
    );
    document.querySelectorAll(".catalogue-section").forEach((s) => spy.observe(s));
  }

  /* ---------- Gallery: filtering ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = Array.from(document.querySelectorAll(".masonry-item"));
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      galleryItems.forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !show);
        if (show) item.classList.add("is-visible");
      });
    });
  });

  /* ---------- Gallery: lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  if (lightbox && galleryItems.length) {
    const lbImg = lightbox.querySelector("img");
    const lbTitle = lightbox.querySelector(".lightbox-title");
    const lbCat = lightbox.querySelector(".lightbox-cat");
    let current = 0;
    let visible = [];
    let lastFocus = null;

    const show = (index) => {
      current = (index + visible.length) % visible.length;
      const btn = visible[current].querySelector("button");
      lbImg.src = btn.dataset.full;
      lbImg.alt = btn.querySelector("img").alt;
      lbTitle.textContent = btn.dataset.title;
      lbCat.textContent = btn.dataset.catLabel + " · " + (current + 1) + " / " + visible.length;
    };
    const open = (item) => {
      visible = galleryItems.filter((i) => !i.classList.contains("is-hidden"));
      lastFocus = document.activeElement;
      show(visible.indexOf(item));
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lightbox.querySelector(".lightbox-close").focus();
    };
    const close = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      lbImg.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    };

    galleryItems.forEach((item) =>
      item.querySelector("button").addEventListener("click", () => open(item))
    );
    lightbox.querySelector(".lightbox-close").addEventListener("click", close);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    let touchX = null;
    lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ---------- Contact: map ---------- */
  const map = document.getElementById("map");
  if (map && SITE.mapEmbedUrl) {
    map.querySelector("iframe").src = SITE.mapEmbedUrl;
  }

  /* ---------- Contact: enquiry form (no backend) ---------- */
  const form = document.getElementById("enquiryForm");
  if (form) {
    const status = document.getElementById("formStatus");
    const message = form.elements.message;

    // Pre-fill when arriving from a product enquiry button.
    const product = new URLSearchParams(window.location.search).get("product");
    if (product) {
      message.value = "I am interested in the " + product + ". Please share the price, sizes and availability.";
    }

    const say = (text) => {
      status.textContent = text;
      status.classList.add("is-visible");
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }
      const f = form.elements;
      const lines = [
        "New enquiry — Pavan Furniture website",
        "Name: " + f.name.value.trim(),
        "Phone: " + f.phone.value.trim(),
        f.email.value.trim() ? "Email: " + f.email.value.trim() : "",
        "Interested in: " + f.interest.value,
        "",
        f.message.value.trim()
      ].filter((line, i) => line !== "" || i === 5);
      const text = lines.join("\n");

      if (waNumber) {
        window.open(waLink(text), "_blank", "noopener");
        say("Thank you. WhatsApp has opened with your enquiry — press send there to reach us.");
      } else if (SITE.email) {
        window.location.href =
          "mailto:" + SITE.email +
          "?subject=" + encodeURIComponent("Furniture enquiry from " + f.name.value.trim()) +
          "&body=" + encodeURIComponent(text);
        say("Thank you. Your email app has opened with your enquiry — press send there to reach us.");
      } else {
        say("Sorry, online enquiries are unavailable at the moment. Please call us on +91 63756 16624.");
      }
    });
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

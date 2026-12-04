(() => {
  "use strict";

  const header = document.getElementById("siteHead");
  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  const yearEl = document.getElementById("year");
  const PHONE = "2348035734487";
  const EMAIL = "nwogucynthia24@gmail.com";

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Sticky header hairline */
  const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile navigation */
  const closeNav = () => {
    mobileNav.hidden = true;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
  };
  burger.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && !mobileNav.hidden) closeNav();
  });

  /* Scroll reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* Menu lightbox */
  const lightbox = document.getElementById("lightbox");
  const menuOpen = document.getElementById("menuOpen");
  const lightboxClose = document.getElementById("lightboxClose");
  if (lightbox && menuOpen && typeof lightbox.showModal === "function") {
    menuOpen.addEventListener("click", () => lightbox.showModal());
    lightboxClose.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* Keep the chat button clear of the quote form */
  const quoteSec = document.getElementById("quote");
  const fab = document.querySelector(".fab");
  if (quoteSec && fab && "IntersectionObserver" in window) {
    new IntersectionObserver(
      ([e]) => fab.classList.toggle("is-hidden", e.isIntersecting),
      { threshold: 0.12 }
    ).observe(quoteSec);
  }

  /* Quote form -> WhatsApp or email */
  const form = document.getElementById("quoteForm");
  if (!form) return;

  const statusEl = document.getElementById("formStatus");
  const fields = {
    name: document.getElementById("qName"),
    phone: document.getElementById("qPhone"),
    email: document.getElementById("qEmail"),
    service: document.getElementById("qService"),
    people: document.getElementById("qPeople"),
    date: document.getElementById("qDate"),
    frequency: document.getElementById("qFrequency"),
    area: document.getElementById("qArea"),
    notes: document.getElementById("qNotes"),
  };

  const prettyDate = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const validate = () => {
    let firstBad = null;
    let reason = "";
    [fields.name, fields.phone].forEach((el) => {
      const bad = !el.value.trim();
      el.classList.toggle("is-bad", bad);
      el.setAttribute("aria-invalid", String(bad));
      if (bad && !firstBad) {
        firstBad = el;
        reason = "Please add your name and a phone number so we can reply.";
      }
    });
    if (fields.email.value.trim()) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim());
      fields.email.classList.toggle("is-bad", !ok);
      fields.email.setAttribute("aria-invalid", String(!ok));
      if (!ok && !firstBad) {
        firstBad = fields.email;
        reason = "That email address doesn't look right. Please check it, or leave it blank.";
      }
    } else {
      fields.email.classList.remove("is-bad");
      fields.email.setAttribute("aria-invalid", "false");
    }
    if (firstBad) {
      statusEl.textContent = reason;
      statusEl.classList.remove("is-ok");
      firstBad.focus();
      return false;
    }
    return true;
  };

  const buildMessage = () => {
    const lines = [
      "Catering enquiry — 2nd Home Kitchen & Cakes",
      "",
      "Name: " + fields.name.value.trim(),
      "Phone: " + fields.phone.value.trim(),
    ];
    if (fields.email.value.trim()) lines.push("Email: " + fields.email.value.trim());
    lines.push("Service: " + fields.service.value);
    if (fields.people.value) lines.push("People to serve: " + fields.people.value);
    if (fields.date.value) lines.push("Date needed: " + prettyDate(fields.date.value));
    if (fields.frequency && fields.frequency.value) lines.push("Frequency: " + fields.frequency.value);
    if (fields.area && fields.area.value.trim()) lines.push("Delivery area: " + fields.area.value.trim());
    const cuisine = form.querySelector('input[name="cuisine"]:checked');
    if (cuisine) lines.push("Cuisine: " + cuisine.value);
    const interests = [...form.querySelectorAll('input[name="interests"]:checked')].map((i) => i.value);
    if (interests.length) lines.push("Menu interests: " + interests.join(", "));
    if (fields.notes.value.trim()) lines.push("", "Details: " + fields.notes.value.trim());
    return lines.join("\n");
  };

  const done = (channel) => {
    statusEl.textContent =
      "Your request is ready — " + channel + " should open with the message filled in. Please send it.";
    statusEl.classList.add("is-ok");
  };

  document.getElementById("waSend").addEventListener("click", () => {
    if (!validate()) return;
    const url = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(buildMessage());
    window.open(url, "_blank", "noopener");
    done("WhatsApp");
  });

  document.getElementById("mailSend").addEventListener("click", () => {
    if (!validate()) return;
    const subject = encodeURIComponent("Catering enquiry — " + fields.service.value);
    const body = encodeURIComponent(buildMessage());
    window.location.href = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
    done("your email app");
  });

  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("is-bad") && e.target.value.trim()) {
      e.target.classList.remove("is-bad");
      e.target.setAttribute("aria-invalid", "false");
    }
  });
})();

(() => {
  "use strict";

  const header = document.getElementById("siteHead");
  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  const yearEl = document.getElementById("year");
  const PHONE = "2348025239338";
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

  /* Order page -> WhatsApp or email */
  (() => {
    const orderForm = document.getElementById("orderForm");
    if (!orderForm) return;

    const statusEl = document.getElementById("orderStatus");
    const listEl = document.getElementById("orderSummaryList");
    const countEl = document.getElementById("orderCount");
    const fields = {
      name: document.getElementById("oName"),
      phone: document.getElementById("oPhone"),
      email: document.getElementById("oEmail"),
      address: document.getElementById("oAddress"),
      date: document.getElementById("oDate"),
      time: document.getElementById("oTime"),
      notes: document.getElementById("oNotes"),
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

    const selectedItems = () =>
      [...orderForm.querySelectorAll('input[name="item"]:checked')].map((cb) => {
        const qtyEl = cb.closest(".order-item").querySelector(".qty");
        const raw = parseInt(qtyEl.value, 10) || 1;
        const qty = Math.max(1, Math.min(99, raw));
        if (qtyEl.value !== String(qty)) qtyEl.value = String(qty);
        return { name: cb.value, qty };
      });

    const render = () => {
      const items = selectedItems();
      listEl.textContent = "";
      if (!items.length) {
        const li = document.createElement("li");
        li.className = "order-empty";
        li.textContent = "No dishes selected yet.";
        listEl.appendChild(li);
      } else {
        items.forEach((it) => {
          const li = document.createElement("li");
          li.textContent = it.qty + " × " + it.name;
          listEl.appendChild(li);
        });
      }
      countEl.textContent = items.reduce((n, it) => n + it.qty, 0);
    };

    const orderRef = () => {
      const d = new Date();
      const stamp =
        String(d.getFullYear()).slice(2) +
        String(d.getMonth() + 1).padStart(2, "0") +
        String(d.getDate()).padStart(2, "0");
      return "2HK-" + stamp + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    };

    const validate = () => {
      let firstBad = null;
      let reason = "";
      [
        [fields.name, "Please add your name."],
        [fields.phone, "Please add a phone number so we can confirm your order."],
        [fields.address, "Please add the delivery address or area."],
      ].forEach(([el, message]) => {
        const bad = !el.value.trim();
        el.classList.toggle("is-bad", bad);
        el.setAttribute("aria-invalid", String(bad));
        if (bad && !firstBad) {
          firstBad = el;
          reason = message;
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

      if (!selectedItems().length && !firstBad) {
        statusEl.textContent = "Choose at least one dish for your order.";
        statusEl.classList.remove("is-ok");
        orderForm.querySelector('input[name="item"]').focus();
        return false;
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
      const items = selectedItems();
      const ref = orderRef();
      const lines = [
        "New order — 2nd Home Kitchen & Cakes",
        "Order ref: " + ref,
        "",
        "Name: " + fields.name.value.trim(),
        "Phone: " + fields.phone.value.trim(),
      ];
      if (fields.email.value.trim()) lines.push("Email: " + fields.email.value.trim());
      lines.push("Delivery address: " + fields.address.value.trim());
      if (fields.date.value) lines.push("Date needed: " + prettyDate(fields.date.value));
      if (fields.time.value.trim()) lines.push("Preferred time: " + fields.time.value.trim());
      lines.push("", "Order:");
      items.forEach((it) => lines.push("• " + it.qty + " × " + it.name));
      lines.push("", "Total items: " + items.reduce((n, it) => n + it.qty, 0));
      if (fields.notes.value.trim()) lines.push("", "Notes: " + fields.notes.value.trim());
      lines.push("", "Please confirm availability, total price and delivery.");
      return { ref, text: lines.join("\n") };
    };

    const send = (channel) => {
      if (!validate()) return;
      const { ref, text } = buildMessage();
      if (channel === "whatsapp") {
        window.open(
          "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text),
          "_blank",
          "noopener"
        );
        statusEl.textContent =
          "Order " + ref + " is ready — WhatsApp should open with it filled in. Please press send.";
      } else {
        window.location.href =
          "mailto:" + EMAIL +
          "?subject=" + encodeURIComponent("Order " + ref + " — 2nd Home Kitchen & Cakes") +
          "&body=" + encodeURIComponent(text);
        statusEl.textContent =
          "Order " + ref + " is ready — your email app should open with it filled in. Please send it.";
      }
      statusEl.classList.add("is-ok");
    };

    document.getElementById("waOrder").addEventListener("click", () => send("whatsapp"));
    document.getElementById("mailOrder").addEventListener("click", () => send("email"));

    orderForm.addEventListener("input", (e) => {
      if (e.target.classList.contains("is-bad") && e.target.value.trim()) {
        e.target.classList.remove("is-bad");
        e.target.setAttribute("aria-invalid", "false");
      }
    });
    orderForm.addEventListener("input", render);
    orderForm.addEventListener("change", render);
    render();
  })();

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

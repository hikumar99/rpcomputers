(function () {
  var WHATSAPP = "919652444208";

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  function trackEvent(name, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params || {});
    }
  }

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("tel:") === 0) {
      trackEvent("call_click", { phone: href.slice(4) });
    } else if (href.indexOf("https://wa.me/") === 0) {
      trackEvent("whatsapp_click", { location: a.classList.contains("fab") ? "floating_dock" : "cta_link" });
    }
  });

  // Live IST opening hours status (Mon-Sun 9:00 AM - 9:00 PM IST)
  var openStatus = document.getElementById("open-status");
  if (openStatus) {
    try {
      var parts = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false
      }).formatToParts(new Date());
      var hrPart = parts.find(function (p) { return p.type === "hour"; });
      var hr = hrPart ? parseInt(hrPart.value, 10) : -1;
      if (hr >= 9 && hr < 21) {
        openStatus.textContent = "Open now · Same-day visits until 9:00 PM IST";
        openStatus.classList.remove("is-closed");
      } else if (hr >= 0) {
        openStatus.textContent = "Reopens at 9:00 AM daily · Book anytime online";
        openStatus.classList.add("is-closed");
      }
    } catch (e) {
      openStatus.textContent = "Open daily · 9:00 AM – 9:00 PM IST";
    }
  }

  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation & accessible desktop/tablet dropdown
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  var menuItem = document.querySelector(".has-menu");
  var menuBtn = document.querySelector(".menu-btn");

  function setMenuOpen(open) {
    if (!menuItem || !menuBtn) return;
    menuItem.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  function setMobileNavOpen(open) {
    if (!toggle || !links) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("open", open);
  }

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      setMobileNavOpen(!open);
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        setMobileNavOpen(false);
        setMenuOpen(false);
      });
    });
  }

  if (menuItem && menuBtn) {
    menuBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setMenuOpen(!menuItem.classList.contains("open"));
    });
  }

  document.addEventListener("click", function (ev) {
    if (menuItem && !menuItem.contains(ev.target)) setMenuOpen(false);
    if (links && toggle && !links.contains(ev.target) && !toggle.contains(ev.target)) {
      setMobileNavOpen(false);
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      setMenuOpen(false);
      setMobileNavOpen(false);
    }
  });

  // Scroll reveal (reveals items in or already scrolled past the viewport)
  var items = document.querySelectorAll(".reveal");
  function markIn(el, delay) {
    if (el.classList.contains("in")) return;
    el.style.transitionDelay = delay + "ms";
    el.classList.add("in");
    window.setTimeout(function () {
      el.style.transitionDelay = "";
    }, delay + 700);
  }

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < window.innerHeight) {
          var delay = Number(e.target.dataset.revealDelay || 0);
          markIn(e.target, delay);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -16px 0px" });

    var revealSeen = function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      items.forEach(function (el) {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < vh) {
          markIn(el, 0);
          io.unobserve(el);
        }
      });
    };

    items.forEach(function (el, i) {
      el.dataset.revealDelay = String((i % 4) * 65);
      io.observe(el);
    });

    window.addEventListener("hashchange", revealSeen);
    window.addEventListener("scroll", revealSeen, { passive: true });
    window.requestAnimationFrame(revealSeen);
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Helper to pre-select a service in #booking-form
  var form = document.getElementById("booking-form");
  var prefillBanner = document.getElementById("prefill-banner");
  var prefillText = document.getElementById("prefill-service");
  var other = document.getElementById("s-other");
  var otherLbl = document.querySelector('label[for="s-other"]');

  function applyServiceSelection(wanted) {
    if (!form || !wanted) return;
    wanted = wanted.trim().slice(0, 80);
    if (!wanted) return;
    var matched = false;
    form.querySelectorAll('input[name="service"]').forEach(function (r) {
      if (r.id !== "s-other" && r.value.toLowerCase() === wanted.toLowerCase()) {
        r.checked = true;
        matched = true;
      }
    });
    if (!matched && other) {
      other.disabled = false;
      other.value = wanted;
      other.checked = true;
      if (otherLbl) {
        otherLbl.textContent = wanted;
        otherLbl.hidden = false;
      }
    } else if (matched && other) {
      other.disabled = true;
      if (otherLbl) otherLbl.hidden = true;
    }
    if (prefillBanner && prefillText) {
      prefillText.textContent = wanted;
      prefillBanner.hidden = false;
    }
  }

  // Interactive symptom -> service matcher (plain language for everyday users)
  var matcher = document.getElementById("symptom-matcher");
  if (matcher) {
    var SYMPTOMS = {
      slow: {
        kicker: "Recommended · Fast again in one visit",
        title: "Make a slow laptop fast (SSD upgrade)",
        desc: "If your computer takes minutes to start or freezes on browser tabs, upgrading to a fast SSD drive makes it feel brand new — with all your files and apps kept intact.",
        service: "SSD speed upgrade",
        page: "/repairs#ssd-upgrade"
      },
      hardware: {
        kicker: "Recommended · Doorstep repair",
        title: "Laptop or desktop repair at home",
        desc: "Cracked screen, loose hinge, dead battery, charging trouble, or a PC that won't switch on — we inspect it at your place and explain the exact price first.",
        service: "Laptop repair",
        page: "/repairs#laptop-repair"
      },
      heat: {
        kicker: "Recommended · Cooling & fan care",
        title: "Laptop deep cleaning & cooling care",
        desc: "Dust buildup inside the vents makes laptops run hot, loud, and shut down suddenly. One thorough cleaning service cools it back down.",
        service: "Laptop deep cleaning",
        page: "/repairs#deep-cleaning"
      },
      data: {
        kicker: "Recommended · Confidential file recovery",
        title: "Recover lost photos & important files",
        desc: "Accidentally deleted family photos, college files, or a pen drive that stopped opening? We check what can be saved and tell you the cost before starting.",
        service: "Data recovery",
        page: "/repairs#data-recovery"
      },
      wifi: {
        kicker: "Recommended · Better home & shop Wi-Fi",
        title: "Fix weak Wi-Fi & room dead zones",
        desc: "Internet cutting out in bedrooms or upstairs? We fix router placement, add whole-home mesh Wi-Fi, or connect a printer so every phone and laptop prints smoothly.",
        service: "Wi-Fi / networking",
        page: "/networking#mesh"
      },
      setup: {
        kicker: "Recommended · Ready-to-use home setup",
        title: "New laptop, printer & home setup",
        desc: "Bought a new laptop or printer and want everything transferred cleanly? We move your old files, set up Windows/Office, connect your printer, and keep it simple.",
        service: "Buy / sell a computer",
        page: "/sales-care#new"
      },
      office: {
        kicker: "Recommended · Predictable office care",
        title: "Small office & shop IT support (AMC)",
        desc: "Scheduled check-ups, same-day troubleshooting, business email, and automatic Tally/file backups on a simple yearly or monthly plan.",
        service: "Business IT / AMC",
        page: "/business-it#amc"
      },
      rental: {
        kicker: "Recommended · Flexible rentals",
        title: "Laptops & projectors on rent",
        desc: "Need working laptops for a few days, a month, an exam batch, or student coding practice? Delivered configured and collected when you're done.",
        service: "Rental",
        page: "/rentals#laptop-rental"
      }
    };

    var mKicker = document.getElementById("matcher-kicker");
    var mTitle = document.getElementById("matcher-title");
    var mDesc = document.getElementById("matcher-desc");
    var mBook = document.getElementById("matcher-book");
    var mMore = document.getElementById("matcher-more");
    var activeService = SYMPTOMS.slow.service;

    matcher.querySelectorAll(".matcher-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-symptom");
        var data = SYMPTOMS[key];
        if (!data) return;
        matcher.querySelectorAll(".matcher-btn").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        if (mKicker) mKicker.textContent = data.kicker;
        if (mTitle) mTitle.textContent = data.title;
        if (mDesc) mDesc.textContent = data.desc;
        if (mMore) mMore.href = data.page;
        activeService = data.service;
      });
    });

    if (mBook) {
      mBook.addEventListener("click", function () {
        applyServiceSelection(activeService);
        var contact = document.getElementById("contact");
        if (contact) contact.scrollIntoView({ behavior: "smooth" });
        var nameField = document.getElementById("f-name");
        if (nameField) nameField.focus({ preventScroll: true });
      });
    }
  }

  // Print brochure button
  document.querySelectorAll("[data-print-brochure]").forEach(function (btn) {
    btn.addEventListener("click", function () { window.print(); });
  });

  // Booking form -> WhatsApp or direct Email with validation
  if (form) {
    var clearPrefill = document.getElementById("clear-prefill");
    var phoneInput = document.getElementById("f-phone");
    var phoneError = document.getElementById("phone-error");
    var statusBox = document.getElementById("form-status");
    var emailBtn = document.getElementById("email-booking-btn");

    function readWantedService() {
      var hash = window.location.hash || "";
      if (hash.indexOf("#service=") === 0) {
        return decodeURIComponent(hash.slice(9).replace(/\+/g, " "));
      }
      var params = new URLSearchParams(window.location.search);
      return params.get("service");
    }

    function applyHashService(shouldScroll) {
      var wanted = readWantedService();
      if (!wanted) return;
      applyServiceSelection(wanted);
      if (shouldScroll) {
        var contact = document.getElementById("contact");
        if (contact) contact.scrollIntoView({ behavior: "smooth" });
      }
    }

    applyHashService(window.location.hash.indexOf("#service=") === 0);
    window.addEventListener("hashchange", function () {
      applyHashService(window.location.hash.indexOf("#service=") === 0);
    });

    if (clearPrefill) {
      clearPrefill.addEventListener("click", function () {
        if (other) {
          other.disabled = true;
          other.checked = false;
        }
        if (otherLbl) otherLbl.hidden = true;
        var s1 = document.getElementById("s1");
        if (s1) s1.checked = true;
        if (prefillBanner) prefillBanner.hidden = true;
      });
    }

    function validatePhone() {
      if (!phoneInput) return true;
      var digits = phoneInput.value.replace(/\D/g, "");
      // Accept 10-digit Indian mobile (or 11 with leading 0, or 12 with 91)
      var valid = digits.length === 10 || (digits.length === 11 && digits.charAt(0) === "0") || (digits.length === 12 && digits.slice(0, 2) === "91");
      if (!valid) {
        phoneInput.setAttribute("aria-invalid", "true");
        if (phoneError) phoneError.hidden = false;
      } else {
        phoneInput.removeAttribute("aria-invalid");
        if (phoneError) phoneError.hidden = true;
      }
      return valid;
    }

    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        if (phoneInput.getAttribute("aria-invalid") === "true") validatePhone();
      });
    }

    function collectBookingLines() {
      var d = new FormData(form);
      var svc = (d.get("service") || "").toString().trim();
      var lines = [
        "Hi RP Computers, I'd like to book a visit.",
        "",
        "Service: " + svc,
        "Name: " + (d.get("name") || "").toString().trim(),
        "Phone: " + (d.get("phone") || "").toString().trim(),
        "Area: " + (d.get("area") || "").toString().trim(),
        "When: " + (d.get("when") || "").toString().trim()
      ];
      var details = (d.get("message") || "").toString().trim();
      if (details) lines.push("Details: " + details);
      return { svc: svc, text: lines.join("\n") };
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      if (!validatePhone()) {
        phoneInput.focus();
        return;
      }

      var data = collectBookingLines();
      trackEvent("booking_whatsapp_submit", { service: data.svc });
      var waUrl = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(data.text);
      var win = window.open(waUrl, "_blank", "noopener");

      if (statusBox) {
        statusBox.textContent = "";
        var lead = document.createTextNode("Your WhatsApp request is ready. ");
        var link = document.createElement("a");
        link.href = waUrl;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = win ? "Open WhatsApp again" : "Tap here to open WhatsApp";
        var tail = document.createTextNode(" or call us on 96524 44208.");
        statusBox.appendChild(lead);
        statusBox.appendChild(link);
        statusBox.appendChild(tail);
        statusBox.hidden = false;
      }
    });

    if (emailBtn) {
      emailBtn.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        if (!validatePhone()) {
          phoneInput.focus();
          return;
        }
        var data = collectBookingLines();
        trackEvent("booking_email_submit", { service: data.svc });
        var mailtoUrl = "mailto:rpcomputers@ymail.com?subject=" +
          encodeURIComponent("Visit Booking: " + data.svc + " — RP Computers") +
          "&body=" + encodeURIComponent(data.text);
        window.location.href = mailtoUrl;
        if (statusBox) {
          statusBox.textContent = "";
          var lead = document.createTextNode("Your email draft is ready in your mail app, or ");
          var link = document.createElement("a");
          link.href = mailtoUrl;
          link.textContent = "click here to retry";
          var tail = document.createTextNode(" or call 96524 44208 directly.");
          statusBox.appendChild(lead);
          statusBox.appendChild(link);
          statusBox.appendChild(tail);
          statusBox.hidden = false;
        }
      });
    }
  }
})();

const BUSINESS_PHONE = "972544411665";
const BUSINESS_EMAIL = "lior@my365.co.il";

const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");
const whatsappLinks = document.querySelectorAll(".whatsapp-link");
const revealElements = document.querySelectorAll(".reveal");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("siteNav");
const menuBackdrop = document.querySelector(".menu-backdrop");
const hashLinks = document.querySelectorAll('a[href^="#"]');
const accessibilityTrigger = document.getElementById("accessibilityTrigger");
const accessibilityPanel = document.getElementById("accessibilityPanel");
const accessibilityClose = document.getElementById("accessibilityClose");
const accessibilityButtons = document.querySelectorAll(".a11y-option");
const THANK_YOU_PAGE = "thank-you.html";
const ACCESSIBILITY_STORAGE_KEY = "idan-computers-accessibility";
window.dataLayer = window.dataLayer || [];

let lastAccessibilityTrigger = null;

const accessibilityState = {
  fontSize: "normal",
  highContrast: false,
  underlineLinks: false,
  readableFont: false,
  lineSpacing: false,
  pauseAnimations: false
};

function applyAccessibilityState() {
  document.body.classList.toggle("a11y-font-large", accessibilityState.fontSize === "large");
  document.body.classList.toggle("a11y-font-xlarge", accessibilityState.fontSize === "xlarge");
  document.body.classList.toggle("a11y-high-contrast", accessibilityState.highContrast);
  document.body.classList.toggle("a11y-underline-links", accessibilityState.underlineLinks);
  document.body.classList.toggle("a11y-readable-font", accessibilityState.readableFont);
  document.body.classList.toggle("a11y-line-spacing", accessibilityState.lineSpacing);
  document.body.classList.toggle("a11y-pause-animations", accessibilityState.pauseAnimations);

  accessibilityButtons.forEach((button) => {
    const toggleKey = button.dataset.a11yToggle;

    if (!toggleKey) {
      return;
    }

    const stateKey = toggleKey.replace(/-([a-z])/g, (_match, char) => char.toUpperCase());
    button.setAttribute("aria-pressed", String(Boolean(accessibilityState[stateKey])));
  });
}

function saveAccessibilityState() {
  window.localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(accessibilityState));
}

function loadAccessibilityState() {
  try {
    const savedState = window.localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);

    if (!savedState) {
      return;
    }

    const parsedState = JSON.parse(savedState);

    Object.assign(accessibilityState, parsedState);
  } catch (_error) {
    window.localStorage.removeItem(ACCESSIBILITY_STORAGE_KEY);
  }
}

function setAccessibilityOpen(isOpen) {
  if (!accessibilityTrigger || !accessibilityPanel) {
    return;
  }

  const wasOpen = !accessibilityPanel.hidden;

  if (isOpen) {
    lastAccessibilityTrigger = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : accessibilityTrigger;
  }

  accessibilityPanel.hidden = !isOpen;
  accessibilityTrigger.setAttribute("aria-expanded", String(isOpen));

  if (isOpen) {
    const firstControl = accessibilityPanel.querySelector("button");
    firstControl?.focus();
  } else if (wasOpen && lastAccessibilityTrigger) {
    lastAccessibilityTrigger.focus();
  }
}

function resetAccessibilityState() {
  accessibilityState.fontSize = "normal";
  accessibilityState.highContrast = false;
  accessibilityState.underlineLinks = false;
  accessibilityState.readableFont = false;
  accessibilityState.lineSpacing = false;
  accessibilityState.pauseAnimations = false;
}

loadAccessibilityState();
applyAccessibilityState();

if (accessibilityTrigger && accessibilityPanel) {
  accessibilityTrigger.addEventListener("click", () => {
    const isOpen = accessibilityTrigger.getAttribute("aria-expanded") === "true";
    setAccessibilityOpen(!isOpen);
  });

  accessibilityClose?.addEventListener("click", () => {
    setAccessibilityOpen(false);
  });

  accessibilityButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.a11yAction;
      const toggleKey = button.dataset.a11yToggle;

      if (action === "font-up") {
        accessibilityState.fontSize = accessibilityState.fontSize === "normal"
          ? "large"
          : "xlarge";
      } else if (action === "font-down") {
        accessibilityState.fontSize = accessibilityState.fontSize === "xlarge"
          ? "large"
          : "normal";
      } else if (action === "reset") {
        resetAccessibilityState();
      } else if (toggleKey) {
        const stateKey = toggleKey.replace(/-([a-z])/g, (_match, char) => char.toUpperCase());
        accessibilityState[stateKey] = !accessibilityState[stateKey];
      }

      applyAccessibilityState();
      saveAccessibilityState();
    });
  });

  document.addEventListener("click", (event) => {
    const target = event.target;

    if (
      target instanceof Node &&
      !accessibilityPanel.contains(target) &&
      !accessibilityTrigger.contains(target)
    ) {
      setAccessibilityOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setAccessibilityOpen(false);
    }
  });
}

function setMenuOpen(isOpen) {
  if (!siteHeader || !menuToggle) {
    return;
  }

  siteHeader.classList.toggle("menu-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));

  if (isOpen) {
    siteNav?.querySelector("a")?.focus();
  }
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteHeader?.classList.contains("menu-open");
    setMenuOpen(!isOpen);
  });

  document.addEventListener("click", (event) => {
    if (!siteHeader || window.innerWidth > 760) {
      return;
    }

    const target = event.target;

    if (target instanceof Node && !siteHeader.contains(target)) {
      setMenuOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      setMenuOpen(false);
    }
  });
}

menuBackdrop?.addEventListener("click", () => {
  setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (siteHeader?.classList.contains("menu-open")) {
    setMenuOpen(false);
    menuToggle?.focus();
  }
});

whatsappLinks.forEach((link) => {
  const linkMessage = link.dataset.whatsappText?.trim() || "שלום, אשמח לקבל פרטים על שירותי עידן המחשבים.";
  const url = new URL(`https://wa.me/${BUSINESS_PHONE}`);
  url.searchParams.set("text", linkMessage);
  link.href = url.toString();
});

function pushLeadEvent(source, action, destination = "whatsapp") {
  window.dataLayer.push({
    event: "lead",
    lead_source: source,
    lead_action: action,
    lead_destination: destination
  });
}

function redirectToThankYou(source) {
  const thankYouUrl = new URL(THANK_YOU_PAGE, window.location.href);
  thankYouUrl.searchParams.set("source", source);
  window.location.href = thankYouUrl.toString();
}

// WhatsApp stays a plain link: no popup window, no mailto copy, no forced redirect.
whatsappLinks.forEach((link) => {
  link.addEventListener("click", () => {
    pushLeadEvent(link.dataset.leadSource || "whatsapp-link", "whatsapp_click");
  });
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

function getScrollOffset() {
  const headerHeight = siteHeader?.offsetHeight || 0;
  const extraOffset = window.innerWidth <= 760 ? 28 : 20;
  return headerHeight + extraOffset;
}

hashLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") {
      return;
    }

    const targetElement = document.querySelector(targetId);

    if (!targetElement) {
      return;
    }

    event.preventDefault();

    if (window.innerWidth <= 760 && siteHeader?.classList.contains("menu-open")) {
      setMenuOpen(false);
    }

    const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - getScrollOffset();

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth"
    });
  });
});

siteNav?.querySelectorAll('a[target="_blank"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 760) {
      setMenuOpen(false);
    }
  });
});

function setFeedback(message, isError = false) {
  if (!formFeedback) {
    return;
  }

  formFeedback.textContent = message;
  formFeedback.classList.toggle("is-error", isError);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

if (contactForm) {
  const consentField = contactForm.elements.namedItem("consent");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const requiredNames = ["name", "email", "phone"];

  const field = (name) => contactForm.elements.namedItem(name);
  const markValidity = (el, isValid) => {
    if (el instanceof HTMLElement) {
      el.setAttribute("aria-invalid", String(!isValid));
    }
  };

  requiredNames.forEach((name) => {
    const el = field(name);
    el?.addEventListener("input", () => {
      markValidity(el, name === "email" ? EMAIL_RE.test(el.value.trim()) : Boolean(el.value.trim()));
    });
  });

  consentField?.addEventListener("change", () => markValidity(consentField, consentField.checked));

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFeedback("");

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const emailOk = EMAIL_RE.test(email);
    const consentOk = !consentField || consentField.checked;

    requiredNames.forEach((n) => markValidity(field(n), Boolean(String(data.get(n) || "").trim())));
    markValidity(field("email"), emailOk);
    markValidity(consentField, consentOk);

    let problem = "";

    if (!name || !phone) {
      problem = "נא למלא שם וטלפון כדי שנוכל לחזור אליכם.";
    } else if (!emailOk) {
      problem = "נא למלא כתובת מייל תקינה.";
    } else if (!consentOk) {
      problem = "כדי לשלוח את הפנייה צריך לאשר את שמירת הפרטים.";
    }

    if (problem) {
      setFeedback(problem, true);
      const invalid = contactForm.querySelector('[aria-invalid="true"]');
      if (invalid instanceof HTMLElement) {
        invalid.focus();
      }
      return;
    }

    const originalLabel = submitButton?.textContent || "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "שולחים...";
    }

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json", "X-Requested-With": "fetch" }
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.ok !== true) {
        throw new Error(result.error || "send_failed");
      }

      pushLeadEvent("contact-form", "form_submit", "email");
      redirectToThankYou("contact-form");
    } catch (_error) {
      setFeedback(
        "לא הצלחנו לשלוח את הטופס כרגע. אפשר להתקשר ל-054-4411665 או לשלוח לנו ווטסאפ ונחזור אליכם מיד.",
        true
      );

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
}

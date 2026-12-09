import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"

const readingSettingsScript = `
function initReadingSettings() {
  const toggleBtn = document.getElementById("btn-reading-settings");
  const modal = document.getElementById("reading-modal");
  const backdrop = document.getElementById("reading-backdrop");
  const closeBtn = document.getElementById("btn-close-reading");

  if (!toggleBtn || !modal) return;

  if (typeof toggleBtn._rsTeardown === "function") {
    try { toggleBtn._rsTeardown(); } catch (_) {}
    toggleBtn._rsTeardown = null;
  }
  const _rsDisposers = [];
  const track = (target, type, handler, opts) => {
    target.addEventListener(type, handler, opts);
    const dispose = () => target.removeEventListener(type, handler, opts);
    _rsDisposers.push(dispose);
    if (typeof window.addCleanup === "function") {
      window.addCleanup(dispose);
    }
  };
  toggleBtn._rsTeardown = () => {
    _rsDisposers.forEach((d) => { try { d(); } catch (_) {} });
  };

  const openModal = () => {
    modal.classList.remove("is-hidden");
    if (backdrop) backdrop.classList.remove("is-hidden");
    toggleBtn.classList.add("is-active");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (modal.classList.contains("is-hidden")) return;
    modal.classList.add("is-hidden");
    if (backdrop) backdrop.classList.add("is-hidden");
    toggleBtn.classList.remove("is-active");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  const toggleModal = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (modal.classList.contains("is-hidden")) {
      openModal();
    } else {
      closeModal();
    }
  };

  toggleBtn.setAttribute("aria-expanded", "false");
  toggleBtn.setAttribute("aria-controls", "reading-modal");
  track(toggleBtn, "click", toggleModal);

  if (closeBtn) {
    track(closeBtn, "click", (e) => {
      if (e) e.stopPropagation();
      closeModal();
    });
  }

  if (backdrop) {
    track(backdrop, "click", (e) => {
      if (e) e.stopPropagation();
      closeModal();
    });
  }

  track(document, "click", (e) => {
    const t = e.target;
    if (t instanceof Element) {
      if (modal.contains(t) || toggleBtn.contains(t)) return;
    }
    if (!modal.classList.contains("is-hidden")) {
      closeModal();
    }
  });

  track(document, "touchend", (e) => {
    const t = e.target;
    if (t instanceof Element) {
      if (modal.contains(t) || toggleBtn.contains(t)) return;
    }
    if (!modal.classList.contains("is-hidden")) {
      closeModal();
    }
  }, { passive: true });

  track(document, "keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("is-hidden")) {
      closeModal();
      toggleBtn.focus();
    }
  });

  const legacyBgMap = {
    "#f4f0ea": "#f6f7f4",
    "#faf9f6": "#ffffff",
    "#ebe7de": "#edf2ef",
    "#f4ecd8": "#f4efe4",
    "#181816": "#13181a",
  };
  const legacyContainerMap = {
    "#fdfbf7": "#f6f7f4",
    "#f7f1e1": "#faf6ee",
    "#22201d": "#1a2124",
  };
  const legacyWidthMap = {
    "950px": "880px",
    "1150px": "1040px",
    "1400px": "1240px",
  };

  function applySavedPrefs() {
    const isHome =
      (document.body && document.body.classList.contains("is-home-page")) ||
      document.querySelector(".alfarhan-home-container") !== null;
    if (isHome) {
      document.documentElement.style.setProperty("--reading-width", "880px");
      if (document.body) document.body.style.setProperty("--reading-width", "880px");
      return;
    }
    try {
      const savedSiteBg = localStorage.getItem("user-site-bg");
      if (savedSiteBg) {
        applySiteBg(legacyBgMap[savedSiteBg] || savedSiteBg, false);
      }
    } catch (_) {}
    try {
      const savedContainerBg = localStorage.getItem("user-container-bg");
      if (savedContainerBg) {
        applyContainerBg(legacyContainerMap[savedContainerBg] || savedContainerBg, false);
      }
    } catch (_) {}
    try {
      const savedFont = localStorage.getItem("user-font-family") || "amiri";
      applyFontFamily(savedFont);
    } catch (_) {}
    try {
      const savedSize = localStorage.getItem("user-font-size") || "19px";
      applyFontSize(savedSize);
    } catch (_) {}
    try {
      const savedLine = localStorage.getItem("user-line-height") || "1.85";
      applyLineHeight(savedLine === "1.8" ? "1.85" : savedLine);
    } catch (_) {}
    try {
      const validWidths = ["880px", "1040px", "1240px"];
      let savedWidth = localStorage.getItem("user-reading-width");
      if (savedWidth && legacyWidthMap[savedWidth]) savedWidth = legacyWidthMap[savedWidth];
      if (!savedWidth || !validWidths.includes(savedWidth)) savedWidth = "880px";
      applyReadingWidth(savedWidth);
    } catch (_) {}
  }

  const applySiteBg = (bg, save = true) => {
    document.documentElement.style.setProperty("--site-bg", bg);
    if (document.body) document.body.style.setProperty("--site-bg", bg);
    if (save) {
      try { localStorage.setItem("user-site-bg", bg); } catch (_) {}
    }
    if (bg === "#13181a" || bg === "#181816") {
      document.documentElement.setAttribute("saved-theme", "dark");
      try { localStorage.setItem("theme", "dark"); } catch (_) {}
      const curContainer = localStorage.getItem("user-container-bg");
      if (!curContainer || curContainer === "#ffffff" || curContainer === "#f6f7f4" || curContainer === "#faf6ee") {
        applyContainerBg("#1a2124", save);
      }
    } else if (bg === "#f4efe4") {
      document.documentElement.setAttribute("saved-theme", "sepia");
      try { localStorage.setItem("theme", "sepia"); } catch (_) {}
      const curContainer = localStorage.getItem("user-container-bg");
      if (!curContainer || curContainer === "#1a2124" || curContainer === "#22201d") {
        applyContainerBg("#faf6ee", save);
      }
    } else {
      if (document.documentElement.getAttribute("saved-theme") !== "light") {
        document.documentElement.setAttribute("saved-theme", "light");
        try { localStorage.setItem("theme", "light"); } catch (_) {}
      }
      const curContainer = localStorage.getItem("user-container-bg");
      if (curContainer === "#1a2124" || curContainer === "#22201d" || curContainer === "#faf6ee") {
        applyContainerBg("#ffffff", save);
      }
    }
    document.querySelectorAll(".site-bg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-site-bg") === bg);
    });
  };

  document.querySelectorAll(".site-bg-btn").forEach((b) => {
    track(b, "click", (e) => {
      if (e) e.stopPropagation();
      applySiteBg(b.getAttribute("data-site-bg"));
    });
  });

  const applyContainerBg = (bg, save = true) => {
    document.documentElement.style.setProperty("--container-bg", bg);
    if (document.body) document.body.style.setProperty("--container-bg", bg);
    if (save) {
      try { localStorage.setItem("user-container-bg", bg); } catch (_) {}
    }
    if (bg === "transparent") {
      document.documentElement.style.setProperty("--container-border", "none");
      document.documentElement.style.setProperty("--container-shadow", "none");
    } else {
      document.documentElement.style.removeProperty("--container-border");
      document.documentElement.style.removeProperty("--container-shadow");
    }
    document.querySelectorAll(".container-bg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-container-bg") === bg);
    });
  };

  const onThemeChange = (e) => {
    const theme = e.detail && e.detail.theme ? e.detail.theme : document.documentElement.getAttribute("saved-theme");
    document.documentElement.style.removeProperty("--site-bg");
    if (document.body) document.body.style.removeProperty("--site-bg");
    document.documentElement.style.removeProperty("--container-bg");
    if (document.body) document.body.style.removeProperty("--container-bg");
    try {
      localStorage.removeItem("user-site-bg");
      localStorage.removeItem("user-container-bg");
    } catch (_) {}
    const targetBg = theme === "dark" ? "#13181a" : theme === "sepia" ? "#f4efe4" : "#f6f7f4";
    const targetCard = theme === "dark" ? "#1a2124" : theme === "sepia" ? "#faf6ee" : "#ffffff";
    document.querySelectorAll(".site-bg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-site-bg") === targetBg);
    });
    document.querySelectorAll(".container-bg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-container-bg") === targetCard);
    });
  };
  track(document, "themechange", onThemeChange);

  document.querySelectorAll(".container-bg-btn").forEach((b) => {
    track(b, "click", (e) => {
      if (e) e.stopPropagation();
      applyContainerBg(b.getAttribute("data-container-bg"));
    });
  });

  const fontMap = {
    amiri: "'Amiri', Georgia, serif",
    cairo: "'Cairo', 'IBM Plex Sans Arabic', sans-serif",
    ibm: "'IBM Plex Sans Arabic', sans-serif",
    ruqaa: "'Aref Ruqaa', 'Amiri', serif",
  };

  const applyFontFamily = (key) => {
    const val = fontMap[key] || fontMap.amiri;
    document.documentElement.style.setProperty("--font-arabic", val);
    if (document.body) document.body.style.setProperty("--font-arabic", val);
    try { localStorage.setItem("user-font-family", key); } catch (_) {}
    document.querySelectorAll(".font-family-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-font") === key);
    });
  };

  document.querySelectorAll(".font-family-btn").forEach((b) => {
    track(b, "click", (e) => {
      if (e) e.stopPropagation();
      applyFontFamily(b.getAttribute("data-font"));
    });
  });

  const applyFontSize = (size) => {
    document.documentElement.style.setProperty("--main-font-size", size);
    if (document.body) document.body.style.setProperty("--main-font-size", size);
    try { localStorage.setItem("user-font-size", size); } catch (_) {}
    document.querySelectorAll(".font-size-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-size") === size);
    });
  };

  document.querySelectorAll(".font-size-btn").forEach((b) => {
    track(b, "click", (e) => {
      if (e) e.stopPropagation();
      applyFontSize(b.getAttribute("data-size"));
    });
  });

  const applyLineHeight = (lh) => {
    document.documentElement.style.setProperty("--main-line-height", lh);
    if (document.body) document.body.style.setProperty("--main-line-height", lh);
    try { localStorage.setItem("user-line-height", lh); } catch (_) {}
    document.querySelectorAll(".line-height-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-line") === lh);
    });
  };

  document.querySelectorAll(".line-height-btn").forEach((b) => {
    track(b, "click", (e) => {
      if (e) e.stopPropagation();
      applyLineHeight(b.getAttribute("data-line"));
    });
  });

  const applyReadingWidth = (w) => {
    document.documentElement.style.setProperty("--reading-width", w);
    if (document.body) document.body.style.setProperty("--reading-width", w);
    try { localStorage.setItem("user-reading-width", w); } catch (_) {}
    document.querySelectorAll(".reading-width-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-width") === w);
    });
  };

  document.querySelectorAll(".reading-width-btn").forEach((b) => {
    track(b, "click", (e) => {
      if (e) e.stopPropagation();
      applyReadingWidth(b.getAttribute("data-width"));
    });
  });

  applySavedPrefs();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initReadingSettings);
} else {
  initReadingSettings();
}
document.addEventListener("nav", initReadingSettings);
`

const IconSliders = () => (
  <svg
    class="ui-icon"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  </svg>
)

const IconClose = () => (
  <svg
    class="ui-icon"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconGlobe = () => (
  <svg
    class="nav-svg-icon"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
)

const Header: QuartzComponent = ({ children, fileData }: QuartzComponentProps) => {
  const slug = (fileData.slug ?? "").toLowerCase()
  const isEnglish =
    slug.startsWith("en/") ||
    slug === "en" ||
    slug.includes("/en/") ||
    fileData.frontmatter?.lang === "en" ||
    (!slug.startsWith("ar/") &&
      slug !== "index" &&
      slug !== "" &&
      fileData.frontmatter?.lang !== "ar" &&
      (slug.startsWith("experiences") ||
        slug.startsWith("engineering") ||
        slug.startsWith("math") ||
        slug.startsWith("culture") ||
        slug.startsWith("about") ||
        slug.startsWith("personal")))

  // Active route states
  const isMicro = slug.startsWith("ar/micro") || slug === "micro" || slug.startsWith("en/micro")
  const isArticles = slug.startsWith("ar/articles") || slug === "post" || slug.startsWith("post/")
  const isWritings =
    slug.startsWith("experiences") ||
    slug.startsWith("engineering") ||
    slug.startsWith("math") ||
    slug.startsWith("culture") ||
    slug.startsWith("personal")
  const isPoetry = slug.startsWith("ar/poetry")
  const isAbout = slug.startsWith("about") || slug.startsWith("ar/about")
  const isNewsletter = slug === "ar/newsletter" || slug.startsWith("ar/newsletter")
  const isTags = slug === "tags" || slug.startsWith("tags/")

  return (
    <header class="site-header alfarhan-header" dir={isEnglish ? "ltr" : "rtl"}>
      <div class="site-header-inner alfarhan-header-inner">
        {/* Brand */}
        <div class="site-brand alfarhan-brand">
          <a
            href={resolveRelative(fileData.slug!, (isEnglish ? "en/index" : "index") as FullSlug)}
            class="brand-link"
          >
            <span class="brand-mark" aria-hidden="true" />
            <span class="brand-name">{isEnglish ? "Hamed Alkhateeb" : "حامد الخطيب"}</span>
          </a>
        </div>

        {/* Utility Icon Controls — Uniform 40x40px 1:1 Geometry */}
        <div class="site-nav-tools header-tools">
          {children}
          <div class="reading-settings-anchor">
            <button
              id="btn-reading-settings"
              class="icon-control-btn reading-settings-btn"
              type="button"
              aria-label={isEnglish ? "Reading & Display Settings" : "إعدادات القراءة والمظهر"}
              title={isEnglish ? "Reading & Display Settings" : "إعدادات القراءة والمظهر"}
            >
              <IconSliders />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          class="site-nav alfarhan-nav"
          aria-label={isEnglish ? "Main Navigation" : "التنقل الرئيسي"}
        >
          {!isEnglish ? (
            <>
              <a
                href={resolveRelative(fileData.slug!, "ar/articles/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isArticles ? "is-active" : ""}`}
                aria-current={isArticles ? "page" : undefined}
              >
                <span>تدوينات</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "ar/micro/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isMicro ? "is-active" : ""}`}
                aria-current={isMicro ? "page" : undefined}
              >
                <span>شذرات</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "ar/newsletter" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isNewsletter ? "is-active" : ""}`}
                aria-current={isNewsletter ? "page" : undefined}
              >
                <span>النشرة</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "ar/poetry/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isPoetry ? "is-active" : ""}`}
                aria-current={isPoetry ? "page" : undefined}
              >
                <span>ديوان الشعر</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "en/index" as FullSlug)}
                class="site-nav-link alfarhan-nav-link lang-switch-link"
                title="English Version"
              >
                <IconGlobe />
                <span>English</span>
              </a>
            </>
          ) : (
            <>
              <a
                href={resolveRelative(fileData.slug!, "Experiences/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isWritings ? "is-active" : ""}`}
                aria-current={isWritings ? "page" : undefined}
              >
                <span>Writings</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "en/micro/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isMicro ? "is-active" : ""}`}
                aria-current={isMicro ? "page" : undefined}
              >
                <span>Snippets</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "About/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isAbout ? "is-active" : ""}`}
                aria-current={isAbout ? "page" : undefined}
              >
                <span>About</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "tags/index" as FullSlug)}
                class={`site-nav-link alfarhan-nav-link ${isTags ? "is-active" : ""}`}
                aria-current={isTags ? "page" : undefined}
              >
                <span>Tags</span>
              </a>
              <a
                href={resolveRelative(fileData.slug!, "index" as FullSlug)}
                class="site-nav-link alfarhan-nav-link lang-switch-link"
                title="النسخة العربية"
              >
                <IconGlobe />
                <span>العربية</span>
              </a>
            </>
          )}
        </nav>
      </div>

      {/* ── Reading & Display Settings Dialog ── */}
      <div id="reading-backdrop" class="reading-backdrop is-hidden" />
      <div
        id="reading-modal"
        class="reading-modal is-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reading-modal-heading"
        dir={isEnglish ? "ltr" : "rtl"}
      >
        <div class="reading-modal-head">
          <div id="reading-modal-heading" class="reading-modal-title">
            <IconSliders />
            <span>{isEnglish ? "Reading & Display" : "إعدادات القراءة والمظهر"}</span>
          </div>
          <button
            id="btn-close-reading"
            class="icon-control-btn reading-modal-close"
            type="button"
            aria-label={isEnglish ? "Close settings" : "إغلاق الإعدادات"}
          >
            <IconClose />
          </button>
        </div>

        <div class="reading-modal-body">
          {/* Site Background */}
          <div class="reading-setting-section">
            <div class="reading-setting-title">{isEnglish ? "Page Canvas" : "خلفية الصفحة"}</div>
            <div class="reading-swatches-grid">
              <button
                type="button"
                class="site-bg-btn"
                data-site-bg="#f6f7f4"
                title={isEnglish ? "Editorial Paper (Default)" : "ورقي هادئ (افتراضي)"}
              >
                <span class="swatch-circle" style={{ background: "#f6f7f4" }} />
                <span class="swatch-name">{isEnglish ? "Paper" : "ورقي"}</span>
              </button>
              <button
                type="button"
                class="site-bg-btn"
                data-site-bg="#ffffff"
                title={isEnglish ? "Pure White" : "أبيض ناصع"}
              >
                <span class="swatch-circle" style={{ background: "#ffffff" }} />
                <span class="swatch-name">{isEnglish ? "White" : "أبيض"}</span>
              </button>
              <button
                type="button"
                class="site-bg-btn"
                data-site-bg="#edf2ef"
                title={isEnglish ? "Soft Mist" : "ضبابي ناعم"}
              >
                <span class="swatch-circle" style={{ background: "#edf2ef" }} />
                <span class="swatch-name">{isEnglish ? "Mist" : "ضبابي"}</span>
              </button>
              <button
                type="button"
                class="site-bg-btn"
                data-site-bg="#f4efe4"
                title={isEnglish ? "Warm Sepia" : "سيبيا دافئ"}
              >
                <span class="swatch-circle" style={{ background: "#f4efe4" }} />
                <span class="swatch-name">{isEnglish ? "Sepia" : "سيبيا"}</span>
              </button>
              <button
                type="button"
                class="site-bg-btn"
                data-site-bg="#13181a"
                title={isEnglish ? "Night Slate" : "داكن ليلي"}
              >
                <span class="swatch-circle" style={{ background: "#13181a" }} />
                <span class="swatch-name">{isEnglish ? "Dark" : "داكن"}</span>
              </button>
            </div>
          </div>

          {/* Container Background */}
          <div class="reading-setting-section">
            <div class="reading-setting-title">
              {isEnglish ? "Article Surface" : "سطح المقال"}
            </div>
            <div class="reading-swatches-grid">
              <button
                type="button"
                class="container-bg-btn"
                data-container-bg="#ffffff"
                title={isEnglish ? "Pure White Surface" : "سطح أبيض ناصع"}
              >
                <span class="swatch-box" style={{ background: "#ffffff" }} />
                <span class="swatch-name">{isEnglish ? "White" : "أبيض"}</span>
              </button>
              <button
                type="button"
                class="container-bg-btn"
                data-container-bg="#f6f7f4"
                title={isEnglish ? "Editorial Paper Surface" : "سطح ورقي هادئ"}
              >
                <span class="swatch-box" style={{ background: "#f6f7f4" }} />
                <span class="swatch-name">{isEnglish ? "Paper" : "ورقي"}</span>
              </button>
              <button
                type="button"
                class="container-bg-btn"
                data-container-bg="#faf6ee"
                title={isEnglish ? "Warm Sepia Surface" : "سطح سيبيا دافئ"}
              >
                <span class="swatch-box" style={{ background: "#faf6ee" }} />
                <span class="swatch-name">{isEnglish ? "Sepia" : "سيبيا"}</span>
              </button>
              <button
                type="button"
                class="container-bg-btn"
                data-container-bg="#1a2124"
                title={isEnglish ? "Dark Slate Surface" : "سطح داكن"}
              >
                <span class="swatch-box" style={{ background: "#1a2124" }} />
                <span class="swatch-name">{isEnglish ? "Dark" : "داكن"}</span>
              </button>
              <button
                type="button"
                class="container-bg-btn"
                data-container-bg="transparent"
                title={isEnglish ? "Borderless (Transparent)" : "بلا إطار (شفاف)"}
              >
                <span class="swatch-box swatch-transparent" />
                <span class="swatch-name">{isEnglish ? "Clear" : "شفاف"}</span>
              </button>
            </div>
          </div>

          {/* Font Family */}
          <div class="reading-setting-section">
            <div class="reading-setting-title">{isEnglish ? "Typeface" : "نوع الخط"}</div>
            <div class="reading-options-row">
              <button type="button" class="font-family-btn font-amiri" data-font="amiri">
                {isEnglish ? "Amiri" : "أميري"}
              </button>
              <button type="button" class="font-family-btn font-cairo" data-font="cairo">
                {isEnglish ? "Cairo" : "كايرو"}
              </button>
              <button type="button" class="font-family-btn font-ibm" data-font="ibm">
                {isEnglish ? "IBM Plex" : "آي بي إم"}
              </button>
              <button type="button" class="font-family-btn font-ruqaa" data-font="ruqaa">
                {isEnglish ? "Aref Ruqaa" : "عارف رقعة"}
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div class="reading-setting-section">
            <div class="reading-setting-title">{isEnglish ? "Text Size" : "حجم الخط"}</div>
            <div class="reading-options-row">
              <button type="button" class="font-size-btn" data-size="16px">
                {isEnglish ? "Small" : "صغير"}
              </button>
              <button type="button" class="font-size-btn" data-size="19px">
                {isEnglish ? "Medium" : "متوسط"}
              </button>
              <button type="button" class="font-size-btn" data-size="22px">
                {isEnglish ? "Large" : "كبير"}
              </button>
              <button type="button" class="font-size-btn" data-size="25px">
                {isEnglish ? "XL" : "ضخم"}
              </button>
            </div>
          </div>

          {/* Line Height */}
          <div class="reading-setting-section">
            <div class="reading-setting-title">{isEnglish ? "Line Height" : "ارتفاع السطر"}</div>
            <div class="reading-options-row">
              <button type="button" class="line-height-btn" data-line="1.55">
                {isEnglish ? "Compact" : "ضيق"}
              </button>
              <button type="button" class="line-height-btn" data-line="1.85">
                {isEnglish ? "Balanced" : "متوازن"}
              </button>
              <button type="button" class="line-height-btn" data-line="2.1">
                {isEnglish ? "Relaxed" : "مريح"}
              </button>
            </div>
          </div>

          {/* Reading Width */}
          <div class="reading-setting-section reading-width-section">
            <div class="reading-setting-title">{isEnglish ? "Measure" : "عرض المحتوى"}</div>
            <div class="reading-options-row">
              <button type="button" class="reading-width-btn" data-width="880px">
                {isEnglish ? "Editorial" : "قياسي"}
              </button>
              <button type="button" class="reading-width-btn" data-width="1040px">
                {isEnglish ? "Medium" : "متوسط"}
              </button>
              <button type="button" class="reading-width-btn" data-width="1240px">
                {isEnglish ? "Wide" : "واسع"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

Header.afterDOMLoaded = readingSettingsScript
export default (() => Header) satisfies QuartzComponentConstructor

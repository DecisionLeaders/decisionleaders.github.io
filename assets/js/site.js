const KB4UD_GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.mohammedkamal.kb4ydapp";

document.documentElement.classList.add("reveal-ready");

const siteHeader = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

const closeNavigation = () => {
  if (!siteHeader || !navToggle) {
    return;
  }

  siteHeader.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
};

if (siteHeader && navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteHeader.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNavigation();
    }
  });
}

document.querySelectorAll("[data-google-play-link]").forEach((link) => {
  if (KB4UD_GOOGLE_PLAY_URL) {
    link.href = KB4UD_GOOGLE_PLAY_URL;
    link.target = "_blank";
    link.rel = "noopener";
    return;
  }

  link.classList.add("is-pending");
  link.title = "TODO: Replace with official KB4UD Google Play URL.";
});

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.12,
    },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// Language preference is shared with the bilingual homepage; only KB4UD uses this product toggle.
const kb4udLangBtn = document.getElementById("kb4udLangBtn");
if(kb4udLangBtn){
  let nextLang = "en";
  try { nextLang = sessionStorage.getItem("dl-language") || nextLang; } catch(e) {}
  try { if(window.parent !== window && window.parent.DLReviewLanguage) nextLang = window.parent.DLReviewLanguage; } catch(e) {}
  const setProductLang = (lang) => {
    const active = lang === "ar" ? "ar" : "en";
    document.documentElement.lang = active;
    document.documentElement.dir = active === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-ar][data-en]").forEach(el => el.textContent = el.getAttribute("data-" + active));
    document.querySelectorAll("[data-src-ar][data-src-en]").forEach(el => { el.src = el.getAttribute("data-src-" + active); el.alt = el.getAttribute("data-alt-" + active); });
    kb4udLangBtn.textContent = active === "ar" ? "EN" : "عربي";
    kb4udLangBtn.setAttribute("aria-label", active === "ar" ? "Switch to English" : "التبديل إلى العربية");
    siteNav?.setAttribute("aria-label",active === "ar" ? "التنقل الرئيسي" : "Primary navigation");
    document.title = active === "ar" ? "KB4UD | اعرف قبل ما تقرر" : "KB4UD | Know Before You Decide";
    try { sessionStorage.setItem("dl-language", active); } catch(e) {}
    try { if(window.parent !== window) window.parent.DLReviewLanguage = active; } catch(e) {}
  };
  kb4udLangBtn.addEventListener("click",()=>setProductLang(document.documentElement.lang === "ar" ? "en" : "ar"));
  setProductLang(nextLang);
}

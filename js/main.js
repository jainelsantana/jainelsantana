"use strict";

const root = document.documentElement;
root.classList.remove("no-js");
root.classList.add("js");

const THEME_STORAGE_KEY = "jps-theme";
const THEME_COLORS = {
  light: "#f6f6f3",
  dark: "#0b0c0f",
};

const darkThemeQuery =
  typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

const isValidTheme = (value) => value === "light" || value === "dark";

const readStoredTheme = () => {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidTheme(value) ? value : null;
  } catch {
    return null;
  }
};

const storeTheme = (theme) => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // O tema continua funcionando durante a sessão quando o armazenamento está indisponível.
  }
};

let themePreference = readStoredTheme();
let activeTheme = "light";

const resolveTheme = () => themePreference || (darkThemeQuery?.matches ? "dark" : "light");

const applyTheme = (theme) => {
  const nextTheme = isValidTheme(theme) ? theme : "light";
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeColorMeta = document.querySelector("[data-theme-color]");

  activeTheme = nextTheme;
  root.dataset.theme = nextTheme;
  root.style.colorScheme = nextTheme;

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(nextTheme === "dark"));
  }

  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", THEME_COLORS[nextTheme]);
  }
};

applyTheme(resolveTheme());

const handleSystemThemeChange = () => {
  if (!themePreference) applyTheme(resolveTheme());
};

if (darkThemeQuery) {
  if (typeof darkThemeQuery.addEventListener === "function") {
    darkThemeQuery.addEventListener("change", handleSystemThemeChange);
  } else {
    darkThemeQuery.addListener(handleSystemThemeChange);
  }
}

window.addEventListener("storage", (event) => {
  if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;

  themePreference = readStoredTheme();
  applyTheme(resolveTheme());
});

const initializePage = () => {
  const header = document.querySelector("[data-header]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-navigation]");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const desktopQuery = window.matchMedia("(min-width: 48rem)");

  applyTheme(activeTheme);

  themeToggle?.addEventListener("click", () => {
    const nextTheme = activeTheme === "dark" ? "light" : "dark";

    themePreference = nextTheme;
    storeTheme(nextTheme);
    applyTheme(nextTheme);
  });

  const setMenuState = (isOpen, shouldReturnFocus = false) => {
    if (!header || !menuToggle) return;

    header.classList.toggle("nav-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");

    if (!isOpen && shouldReturnFocus) {
      menuToggle.focus();
    }
  };

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    navigation.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const target = document.querySelector(link.getAttribute("href"));
      const shouldMoveFocus = !desktopQuery.matches && target;

      setMenuState(false);

      if (shouldMoveFocus) {
        window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false, true);
      }
    });

    const closeMenuOnDesktop = (event) => {
      if (event.matches) setMenuState(false);
    };

    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", closeMenuOnDesktop);
    } else {
      desktopQuery.addListener(closeMenuOnDesktop);
    }
  }

  if (header) {
    let ticking = false;

    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true },
    );

    updateHeader();
  }

  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const projectCards = [...document.querySelectorAll("[data-categories]")];
  const projectsStatus = document.querySelector("#projects-status");

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selectedFilter = button.dataset.filter;
        let visibleProjects = 0;

        filterButtons.forEach((item) => {
          item.setAttribute("aria-pressed", String(item === button));
        });

        projectCards.forEach((card) => {
          const categories = card.dataset.categories.split(" ");
          const shouldShow = selectedFilter === "all" || categories.includes(selectedFilter);

          card.hidden = !shouldShow;
          if (shouldShow) visibleProjects += 1;
        });

        if (projectsStatus) {
          const label = visibleProjects === 1 ? "projeto exibido" : "projetos exibidos";
          projectsStatus.textContent = `${visibleProjects} ${label}.`;
        }
      });
    });
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = [...document.querySelectorAll(".reveal")];

  if (!reducedMotion && "IntersectionObserver" in window && revealItems.length) {
    root.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      },
    );

    window.requestAnimationFrame(() => {
      revealItems.forEach((item) => revealObserver.observe(item));
    });
  }

  const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && navLinks.length && observedSections.length) {
    const navigationObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

        if (!visibleEntry) return;

        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${visibleEntry.target.id}`;
          link.classList.toggle("is-active", isCurrent);

          if (isCurrent) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: [0, 0.25, 0.6],
      },
    );

    observedSections.forEach((section) => navigationObserver.observe(section));
  }

  const currentYear = document.querySelector("[data-current-year]");
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  // ── Hero Video ──
  const heroVideo = document.querySelector("[data-hero-video]");
  if (heroVideo) {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleVideoMotion = (shouldReduce) => {
      if (shouldReduce) {
        heroVideo.pause();
        heroVideo.classList.add("is-loaded");
      } else {
        heroVideo.play().catch(() => {
          // Autoplay blocked — show poster
          heroVideo.classList.add("is-loaded");
        });
      }
    };

    if (heroVideo.readyState >= 3) {
      heroVideo.classList.add("is-loaded");
    } else {
      heroVideo.addEventListener(
        "canplaythrough",
        () => {
          window.requestAnimationFrame(() => heroVideo.classList.add("is-loaded"));
        },
        { once: true },
      );
    }

    handleVideoMotion(reducedMotionQuery.matches);

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", (event) => {
        handleVideoMotion(event.matches);
      });
    }
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePage, { once: true });
} else {
  initializePage();
}

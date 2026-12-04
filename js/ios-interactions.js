(function () {
  const body = document.body;
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = themeToggle && themeToggle.querySelector(".theme-toggle-label");
  const progress = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");

  const typingAnimationElement = document.getElementById("typing-animation");
  if (typingAnimationElement) {
    const typingTexts = ["Backend Engineer", "Java Developer", "AEM Developer"];
    let typingTextIndex = 0;

    function playTypingAnimation() {
      const text = typingTexts[typingTextIndex];
      let characterIndex = 0;
      typingAnimationElement.textContent = "";

      function typeNextCharacter() {
        typingAnimationElement.textContent = text.slice(0, characterIndex + 1);
        characterIndex += 1;

        if (characterIndex < text.length) {
          window.setTimeout(typeNextCharacter, 200);
          return;
        }

        window.setTimeout(function () {
          typingTextIndex = (typingTextIndex + 1) % typingTexts.length;
          playTypingAnimation();
        }, 900);
      }

      typeNextCharacter();
    }

    playTypingAnimation();
  }

  function setTheme(theme, persist) {
    const isDark = theme === "dark";
    body.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light appearance" : "Switch to dark appearance"
      );
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? "Light" : "Dark";
    }

    if (persist) {
      try {
        localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
      } catch (error) {
        // Theme switching still works when local storage is unavailable.
      }
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("portfolio-theme");
  } catch (error) {
    // Fall back to the device appearance when local storage is unavailable.
  }
  if (!savedTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    savedTheme = "dark";
  }
  savedTheme = savedTheme || "light";
  setTheme(savedTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(body.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;

    if (progress) {
      progress.style.width = percent + "%";
    }

    if (backToTop) {
      backToTop.classList.toggle("is-visible", window.scrollY > 420);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI);
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const educationCards = Array.from(document.querySelectorAll(".education-card"));
  if (educationCards.length) {
    document.documentElement.classList.add("js-education-cards");

    educationCards.forEach(function (card) {
      card.addEventListener("click", function () {
        const shouldSelect = !card.classList.contains("is-selected");
        educationCards.forEach(function (otherCard) {
          const selected = otherCard === card && shouldSelect;
          otherCard.classList.toggle("is-selected", selected);
          otherCard.setAttribute("aria-pressed", String(selected));
        });
      });

      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.click();
        }
      });
    });

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      educationCards.forEach(function (card) {
        card.classList.add("is-visible");
      });
    } else {
      const educationObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          const revealDelay = educationCards.indexOf(card) * 90;
          window.setTimeout(function () {
            card.classList.add("is-visible");
          }, revealDelay);
          educationObserver.unobserve(card);
        });
      }, { threshold: 0.12 });

      educationCards.forEach(function (card) {
        educationObserver.observe(card);
      });
    }
  }

  const navLinks = Array.from(document.querySelectorAll(
    "#ftco-navbar .nav-link[href^='#'], .mobile-dock a[href^='#']"
  ));
  const sections = Array.from(new Set(navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean)));

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            const active = link.getAttribute("href") === "#" + entry.target.id;
            link.classList.toggle("active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-28% 0px -62% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }
})();

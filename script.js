// =========================
// IMPROVED SCROLL REVEAL
// =========================

const reveals = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver((entries) => {

  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add("active");
    }
  });

}, {
  threshold: 0.15
});

reveals.forEach(el => revealObserver.observe(el));

// =========================
// HAMBURGER MENU TOGGLE
// =========================

const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.getElementById("navLinks");

if (hamburger && navLinksContainer) {
  hamburger.addEventListener('click', () => {
    navLinksContainer.classList.toggle('active');
  });
}

// =========================
// DARK MODE TOGGLE
// =========================

const themeToggle = document.getElementById("themeToggle");
const body = document.body;

if (themeToggle) {

  if (localStorage.getItem("theme") === "dark") {
    body.classList.add("dark");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
  }

  themeToggle.addEventListener("click", () => {
    body.classList.toggle("dark");

    if (body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
      themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
      localStorage.setItem("theme", "light");
      themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
  });
}

// =========================
// WEB3FORMS PROJECT ENQUIRY
// =========================

const contactForm = document.querySelector(".contact-form");
const status = document.getElementById("form-status");

if (contactForm && status) {
  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const button = this.querySelector('button[type="submit"]');
    if (!button) return;

    const originalText = button.innerHTML;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.innerHTML = '<span>Sending enquiry...</span>';

    status.textContent = "";
    status.classList.remove("is-success", "is-error");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(this)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The message could not be sent.");
      }

      status.textContent = "Thank you. Your project enquiry has been sent successfully. I’ll be in touch as soon as I can.";
      status.classList.add("is-success");
      this.reset();
    } catch (error) {
      console.error("Project enquiry submission failed:", error);
      status.textContent = "Sorry, your message could not be sent. Please try again or contact me directly by WhatsApp or email.";
      status.classList.add("is-error");
    } finally {
      button.innerHTML = originalText;
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
}

// =========================
// SPLASH SCREEN CONTROL
// =========================
const splash = document.getElementById("splash-screen");

if (splash) {

  const SPLASH_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours
  const lastShown = localStorage.getItem("splashShownAt");
  const now = Date.now();

  const shouldShowSplash =
    !lastShown || (now - Number(lastShown)) > SPLASH_INTERVAL;

  if (!shouldShowSplash) {

    splash.remove();

  } else {

    splash.style.display = "flex";

    localStorage.setItem("splashShownAt", String(now));

    window.addEventListener("load", () => {

      setTimeout(() => {
        splash.classList.add("hide");
      }, 600);

    });

  }

}

// =========================
// SCROLL PROGRESS BAR + ACTIVE NAV + SCROLL-TO-TOP BUTTON
// (merged into a single rAF-throttled scroll handler so the
//  browser isn't recalculating layout multiple times per scroll tick)
// =========================

const progressBarEl = document.getElementById("progress-bar");
const sections = document.querySelectorAll("section");
const navLinkItems = document.querySelectorAll(".nav-links a");
const scrollBtn = document.getElementById("scrollTopBtn");

let scrollTicking = false;

function handleScrollUpdate() {

  const scrollTop = window.scrollY;

  // Progress bar
  if (progressBarEl) {
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBarEl.style.width = scrollPercent + "%";
  }

  // Active nav link
  let current = "";
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    if (scrollTop >= sectionTop - sectionHeight / 3) {
      current = section.getAttribute("id");
    }
  });

  navLinkItems.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === "#" + current) {
      link.classList.add("active");
    }
  });

  // Scroll-to-top button visibility
  if (scrollBtn) {
    scrollBtn.style.display = scrollTop > 400 ? "block" : "none";
  }

  scrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    requestAnimationFrame(handleScrollUpdate);
    scrollTicking = true;
  }
}, { passive: true });

if (scrollBtn) {
  scrollBtn.onclick = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };
}

const phoneBtn = document.getElementById("copyPhone");

if (phoneBtn) {
  phoneBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const phoneNumber = "+2347059728014";
    navigator.clipboard.writeText(phoneNumber);

    phoneBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';

    setTimeout(() => {
      phoneBtn.innerHTML = '<i class="fa-solid fa-phone"></i> +234 705 972 8014';
    }, 2000);
  });
}

document.getElementById("year").textContent = new Date().getFullYear();

document.addEventListener("click", function (e) {
  const menu = document.querySelector(".nav-links");
  const hamburger = document.querySelector(".hamburger");

  if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
    menu.classList.remove("active");
  }
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelector(".nav-links").classList.remove("active");
  });
});

// =========================
// DESIGN GALLERY LIGHTBOX
// =========================

const designCards = document.querySelectorAll(".design-card");
const lightbox = document.getElementById("designLightbox");
const aboutPhotoFrame = document.querySelector(".about-photo-frame");

if (lightbox && (designCards.length || aboutPhotoFrame)) {

  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxTag = document.getElementById("lightboxTag");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let currentIndex = 0;

  // Shared renderer, used by both the design gallery (with prev/next)
  // and single standalone images like the profile photo (no prev/next)
  function renderLightbox(src, alt, title, tag, showNav) {
    lightboxImage.src = src;
    lightboxImage.alt = alt || "";
    lightboxTitle.textContent = title || "";
    lightboxTag.textContent = tag || "";

    lightbox.classList.toggle("single-image", !showNav);
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function openLightbox(index) {
    currentIndex = index;
    const card = designCards[currentIndex];

    const img = card.querySelector(".design-image img");
    const title = card.querySelector(".design-caption h4");
    const tag = card.querySelector(".design-caption span");

    renderLightbox(
      img.src,
      img.alt,
      title ? title.textContent : "",
      tag ? tag.textContent : "",
      true
    );
  }

  function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  }

  function showNext() {
    if (!designCards.length) return;
    currentIndex = (currentIndex + 1) % designCards.length;
    openLightbox(currentIndex);
  }

  function showPrev() {
    if (!designCards.length) return;
    currentIndex = (currentIndex - 1 + designCards.length) % designCards.length;
    openLightbox(currentIndex);
  }

  designCards.forEach((card, index) => {
    card.querySelector(".design-image").addEventListener("click", () => {
      openLightbox(index);
    });
  });

  if (aboutPhotoFrame) {
    aboutPhotoFrame.style.cursor = "pointer";
    aboutPhotoFrame.addEventListener("click", () => {
      const img = aboutPhotoFrame.querySelector("img");
      const badge = aboutPhotoFrame.querySelector(".about-photo-badge");
      renderLightbox(img.src, img.alt, badge ? badge.textContent.trim() : "", "", false);
    });
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxNext.addEventListener("click", showNext);
  lightboxPrev.addEventListener("click", showPrev);

  // Close when clicking the dark backdrop (not the image/content itself)
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard controls
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;

    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") showNext();
    if (e.key === "ArrowLeft") showPrev();
  });

}
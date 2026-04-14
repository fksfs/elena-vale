const body = document.body;
const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const sections = Array.from(document.querySelectorAll(".section-observe"));
const revealItems = Array.from(document.querySelectorAll(".reveal"));

const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxCaption = document.querySelector(".lightbox-caption");
const lightboxClose = document.querySelector(".lightbox-close");
const lightboxPrev = document.querySelector(".lightbox-prev");
const lightboxNext = document.querySelector(".lightbox-next");
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

const sliderTrack = document.querySelector(".slider-track");
const reviewSlides = Array.from(document.querySelectorAll(".review-slide"));
const sliderDots = document.querySelector(".slider-dots");
const sliderPrev = document.querySelector(".slider-prev");
const sliderNext = document.querySelector(".slider-next");
const sliderRoot = document.querySelector(".reviews-slider");

const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");

let currentGalleryIndex = 0;
let currentSlideIndex = 0;
let sliderTimer = null;
let lightboxWasMenuOpen = false;

function updateHeaderState() {
  header.classList.toggle("scrolled", window.scrollY > 24);
}

function closeMenu() {
  body.classList.remove("menu-open");
  navToggle.setAttribute("aria-expanded", "false");
}

function openMenu() {
  body.classList.add("menu-open");
  navToggle.setAttribute("aria-expanded", "true");
}

navToggle.addEventListener("click", () => {
  const expanded = navToggle.getAttribute("aria-expanded") === "true";
  if (expanded) {
    closeMenu();
  } else {
    openMenu();
  }
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu();
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 860) {
    closeMenu();
  }
});

document.addEventListener("click", (event) => {
  if (!body.classList.contains("menu-open")) {
    return;
  }

  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  if (!siteNav.contains(target) && !navToggle.contains(target) && lightbox.hidden) {
    closeMenu();
  }
});

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("active", isActive);
      });
    });
  },
  {
    threshold: 0.45,
    rootMargin: "-20% 0px -45% 0px",
  }
);

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("revealed");
      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

function renderLightbox(index) {
  const item = galleryItems[index];
  if (!item) {
    return;
  }

  const image = item.querySelector("img");
  const full = item.dataset.full || image.src;
  const title = item.dataset.title || image.alt;

  currentGalleryIndex = index;
  lightboxImage.src = full;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = title;
}

function openLightbox(index) {
  lightboxWasMenuOpen = body.classList.contains("menu-open");
  renderLightbox(index);
  lightbox.hidden = false;
  body.classList.add("lightbox-open");
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImage.src = "";
  lightboxCaption.textContent = "";
  body.classList.remove("lightbox-open");

  if (!lightboxWasMenuOpen) {
    body.classList.remove("menu-open");
  }
}

galleryItems.forEach((item, index) => {
  item.setAttribute("tabindex", "0");

  item.addEventListener("click", () => openLightbox(index));
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(index);
    }
  });
});

lightboxClose.addEventListener("click", closeLightbox);

lightboxPrev.addEventListener("click", () => {
  renderLightbox((currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length);
});

lightboxNext.addEventListener("click", () => {
  renderLightbox((currentGalleryIndex + 1) % galleryItems.length);
});

lightbox.addEventListener("click", (event) => {
  const target = event.target;
  if (target === lightbox) {
    closeLightbox();
  }
});

function renderSlider() {
  sliderTrack.style.transform = `translateX(-${currentSlideIndex * 100}%)`;

  Array.from(sliderDots.children).forEach((dot, index) => {
    dot.classList.toggle("active", index === currentSlideIndex);
    dot.setAttribute("aria-current", index === currentSlideIndex ? "true" : "false");
  });
}

function moveSlider(step) {
  currentSlideIndex = (currentSlideIndex + step + reviewSlides.length) % reviewSlides.length;
  renderSlider();
}

function stopSliderAutoplay() {
  if (sliderTimer) {
    window.clearInterval(sliderTimer);
    sliderTimer = null;
  }
}

function startSliderAutoplay() {
  stopSliderAutoplay();
  sliderTimer = window.setInterval(() => {
    moveSlider(1);
  }, 6500);
}

reviewSlides.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "slider-dot";
  dot.setAttribute("aria-label", `Перейти к отзыву ${index + 1}`);
  dot.addEventListener("click", () => {
    currentSlideIndex = index;
    renderSlider();
    startSliderAutoplay();
  });
  sliderDots.appendChild(dot);
});

sliderPrev.addEventListener("click", () => {
  moveSlider(-1);
  startSliderAutoplay();
});

sliderNext.addEventListener("click", () => {
  moveSlider(1);
  startSliderAutoplay();
});

sliderRoot.addEventListener("mouseenter", stopSliderAutoplay);
sliderRoot.addEventListener("mouseleave", startSliderAutoplay);

renderSlider();
startSliderAutoplay();

function showFieldError(field, message) {
  const wrapper = field.closest(".form-field");
  const error = wrapper.querySelector(".field-error");

  wrapper.classList.toggle("invalid", Boolean(message));
  error.textContent = message;
}

function validateName(value) {
  return /^[A-Za-zА-Яа-яЁё\s-]{2,}$/.test(value.trim())
    ? ""
    : "Введите имя не короче 2 символов.";
}

function validatePhone(value) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 ? "" : "Укажите корректный номер телефона.";
}

function validateMessage(value) {
  return value.trim().length >= 12 ? "" : "Добавьте немного деталей о съёмке.";
}

function validateForm() {
  const nameField = contactForm.elements.namedItem("name");
  const phoneField = contactForm.elements.namedItem("phone");
  const messageField = contactForm.elements.namedItem("message");

  const nameError = validateName(nameField.value);
  const phoneError = validatePhone(phoneField.value);
  const messageError = validateMessage(messageField.value);

  showFieldError(nameField, nameError);
  showFieldError(phoneField, phoneError);
  showFieldError(messageField, messageError);

  return !nameError && !phoneError && !messageError;
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";

  if (!validateForm()) {
    formStatus.textContent = "Пожалуйста, проверьте поля формы.";
    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.classList.add("is-loading");
  submitButton.textContent = "Отправляем...";

  window.setTimeout(() => {
    contactForm.reset();
    contactForm.querySelectorAll(".form-field").forEach((field) => field.classList.remove("invalid"));
    contactForm.querySelectorAll(".field-error").forEach((field) => {
      field.textContent = "";
    });
    formStatus.textContent = "Спасибо! Запрос отправлен. Я свяжусь с вами в ближайшее время.";
    submitButton.classList.remove("is-loading");
    submitButton.textContent = "Отправить запрос";
  }, 900);
});

["input", "blur"].forEach((eventName) => {
  contactForm.addEventListener(
    eventName,
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
        return;
      }

      if (target.name === "name") {
        showFieldError(target, validateName(target.value));
      }

      if (target.name === "phone") {
        showFieldError(target, validatePhone(target.value));
      }

      if (target.name === "message") {
        showFieldError(target, validateMessage(target.value));
      }
    },
    true
  );
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) {
    closeLightbox();
  }

  if (lightbox.hidden) {
    return;
  }

  if (event.key === "ArrowLeft") {
    renderLightbox((currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length);
  }

  if (event.key === "ArrowRight") {
    renderLightbox((currentGalleryIndex + 1) % galleryItems.length);
  }
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.documentElement.classList.add("js-enabled");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const group = entry.target.parentElement;
      const siblings = group ? [...group.querySelectorAll(".reveal")] : [];
      const index = Math.max(0, siblings.indexOf(entry.target));

      entry.target.style.transitionDelay = prefersReducedMotion ? "0ms" : `${Math.min(index * 70, 280)}ms`;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
progressBar.setAttribute("aria-hidden", "true");
document.body.prepend(progressBar);

const floatingCta = document.createElement("a");
floatingCta.className = "floating-cta";
floatingCta.href = "#oferta";
floatingCta.textContent = "Garantir por R$12";
document.body.append(floatingCta);

const offerCard = document.querySelector(".offer-card");
const hero = document.querySelector(".hero");

const updateScrollEffects = () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;

  const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
  const offerVisible = offerCard ? offerCard.getBoundingClientRect().top < window.innerHeight * 0.8 : false;
  floatingCta.classList.toggle("is-visible", heroBottom < 0 && !offerVisible);
};

window.addEventListener("scroll", updateScrollEffects, { passive: true });
window.addEventListener("resize", updateScrollEffects);
updateScrollEffects();

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  });
});

document.querySelectorAll(".faq-list details").forEach((detail) => {
  const summary = detail.querySelector("summary");
  summary?.setAttribute("role", "button");

  detail.addEventListener("toggle", () => {
    if (!detail.open) return;

    document.querySelectorAll(".faq-list details").forEach((other) => {
      if (other !== detail) other.removeAttribute("open");
    });
  });
});

const addTilt = (card) => {
  if (prefersReducedMotion) return;

  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--tilt-x", `${y * -5}deg`);
    card.style.setProperty("--tilt-y", `${x * 5}deg`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
  });
};

document.querySelectorAll(".benefit-card, .bonus-card, .info-card").forEach(addTilt);

document.querySelectorAll(".button--primary").forEach((button) => {
  button.addEventListener("pointerdown", () => {
    button.classList.add("is-pressed");
    window.setTimeout(() => button.classList.remove("is-pressed"), 180);
  });
});

const price = document.querySelector(".price-box strong");
const priceObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !price) return;

      const finalValue = 12;
      const duration = prefersReducedMotion ? 1 : 900;
      const start = performance.now();

      const animate = (time) => {
        const progress = Math.min((time - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.max(1, Math.round(finalValue * eased));
        price.textContent = `R$${value},00`;

        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
      priceObserver.disconnect();
    });
  },
  { threshold: 0.7 }
);

if (price) priceObserver.observe(price);

const urgency = document.createElement("div");
urgency.className = "urgency-ribbon";
urgency.innerHTML = '<span>Condição especial ativa por</span><strong aria-live="polite">15:00</strong>';
document.querySelector(".offer-card__content")?.insertBefore(urgency, document.querySelector(".price-box"));

let secondsLeft = 15 * 60;
const urgencyTimer = urgency.querySelector("strong");

const tickUrgency = () => {
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  if (urgencyTimer) urgencyTimer.textContent = `${minutes}:${seconds}`;
  secondsLeft = Math.max(0, secondsLeft - 1);
};

tickUrgency();
window.setInterval(tickUrgency, 1000);

const sparkleLayer = document.createElement("div");
sparkleLayer.className = "sparkle-layer";
sparkleLayer.setAttribute("aria-hidden", "true");
document.querySelector(".hero__visual")?.append(sparkleLayer);

for (let index = 0; index < 12; index += 1) {
  const sparkle = document.createElement("span");
  sparkle.style.setProperty("--x", `${8 + Math.random() * 84}%`);
  sparkle.style.setProperty("--y", `${8 + Math.random() * 82}%`);
  sparkle.style.setProperty("--delay", `${Math.random() * 2.4}s`);
  sparkleLayer.append(sparkle);
}

document.querySelectorAll(".planner, .floating-sheet, .seal").forEach((element) => {
  if (!prefersReducedMotion) element.classList.add("soft-float");
});

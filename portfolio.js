/* =========================================================
   portfolio.js — Hà Tuấn Thành · Marketing × AI Portfolio
   Interactions: theme toggle, reveal-on-scroll, counters,
   bar fills, chart bars, typing effect, form handling
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme toggle ---------- */
(() => {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;

  const root = document.documentElement;
  const stored = localStorage.getItem("ht-theme");

  root.dataset.theme = stored === "light" ? "light" : "dark";

  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    localStorage.setItem("ht-theme", next);
  });
})();

/* ---------- Reveal on scroll ---------- */
(() => {
  const items = document.querySelectorAll(
    ".section__head, .stat, .about__pillars li, .arc__card, .ai-card, " +
    ".case, .cert, .quotes li, .contact__copy, .contact__form, " +
    ".hero__copy, .hero__visual, .about__portrait"
  );
  items.forEach((el) => el.classList.add("reveal"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach((el) => io.observe(el));
})();

/* ---------- Counters ---------- */
(() => {
  const stats = document.querySelectorAll(".stat__value");
  if (!stats.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count || "0", 10);
    if (reduceMotion) {
      el.textContent = target;
      return;
    }
    // Nếu text hiện tại đã là target thì không animate lại
    if (el.textContent === String(target)) return;

    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.floor(eased * target);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    };
    requestAnimationFrame(tick);
  };

  // Reset về 0 ngay lập tức để chuẩn bị animate
  stats.forEach((el) => {
    if (parseInt(el.dataset.count || "0", 10) > 0) el.textContent = "0";
  });

  if (!("IntersectionObserver" in window)) {
    stats.forEach(animate);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
  );
  stats.forEach((el) => io.observe(el));

  // Fallback: nếu sau 1.5s counter vẫn ở 0 (IntersectionObserver không trigger), chạy luôn
  setTimeout(() => {
    stats.forEach((el) => {
      if (el.textContent === "0") animate(el);
    });
  }, 1500);
})();

/* ---------- Stat bar fills ---------- */
(() => {
  const fills = document.querySelectorAll(".stat__bar span");

  const set = () =>
    fills.forEach((s) => (s.style.width = `${s.dataset.fill || 0}%`));

  if (!fills.length || !("IntersectionObserver" in window)) {
    set();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.style.width = `${e.target.dataset.fill || 0}%`;
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  fills.forEach((s) => io.observe(s));
})();

/* ---------- Case study chart bars ---------- */
(() => {
  const bars = document.querySelectorAll(".chart__bar");
  if (!bars.length) return;

  const set = () =>
    bars.forEach((b) => (b.style.height = `${b.dataset.h || 0}%`));

  if (!("IntersectionObserver" in window)) {
    set();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          set();
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  const parent = bars[0].parentElement;
  if (parent) io.observe(parent);
})();

/* ---------- Typing effect for eyebrow ---------- */
(() => {
  const el = document.querySelector(".eyebrow__typing");
  if (!el || !el.dataset.typedText) return;

  const text = el.dataset.typedText;
  el.textContent = "";
  let i = 0;

  if (reduceMotion) {
    el.textContent = text;
    return;
  }

  const cursor = document.createElement("span");
  cursor.textContent = "▎";
  cursor.style.cssText =
    "margin-left:2px;color:currentColor;animation:typingBlink 1s steps(1) infinite;";

  const style = document.createElement("style");
  style.textContent =
    "@keyframes typingBlink{50%{opacity:0}}";
  document.head.appendChild(style);

  const tick = () => {
    if (i < text.length) {
      el.firstChild
        ? (el.firstChild.textContent += text.charAt(i))
        : el.append(text.charAt(i));
      i++;
      setTimeout(tick, 60);
    } else {
      el.appendChild(cursor);
    }
  };

  setTimeout(tick, 600);
})();

/* ---------- Contact form ---------- */
(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const fine = form.querySelector(".contact__fine");
  const defaultColor = fine ? fine.style.color : "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const contact = (data.get("contact") || "").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    if (!name || !contact) {
      fine.textContent = "Vui lòng nhập họ tên và email hoặc SĐT để mình liên hệ lại.";
      fine.style.color = "#ff7d7d";
      return;
    }

    const button = form.querySelector("button[type=submit]");
    const original = button.innerHTML;
    button.disabled = true;
    button.innerHTML =
      'Đã gửi — phản hồi trong 24h <span style="font-family:JetBrains Mono,monospace">✓</span>';

    fine.textContent =
      `Cảm ơn ${name.split(" ")[0]}. Mình sẽ phản hồi ${contact.length > 0 ? "qua " + contact.split("@")[0] + "…" : "trong 24 giờ"}.`;
    fine.style.color = "#5effe1";

    setTimeout(() => {
      button.innerHTML = original;
      button.disabled = false;
      form.reset();
      fine.textContent =
        "Thông tin chỉ dùng để liên hệ lại. Không lưu trữ, không chia sẻ.";
      fine.style.color = defaultColor;
    }, 5000);
  });
})();

/* ---------- Smooth-scroll polyfill for older browsers ---------- */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (href === "#" || href.length < 2) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
});

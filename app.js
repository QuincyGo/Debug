// Reusable card component factory
// Card(title, price, features, options)
// - title: string (required)
// - price: string (required, e.g. "$9.99")
// - features: string[] (required)
// - options: { subtitle?: string, period?: string, ctaLabel?: string, accent?: string, accentHover?: string, featured?: boolean }
function Card(title, price, features, options = {}) {
  const {
    subtitle = "",
    period = "/ month",
    ctaLabel = "Start Trial",
    accent,
    accentHover,
    featured = false,
  } = options;

  // Utility to create safe id from title for aria-labelledby
  const slugify = (text) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const planId = `plan-${slugify(title)}-title`;

  // Create outer article
  const article = document.createElement("article");
  article.className = `pricing-card${featured ? " is-featured" : ""}`;
  article.setAttribute("aria-labelledby", planId);

  // Allow per-card theming via CSS variables
  if (accent) article.style.setProperty("--accent", accent);
  if (accentHover) article.style.setProperty("--accent-hover", accentHover);

  // Body wrapper
  const body = document.createElement("div");
  body.className = "pricing-card__body";

  // Header
  const header = document.createElement("header");
  header.className = "pricing-card__header";

  const heading = document.createElement("h3");
  heading.className = "pricing-card__title";
  heading.id = planId;
  heading.textContent = title;

  header.appendChild(heading);

  if (subtitle) {
    const subtitleEl = document.createElement("p");
    subtitleEl.className = "pricing-card__subtitle";
    subtitleEl.textContent = subtitle;
    header.appendChild(subtitleEl);
  }

  // Price line
  const priceEl = document.createElement("p");
  priceEl.className = "pricing-card__price";

  const srOnly = document.createElement("span");
  srOnly.className = "sr-only";
  srOnly.textContent = "Price:";

  const amount = document.createElement("span");
  amount.className = "amount";
  amount.textContent = price;

  const periodEl = document.createElement("span");
  periodEl.className = "period";
  periodEl.textContent = ` ${period}`;

  priceEl.appendChild(srOnly);
  priceEl.appendChild(amount);
  priceEl.appendChild(periodEl);

  // Features list
  const list = document.createElement("ul");
  list.className = "pricing-card__features";
  features.forEach((feature) => {
    const li = document.createElement("li");
    li.textContent = feature;
    list.appendChild(li);
  });

  // Call-to-action button
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pricing-card__cta";
  button.setAttribute("aria-label", `${ctaLabel} of ${title}`);
  button.textContent = ctaLabel;

  // Assemble tree
  body.appendChild(header);
  body.appendChild(priceEl);
  body.appendChild(list);
  body.appendChild(button);

  article.appendChild(body);

  return article;
}

// Example usage: render cards into the grid from data
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("pricing-grid");
  if (!grid) return;

  const plans = [
    {
      title: "Basic Plan",
      subtitle: "Great for getting started",
      price: "$9.99",
      period: "/ month",
      features: [
        "1 GB Storage",
        "Basic Support",
        "All Core Features",
      ],
      ctaLabel: "Start Trial",
    },
    {
      title: "Pro Plan",
      subtitle: "For growing teams",
      price: "$24.99",
      period: "/ month",
      features: [
        "50 GB Storage",
        "Priority Support",
        "Advanced Analytics",
        "Team Collaboration",
      ],
      ctaLabel: "Start Trial",
      featured: true,
    },
  ];

  plans.forEach((plan) => {
    const cardEl = Card(plan.title, plan.price, plan.features, {
      subtitle: plan.subtitle,
      period: plan.period,
      ctaLabel: plan.ctaLabel,
      featured: !!plan.featured,
      accent: plan.accent,
      accentHover: plan.accentHover,
    });
    grid.appendChild(cardEl);
  });
});



/**
 * ─────────────────────────────────────────────────────────────
 *  DIRA Creative — site content
 *  Edit the text below to change what the website says.
 *  Anything marked TODO is a placeholder you should replace.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  brand: "DIRA Creative",
  tagline: "AI Fashion Film Studio",
  /** The small line under DIRA in the logo. */
  logoSubline: "Creative",
  description:
    "DIRA Creative makes AI-generated fashion films, campaigns and digital models for fashion brands and designers.",

  // ── About ──────────────────────────────────────────────────
  founder: {
    name: "Chidera Nweke", // TODO: your name
    role: "Founder & Creative Director",
    // TODO: put a portrait in the /public folder (e.g. public/portrait.jpg) and set "/portrait.jpg"
    portrait: "",
    intro:
      "I'm a creative director working where fashion meets artificial intelligence.", // TODO
    story: [
      // TODO: rewrite in your own words
      "DIRA Creative began with a simple question: what if a fashion film could be imagined without the limits of a set, a budget or a location? Today I build cinematic AI campaigns, lookbook films and digital models for labels who want to be seen first.",
      "Every piece starts with your brand: its silhouettes, its fabrics, its mood. I combine an art director's eye with the newest generative tools to produce imagery that feels crafted, not generated, and delivered in days rather than months.",
    ],
    principles: [
      { title: "Brand first", text: "Your garments, your codes, your world, never a generic AI look." },
      { title: "Cinematic craft", text: "Lighting, pacing and styling directed with a film-maker's discipline." },
      { title: "Fast & flexible", text: "Concepts in days, endless variations, and no reshoots." },
    ],
  },

  // ── Services ───────────────────────────────────────────────
  services: [
    {
      id: "fashion-films",
      title: "AI Fashion Films",
      text: "Short cinematic films and lookbook videos that bring a collection to life, made for launches, websites and social.",
      deliverables: ["Concept & storyboard", "15–60s hero film", "Vertical & widescreen cuts"],
    },
    {
      id: "campaigns",
      title: "AI Campaign Production",
      text: "Complete seasonal or launch campaigns: a cohesive set of films and stills built around one creative idea.",
      deliverables: ["Creative direction", "Film + key visuals", "Assets sized for every channel"],
    },
    {
      id: "virtual-models",
      title: "AI Models & Virtual Try-On",
      text: "Your garments on photoreal digital models in any setting, with no photoshoot, casting or travel required.",
      deliverables: ["Custom or consistent AI talent", "On-model imagery & motion", "E-commerce ready outputs"],
    },
    {
      id: "social",
      title: "Social Content Packages",
      text: "A steady monthly stream of scroll-stopping Reels and TikToks that keep your brand visible and distinctive.",
      deliverables: ["Monthly content plan", "Vertical videos, 9:16", "Captions & cover frames"],
    },
  ],

  // ── Contact ────────────────────────────────────────────────
  contact: {
    email: "hello@example.com", // TODO: your email
    whatsapp: "", // TODO: number in international format, digits only, e.g. 2348012345678
    instagram: "", // TODO: full link, e.g. https://instagram.com/yourhandle
    tiktok: "", // TODO: full link, e.g. https://tiktok.com/@yourhandle
    calendly: "", // TODO: your booking link, e.g. https://calendly.com/yourname/discovery
    location: "Available worldwide", // TODO (optional): e.g. "Lagos · Working worldwide"
  },

  projectTypes: [
    "AI Fashion Film",
    "AI Campaign",
    "AI Models / Virtual Try-On",
    "Social Content Package",
    "Something else",
  ],
  budgets: ["Under $1,000", "$1,000 – $3,000", "$3,000 – $10,000", "$10,000+", "Not sure yet"],
};

export type Site = typeof site;

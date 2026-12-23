/**
 * Canonical brand tokens — single source of truth (see docs/BRAND.md).
 * Keep index.html meta/title in sync with defaultMetaDescription and legalName.
 */
export const brand = {
  legalName: 'AltruDigiTech Digital Studio',
  shortName: 'AltruDigiTech',
  domain: 'altrudigitech.com',
  siteUrl: 'https://altrudigitech.com',
  subdomainExample: 'yourname.altrudigitech.com',
  /** Home hero browser chrome — reads as “your brand” without a person’s name */
  subdomainHeroExample: 'your-business.altrudigitech.com',
  clientSiteCredit: 'AltruDigiTech',
  updatesEmail: 'updates@altrudigitech.com',
  /** Legacy Gmail — fallback if hello@ routing is not ready */
  publicContactEmail: 'altrudigitech.studio@gmail.com',
  /** Public studio inbox (Cloudflare Email Routing → Gmail). See docs/EMAIL_ROUTING.md */
  helloEmail: 'hello@altrudigitech.com',
  deprecatedNames: ['Altruism', 'Altruism Digital Studio'],
}

export const business = {
  name: brand.legalName,
  shortName: brand.shortName,
  siteUrl: brand.siteUrl,
  domain: brand.domain,
  tagline: 'We build your online presence—simple, fast, and affordable.',
  /** Home hero H1 — studio breadth (trades, shops, students, creators) */
  heroHeadline:
    'Professional one-page sites for trades, home businesses, students, and creators—built in Ontario, live in days.',
  heroAudience: 'Local trades, shops, student portfolios, and creator pages across Ontario and Canada.',
  heroOfferLine: `$99 one-time Starter Hub — your brand, booking or quote link set up on ${brand.subdomainExample} (included), then add your own .ca when you are ready ($49 setup).`,
  studioBadge: 'Canadian-Owned · Ontario-Based Studio',
  hostingClarifier: `Studio subdomain hosting on ${brand.subdomainExample} is included with no monthly fee from us (CAD). Custom .ca or .com is a $49 CAD setup add-on; annual registrar fees are paid by you directly (often about $15–25 CAD/yr).`,
  homeProofLine: 'Built for local businesses in Ontario—serving clients across Canada.',
  shortDescription: `$99 one-time branded hubs for local trades, small shops, and students—booking or quote tools connected on ${brand.subdomainExample}; transparent add-ons.`,
  defaultMetaDescription:
    'Branded one-link websites for Ontario trades, shops, and students—$99 Starter includes done-for-you booking or intake setup on free tools you own. No monthly site fees on your studio subdomain.',
  email: brand.helloEmail,
  /** Pin / contact card — remote studio, no street address */
  location: 'Based in Ontario, Canada',
  originBadge: 'Canadian-owned studio',
  serviceAreaLine:
    'Remote studio serving clients across Canada, with a focus on Ontario and the Greater Toronto Area.',
  whoWeAreBlurb:
    'An Ontario-based remote studio pairing proven templates with your real business details—so plumbers, cleaners, landscapers, and students get online without learning Wix or WordPress.',
  /** Branched contact & project intake (Google Form → Sheet CRM) */
  intakeFormViewUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSeZjnqO_9JhPJ_wrJQwbenOCeUP6AQwIeDDVaFdXzgJivZozg/viewform',
  intakeFormEmbedUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSeZjnqO_9JhPJ_wrJQwbenOCeUP6AQwIeDDVaFdXzgJivZozg/viewform?embedded=true',
  socialLinks: {
    facebook: 'https://www.facebook.com/altrudigitechdigitalstudio',
    instagram: 'https://www.instagram.com/altrudigitechdigitalstudio',
    linkedin: 'https://www.linkedin.com/company/altrudigitech-digital-builders/',
  },
}

/** Per-route meta descriptions (Helmet); titles use `${title} | ${business.name}`. */
export const pageSeo = {
  home: business.defaultMetaDescription,
  about: `${brand.legalName} builds $99 single-page sites for Ontario trades, shops, and students—serving clients across Canada on ${brand.domain}.`,
  services: `${brand.legalName} $99 Starter sites, domain and handover add-ons, and custom web apps for small businesses in Ontario and Canada.`,
  pricing: `${brand.shortName} $99 Starter Hub one-time in CAD—included booking or quote link setup on your Square, Calendly, Cal.com, or Tally account. No monthly site fees on your studio subdomain.`,
  templates: `Browse trade, shop, and resume templates included in the ${brand.shortName} $99 Starter package.`,
  liveProjects: `Client sites and Studio Lab products from ${brand.legalName}, including SparkShots, LocalTopSpot, and template-based launches.`,
  portfolio: `Client work and live demos are on Live Projects—real sites built by ${brand.legalName}.`,
  contact: `Contact ${brand.legalName} about the $99 Starter, add-ons, or custom web applications.`,
  notFound: `The page you requested is not available on ${brand.domain}.`,
}

export const navItems = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Templates', path: '/templates' },
  { label: 'Live Projects', path: '/live-projects' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Contact', path: '/contact' },
]

export const serviceItems = [
  {
    title: '$99 Starter Hub',
    description:
      'One scrolling branded page—services, hours, map, trust—and we connect your booking or quote tool (Square, Calendly, Cal.com, Tally, or site contact form).',
    features: [
      'Studio subdomain hosting',
      'One booking / quote / contact path set up for you',
      '1 pre-launch revision',
      '3 months of minor monthly updates',
    ],
    image:
      'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Domains & Handover',
    description:
      'Upgrade when you are ready: connect your own .ca or .com, or take the files with our handover package.',
    features: ['Custom domain setup — $49', 'Code & Asset Handover — $129', 'Micro-tasks from $25'],
    image:
      'https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Custom Apps & CRM',
    description:
      'Dashboards, internal tools, and automation for businesses that have outgrown a single landing page.',
    features: ['Scoped discovery call', 'Quoted after requirements', 'Separate from the $99 Starter'],
    image:
      'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
]

export const studioLabs = [
  {
    title: 'LocalTopSpot',
    description:
      'Durham Region directory for homeowners wondering who to call—featured, labeled listings by city and trade on localtopspot.ca. Contractors on our $99 Starter in Durham can qualify for a featured spot so locals can reach you; we confirm city and trade fit and set up the listing with you.',
    url: 'https://localtopspot.ca',
  },
]

export const pricingFootnote =
  'All prices in CAD. No HST charged (Small Supplier exemption).'

export const capacityBadge = 'Currently accepting 3 new Starter builds this week.'

/** Home hero trust chips — outcomes first; payment/refund detail stays on Pricing */
export const heroTrustItems = [
  '$99 one-time (CAD)',
  'One link — Google, Instagram & booking',
  'Real demos & client launches below',
]

/** Home proof section — links to `liveProjects` via `homeFeaturedLaunchIds` */
export const homeLaunchProof = {
  title: 'Launched for real businesses',
  subtitle:
    'These are live sites and products we built—not template filler. Your Starter uses the same trade templates, with your name, services, and book-or-contact flow.',
  durhamNote:
    'Durham-area trades on our $99 Starter can qualify for a featured listing on localtopspot.ca so homeowners in your city know who to call.',
}

export const homeFeaturedLaunchIds = [
  'sparkshots-photography-website',
  'localtopspot-durham-directory',
]

export const studentPromoNote =
  'Students: email us for promo code STUDENT20 ($20 off). Same Starter package; not published as a separate tier.'

export const launchProcessSteps = [
  {
    title: 'Intake & payment',
    detail: 'Complete intake and confirm payment—we align on template, content, and your booking or quote link (or help you pick a free tool).',
  },
  {
    title: 'We build',
    detail: 'We personalize your template and wire your book-now or get-a-quote button—tested on mobile.',
  },
  {
    title: 'Review & launch',
    detail: 'One batched pre-launch revision, then go live on your studio subdomain.',
  },
]

export const paymentRefundPolicy =
  'Payment is required before we start your build. One batched pre-launch revision round is included. Builds are non-refundable once work has begun; a full refund is available only if you cancel before we start building.'

/** Pricing page hero — hosting/subdomain details live in hostingClarifier + package card */
export const pricingPageIntro =
  'One flat Starter Hub for local trades, small shops, and students—branded page plus booking or quote setup on tools you own.'

/** Pricing sidebar — what clients send after intake / payment */
export const starterClientProvidesChecklist = [
  'Business name, city, phone, and public contact email',
  'Hours and 3–5 services (with prices if you list them)',
  'Booking or form link—or note if you will create a free Square, Cal.com, or Tally account after payment',
  'Logo or photos if you have them (stock is fine until you send assets)',
  'Template choice from our gallery—or ask us to recommend one',
]

export const starterPackage = {
  name: '$99 Starter Hub',
  price: '$99',
  priceNote: 'one-time (CAD)',
  audience:
    'Local trades, small shops, and students who want one professional link—with booking or quote setup on tools you own. No monthly site fees from us on your studio subdomain.',
  features: [
    'Mobile-friendly branded one-page site (Hero, Services, About, Contact)',
    'Template personalized with your name, colours, and services',
    `Live on ${brand.subdomainExample} — no monthly site hosting fee from AltruDigiTech`,
    'One booking, quote, or contact path connected (Square, Calendly, Cal.com, Tally, or site form)',
    'Google Maps, hours, and click-to-call',
    'One pre-launch revision plus minor text updates in months 1–3 (~15 min or ~50 words/month)',
  ],
}

export const starterIncluded = [
  'Single scrolling page (four sections)',
  'Mobile-first layout',
  'Studio subdomain hosting (no monthly fee from us)',
  'One booking, quote, or contact path (your free tool account—we connect link or embed)',
  'One batched pre-launch revision',
  '3 months of included minor monthly tweaks (~15 min or ~50 words)',
]

export const starterNotIncluded = [
  'Custom domain (add-on $49 CAD; registrar fees paid by you)',
  'Multi-page sites or e-commerce checkout',
  'Second booking tool, ongoing calendar management, or staff scheduling on your behalf',
  'Unlimited revisions or full rebrand',
  'Copywriting from scratch',
  'Code handover (add-on $129 CAD)',
  'SEO campaigns or ad management',
]

/** Compact “not included” list on Home (subset of starterNotIncluded) */
export const starterHomeNotIncluded = starterNotIncluded.slice(0, 5)

export const pricingAddOns = [
  {
    name: 'Guided booking / tool setup',
    price: '$35',
    detail:
      'Optional 30-minute live screen-share (capped): we walk you through setting up services, hours, and calendar sync in Square, Cal.com, or Tally while you keep full account control.',
  },
  {
    name: 'Custom domain setup',
    price: '$49',
    detail:
      'Studio DNS/SSL setup on our Cloudflare zone, plus annual registrar fees you pay directly (often ~$15–25/yr for .ca/.com).',
  },
  {
    name: 'Code & Asset Handover',
    price: '$129',
    detail: 'One-time static site zip, assets, and basic deployment notes when you want to self-host.',
  },
  {
    name: 'Site expansion',
    price: 'From $199',
    detail:
      'Scoped quote after intake—multi-page layouts, galleries, custom multi-step quote flows beyond a single Tally/embed, and similar upgrades.',
  },
  {
    name: 'Micro-task',
    price: '$25–$50',
    detail: 'Per batched request after launch or after the included 3-month window (standard tweak from $25; larger edits quoted).',
  },
  {
    name: 'Extra pre-launch revision',
    price: '$49',
    detail: 'One additional batched revision round before go-live (beyond the included round).',
  },
  {
    name: 'LocalTopSpot — Durham listing bundle',
    price: 'Included*',
    detail:
      'Bonus for eligible $99 Starter trade clients in Durham Region: a featured, sponsored listing on localtopspot.ca so homeowners in your city can find who to call. We confirm trade and service area before go-live; listing is set up manually.',
  },
]

/** Shown under the add-ons table on Pricing */
export const pricingAddOnsFooter =
  '* LocalTopSpot is a regional studio perk for qualifying Durham-area trade sites—not a separate product charge. Other rows are studio fees in CAD; “From” and ranges depend on scope.'

export const pricingFaqs = [
  {
    q: 'When do I pay, and what is your refund policy?',
    a: paymentRefundPolicy,
  },
  {
    q: 'What happens after my first 3 months?',
    a: `Hosting on your ${brand.subdomainExample} address stays free. Any text or photo updates after the initial 3-month window are billed at our standard $25 micro-task rate.`,
  },
  {
    q: 'How do custom domains work?',
    a: 'For $49 we add your domain to our Cloudflare account (you point nameservers). SSL is included. We route your site to the same page you get on your studio subdomain.',
  },
  {
    q: 'How fast will my site launch?',
    a: 'We start after your intake worksheet and payment are complete. Preview and launch timing depends on how quickly you return content—not a fixed “48 hours from hello.”',
  },
  {
    q: 'Can I own the files and host myself?',
    a: 'Yes. Code & Asset Handover is $129 one-time. You receive a zip and basic deployment notes. Your subdomain can stay up or come down after cutover— we confirm in writing.',
  },
  {
    q: 'Why single-page?',
    a: 'One fast, shareable link works well for contractors and students. Expansions start at $199 if you need more pages later.',
  },
  {
    q: 'Do you set up Square, Calendly, or booking for me?',
    a: 'Your $99 Starter includes connecting one booking or quote tool you already use (or a new free account you create)—link or mobile-friendly embed on your page. We do not charge monthly software fees. Optional Guided booking / tool setup (+$35, 30 minutes) is a live screen-share if you want help configuring services and hours yourself.',
  },
  {
    q: 'Do students pay a different price?',
    a: 'The public price is $99 for everyone. Ask for promo code STUDENT20 for $20 off the same Starter package.',
  },
]

export const portfolioItems = [
  {
    title: 'Local Cafe Ordering Site',
    category: 'Website Development',
    description:
      'A conversion-focused website with menu search, reservations, and analytics dashboard integration.',
    image:
      'https://images.pexels.com/photos/5077069/pexels-photo-5077069.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Developer Resume Platform',
    category: 'Portfolio & Resume',
    description:
      'Custom personal brand website that helped improve interview callback rates and recruiter engagement.',
    image:
      'https://images.pexels.com/photos/5716032/pexels-photo-5716032.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Operations Tracking Portal',
    category: 'Software Development',
    description:
      'A role-based portal that reduced manual reporting time by 40% for a service business team.',
    image:
      'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
]

export const values = [
  {
    title: 'Clarity',
    description: 'We turn technical complexity into clear outcomes your business can use immediately.',
  },
  {
    title: 'Craft',
    description: 'We combine thoughtful design with robust engineering standards to ship with confidence.',
  },
  {
    title: 'Partnership',
    description: 'We work as an extension of your team, focused on long-term value, not one-off delivery.',
  },
]

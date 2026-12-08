import imgContentCreator from '../assets/images/content-creator.png'
import imgAdventurePhotographer from '../assets/images/adventure-photographer.png'
import imgBakeryShop from '../assets/images/bakery-shop.png'
import imgBarberShop from '../assets/images/barber-shop.png'
import imgCoffeeShop from '../assets/images/coffee-shop.png'
import imgCorporatePortfolio from '../assets/images/corporate-portfolio.png'
import imgCreativePortfolio from '../assets/images/creative-portfolio.png'
import imgDentalClinic from '../assets/images/dental-clinic.png'
import imgDiningRestaurant from '../assets/images/dining-restaurant.png'
import imgElectricianContractor from '../assets/images/electrician-contractor.png'
import imgFitnessTrainer from '../assets/images/fitness-trainer.png'
import imgHomeCleaningService from '../assets/images/home-cleaning-service.png'
import imgHvacTechnician from '../assets/images/hvac-technician.png'
import imgItConsultant from '../assets/images/it-consultant.png'
import imgLandscapeContractor from '../assets/images/landscape-contractor.png'
import imgLuxuryPlumbing from '../assets/images/luxury-plumbing.png'
import imgRealEstateAgent from '../assets/images/real-estate-agent.png'
import imgRealEstateAgentProfile from '../assets/images/real-estate-agent-profile.png'
import imgPizzeriaDemo from '../assets/images/pizzeria-demo.png'
import imgHomeBakeryDemo from '../assets/images/home-bakery-demo.png'
import imgLocalHandymanDemo from '../assets/images/local-handyman-demo.png'
import imgMobileMechanicDemo from '../assets/images/mobile-mechanic-demo.png'
import imgSnowRemoval from '../assets/images/snow-removal.png'
import imgStudentResume from '../assets/images/student-resume.png'
import imgStudentBackpackDemo from '../assets/images/student-backpack-demo.png'

const BASE = import.meta.env.BASE_URL

export const templateFilters = ['All', 'Creator', 'Resume', 'Portfolio', 'Business', 'Services']

export const templateSortOptions = ['Most Popular', 'Newest', 'Recommended']

export const templates = [
  // ── Creator ─────────────────────────────────────────────────────────────
  {
    id: 'content-creator-demo',
    title: 'Content Creator',
    category: 'Creator Templates',
    filterCategory: 'Creator',
    tags: ['Creator', 'Beauty', 'Link Hub', 'Brand Collabs'],
    shortDescription:
      'Editorial link-in-bio and media kit for multi-platform creators—YouTube, Instagram, TikTok, collab briefs, and lead capture.',
    thumbnail: imgContentCreator,
    demoUrl: `${BASE}templates/creator/content-creator-demo/`,
    clientExampleSlug: 'content-creator-demo',
    clientExampleUrl: `${BASE}sites/content-creator-demo/`,
    type: 'spa-html',
    popularity: 96,
    createdAt: '2026-11-26',
    recommended: true,
  },
  // ── Resume ──────────────────────────────────────────────────────────────
  {
    id: 'student-backpack-demo',
    title: 'Student Backpack Portfolio',
    category: 'Resume Templates',
    filterCategory: 'Resume',
    tags: ['Resume', 'Student', 'Portfolio', 'Premium', 'Animation'],
    shortDescription:
      'Studio flagship — click-to-open backpack, scroll motion, and reel-ready hero. Our most animated student co-op portfolio.',
    thumbnail: imgStudentBackpackDemo,
    thumbnailObjectPosition: 'center 42%',
    demoUrl: `${BASE}templates/portfolio/student-backpack-demo/`,
    clientExampleSlug: 'student-backpack-demo',
    clientExampleUrl: `${BASE}sites/student-backpack-demo/`,
    type: 'spa-html',
    tier: 'premium',
    studioPick: true,
    popularity: 99,
    createdAt: '2026-12-08',
    recommended: true,
  },
  {
    id: 'student-resume',
    title: 'Student Resume',
    category: 'Resume Templates',
    filterCategory: 'Resume',
    tags: ['Resume', 'Student', 'Entry Level', 'Modern'],
    shortDescription:
      'Co-op ready CS resume—Ontario student story, skill chips, projects, and PDF/contact CTAs.',
    thumbnail: imgStudentResume,
    demoUrl: `${BASE}templates/spa/student-resume.html`,
    /** Marketing SPA demo; production client example uses iPortfolio-style layout */
    clientExampleSlug: 'shivabhalla',
    clientExampleUrl: 'https://shivabhalla.altrudigitech.com/',
    referencePortfolioUrl: 'https://bhalla1993.github.io/shivabhallaportfolio.github.io',
    type: 'spa-html',
    popularity: 91,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'it-consultant',
    title: 'IT Consultant',
    category: 'Resume Templates',
    filterCategory: 'Resume',
    tags: ['Resume', 'IT', 'Consulting', 'Professional'],
    shortDescription: 'Professional resume and service showcase for IT consultants and technology experts.',
    thumbnail: imgItConsultant,
    demoUrl: `${BASE}templates/spa/it-consultant.html`,
    type: 'spa-html',
    popularity: 88,
    createdAt: '2026-04-18',
    recommended: true,
  },

  // ── Portfolio ────────────────────────────────────────────────────────────
  {
    id: 'adventure-photographer',
    title: 'Adventure Photographer Portfolio',
    category: 'Portfolio Templates',
    filterCategory: 'Portfolio',
    tags: ['Portfolio', 'Photography', 'Creative', 'Visual'],
    shortDescription: 'Bold, immersive portfolio for adventure and landscape photographers.',
    thumbnail: imgAdventurePhotographer,
    demoUrl: `${BASE}templates/spa/adventure-photographer.html`,
    type: 'spa-html',
    popularity: 94,
    createdAt: '2026-04-18',
    recommended: true,
  },
  {
    id: 'corporate-portfolio',
    title: 'Corporate Portfolio',
    category: 'Portfolio Templates',
    filterCategory: 'Portfolio',
    tags: ['Portfolio', 'Corporate', 'Consulting', 'Professional'],
    shortDescription:
      'Sidebar portfolio for business & marketing students—skills, capstones, experience (co-op focused).',
    thumbnail: imgCorporatePortfolio,
    demoUrl: `${BASE}templates/spa/corporate-portfolio.html`,
    type: 'spa-html',
    popularity: 87,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'creative-portfolio',
    title: 'Creative Portfolio',
    category: 'Portfolio Templates',
    filterCategory: 'Portfolio',
    tags: ['Portfolio', 'Creative', 'Design', 'Visual'],
    shortDescription:
      'Design-student portfolio with case-study style projects—branding, UI, and motion samples.',
    thumbnail: imgCreativePortfolio,
    demoUrl: `${BASE}templates/spa/creative-portfolio.html`,
    type: 'spa-html',
    popularity: 86,
    createdAt: '2026-04-18',
    recommended: true,
  },

  // ── Business ─────────────────────────────────────────────────────────────
  {
    id: 'barber-shop',
    title: 'Barber Shop',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Barbershop', 'Grooming', 'Local'],
    shortDescription: "Bold, modern website for premium barber shops and men's grooming studios.",
    thumbnail: imgBarberShop,
    demoUrl: `${BASE}templates/spa/barber-shop.html`,
    type: 'spa-html',
    popularity: 93,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'bakery-shop',
    title: 'Bakery & Pastry Shop',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Bakery', 'Food', 'Local'],
    shortDescription: 'Warm and inviting website for artisan bakeries and pastry shops.',
    thumbnail: imgBakeryShop,
    demoUrl: `${BASE}templates/spa/bakery-shop.html`,
    type: 'spa-html',
    popularity: 82,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'coffee-shop',
    title: 'Artisan Coffee Shop',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Coffee', 'Cafe', 'Food & Beverage'],
    shortDescription: 'Cozy and elegant website template for artisan coffee shops and cafes.',
    thumbnail: imgCoffeeShop,
    demoUrl: `${BASE}templates/spa/coffee-shop.html`,
    type: 'spa-html',
    popularity: 89,
    createdAt: '2026-04-18',
    recommended: true,
  },
  {
    id: 'dental-clinic',
    title: 'Dental Clinic',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Dental', 'Healthcare', 'Clinic'],
    shortDescription: 'Clean, trustworthy website for dental clinics and healthcare practices.',
    thumbnail: imgDentalClinic,
    demoUrl: `${BASE}templates/spa/dental-clinic.html`,
    type: 'spa-html',
    popularity: 83,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'dining-restaurant',
    title: 'Fine Dining Restaurant',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Restaurant', 'Fine Dining', 'Food'],
    shortDescription: 'Elegant, upscale website for fine dining restaurants and culinary experiences.',
    thumbnail: imgDiningRestaurant,
    demoUrl: `${BASE}templates/spa/dinig-restaurant.html`,
    type: 'spa-html',
    popularity: 95,
    createdAt: '2026-04-18',
    recommended: true,
  },
  {
    id: 'pizzeria-demo',
    title: 'Local Pizzeria',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Pizza', 'Restaurant', 'Delivery', 'Food'],
    shortDescription:
      'Warm neighbourhood pizzeria site—hero, menu tabs, order paths, reviews, visit info, and catering lead capture.',
    thumbnail: imgPizzeriaDemo,
    demoUrl: `${BASE}templates/business/pizzeria-demo/`,
    clientExampleSlug: 'pizzeria-demo',
    clientExampleUrl: `${BASE}sites/pizzeria-demo/`,
    type: 'spa-html',
    popularity: 71,
    createdAt: '2026-04-16',
    recommended: false,
  },
  {
    id: 'home-bakery-demo',
    title: 'Home Bakery & Treats',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Bakery', 'Food', 'Pre-order', 'Home-based'],
    shortDescription:
      'Showcase-first home bakery page—product grid, 3-step pre-order flow, custom order form, and pickup-focused copy for IG bakers.',
    thumbnail: imgHomeBakeryDemo,
    thumbnailObjectPosition: '42% center',
    demoUrl: `${BASE}templates/business/home-bakery-demo/`,
    clientExampleSlug: 'home-bakery-demo',
    clientExampleUrl: `${BASE}sites/home-bakery-demo/`,
    type: 'spa-html',
    popularity: 96,
    createdAt: '2026-12-01',
    recommended: true,
  },
  {
    id: 'fitness-trainer',
    title: 'Personal Fitness Trainer',
    category: 'Business Templates',
    filterCategory: 'Business',
    tags: ['Business', 'Fitness', 'Health', 'Training'],
    shortDescription: 'Energetic, motivational website for personal trainers and fitness coaches.',
    thumbnail: imgFitnessTrainer,
    demoUrl: `${BASE}templates/spa/fitness-trainer.html`,
    type: 'spa-html',
    popularity: 86,
    createdAt: '2026-04-18',
    recommended: false,
  },

  // ── Services ─────────────────────────────────────────────────────────────
  {
    id: 'real-estate-agent-profile',
    title: 'Real Estate Agent Profile',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Real Estate', 'REALTOR', 'Ontario', 'Lead Form', 'Agent'],
    shortDescription:
      'Agent-first site for Durham/GTA REALTORS® — your name, local market, reviews, buy/sell/invest, FAQ, and lead capture (not a listings portal).',
    thumbnail: imgRealEstateAgentProfile,
    demoUrl: `${BASE}templates/services/real-estate-agent-profile/`,
    clientExampleSlug: 'real-estate-agent-profile',
    clientExampleUrl: `${BASE}sites/real-estate-agent-profile/`,
    type: 'spa-html',
    popularity: 97,
    createdAt: '2026-11-26',
    recommended: true,
  },
  {
    id: 'real-estate-agent',
    title: 'Real Estate Listings Gallery',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Real Estate', 'Property', 'Luxury', 'Listings'],
    shortDescription:
      'Luxury property showcase with featured listings grid — inventory-first layout for high-end markets (separate from the agent profile template).',
    thumbnail: imgRealEstateAgent,
    demoUrl: `${BASE}templates/spa/real-estate-agent.html`,
    type: 'spa-html',
    popularity: 88,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'electrician-contractor',
    title: 'Electrician & Contractor',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Electrician', 'Contractor', 'Trades'],
    shortDescription: 'Professional website for licensed electricians and electrical contractors.',
    thumbnail: imgElectricianContractor,
    demoUrl: `${BASE}templates/spa/electrician-contractor.html`,
    type: 'spa-html',
    popularity: 78,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'home-cleaning-service',
    title: 'Home Cleaning Service',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Cleaning', 'Home', 'Local'],
    shortDescription: 'Fresh, organized website for professional home and commercial cleaning services.',
    thumbnail: imgHomeCleaningService,
    demoUrl: `${BASE}templates/spa/home-cleaning-service.html`,
    type: 'spa-html',
    popularity: 80,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'local-handyman-demo',
    title: 'Local Handyman',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Handyman', 'Odd Jobs', 'Snow', 'Local', 'Gallery'],
    shortDescription:
      'Job-ticket layout for a solo handyman — first-person copy, photo quotes, work menu with sample rates, winter snow band, and polaroid job photos.',
    thumbnail: imgLocalHandymanDemo,
    thumbnailObjectPosition: 'center 40%',
    demoUrl: `${BASE}templates/services/local-handyman-demo/`,
    clientExampleSlug: 'local-handyman-demo',
    clientExampleUrl: `${BASE}sites/local-handyman-demo/`,
    type: 'spa-html',
    popularity: 97,
    createdAt: '2026-12-08',
    recommended: true,
  },
  {
    id: 'mobile-mechanic-demo',
    title: 'Mobile Mechanic',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Automotive', 'Mobile', 'Mechanic', 'Fleet', 'GTA'],
    shortDescription:
      'Mobile mechanic one-pager — services, service area, gallery, FAQ, and book-on-site form. Demo built for roadside / driveway repair shops.',
    thumbnail: imgMobileMechanicDemo,
    thumbnailObjectPosition: 'center 38%',
    demoUrl: `${BASE}templates/services/mobile-mechanic-demo/`,
    clientExampleSlug: 'mobile-mechanic-demo',
    clientExampleUrl: `${BASE}sites/mobile-mechanic-demo/`,
    type: 'spa-html',
    popularity: 95,
    createdAt: '2026-12-03',
    recommended: true,
  },
  {
    id: 'hvac-technician',
    title: 'HVAC Technician',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'HVAC', 'Heating', 'Cooling'],
    shortDescription: 'Reliable, professional website for HVAC heating and cooling service providers.',
    thumbnail: imgHvacTechnician,
    demoUrl: `${BASE}templates/spa/hvac-technician.html`,
    type: 'spa-html',
    popularity: 76,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'landscape-contractor',
    title: 'Landscape Contractor',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Landscaping', 'Hardscape', 'Outdoor'],
    shortDescription: 'Scenic website for professional landscaping and hardscape design contractors.',
    thumbnail: imgLandscapeContractor,
    demoUrl: `${BASE}templates/spa/landscape-contractor.html`,
    type: 'spa-html',
    popularity: 79,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'luxury-plumbing',
    title: 'Luxury Plumbing Services',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Plumbing', 'Luxury', 'Home'],
    shortDescription: 'Premium website for high-end plumbing and home services professionals.',
    thumbnail: imgLuxuryPlumbing,
    demoUrl: `${BASE}templates/spa/luxury-plumbing.html`,
    type: 'spa-html',
    popularity: 95,
    createdAt: '2026-04-18',
    recommended: false,
  },
  {
    id: 'snow-removal',
    title: 'Snow Removal Service',
    category: 'Services Templates',
    filterCategory: 'Services',
    tags: ['Services', 'Snow Removal', 'Winter', 'Property Care'],
    shortDescription: 'Crisp, clear website for premium snow removal and winter property maintenance.',
    thumbnail: imgSnowRemoval,
    demoUrl: `${BASE}templates/spa/snow-removal.html`,
    type: 'spa-html',
    popularity: 74,
    createdAt: '2026-04-18',
    recommended: false,
  },
]

/** Top three “Recommended picks” on /templates — order is explicit, not sort-derived */
export const recommendedHighlightIds = [
  'student-backpack-demo',
  'local-handyman-demo',
  'mobile-mechanic-demo',
]

export function getTemplateById(id) {
  return templates.find((t) => t.id === id) || null
}

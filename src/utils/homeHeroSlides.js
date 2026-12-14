import imgSmallBatchCoffeeDemo from '../assets/images/small-batch-coffee-demo.png'
import imgLocalHandymanDemo from '../assets/images/local-handyman-demo.png'
import imgMobileMechanicDemo from '../assets/images/mobile-mechanic-demo.png'
import imgStudentBackpackDemo from '../assets/images/student-backpack-demo.png'

const BASE = import.meta.env.BASE_URL

/** Home hero carousel — diverse $99 Starter demos (not a single trade). */
export const homeHeroSlides = [
  {
    id: 'student-backpack-demo',
    title: 'Student portfolio',
    subdomainExample: 'alex-coop.altrudigitech.com',
    image: imgStudentBackpackDemo,
    viewportBg: '#15121a',
    demoUrl: `${BASE}templates/portfolio/student-backpack-demo/`,
    demoLabel: 'Student backpack demo',
    caption: 'Co-op & internship portfolios — interactive backpack layout on your studio subdomain.',
  },
  {
    id: 'small-batch-coffee-demo',
    title: 'Small-batch coffee',
    subdomainExample: 'northern-crate.altrudigitech.com',
    image: imgSmallBatchCoffeeDemo,
    viewportBg: '#f5efe6',
    demoUrl: `${BASE}templates/business/small-batch-coffee-demo/`,
    demoLabel: 'Coffee roaster demo',
    caption: 'Micro-roasters — scrolly brand page, roast-day pre-orders, and Canada-wide pickup & ship story.',
  },
  {
    id: 'mobile-mechanic-demo',
    title: 'Mobile mechanic',
    subdomainExample: 'fix-on-site.altrudigitech.com',
    image: imgMobileMechanicDemo,
    viewportBg: '#0f1418',
    demoUrl: `${BASE}templates/services/mobile-mechanic-demo/`,
    demoLabel: 'Mobile mechanic demo',
    caption: 'Local trades — services, service area, and quote requests from Google and referrals.',
  },
  {
    id: 'local-handyman-demo',
    title: 'Local handyman',
    subdomainExample: 'ridge-fix.altrudigitech.com',
    image: imgLocalHandymanDemo,
    viewportBg: '#f7f1e6',
    demoUrl: `${BASE}templates/services/local-handyman-demo/`,
    demoLabel: 'Handyman demo',
    caption: 'Solo handyman — photo quotes, a work menu, winter snow, and one link for Google and Instagram.',
  },
]

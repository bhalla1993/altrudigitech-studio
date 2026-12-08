import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import BoltIcon from '@mui/icons-material/Bolt'
import BrushOutlinedIcon from '@mui/icons-material/BrushOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded'
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined'
import InstagramIcon from '@mui/icons-material/Instagram'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import PublicIcon from '@mui/icons-material/Public'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import { Box, Button, Card, CardContent, Chip, Divider, Grid, IconButton, Link, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import AnimatedSection from '../components/common/AnimatedSection'
import Seo from '../components/common/Seo'
import StudioIntakeForm from '../components/forms/StudioIntakeForm'
import LiveProjectCard from '../components/cards/LiveProjectCard'
import HomeHeroTemplateMockup from '../components/home/HomeHeroTemplateMockup'
import TemplatePreviewCard from '../components/templates/TemplatePreviewCard'
import { gridSpacing, mobileSafeGridSx } from '../styles/pageLayout'
import {
  brand,
  business,
  capacityBadge,
  heroTrustItems,
  homeFeaturedLaunchIds,
  homeLaunchProof,
  launchProcessSteps,
  pageSeo,
  pricingFootnote,
  starterHomeNotIncluded,
  starterPackage,
} from '../utils/siteData'
import { liveProjects } from '../utils/liveProjectsData'
import { getTemplateById, recommendedHighlightIds } from '../utils/templatesData'

const homeFeaturedTemplates = recommendedHighlightIds
  .map((id) => getTemplateById(id))
  .filter(Boolean)

const approachItems = [
  business.hostingClarifier,
  `Code & asset handover ($129 CAD) when you want to self-host.`,
  'Template-first delivery after intake and payment.',
]

const socialItems = [
  { label: 'Facebook', href: business.socialLinks.facebook, Icon: FacebookRoundedIcon },
  { label: 'Instagram', href: business.socialLinks.instagram, Icon: InstagramIcon },
  { label: 'LinkedIn', href: business.socialLinks.linkedin, Icon: LinkedInIcon },
]

const homeFeaturedLaunches = liveProjects.filter((p) => homeFeaturedLaunchIds.includes(p.id))

const launchProcessStepIcons = [AssignmentTurnedInOutlinedIcon, BrushOutlinedIcon, RocketLaunchIcon]

function HomePage() {
  return (
    <>
      <Seo
        title="Home"
        description={pageSeo.home}
        path="/"
      />

      {/* ── Hero ────────────────────────────────────────────────────── */}
      <Box component="section" sx={{ mb: 8 }}>
        <AnimatedSection>
          <Box
            sx={{
              display: 'grid',
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
              columnGap: { md: 4 },
              rowGap: { xs: 3, md: 4 },
            }}
          >
            <Stack spacing={2} sx={{ justifyContent: 'flex-start', pt: { md: 0.5 }, minWidth: 0, width: '100%' }}>
              <Chip label={business.studioBadge} color="primary" variant="outlined" sx={{ width: 'fit-content', fontWeight: 600 }} />
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.05rem', sm: '2.35rem', md: '2.45rem', lg: '2.75rem' },
                  lineHeight: 1.14,
                }}
              >
                {business.heroHeadline}
              </Typography>
            </Stack>
            <Box sx={{ minWidth: 0, width: '100%', maxWidth: '100%' }}>
              <HomeHeroTemplateMockup />
            </Box>

            <Stack
              spacing={{ xs: 2, md: 1.75 }}
              sx={{
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
                pt: { xs: 0, md: 0.5 },
                gridColumn: { xs: '1', md: '1 / -1' },
              }}
            >
                <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500, lineHeight: 1.5, fontSize: { md: '1.02rem' }, maxWidth: 900 }}>
                  {business.heroAudience}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 700,
                    color: 'primary.main',
                    lineHeight: 1.45,
                    fontSize: { xs: '0.95rem', md: '1rem' },
                    maxWidth: 960,
                  }}
                >
                  {business.heroOfferLine}
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {heroTrustItems.map((item) => (
                    <Chip
                      key={item}
                      size="small"
                      label={item}
                      variant="filled"
                      sx={{
                        borderRadius: 999,
                        fontWeight: 600,
                        bgcolor: 'action.hover',
                        color: 'text.primary',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    />
                  ))}
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ pt: { xs: 0.25, md: 0.5 }, width: '100%' }} flexWrap="wrap" useFlexGap>
                  <Button
                    component={RouterLink}
                    to="/pricing"
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardIcon />}
                    sx={{ py: { md: 1.1 }, fontSize: { md: '0.95rem' }, width: { xs: '100%', sm: 'auto' } }}
                  >
                    View $99 Starter
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/templates"
                    variant="outlined"
                    size="large"
                    sx={{ py: { md: 1.1 }, fontSize: { md: '0.95rem' }, width: { xs: '100%', sm: 'auto' } }}
                  >
                    Browse Templates
                  </Button>
                  <Button
                    component="a"
                    href="#home-launched-proof"
                    variant="outlined"
                    size="large"
                    sx={{ py: { md: 1.1 }, fontSize: { md: '0.95rem' }, width: { xs: '100%', sm: 'auto' } }}
                  >
                    See real launches
                  </Button>
                  <Button
                    component="a"
                    href={business.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    variant="outlined"
                    size="large"
                    startIcon={<InstagramIcon />}
                    sx={{ py: { md: 1.1 }, fontSize: { md: '0.95rem' }, width: { xs: '100%', sm: 'auto' } }}
                  >
                    DM on Instagram
                  </Button>
                </Stack>
            </Stack>
          </Box>
        </AnimatedSection>
      </Box>

      {/* ── 3-step process ──────────────────────────────────────────── */}
      <Box component="section" aria-labelledby="home-process-title" sx={{ mb: 8 }}>
        <AnimatedSection delay={0.04}>
          <Stack spacing={2.5}>
            <Typography id="home-process-title" variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
              How you get live
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
              Three steps from template pick to a link you can share on Google and social—details and add-ons on{' '}
              <Link component={RouterLink} to="/pricing" fontWeight={600} underline="hover">
                Pricing
              </Link>{' '}
              and{' '}
              <Link component={RouterLink} to="/services" fontWeight={600} underline="hover">
                Services
              </Link>
              .
            </Typography>
            <Grid container {...gridSpacing(2)} sx={mobileSafeGridSx}>
              {launchProcessSteps.map((step, index) => {
                const StepIcon = launchProcessStepIcons[index] ?? RocketLaunchIcon
                return (
                <Grid item xs={12} md={4} key={step.title}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Stack spacing={1}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 44,
                              height: 44,
                              borderRadius: 2,
                              bgcolor: 'primary.main',
                              color: 'primary.contrastText',
                              flexShrink: 0,
                            }}
                          >
                            <StepIcon sx={{ fontSize: 24 }} />
                          </Box>
                          <Chip label={`Step ${index + 1}`} size="small" color="primary" variant="outlined" sx={{ width: 'fit-content' }} />
                        </Stack>
                        <Typography variant="h6">{step.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {step.detail}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )})}
            </Grid>
          </Stack>
        </AnimatedSection>
      </Box>

      {/* ── Real launches (social proof) ────────────────────────────── */}
      <Box
        id="home-launched-proof"
        component="section"
        aria-labelledby="home-launched-title"
        sx={{ mb: 8, scrollMarginTop: { xs: 10, md: 12 } }}
      >
        <AnimatedSection delay={0.05}>
          <Stack spacing={2.5}>
            <Stack spacing={1}>
              <Typography id="home-launched-title" variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
                {homeLaunchProof.title}
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: 820, lineHeight: 1.65 }}>
                {homeLaunchProof.subtitle}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 820, lineHeight: 1.6 }}>
                {homeLaunchProof.durhamNote}
              </Typography>
            </Stack>
            <Grid container {...gridSpacing(3)} sx={mobileSafeGridSx}>
              {homeFeaturedLaunches.map((project, index) => (
                <Grid key={project.id} item xs={12} md={6}>
                  <LiveProjectCard project={project} index={index} />
                </Grid>
              ))}
            </Grid>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
              <Button component={RouterLink} to="/live-projects" variant="outlined" endIcon={<ArrowForwardIcon />}>
                All Live Projects
              </Button>
              <Button component={RouterLink} to="/contact#intake" variant="contained">
                Start your Starter
              </Button>
            </Stack>
          </Stack>
        </AnimatedSection>
      </Box>

      {/* ── Starter pricing teaser ──────────────────────────────────── */}
      <Box component="section" aria-labelledby="home-pricing-teaser" sx={{ mb: 8 }}>
        <AnimatedSection delay={0.06}>
          <Card
            sx={{
              border: '1px solid',
              borderColor: 'primary.main',
              background: (theme) => `linear-gradient(120deg, ${theme.palette.primary.main}10, transparent)`,
            }}
          >
            <CardContent>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1.5}>
                  <Stack spacing={0.5}>
                    <Typography id="home-pricing-teaser" variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
                      {starterPackage.name} — {starterPackage.price} {starterPackage.priceNote}
                    </Typography>
                    <Typography color="text.secondary" sx={{ maxWidth: 640 }}>
                      {starterPackage.audience}
                    </Typography>
                  </Stack>
                  <Chip label={capacityBadge} color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  {pricingFootnote}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {business.hostingClarifier}
                </Typography>
                <Grid container {...gridSpacing(2)} sx={mobileSafeGridSx}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Included
                    </Typography>
                    <Stack spacing={0.5}>
                      {starterPackage.features.slice(0, 6).map((feature) => (
                        <Stack key={feature} direction="row" spacing={0.6} alignItems="flex-start">
                          <CheckCircleOutlineIcon sx={{ color: 'primary.main', fontSize: 17, mt: 0.1, flexShrink: 0 }} />
                          <Typography variant="body2" color="text.secondary">
                            {feature}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Not included
                    </Typography>
                    <Stack spacing={0.5}>
                      {starterHomeNotIncluded.map((item) => (
                        <Stack key={item} direction="row" spacing={0.6} alignItems="flex-start">
                          <CancelOutlinedIcon sx={{ color: 'text.disabled', fontSize: 17, mt: 0.1, flexShrink: 0 }} />
                          <Typography variant="body2" color="text.secondary">
                            {item}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Grid>
                </Grid>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
                  <Button component={RouterLink} to="/pricing" variant="contained">
                    See what&apos;s included
                  </Button>
                  <Button component={RouterLink} to="/contact#intake" variant="outlined">
                    Start intake
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </AnimatedSection>
      </Box>

      {/* ── Starter Templates (proof) ───────────────────────────────── */}
      <Box component="section" aria-labelledby="starter-templates-title" sx={{ mb: 8 }}>
        <AnimatedSection delay={0.12}>
          <Stack spacing={3}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
              <Stack spacing={0.6}>
                <Typography id="starter-templates-title" variant="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.4rem' } }}>
                  Starter Templates
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  {business.homeProofLine} Demos below are labelled—open full demos or see client work on Live Projects.
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button component={RouterLink} to="/templates" variant="outlined">
                  Browse All Templates
                </Button>
                <Button component={RouterLink} to="/pricing" variant="outlined" size="small">
                  Get any design — $99 Starter
                </Button>
              </Stack>
            </Stack>
            <Grid container {...gridSpacing(3)} sx={mobileSafeGridSx}>
              {homeFeaturedTemplates.map((template, index) => (
                <Grid key={template.id} item xs={12} md={4} sx={{ display: 'flex' }}>
                  <TemplatePreviewCard template={template} index={index} />
                </Grid>
              ))}
            </Grid>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
              <Button component={RouterLink} to="/live-projects" variant="outlined">
                Live Projects & client sites
              </Button>
            </Stack>
          </Stack>
        </AnimatedSection>
      </Box>

      {/* ── Services pointer (full lineup on /services) ───────────────── */}
      <Box component="section" aria-labelledby="home-services-link" sx={{ mt: { xs: 8, md: 10 } }}>
        <AnimatedSection delay={0.08}>
          <Card variant="outlined" sx={{ borderColor: 'divider' }}>
            <CardContent>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
              >
                <Stack spacing={0.5} sx={{ maxWidth: 640 }}>
                  <Typography id="home-services-link" variant="h6">
                    Domains, handover, and custom apps
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    The $99 Starter is one package. When you need your own .ca, a portable site zip, or a scoped web app, see the full
                    service lineup on our Services page.
                  </Typography>
                </Stack>
                <Button component={RouterLink} to="/services" variant="outlined" endIcon={<ArrowForwardIcon />} sx={{ flexShrink: 0 }}>
                  View services
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </AnimatedSection>
      </Box>

      {/* ── About ───────────────────────────────────────────────────── */}
      <Box id="about" component="section" aria-labelledby="home-about-title" sx={{ mt: { xs: 10, md: 14 } }}>
        <AnimatedSection delay={0.05}>
          <Stack spacing={4}>
            <Stack spacing={1.2}>
              <Typography id="home-about-title" variant="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.6rem' } }}>
                About {business.shortName}
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: 820 }}>
                We help professionals build modern, link-based online presence with single-page experiences that are fast, polished, and practical.
              </Typography>
            </Stack>

            <Grid container {...gridSpacing(2.5)} sx={mobileSafeGridSx}>
              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack spacing={1.2}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <HandshakeOutlinedIcon color="primary" />
                        <Typography variant="h6">Who We Are</Typography>
                      </Stack>
                      <Typography color="text.secondary">
                        {business.whoWeAreBlurb}
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack spacing={1.2}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <BoltIcon color="primary" />
                        <Typography variant="h6">What We Do</Typography>
                      </Stack>
                      <Typography color="text.secondary">
                        We build modern single-page sites for contractors, shops, and students—live on {brand.subdomainExample} with
                        no monthly hosting fees. Custom software and CRM projects are quoted separately.
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack spacing={1.2}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <AutoAwesomeIcon color="primary" />
                        <Typography variant="h6">Why We Exist</Typography>
                      </Stack>
                      <Typography color="text.secondary">
                        Professional online presence should be affordable and simple, so more people can stand out without paying for complex platforms or ongoing maintenance costs.
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack spacing={1.2}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <PublicIcon color="primary" />
                        <Typography variant="h6">Our Vision</Typography>
                      </Stack>
                      <Typography color="text.secondary">
                        To make professional online presence accessible to everyone through affordable, mobile-friendly one-page sites—no hosting fees from us on your studio subdomain, and no need to learn WordPress or Wix.
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Card sx={{ bgcolor: 'action.hover' }}>
              <CardContent>
                <Stack spacing={1.3}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <RocketLaunchIcon color="primary" />
                    <Typography variant="h6">Our Approach</Typography>
                  </Stack>
                  <Grid container {...gridSpacing(1)} sx={mobileSafeGridSx}>
                    {approachItems.map((item) => (
                      <Grid item xs={12} sm={6} key={item}>
                        <Stack direction="row" spacing={0.9} alignItems="flex-start">
                          <CheckCircleOutlineIcon sx={{ color: 'primary.main', mt: 0.15, fontSize: 18, flexShrink: 0 }} />
                          <Typography color="text.secondary" variant="body2">{item}</Typography>
                        </Stack>
                      </Grid>
                    ))}
                  </Grid>
                </Stack>
              </CardContent>
            </Card>

            <Stack direction="row" justifyContent="flex-end">
              <Button component={RouterLink} to="/about" variant="outlined" endIcon={<ArrowForwardIcon />}>
                Full About Page
              </Button>
            </Stack>
          </Stack>
        </AnimatedSection>
      </Box>

      {/* ── Contact ─────────────────────────────────────────────────── */}
      <Box id="contact" component="section" aria-labelledby="home-contact-title" sx={{ mt: { xs: 10, md: 14 } }}>
        <AnimatedSection delay={0.05}>
          <Stack spacing={4}>
            <Stack spacing={1.2}>
              <Typography id="home-contact-title" variant="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.6rem' } }}>
                Start your $99 Starter or ask a question
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
                Complete intake below—Starter, questions, custom apps, or student pricing. We usually respond within one business
                day.
              </Typography>
            </Stack>

            <Grid container {...gridSpacing(3)} sx={mobileSafeGridSx}>
              <Grid item xs={12} md={8}>
                <Card>
                  <CardContent>
                    <StudioIntakeForm />
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Stack spacing={2.5}>
                  <Card>
                    <CardContent>
                      <Stack spacing={1.4}>
                        <Typography variant="h6">Contact Details</Typography>
                        <Divider />
                        <Stack direction="row" spacing={1} alignItems="center">
                          <EmailOutlinedIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                          <Typography color="text.secondary" variant="body2">{business.email}</Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <LocationOnOutlinedIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                          <Typography color="text.secondary" variant="body2">{business.location}</Typography>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent>
                      <Stack spacing={1.4}>
                        <Typography variant="h6">Connect With Us</Typography>
                        <Typography color="text.secondary" variant="body2">
                          Email us or connect on social for updates and quick project inquiries.
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          <IconButton
                            component="a"
                            href={`mailto:${business.email}`}
                            aria-label={`Email ${business.email}`}
                            sx={{
                              color: 'text.secondary',
                              transition: 'color 200ms ease, transform 200ms ease',
                              '&:hover': { color: 'primary.main', transform: 'translateY(-2px)' },
                            }}
                          >
                            <EmailOutlinedIcon />
                          </IconButton>
                          {socialItems.map(({ label, href, Icon }) => (
                            <IconButton
                              key={label}
                              component="a"
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={label}
                              sx={{
                                color: 'text.secondary',
                                transition: 'color 200ms ease, transform 200ms ease',
                                '&:hover': { color: 'primary.main', transform: 'translateY(-2px)' },
                              }}
                            >
                              <Icon />
                            </IconButton>
                          ))}
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>

                  <Button component={RouterLink} to="/contact#intake" variant="outlined" endIcon={<ArrowForwardIcon />} fullWidth>
                    Full Contact Page
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Stack>
        </AnimatedSection>
      </Box>
    </>
  )
}

export default HomePage

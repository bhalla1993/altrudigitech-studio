import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HelpOutlineIcon from '@mui/icons-material/HelpOutline'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { motion } from 'framer-motion'
import { Link as RouterLink } from 'react-router-dom'
import Seo from '../components/common/Seo'
import { capacityChipSx } from '../styles/pageLayout'
import {
  brand,
  business,
  capacityBadge,
  launchProcessSteps,
  pageSeo,
  paymentRefundPolicy,
  pricingAddOns,
  pricingAddOnsFooter,
  pricingFaqs,
  pricingFootnote,
  pricingPageIntro,
  starterClientProvidesChecklist,
  starterNotIncluded,
  starterPackage,
  studentPromoNote,
} from '../utils/siteData'

function PricingPage() {
  return (
    <>
      <Seo
        title="Pricing"
        description={pageSeo.pricing}
        path="/pricing"
      />

      <Box component="section" aria-labelledby="pricing-page-title">
        <Stack spacing={3.1}>
          <Stack spacing={1.2}>
            <Typography id="pricing-page-title" variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
              Simple, Transparent Pricing
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 860 }}>
              {pricingPageIntro}
            </Typography>
            <Chip label={capacityBadge} color="primary" variant="outlined" sx={capacityChipSx} />
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              {pricingFootnote}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 900 }}>
              {business.hostingClarifier}
            </Typography>
          </Stack>

          <Grid container spacing={2}>
            {launchProcessSteps.map((step, index) => (
              <Grid item xs={12} md={4} key={step.title}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack spacing={0.8}>
                      <Chip label={`Step ${index + 1}`} size="small" color="primary" variant="outlined" sx={{ width: 'fit-content' }} />
                      <Typography variant="h6" sx={{ fontSize: '1.05rem' }}>
                        {step.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {step.detail}
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2.4}>
            <Grid item xs={12} lg={7}>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35 }}
              >
                <Card
                  sx={{
                    height: '100%',
                    border: '1px solid',
                    borderColor: 'primary.main',
                    background: (theme) => `linear-gradient(120deg, ${theme.palette.primary.main}12, transparent)`,
                  }}
                >
                  <CardContent>
                    <Stack spacing={1.4}>
                      <Typography variant="h5" sx={{ fontSize: '1.35rem' }}>
                        {starterPackage.name}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap" useFlexGap>
                        <Typography variant="h3" color="primary.main">
                          {starterPackage.price}
                        </Typography>
                        <Typography color="text.secondary" fontWeight={600}>
                          {starterPackage.priceNote}
                        </Typography>
                      </Stack>
                      <Typography color="text.secondary">{starterPackage.audience}</Typography>
                      <Stack spacing={0.7}>
                        {starterPackage.features.map((feature) => (
                          <Stack key={feature} direction="row" spacing={0.7} alignItems="flex-start">
                            <CheckCircleOutlineIcon sx={{ color: 'primary.main', fontSize: 18, mt: 0.15 }} />
                            <Typography color="text.secondary">{feature}</Typography>
                          </Stack>
                        ))}
                      </Stack>
                      <Button component={RouterLink} to="/contact#intake" variant="contained" sx={{ alignSelf: 'flex-start', mt: 0.5 }}>
                        Start intake — $99
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} lg={5}>
              <Stack spacing={2}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Not included (add-ons where noted)
                    </Typography>
                    <Stack spacing={0.6}>
                      {starterNotIncluded.map((item) => (
                        <Stack key={item} direction="row" spacing={0.7} alignItems="flex-start">
                          <CancelOutlinedIcon sx={{ color: 'text.disabled', fontSize: 18, mt: 0.1 }} />
                          <Typography variant="body2" color="text.secondary">
                            {item}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      What you provide (~5 minutes)
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      After intake and payment—we send a short checklist if you need it.
                    </Typography>
                    <Stack spacing={0.6} component="ul" sx={{ m: 0, pl: 2.2 }}>
                      {starterClientProvidesChecklist.map((item) => (
                        <Typography key={item} component="li" variant="body2" color="text.secondary">
                          {item}
                        </Typography>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>

          <Card>
            <CardContent>
              <Stack spacing={1.5}>
                <Typography variant="h5">Add-ons</Typography>
                <Stack spacing={1.25} sx={{ display: { xs: 'flex', md: 'none' } }}>
                  {pricingAddOns.map((row) => (
                    <Box
                      key={row.name}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        spacing={1}
                        sx={{ mb: 0.75 }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, pr: 0.5 }}>
                          {row.name}
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 700, whiteSpace: 'nowrap', color: 'primary.main', flexShrink: 0 }}
                        >
                          {row.price}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.45 }}>
                        {row.detail}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
                <Table size="small" sx={{ display: { xs: 'none', md: 'table' }, width: '100%' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: '26%' }}>Add-on</TableCell>
                      <TableCell sx={{ width: '12%' }}>Price</TableCell>
                      <TableCell>Notes</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pricingAddOns.map((row) => (
                      <TableRow key={row.name}>
                        <TableCell sx={{ verticalAlign: 'top', fontWeight: 600 }}>{row.name}</TableCell>
                        <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap', verticalAlign: 'top' }}>{row.price}</TableCell>
                        <TableCell sx={{ color: 'text.secondary', verticalAlign: 'top', whiteSpace: 'normal', lineHeight: 1.45 }}>
                          {row.detail}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Typography variant="body2" color="text.secondary">
                  {pricingAddOnsFooter}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {studentPromoNote}
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: '1px solid',
              borderColor: 'primary.main',
              background: (theme) => `linear-gradient(120deg, ${theme.palette.primary.main}10, transparent)`,
            }}
          >
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="h6">Payment & refunds</Typography>
                <Typography color="text.secondary" variant="body2">
                  {paymentRefundPolicy}
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="h6">Scope boundaries</Typography>
                <Typography color="text.secondary" variant="body2">
                  Intake and payment are required before we start your build. One free website address name change before launch;
                  changes after launch are $25 micro-tasks. Monthly tweaks (months 1–3): email{' '}
                  <strong>{brand.updatesEmail}</strong> by the 25th—unused updates do not roll over.
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: '1px solid',
              borderColor: 'primary.main',
              background: (theme) => `linear-gradient(120deg, ${theme.palette.primary.main}14, transparent)`,
            }}
          >
            <CardContent>
              <Stack spacing={1.2}>
                <Typography variant="h5">Custom Web Applications & CRM</Typography>
                <Typography color="text.secondary">
                  Dashboards, internal tools, CRM systems, and automation projects are quoted after a discovery call—not part of the
                  $99 Starter.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  See our{' '}
                  <Link component={RouterLink} to="/live-projects" underline="hover">
                    Studio Lab &amp; live projects
                  </Link>{' '}
                  for software we have shipped—e.g.{' '}
                  <Link href="https://localtopspot.ca" target="_blank" rel="noopener noreferrer" underline="hover">
                    LocalTopSpot
                  </Link>{' '}
                  for Durham homeowners.
                </Typography>
                <Button component={RouterLink} to="/contact#intake" variant="contained" sx={{ alignSelf: 'flex-start' }}>
                  Request a Quote
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Stack spacing={1.1}>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.4rem', md: '1.8rem' } }}>
              FAQ
            </Typography>
            <Grid container spacing={2}>
              {pricingFaqs.map((faq) => (
                <Grid key={faq.q} item xs={12} md={6}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Stack spacing={0.7}>
                        <Stack direction="row" spacing={0.7} alignItems="center">
                          <HelpOutlineIcon color="primary" sx={{ fontSize: 18 }} />
                          <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                            {faq.q}
                          </Typography>
                        </Stack>
                        <Typography color="text.secondary">{faq.a}</Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
            <Button component={RouterLink} to="/contact#intake" variant="contained">
              Start intake
            </Button>
            <Button component={RouterLink} to="/templates" variant="outlined">
              View Templates
            </Button>
          </Stack>
        </Stack>
      </Box>
    </>
  )
}

export default PricingPage
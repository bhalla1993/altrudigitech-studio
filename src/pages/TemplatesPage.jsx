import SearchIcon from '@mui/icons-material/Search'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import {
  Box,
  Button,
  Divider,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import AnimatedSection from '../components/common/AnimatedSection'
import Seo from '../components/common/Seo'
import LiveProjectCard from '../components/cards/LiveProjectCard'
import TemplatePreviewCard from '../components/templates/TemplatePreviewCard'
import { pageSeo } from '../utils/siteData'
import { liveProjects } from '../utils/liveProjectsData'
import {
  recommendedHighlightIds,
  templateFilters,
  templateSortOptions,
  templates,
} from '../utils/templatesData'

const studioPickTemplate = templates.find((t) => t.studioPick) || null

function templateMatchesSearch(template, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    template.title,
    template.shortDescription,
    template.category,
    template.filterCategory,
    ...(template.tags || []),
    template.id,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(q) || q.split(/\s+/).every((word) => haystack.includes(word))
}

function TemplatesPage() {
  const [selectedFilter, setSelectedFilter] = useState('All')
  const [selectedSort, setSelectedSort] = useState('Most Popular')
  const [searchQuery, setSearchQuery] = useState('')
  const filterMountRef = useRef(true)

  const visibleTemplates = useMemo(() => {
    let filtered =
      selectedFilter === 'All'
        ? templates
        : templates.filter((template) => template.filterCategory === selectedFilter)

    filtered = filtered.filter((template) => templateMatchesSearch(template, searchQuery))

    if (selectedSort === 'Newest') {
      return [...filtered].sort((a, b) => new Date(b.createdAt || '2024-01-01') - new Date(a.createdAt || '2024-01-01'))
    }

    if (selectedSort === 'Recommended') {
      return [...filtered].sort((a, b) => {
        const pick = Number(Boolean(b.studioPick)) - Number(Boolean(a.studioPick))
        if (pick !== 0) return pick
        const rec = Number(Boolean(b.recommended)) - Number(Boolean(a.recommended))
        if (rec !== 0) return rec
        return new Date(b.createdAt || '2024-01-01') - new Date(a.createdAt || '2024-01-01')
      })
    }

    return [...filtered].sort((a, b) => {
      const pick = Number(Boolean(b.studioPick)) - Number(Boolean(a.studioPick))
      if (pick !== 0) return pick
      return (b.popularity || 0) - (a.popularity || 0)
    })
  }, [selectedFilter, selectedSort, searchQuery])

  useLayoutEffect(() => {
    if (filterMountRef.current) {
      filterMountRef.current = false
      return
    }
    const title = document.getElementById('templates-page-title')
    if (title) {
      const header = document.querySelector('header')
      const headerH = header?.offsetHeight ?? 72
      const top = title.getBoundingClientRect().top + window.scrollY - headerH - 8
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
    }
  }, [selectedFilter, selectedSort])

  const recommendedTemplates = useMemo(
    () =>
      recommendedHighlightIds
        .map((id) => templates.find((template) => template.id === id))
        .filter(Boolean),
    [],
  )

  const showNoResults = visibleTemplates.length === 0 && searchQuery.trim().length > 0

  return (
    <>
      <Seo
        title="Templates"
        description={pageSeo.templates}
        path="/templates"
      />

      <Box component="section" aria-labelledby="templates-page-title">
        <Box>
          <Stack spacing={3}>
            <Typography id="templates-page-title" variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
              Templates for Creators, Resumes, and Local Business
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 860 }}>
              Browse customizable templates for creators, trades, shops, and resumes. Each design is a starting point for our $99 Starter—we tailor content after intake and payment.
            </Typography>

            {studioPickTemplate &&
            !searchQuery.trim() &&
            (selectedFilter === 'All' || selectedFilter === 'Resume') ? (
              <Box
                sx={{
                  p: { xs: 2, md: 2.5 },
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: 'secondary.main',
                  background: (theme) =>
                    `linear-gradient(135deg, ${theme.palette.secondary.main}14 0%, ${theme.palette.background.paper} 55%)`,
                }}
              >
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <WorkspacePremiumOutlinedIcon color="secondary" />
                    <Typography variant="h2" sx={{ fontSize: { xs: '1.35rem', md: '1.65rem' } }}>
                      Studio flagship template
                    </Typography>
                  </Stack>
                  <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
                    {studioPickTemplate.title} is our most interactive design—built for reels, co-op hiring, and students who want more than a static resume layout.
                  </Typography>
                  <Box sx={{ maxWidth: 420 }}>
                    <TemplatePreviewCard template={studioPickTemplate} instant />
                  </Box>
                </Stack>
              </Box>
            ) : null}

            <TextField
              size="small"
              fullWidth
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search templates — e.g. realtor, plumber, resume, creator"
              aria-label="Search templates"
              sx={{ maxWidth: 480 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2} alignItems={{ xs: 'flex-start', md: 'center' }}>
              <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                {templateFilters.map((filter) => (
                  <Button
                    key={filter}
                    variant={selectedFilter === filter ? 'contained' : 'outlined'}
                    size="small"
                    onClick={(event) => {
                      event.currentTarget.focus({ preventScroll: true })
                      setSelectedFilter(filter)
                    }}
                  >
                    {filter}
                  </Button>
                ))}
              </Stack>

              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel id="template-sort-label">Sort</InputLabel>
                <Select
                  labelId="template-sort-label"
                  value={selectedSort}
                  label="Sort"
                  onChange={(event) => setSelectedSort(event.target.value)}
                >
                  {templateSortOptions.map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            {showNoResults ? (
              <Typography color="text.secondary" sx={{ py: 4 }}>
                No templates match &ldquo;{searchQuery.trim()}&rdquo;. Try another keyword, choose a category above, or clear the search.
              </Typography>
            ) : (
              <Grid container spacing={3}>
                {visibleTemplates.map((template, index) => (
                  <Grid key={template.id} item xs={12} md={6} lg={4}>
                    <TemplatePreviewCard template={template} index={index} instant />
                  </Grid>
                ))}
              </Grid>
            )}
          </Stack>
        </Box>
      </Box>

      <Box
        component="section"
        aria-labelledby="recommended-templates-title"
        sx={{ mt: { xs: 8, md: 10 } }}
      >
        <AnimatedSection>
          <Stack spacing={3}>
            <Typography id="recommended-templates-title" variant="h2" sx={{ fontSize: { xs: '1.75rem', md: '2.4rem' } }}>
              Recommended Templates
            </Typography>
            <Grid container spacing={3}>
              {recommendedTemplates.map((template, index) => (
                <Grid key={template.id} item xs={12} md={6} lg={4}>
                  <TemplatePreviewCard template={template} index={index} />
                </Grid>
              ))}
            </Grid>
          </Stack>
        </AnimatedSection>
      </Box>

      <Box
        component="section"
        aria-labelledby="showcase-title"
        sx={{ mt: { xs: 10, md: 14 } }}
      >
        <AnimatedSection>
          <Stack spacing={4}>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <WorkspacePremiumOutlinedIcon color="primary" sx={{ fontSize: 28 }} />
                <Typography
                  id="showcase-title"
                  variant="h2"
                  sx={{ fontSize: { xs: '1.75rem', md: '2.4rem' } }}
                >
                  Live Projects & Portfolio Showcase
                </Typography>
              </Stack>
              <Typography color="text.secondary" sx={{ maxWidth: 860 }}>
                This section highlights real deployed client work. These are live builds, not template previews.
              </Typography>
            </Stack>

            <Grid container spacing={3}>
              {liveProjects.map((project, index) => (
                <Grid key={project.id} item xs={12} md={6}>
                  <LiveProjectCard project={project} index={index} />
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ opacity: 0.45 }} />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.4}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
            >
              <Typography color="text.secondary" sx={{ maxWidth: 620, lineHeight: 1.7 }}>
                Interested in creating your own single-page resume or website? Explore our templates or contact us for a custom project.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} flexShrink={0}>
                <Button component={RouterLink} to="/templates" variant="outlined" size="small">
                  Browse Templates
                </Button>
                <Button component={RouterLink} to="/live-projects" variant="outlined" size="small">
                  View All Live Projects
                </Button>
                <Button component={RouterLink} to="/contact" variant="contained" size="small">
                  Start a Project
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </AnimatedSection>
      </Box>
    </>
  )
}

export default TemplatesPage
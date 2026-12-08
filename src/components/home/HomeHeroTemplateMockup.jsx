import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward'
import { Box, Button, Fade, IconButton, Stack, Typography } from '@mui/material'
import { useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { homeHeroSlides } from '../../utils/homeHeroSlides'

const ROTATE_MS = 5500

function HomeHeroTemplateMockup() {
  const reduceMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const slide = homeHeroSlides[activeIndex]
  const demoHref = slide.demoUrl

  const goTo = useCallback((index) => {
    setActiveIndex((index + homeHeroSlides.length) % homeHeroSlides.length)
  }, [])

  useEffect(() => {
    if (reduceMotion || paused || homeHeroSlides.length < 2) return undefined
    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % homeHeroSlides.length)
    }, ROTATE_MS)
    return () => window.clearInterval(id)
  }, [reduceMotion, paused])

  return (
    <Stack
      spacing={1.25}
      sx={{
        width: '100%',
        maxWidth: { xs: '100%', md: 640, lg: 720 },
        height: '100%',
        justifyContent: 'center',
        mx: { xs: 0, md: 'auto' },
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Box
        sx={{
          width: '100%',
          borderRadius: 3,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: (theme) => ({
            xs: 'none',
            md: `0 24px 48px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.45)' : 'rgba(10,15,28,0.12)'}`,
          }),
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            px: 1.5,
            py: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover',
          }}
        >
          <Stack direction="row" spacing={0.6} aria-hidden>
            {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
              <Box key={color} sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: color, opacity: 0.9 }} />
            ))}
          </Stack>
          <Typography
            variant="caption"
            sx={{
              flex: 1,
              textAlign: 'center',
              color: 'text.secondary',
              fontWeight: 600,
              fontFamily: 'monospace',
              fontSize: '0.7rem',
              pr: 4,
            }}
          >
            {slide.subdomainExample}
          </Typography>
        </Stack>
        <Box sx={{ bgcolor: slide.viewportBg, lineHeight: 0 }}>
          <Fade in key={slide.id} timeout={reduceMotion ? 0 : 400} appear={false}>
            <Box
              component="img"
              src={slide.image}
              alt={`$99 Starter template preview — ${slide.title}`}
              fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
              decoding="async"
              sx={{
                width: '100%',
                height: 'auto',
                display: 'block',
              }}
            />
          </Fade>
        </Box>
        <Stack
          direction="row"
          justifyContent="center"
          spacing={0.75}
          sx={{ py: 1, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'action.hover' }}
          role="tablist"
          aria-label="Template preview carousel"
        >
          {homeHeroSlides.map((s, index) => (
            <IconButton
              key={s.id}
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Show ${s.title} template`}
              size="small"
              onClick={() => goTo(index)}
              sx={{
                width: 8,
                height: 8,
                minWidth: 8,
                p: 0,
                bgcolor: index === activeIndex ? 'primary.main' : 'action.disabled',
                '&:hover': { bgcolor: index === activeIndex ? 'primary.dark' : 'action.selected' },
              }}
            />
          ))}
        </Stack>
      </Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        sx={{ flexShrink: 0 }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
          {slide.caption}
        </Typography>
        <Button
          component="a"
          href={demoHref}
          target="_blank"
          rel="noreferrer"
          size="small"
          variant="outlined"
          endIcon={<ArrowOutwardIcon />}
          sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        >
          {slide.demoLabel}
        </Button>
        <Button component={RouterLink} to="/templates" size="small" sx={{ display: { sm: 'none' } }}>
          All templates
        </Button>
      </Stack>
    </Stack>
  )
}

export default HomeHeroTemplateMockup
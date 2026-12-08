import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  useMediaQuery,
  useTheme,
  Typography,
} from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'

function TemplatePreviewCard({ template, index = 0, instant = false }) {
  const isSpaHtml = template.type === 'spa-html'
  const demoHref = isSpaHtml
    ? template.demoUrl
    : `${import.meta.env.BASE_URL}templates/${template.id}/demo`
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const reduceMotion = useReducedMotion()
  const disableMotion = reduceMotion || isMobile || instant

  const isStudioPick = Boolean(template.studioPick)

  const card = (
    <Card
      sx={{
        height: '100%',
        overflow: 'hidden',
        ...(isStudioPick
          ? {
              border: '2px solid',
              borderColor: 'secondary.main',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.06), 0 12px 28px rgba(124,58,237,0.18)',
            }
          : {}),
        transition: disableMotion ? 'box-shadow 180ms ease' : 'transform 220ms ease, box-shadow 220ms ease',
        '@media (hover: hover)': {
          '&:hover': disableMotion ? { boxShadow: 4 } : { transform: 'translateY(-6px)', boxShadow: 6 },
        },
      }}
    >
      <Box
        component="img"
        src={template.thumbnail}
        alt={template.title}
        loading="lazy"
        decoding="async"
        sx={{
          width: '100%',
          height: 185,
          minHeight: 185,
          objectFit: 'cover',
          objectPosition: template.thumbnailObjectPosition ?? 'top',
          display: 'block',
          bgcolor: 'grey.100',
        }}
      />
      <CardContent>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={template.filterCategory || template.category} size="small" variant="outlined" />
            {isStudioPick ? (
              <Chip label="Studio pick" size="small" color="secondary" variant="filled" />
            ) : template.tier === 'premium' ? (
              <Chip label="Premium showcase" size="small" color="secondary" variant="outlined" />
            ) : null}
          </Stack>
          <Typography variant="h6">{template.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {template.shortDescription}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ pt: 1 }}>
            <Button
              component="a"
              href={demoHref}
              target="_blank"
              rel="noreferrer"
              variant="contained"
              endIcon={<ArrowOutwardIcon />}
              sx={{ transition: 'all 180ms ease', '@media (hover: hover)': { '&:hover': { transform: 'translateY(-1px)' } } }}
            >
              View Demo
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )

  if (disableMotion) {
    return card
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      style={{ height: '100%' }}
    >
      {card}
    </motion.div>
  )
}

export default TemplatePreviewCard

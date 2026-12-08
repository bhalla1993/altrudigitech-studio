import { Box, Container, useMediaQuery, useTheme } from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import MobileBackToTop from '../common/MobileBackToTop'
import { pageGutterSx } from '../../styles/pageLayout'
import Footer from './Footer'
import Header from './Header'

function Layout() {
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const reduceMotion = useReducedMotion()
  const disablePageMotion = reduceMotion || isMobile

  return (
    <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'clip' }}>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Header />
      <Container
        id="main-content"
        component="main"
        maxWidth="lg"
        sx={{
          ...pageGutterSx,
          py: { xs: 3.5, md: 5 },
          overflowX: 'clip',
          /* xs: drop horizontal grid gutters (hero uses CSS grid). md+: restore MUI spacing gutters. */
          '& .MuiGrid-container': {
            width: { xs: '100% !important', md: undefined },
            maxWidth: '100% !important',
            margin: { xs: '0 !important', md: undefined },
          },
          '& .MuiGrid-item': {
            minWidth: 0,
            maxWidth: { xs: '100% !important', md: undefined },
          },
          '& .MuiGrid-container > .MuiGrid-item': {
            paddingLeft: { xs: '0 !important', md: undefined },
            paddingRight: { xs: '0 !important', md: undefined },
          },
        }}
      >
        {disablePageMotion ? (
          <Box key={location.pathname} sx={{ width: '100%' }}>
            <Outlet />
          </Box>
        ) : (
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            style={{ width: '100%' }}
          >
            <Outlet />
          </motion.div>
        )}
      </Container>
      <MobileBackToTop />
      <Footer />
    </Box>
  )
}

export default Layout

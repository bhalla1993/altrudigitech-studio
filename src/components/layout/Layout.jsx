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
        disableGutters
        sx={{
          ...pageGutterSx,
          py: { xs: 3.5, md: 5 },
          overflowX: 'clip',
          '& .MuiGrid-container': {
            [theme.breakpoints.down('md')]: {
              width: '100% !important',
              maxWidth: '100% !important',
              marginLeft: '0 !important',
              marginRight: '0 !important',
              '& > .MuiGrid-item': {
                paddingLeft: '0 !important',
                paddingRight: '0 !important',
              },
            },
          },
          '& .MuiGrid-item': {
            minWidth: 0,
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

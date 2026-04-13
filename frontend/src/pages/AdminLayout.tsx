import { Box, Link, Container } from '@mui/material'
import { Outlet, NavLink } from 'react-router-dom'

export function AdminLayout() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="nav"
        className="no-print"
        sx={{
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          mb: 4,
          '@media print': { display: 'none' },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link
              component={NavLink}
              to="/admin-secret"
              end
              sx={{
                color: 'text.primary',
                textDecoration: 'none',
                '&.active': { fontWeight: 600, color: 'primary.main' },
              }}
            >
              Dashboard
            </Link>
            <Link
              component={NavLink}
              to="/admin-secret/guests"
              sx={{
                color: 'text.primary',
                textDecoration: 'none',
                '&.active': { fontWeight: 600, color: 'primary.main' },
              }}
            >
              Invités & QR
            </Link>
            <Link
              component={NavLink}
              to="/admin-secret/print-qrcodes"
              sx={{
                color: 'text.primary',
                textDecoration: 'none',
                '&.active': { fontWeight: 600, color: 'primary.main' },
              }}
            >
              Imprimer QR codes
            </Link>
          </Box>
        </Container>
      </Box>
      <Container maxWidth="lg">
        <Outlet />
      </Container>
    </Box>
  )
}

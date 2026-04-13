import { Box, Typography } from '@mui/material'
import { AppSurface } from '@/components/AppSurface'

const API_BASE = import.meta.env.VITE_API_URL || ''

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"><rect width="800" height="400" fill="#f0ebe3"/><text x="400" y="220" text-anchor="middle" fill="#c9a227" font-size="24" font-family="Georgia,serif">Domaine du Beyssac</text></svg>'
  )

interface HomeWelcomeProps {
  message?: string
  imageUrl?: string
  coupleNames?: string
}

export function HomeWelcome({
  message,
  imageUrl,
  coupleNames = 'Rodolphe et Vincent',
}: HomeWelcomeProps) {
  const imgSrc = imageUrl ? `${API_BASE}${imageUrl}` : PLACEHOLDER_IMAGE

  return (
    <Box sx={{ mb: 4, maxWidth: 860, mx: 'auto' }}>
      <AppSurface
        elevated
        sx={{
          overflow: 'hidden',
          mb: 3,
        }}
      >
        <Box
          component="img"
          src={imgSrc}
          alt="Bienvenue"
          sx={{
            width: '100%',
            maxHeight: 320,
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </AppSurface>
      {message ? (
        <Typography
          sx={{
            textAlign: 'center',
            maxWidth: 560,
            mx: 'auto',
            lineHeight: 1.7,
            color: 'text.secondary',
          }}
        >
          {message}
        </Typography>
      ) : (
        <Typography
          variant="h5"
          sx={{
            textAlign: 'center',
            color: 'primary.main',
            letterSpacing: '0.05em',
            fontSize: { xs: '1.35rem', md: '1.55rem' },
          }}
        >
          Bienvenue au mariage de {coupleNames}
        </Typography>
      )}
    </Box>
  )
}

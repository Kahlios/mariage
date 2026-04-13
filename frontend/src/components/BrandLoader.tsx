import { Box, Typography } from '@mui/material'
import { keyframes } from '@emotion/react'
import { BrandMark } from '@/components/BrandMark'
import fondBlue from '@/assets/fond_blue.png'

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

const fadePulse = keyframes`
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
`

interface BrandLoaderProps {
  label?: string
}

export function BrandLoader({ label = 'Chargement de votre espace...' }: BrandLoaderProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0f2744',
        backgroundImage: `url(${fondBlue})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#faf8f5',
        px: 2,
      }}
    >
      <Box sx={{ position: 'relative', width: 88, height: 88, mb: 2 }}>
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px solid rgba(230, 192, 74, 0.25)',
            borderTopColor: '#e6c04a',
            animation: `${spin} 1.1s linear infinite`,
          }}
        />
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <BrandMark size={58} />
        </Box>
      </Box>
      <Typography
        variant="body2"
        sx={{
          letterSpacing: '0.08em',
          textAlign: 'center',
          animation: `${fadePulse} 1.6s ease-in-out infinite`,
        }}
      >
        {label}
      </Typography>
    </Box>
  )
}

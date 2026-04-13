import { Box } from '@mui/material'
import { keyframes } from '@emotion/react'

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`

interface PageTransitionProps {
  children: React.ReactNode
  duration?: number
}

export function PageTransition({ children, duration = 0.4 }: PageTransitionProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        animation: `${fadeIn} ${duration}s ease-out`,
      }}
    >
      {children}
    </Box>
  )
}

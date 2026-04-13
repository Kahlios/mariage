import { Box } from '@mui/material'
import type { BoxProps } from '@mui/material'

interface AppSurfaceProps extends BoxProps {
  elevated?: boolean
}

export function AppSurface({ elevated = false, sx, ...props }: AppSurfaceProps) {
  return (
    <Box
      {...props}
      sx={[
        {
          borderRadius: 1.5,
          border: '1px solid rgba(201,162,39,0.34)',
          background: 'linear-gradient(180deg, rgba(250,248,245,0.9) 0%, rgba(245,242,237,0.84) 100%)',
          backdropFilter: 'blur(3px)',
          boxShadow: elevated ? '0 10px 28px rgba(15,39,68,0.12)' : 'none',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}

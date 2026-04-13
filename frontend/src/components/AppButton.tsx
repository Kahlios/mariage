import { Button } from '@mui/material'
import type { ButtonProps } from '@mui/material'

type AppButtonTone = 'primary' | 'outline' | 'soft'

interface AppButtonProps extends ButtonProps {
  tone?: AppButtonTone
  target?: string
  rel?: string
}

const toneStyles: Record<AppButtonTone, ButtonProps['sx']> = {
  primary: {
    background: '#1D3763',
    color: '#F7F3EC',
    border: '1px solid rgba(230, 192, 74, 0.42)',
    '&:hover': {
      background: '#274575',
      transform: 'translateY(-1px) scale(1.02)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
    },
  },
  outline: {
    backgroundColor: 'rgba(247, 243, 236, 0.55)',
    color: '#2B3550',
    border: '1px solid rgba(201, 162, 39, 0.75)',
    '&:hover': {
      backgroundColor: 'rgba(239, 231, 218, 0.72)',
      borderColor: '#a6851f',
      transform: 'translateY(-1px) scale(1.02)',
    },
  },
  soft: {
    backgroundColor: 'rgba(15, 39, 68, 0.08)',
    color: '#1a365d',
    border: '1px solid rgba(15, 39, 68, 0.15)',
    '&:hover': {
      backgroundColor: 'rgba(15, 39, 68, 0.14)',
      transform: 'translateY(-1px)',
    },
  },
}

export function AppButton({
  tone = 'primary',
  sx,
  variant,
  ...props
}: AppButtonProps) {
  return (
    <Button
      variant={variant ?? 'contained'}
      {...props}
      sx={[
        {
          borderRadius: 1,
          px: 3.5,
          py: 1.2,
          fontWeight: 600,
          letterSpacing: '0.02em',
          textTransform: 'none',
          boxShadow: 'none',
          transition: 'all 180ms ease',
        },
        toneStyles[tone],
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}

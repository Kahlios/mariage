import { Paper, Typography } from '@mui/material'
import { QRCodeSVG } from 'qrcode.react'
import logo from '@/assets/logo.png'

interface QRCodeDisplayProps {
  url: string
  name?: string
  size?: number
  /** Afficher le logo au centre (branding) */
  showLogo?: boolean
}

export function QRCodeDisplay({ url, name, size = 200, showLogo = true }: QRCodeDisplayProps) {
  const logoSize = Math.round(size * 0.22)
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        textAlign: 'center',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <QRCodeSVG
        value={url}
        size={size}
        level="H"
        imageSettings={
          showLogo
            ? {
                src: logo,
                height: logoSize,
                width: logoSize,
                excavate: true,
              }
            : undefined
        }
      />
      {name && (
        <Typography variant="body2" sx={{ mt: 1, fontWeight: 500 }}>
          {name}
        </Typography>
      )}
    </Paper>
  )
}

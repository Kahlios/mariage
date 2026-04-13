import { useRef, useEffect } from 'react'
import { Box, Typography } from '@mui/material'
import { QRCodeDisplay } from './QRCodeDisplay'

const BASE_URL =
  typeof window !== 'undefined'
    ? window.location.origin
    : import.meta.env.VITE_APP_URL || 'https://r-v-mariage.digibuddy.fr'

/** Format A4 : 210 x 297 mm. Grille adaptée aux autocollants courants (ex: ~45x45mm) */
const COLS = 4
const ROWS = 6
const QR_SIZE = 140

type Guest = { id: string; name: string; userHash: string }

interface QRCodePrintSheetProps {
  guests: Guest[]
  onReady?: () => void
}

export function QRCodePrintSheet({ guests, onReady }: QRCodePrintSheetProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    onReady?.()
  }, [onReady])

  const cellsPerPage = COLS * ROWS
  const pages = Math.ceil(guests.length / cellsPerPage)

  return (
    <Box
      ref={containerRef}
      sx={{
        '@media print': {
          '& > .print-page': {
            pageBreakAfter: 'always',
          },
          '& > .print-page:last-child': {
            pageBreakAfter: 'auto',
          },
        },
      }}
    >
      {Array.from({ length: pages }).map((_, pageIdx) => {
        const start = pageIdx * cellsPerPage
        const pageGuests = guests.slice(start, start + cellsPerPage)
        return (
          <Box
            key={pageIdx}
            className="print-page"
            sx={{
              width: '210mm',
              minHeight: '297mm',
              padding: '12mm',
              boxSizing: 'border-box',
              display: 'grid',
              gridTemplateColumns: `repeat(${COLS}, 1fr)`,
              gridTemplateRows: `repeat(${ROWS}, 1fr)`,
              gap: '4mm',
            }}
          >
            {Array.from({ length: cellsPerPage }).map((_, cellIdx) => {
              const guest = pageGuests[cellIdx]
              return (
                <Box
                  key={cellIdx}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px dashed #ccc',
                    borderRadius: 1,
                    p: 1,
                  }}
                >
                  {guest ? (
                    <>
                      <QRCodeDisplay
                        url={`${BASE_URL}/${guest.userHash}`}
                        size={QR_SIZE}
                        showLogo
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          mt: 0.5,
                          fontWeight: 600,
                          textAlign: 'center',
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {guest.name}
                      </Typography>
                    </>
                  ) : (
                    <Box sx={{ width: QR_SIZE, height: QR_SIZE }} />
                  )}
                </Box>
              )
            })}
          </Box>
        )
      })}
    </Box>
  )
}

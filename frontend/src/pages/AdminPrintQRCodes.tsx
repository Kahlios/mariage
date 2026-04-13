import { useQuery } from '@tanstack/react-query'
import { Box, Button, Container, Typography } from '@mui/material'
import PrintIcon from '@mui/icons-material/Print'
import { apiClient } from '@/api/client'
import { QRCodePrintSheet } from '@/components/QRCodePrintSheet'

export function AdminPrintQRCodes() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'guests'],
    queryFn: () => apiClient.get('/api/guests?limit=1000'),
  })

  const guests = (data?.data?.docs ?? []).filter(
    (g: { userHash?: string }) => g.userHash
  ) as { id: string; name: string; userHash: string }[]

  const handlePrint = () => {
    window.print()
  }

  if (isLoading) {
    return (
      <Container>
        <Typography>Chargement des invités...</Typography>
      </Container>
    )
  }

  return (
    <Box sx={{ py: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          '@media print': { display: 'none' },
        }}
      >
        <Typography variant="h6">
          {guests.length} QR codes · Feuille A4 pour autocollants
        </Typography>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
        >
          Imprimer
        </Button>
      </Box>
      <QRCodePrintSheet guests={guests} />
    </Box>
  )
}

import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Box, Button, Container, Typography } from '@mui/material'
import PrintIcon from '@mui/icons-material/Print'
import { apiClient } from '@/api/client'
import { QRCodeDisplay } from '@/components/QRCodeDisplay'

const BASE_URL =
  typeof window !== 'undefined'
    ? window.location.origin
    : import.meta.env.VITE_APP_URL || 'http://localhost:5173'

export function AdminSingleQR() {
  const { userHash } = useParams<{ userHash: string }>()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin', 'guest', userHash],
    queryFn: () => apiClient.get(`/api/guests/by-hash/${userHash}`),
    enabled: !!userHash,
  })

  const profile = data?.data as { name?: string } | undefined
  const guest = profile && userHash ? { name: profile.name ?? 'Invité', userHash } : undefined

  if (isLoading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography>Chargement...</Typography>
      </Container>
    )
  }
  if (!guest || isError) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography>Invitation non trouvée</Typography>
      </Container>
    )
  }

  return (
    <Box
      sx={{
        py: 4,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        '@media print': {
          '& .no-print': { display: 'none' },
        },
      }}
    >
      <QRCodeDisplay
        url={`${BASE_URL}/${guest.userHash}`}
        name={guest.name}
        size={220}
        showLogo
      />
      <Button
        className="no-print"
        variant="contained"
        startIcon={<PrintIcon />}
        onClick={() => window.print()}
        sx={{ mt: 3 }}
      >
        Imprimer
      </Button>
    </Box>
  )
}

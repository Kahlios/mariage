import { Box, Button, Card, CardContent, Container, Grid, Typography } from '@mui/material'
import PrintIcon from '@mui/icons-material/Print'
import AutorenewIcon from '@mui/icons-material/Autorenew'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { apiClient } from '@/api/client'

export function AdminDashboard() {
  const { data: guestsData } = useQuery({
    queryKey: ['admin', 'guests'],
    queryFn: () => apiClient.get('/api/guests?limit=1000'),
  })

  const guests = guestsData?.data?.docs ?? []
  const guestCount = guestsData?.data?.totalDocs ?? guests.length
  const plusOneCount = guests.filter((g: { plusOneName?: string | null }) => !!g.plusOneName?.trim()).length
  const total = guestCount + plusOneCount
  const rsvpReceived = guests.filter((g: { participants?: Array<{ attendance?: boolean | null }> }) =>
    (g.participants || []).some((p) => p.attendance === true || p.attendance === false)
  ).length
  const rsvpCompleted = guests.filter((g: { rsvpCompleted?: boolean }) => g.rsvpCompleted).length
  const missingHashCount = guests.filter((g: { userHash?: string }) => !g.userHash).length

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 4 }}>
        Dashboard
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Invités total
              </Typography>
              <Typography variant="h4">{total}</Typography>
              <Typography variant="body2" color="text.secondary">
                ({guestCount} invités + {plusOneCount} +1)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                RSVP reçus
              </Typography>
              <Typography variant="h4">{rsvpReceived}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                RSVP complétés
              </Typography>
              <Typography variant="h4">{rsvpCompleted}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Box sx={{ mt: 4, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <Button
          component={Link}
          to="/admin-secret/guests"
          variant="outlined"
          startIcon={<AutorenewIcon />}
        >
          Générer hashes manquants ({missingHashCount})
        </Button>
        <Button
          component={Link}
          to="/admin-secret/print-qrcodes"
          variant="outlined"
          startIcon={<PrintIcon />}
        >
          Imprimer tous les QR codes (A4)
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ alignSelf: 'center' }}>
          Pour la gestion complète des invités et des photos, utilisez le panneau Payload :{' '}
          <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/admin`} target="_blank" rel="noopener noreferrer">
            /admin
          </a>
        </Typography>
      </Box>
    </Container>
  )
}

import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  LinearProgress,
  Link as MuiLink,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import AutorenewIcon from '@mui/icons-material/Autorenew'
import VisibilityIcon from '@mui/icons-material/Visibility'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread'
import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { apiClient, sendProgramEmail } from '@/api/client'
import { QRCodeDisplay } from '@/components/QRCodeDisplay'

const BASE_URL =
  typeof window !== 'undefined'
    ? window.location.origin
    : import.meta.env.VITE_APP_URL || 'http://localhost:5173'

type Guest = {
  id: string
  name: string
  email?: string | null
  userHash?: string
  participants?: Array<{
    name?: string
    attendance?: boolean | null
    fridayPresence?: boolean | null
    brunchPresence?: boolean | null
    meal?: string | null
    allergiesText?: string | null
    transport?: boolean | null
    songForDJ?: string | null
  }>
  askFridayPresence?: boolean
  offerAccommodationOnSite?: boolean
  allowPlusOne?: boolean
  isPotosToulouse?: boolean
  sleepOnSite?: boolean | null
  plusOneName?: string | null
  plusOneMeal?: string | null
  plusOneAllergiesText?: string | null
  plusOneSongForDJ?: string | null
  rsvpCompleted?: boolean
}

export function AdminGuests() {
  const queryClient = useQueryClient()
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'completed' | 'not-completed'>('all')
  const [detailGuest, setDetailGuest] = useState<Guest | null>(null)
  const [guestToReset, setGuestToReset] = useState<Guest | null>(null)
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'guests'],
    queryFn: () => apiClient.get('/api/guests?limit=1000'),
  })

  const guests = (data?.data?.docs ?? []) as Guest[]
  const filteredGuests = useMemo(() => {
    if (rsvpFilter === 'completed') return guests.filter((g) => g.rsvpCompleted === true)
    if (rsvpFilter === 'not-completed') return guests.filter((g) => g.rsvpCompleted !== true)
    return guests
  }, [guests, rsvpFilter])
  const missingHashCount = filteredGuests.filter((g) => !g.userHash).length

  const openSingleQR = (guest: Guest) => {
    if (!guest.userHash) return
    window.open(`/admin-secret/qr/${guest.userHash}`, '_blank', 'width=420,height=520')
  }

  const generateHashForGuest = useMutation({
    mutationFn: async (guest: Guest) => {
      // Envoie un userHash vide : le hook backend régénère le hash (même s'il existait déjà).
      await apiClient.patch(`/api/guests/${guest.id}`, { userHash: '' })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'guests'] })
    },
  })

  const generateHashesForAllMissing = useMutation({
    mutationFn: async () => {
      const targets = filteredGuests.filter((g) => !g.userHash)
      for (const g of targets) {
        await apiClient.patch(`/api/guests/${g.id}`, { userHash: '' })
      }
      return targets.length
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'guests'] })
    },
  })

  const regenerateHashesForAll = useMutation({
    mutationFn: async () => {
      for (const g of filteredGuests) {
        await apiClient.patch(`/api/guests/${g.id}`, { userHash: '' })
      }
      return filteredGuests.length
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'guests'] })
    },
  })

  const resetGuestRSVP = useMutation({
    mutationFn: async (guest: Guest) => {
      const participants = (guest.participants || []).map((p) => ({
        name: p.name || '',
        attendance: null,
        fridayPresence: null,
        brunchPresence: null,
        meal: null,
        allergiesText: null,
        transport: null,
        songForDJ: null,
      }))
      await apiClient.patch(`/api/guests/${guest.id}`, {
        participants,
        rsvpCompleted: false,
        fridayPresence: null,
        sleepOnSite: null,
        brunchPresence: null,
        meal: null,
        allergiesText: null,
        transport: null,
        songForDJ: null,
        plusOneName: null,
        plusOneMeal: null,
        plusOneAllergiesText: null,
        plusOneSongForDJ: null,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'guests'] })
      setDetailGuest(null)
    },
  })

  const resendUpdateToAll = useMutation({
    mutationFn: async () => {
      const targets = guests.filter((g) => !!g.userHash && !!g.email?.trim())
      for (const g of targets) {
        await sendProgramEmail(g.userHash!, g.email!.trim(), 'sendUpdate')
      }
      return targets.length
    },
  })

  const boolLabel = (value?: boolean | null) => {
    if (value === true) return 'Oui'
    if (value === false) return 'Non'
    return 'Non renseigné'
  }

  if (isLoading) {
    return (
      <Container>
        <Typography>Chargement...</Typography>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4">Invités & QR Codes</Typography>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<AutorenewIcon />}
            disabled={missingHashCount === 0 || generateHashesForAllMissing.isPending}
            onClick={() => generateHashesForAllMissing.mutate()}
          >
            Générer {missingHashCount} hash{missingHashCount > 1 ? 's' : ''} manquant{missingHashCount > 1 ? 's' : ''}
          </Button>
          <Button
            variant="outlined"
            color="warning"
            startIcon={<AutorenewIcon />}
            disabled={filteredGuests.length === 0 || regenerateHashesForAll.isPending}
            onClick={() => regenerateHashesForAll.mutate()}
          >
            Régénérer tous les hashes
          </Button>
          <Button
            variant="outlined"
            startIcon={<MarkEmailUnreadIcon />}
            disabled={resendUpdateToAll.isPending}
            onClick={() => resendUpdateToAll.mutate()}
          >
            Renvoyer le récapitulatif (mise à jour) à tous
          </Button>
          <Button
            component={Link}
            to="/admin-secret/print-qrcodes"
            variant="contained"
            startIcon={<PrintIcon />}
          >
            Imprimer feuille A4
          </Button>
        </Box>
      </Box>
      {(generateHashesForAllMissing.isPending || generateHashForGuest.isPending || regenerateHashesForAll.isPending) && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress />
        </Box>
      )}
      {(resetGuestRSVP.isPending || resendUpdateToAll.isPending) && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress />
        </Box>
      )}

      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="body2" color="text.secondary">
          Affichage : {filteredGuests.length} invité(s) / {guests.length}
        </Typography>
        <FormControl size="small" sx={{ minWidth: 240 }}>
          <Select
            value={rsvpFilter}
            onChange={(e) => setRsvpFilter(e.target.value as 'all' | 'completed' | 'not-completed')}
          >
            <MenuItem value="all">Tous les RSVP</MenuItem>
            <MenuItem value="completed">RSVP complétés</MenuItem>
            <MenuItem value="not-completed">RSVP non complétés</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <TableContainer sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Hash</TableCell>
              <TableCell align="center">RSVP</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredGuests.map((g) => (
              <TableRow key={g.id}>
                <TableCell>{g.name}</TableCell>
                <TableCell>
                  {g.userHash ? (
                    <MuiLink
                      href={`${import.meta.env.VITE_APP_URL || BASE_URL}/${g.userHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                      sx={{ fontFamily: 'monospace' }}
                    >
                      {g.userHash}
                    </MuiLink>
                  ) : (
                    <Typography variant="body2" fontFamily="monospace">
                      —
                    </Typography>
                  )}
                </TableCell>
                <TableCell align="center">
                  <Chip
                    label={g.rsvpCompleted ? 'Reçu' : 'En attente'}
                    color={g.rsvpCompleted ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Voir le détail des réponses">
                    <IconButton size="small" onClick={() => setDetailGuest(g)}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Réinitialiser les réponses RSVP">
                    <span>
                      <IconButton
                        size="small"
                        color="warning"
                        onClick={() => setGuestToReset(g)}
                        disabled={resetGuestRSVP.isPending}
                      >
                        <RestartAltIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title={g.userHash ? "Régénérer le hash (donc le QR change)" : "Générer le hash"}>
                    <span>
                      <IconButton
                        size="small"
                        onClick={() => generateHashForGuest.mutate(g)}
                        disabled={generateHashForGuest.isPending || regenerateHashesForAll.isPending}
                      >
                        <AutorenewIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  {g.userHash && (
                    <Tooltip title="Ouvrir / imprimer ce QR seul">
                      <IconButton size="small" onClick={() => openSingleQR(g)}>
                        <QrCode2Icon />
                      </IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
        Aperçu des QR codes
      </Typography>
      <Grid container spacing={2}>
        {filteredGuests
          .filter((g) => g.userHash)
          .slice(0, 12)
          .map((g) => (
            <Grid size={{ xs: 6, sm: 4, md: 3 }} key={g.id}>
              <QRCodeDisplay
                url={`${BASE_URL}/${g.userHash}`}
                name={g.name}
                size={140}
              />
            </Grid>
          ))}
      </Grid>

      <Dialog open={!!detailGuest} onClose={() => setDetailGuest(null)} maxWidth="md" fullWidth>
        <DialogTitle>Détail RSVP - {detailGuest?.name}</DialogTitle>
        <DialogContent dividers>
          {detailGuest && (
            <Box sx={{ display: 'grid', gap: 1.2 }}>
              <Typography variant="body2">Email: {detailGuest.email || '—'}</Typography>
              <Typography variant="body2">Type invité: {detailGuest.isPotosToulouse ? 'Potos Toulouse' : detailGuest.askFridayPresence ? 'Invité avec option vendredi' : 'Invité standard'}</Typography>
              <Typography variant="body2">RSVP complété: {boolLabel(detailGuest.rsvpCompleted ?? false)}</Typography>
              <Typography variant="body2">Option vendredi proposée: {boolLabel(detailGuest.askFridayPresence)}</Typography>
              <Typography variant="body2">Option logement proposée: {boolLabel(detailGuest.offerAccommodationOnSite)}</Typography>
              <Typography variant="body2">Option +1 autorisée: {boolLabel(detailGuest.allowPlusOne)}</Typography>
              <Typography variant="body2">Logement sur place (réponse): {boolLabel(detailGuest.sleepOnSite)}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2">Participants</Typography>
              {(detailGuest.participants || []).map((p, idx) => (
                <Box key={`${p.name || 'participant'}-${idx}`} sx={{ pl: 1, borderLeft: '2px solid #eee' }}>
                  <Typography variant="body2"><strong>{p.name || `Participant ${idx + 1}`}</strong></Typography>
                  <Typography variant="body2">Présence samedi: {boolLabel(p.attendance)}</Typography>
                  <Typography variant="body2">Présence vendredi: {boolLabel(p.fridayPresence)}</Typography>
                  <Typography variant="body2">Présence brunch: {boolLabel(p.brunchPresence)}</Typography>
                  <Typography variant="body2">Repas: {p.meal || 'Non renseigné'}</Typography>
                  {p.allergiesText ? <Typography variant="body2">Allergies: {p.allergiesText}</Typography> : null}
                  <Typography variant="body2">Voiture: {boolLabel(p.transport)}</Typography>
                  {p.songForDJ ? <Typography variant="body2">Chanson DJ: {p.songForDJ}</Typography> : null}
                </Box>
              ))}
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2">+1</Typography>
              <Typography variant="body2">Ajouté: {detailGuest.plusOneName ? `Oui (${detailGuest.plusOneName})` : 'Non'}</Typography>
              <Typography variant="body2">Repas +1: {detailGuest.plusOneMeal || 'Non renseigné'}</Typography>
              {detailGuest.plusOneAllergiesText ? <Typography variant="body2">Allergies +1: {detailGuest.plusOneAllergiesText}</Typography> : null}
              {detailGuest.plusOneSongForDJ ? <Typography variant="body2">Chanson DJ +1: {detailGuest.plusOneSongForDJ}</Typography> : null}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailGuest(null)}>Fermer</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!guestToReset} onClose={() => setGuestToReset(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirmer la réinitialisation</DialogTitle>
        <DialogContent dividers>
          <Typography>
            Voulez-vous vraiment réinitialiser toutes les réponses RSVP de{' '}
            <strong>{guestToReset?.name}</strong> ?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Cette action vide les réponses participants, le +1 et remet le statut RSVP à non complété.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGuestToReset(null)}>Annuler</Button>
          <Button
            color="warning"
            variant="contained"
            onClick={() => {
              if (!guestToReset) return
              resetGuestRSVP.mutate(guestToReset)
            }}
            disabled={resetGuestRSVP.isPending}
          >
            Confirmer le reset
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

import { useNavigate, useParams, useOutletContext } from 'react-router-dom'
import { WelcomeScreen } from '@/components/WelcomeScreen'
import { PageTransition } from '@/components/PageTransition'

interface GuestContext {
  profile: { name: string; rsvpCompleted: boolean }
  settings?: { coupleNames?: string; weddingDate?: string; weddingVenue?: string }
  userHash: string
}

export function WelcomePage() {
  const navigate = useNavigate()
  const { userHash } = useParams<{ userHash: string }>()
  const { profile, settings } = useOutletContext<GuestContext>()

  const handleStart = () => {
    if (!profile.rsvpCompleted) {
      navigate(`/${userHash}/wizard`, { replace: true })
    } else {
      navigate(`/${userHash}/accueil`, { replace: true })
    }
  }

  return (
    <PageTransition duration={0.5}>
      <WelcomeScreen
        guestName={profile.name}
        coupleNames={settings?.coupleNames}
        weddingDate={settings?.weddingDate}
        weddingVenue={settings?.weddingVenue}
        onStart={handleStart}
      />
    </PageTransition>
  )
}

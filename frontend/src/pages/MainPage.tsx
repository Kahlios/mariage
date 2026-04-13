import { useEffect, useState } from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchGuestByHash, fetchSettings } from "@/api/client";
import { InvitationCover } from "@/components/InvitationCover";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { PhotoGallery } from "@/components/PhotoGallery";
import { PhotoUploader } from "@/components/PhotoUploader";

const COVER_LEFT_IMAGE =
  "https://images.unsplash.com/photo-1519741497674-611481863552?w=600";
const COVER_RIGHT_IMAGE =
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600";

export function MainPage() {
  const { userHash } = useParams<{ userHash: string }>();
  const navigate = useNavigate();
  const [hasOpenedCover, setHasOpenedCover] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["guest", userHash],
    queryFn: () => fetchGuestByHash(userHash!),
    enabled: !!userHash,
  });

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: fetchSettings,
  });

  // Redirection vers le wizard si RSVP non complété (uniquement après "Commencer")
  useEffect(() => {
    if (hasStarted && profile && !profile.rsvpCompleted && userHash) {
      navigate(`/${userHash}/wizard`, { replace: true });
    }
  }, [hasStarted, profile, userHash, navigate]);

  if (!userHash) {
    return (
      <Container>
        <Typography color="error">URL invalide</Typography>
      </Container>
    );
  }

  if (isLoading) {
    return (
      <Container sx={{ py: 8, textAlign: "center" }}>
        <Typography>Chargement...</Typography>
      </Container>
    );
  }

  if (error || !profile) {
    return (
      <Container sx={{ py: 8, textAlign: "center" }}>
        <Typography color="error">Invitation non trouvée</Typography>
      </Container>
    );
  }

  const showWelcomeScreen = settings?.showWelcomeScreen === true;
  const directToMain = !showWelcomeScreen;

  // Contenu principal (accueil du site)
  const mainContent = (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Typography variant="h4" sx={{ mb: 2 }}>
            Bienvenue {profile.name}
          </Typography>
          <Button
            variant="outlined"
            onClick={() => navigate(`/${userHash}/wizard`)}
            sx={{ mb: 2 }}
          >
            Voir le Save the Date
          </Button>
        </Box>

        <Box sx={{ mb: 4 }}>
          <PhotoGallery />
          <PhotoUploader userHash={userHash} />
        </Box>
      </Container>
    </Box>
  );

  // 1. Phase couverture : volets + (optionnel) écran bienvenue
  if (!hasOpenedCover || !hasStarted) {
    return (
      <Box sx={{ position: "relative", minHeight: "100vh" }}>
        {/* Contenu en dessous - révélé quand les volets s'ouvrent */}
        <Box sx={{ position: "absolute", inset: 0, zIndex: 0 }}>
          {showWelcomeScreen ? (
            <WelcomeScreen
              guestName={profile.name}
              coupleNames={settings?.coupleNames}
              weddingDate={settings?.weddingDate}
              weddingVenue={settings?.weddingVenue}
              onStart={() => setHasStarted(true)}
            />
          ) : (
            mainContent
          )}
        </Box>
        {/* Couverture avec animation des deux volets */}
        {!hasOpenedCover && (
          <InvitationCover
            leftImageUrl={
              settings?.coverLeftImage?.url
                ? `${import.meta.env.VITE_API_URL || ""}${settings.coverLeftImage.url}`
                : COVER_LEFT_IMAGE
            }
            rightImageUrl={
              settings?.coverRightImage?.url
                ? `${import.meta.env.VITE_API_URL || ""}${settings.coverRightImage.url}`
                : COVER_RIGHT_IMAGE
            }
            directToMain={directToMain}
            onEnter={() => {
              setHasOpenedCover(true);
              if (directToMain) setHasStarted(true);
            }}
          />
        )}
      </Box>
    );
  }

  // 2. En attente de redirection vers le wizard (si RSVP non complété)
  if (!profile.rsvpCompleted) {
    return null;
  }

  return mainContent;
}

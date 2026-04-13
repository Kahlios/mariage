import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import { Box } from "@mui/material";
import { InvitationCover } from "@/components/InvitationCover";
import { PageTransition } from "@/components/PageTransition";
import domaineBeyssac from "@/assets/domaine_beyssac.png";
import fond from "@/assets/fond.png";

// Images provisoires en attendant les vraies photos du faire-part
const PLACEHOLDER_LEFT = fond;
const PLACEHOLDER_RIGHT = fond;
const PLACEHOLDER_CENTER = domaineBeyssac;

interface GuestContext {
  profile: { name: string; rsvpCompleted: boolean };
  settings?: {
    coverLeftImage?: { url: string };
    coverRightImage?: { url: string };
    coverCenterImage?: { url: string };
    showWelcomeScreen?: boolean;
  };
  userHash: string;
}

export function CoverPage() {
  const navigate = useNavigate();
  const { userHash } = useParams<{ userHash: string }>();
  const { profile, settings } = useOutletContext<GuestContext>();

  const showWelcomeScreen = settings?.showWelcomeScreen === true;
  const directToMain = !showWelcomeScreen;

  const handleEnter = () => {
    if (directToMain) {
      if (!profile.rsvpCompleted) {
        navigate(`/${userHash}/wizard`, { replace: true });
      } else {
        navigate(`/${userHash}/accueil`, { replace: true });
      }
    } else {
      navigate(`/${userHash}/bienvenue`, { replace: true });
    }
  };

  return (
    <PageTransition>
      <Box
        sx={{
          position: "relative",
          minHeight: "100vh",
          background:
            "linear-gradient(160deg, #0f2744 0%, #1a365d 58%, #143152 100%)",
          backgroundImage: "url('/textures/paper-light.svg')",
          backgroundBlendMode: "soft-light",
          backgroundSize: "cover",
          backgroundRepeat: "repeat",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2, md: 4 },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: { xs: 280, md: 520 },
            height: { xs: 280, md: 520 },
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(230,192,74,0.18), transparent 65%)",
            pointerEvents: "none",
          }}
        />
        <InvitationCover
          guestName={profile.name}
          leftImageUrl={
            settings?.coverLeftImage?.url
              ? `${import.meta.env.VITE_API_URL || ""}${settings.coverLeftImage.url}`
              : PLACEHOLDER_LEFT
          }
          rightImageUrl={
            settings?.coverRightImage?.url
              ? `${import.meta.env.VITE_API_URL || ""}${settings.coverRightImage.url}`
              : PLACEHOLDER_RIGHT
          }
          centerImageUrl={
            settings?.coverCenterImage?.url
              ? `${import.meta.env.VITE_API_URL || ""}${settings.coverCenterImage.url}`
              : PLACEHOLDER_CENTER
          }
          directToMain={directToMain}
          animationConfig={{
            flapDurationMs: 2200, // 1700ms pour que les volets s'ouvrent
            zoomDurationMs: 2600, // 2300ms pour que l'animation de zoom soit visible
            revealDelayMs: 420, // 420ms pour que l'animation de zoom soit visible
            zoomScale: 2.4, // 2.4 pour que l'animation de zoom soit visible
            easing: "cubic-bezier(0.25, 0.9, 0.2, 1)",
          }}
          onEnter={handleEnter}
        />
      </Box>
    </PageTransition>
  );
}

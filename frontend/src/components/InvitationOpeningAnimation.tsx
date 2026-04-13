import { Box, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import { BrandMark } from "@/components/BrandMark";

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
`;

const shimmer = keyframes`
  0% { opacity: 0.25; transform: translateX(-10%); }
  50% { opacity: 0.55; transform: translateX(0); }
  100% { opacity: 0.25; transform: translateX(10%); }
`;

interface InvitationOpeningAnimationProps {
  initials?: string;
  onComplete?: () => void;
  children?: React.ReactNode;
}

export function InvitationOpeningAnimation({
  initials = "R & V",
  onComplete,
  children,
}: InvitationOpeningAnimationProps) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(160deg, #0f2744 0%, #1a365d 55%, #143152 100%)",
        position: "relative",
        overflow: "hidden",
        px: 2,
      }}
    >
      {/* Lignes dorées décoratives */}
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background:
            "linear-gradient(90deg, transparent, rgba(230,192,74,0.95), transparent)",
          opacity: 0.9,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          mx: "auto",
          width: "78%",
          height: 1,
          background:
            "linear-gradient(90deg, transparent, #c9a227, transparent)",
          opacity: 0.7,
          animation: `${shimmer} 2.8s ease-in-out infinite`,
        }}
      />

      {/* Formes organiques en arrière-plan */}
      <Box
        sx={{
          position: "absolute",
          bottom: -50,
          left: -100,
          width: 400,
          height: 300,
          background:
            "linear-gradient(135deg, rgba(230,192,74,0.18), transparent)",
          borderRadius: "50% 50% 0 0",
          transform: "rotate(-10deg)",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: -80,
          right: -150,
          width: 450,
          height: 350,
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.12), transparent)",
          borderRadius: "50% 50% 0 0",
          transform: "rotate(5deg)",
        }}
      />

      <Box
        sx={{
          animation: `${fadeIn} 1s ease-out`,
          textAlign: "center",
          zIndex: 1,
          p: { xs: 3, md: 4 },
          border: "1px solid rgba(230,192,74,0.35)",
          background: "rgba(250,248,245,0.92)",
          backdropFilter: "blur(2px)",
          maxWidth: 560,
          width: "100%",
        }}
      >
        <Box sx={{ mb: 2 }}>
          <BrandMark size={48} showWordmark />
        </Box>
        <Typography
          variant="h3"
          sx={{
            fontSize: { xs: "2.1rem", sm: "2.5rem", md: "2.9rem" },
            color: "primary.main",
            letterSpacing: "0.08em",
            fontWeight: 500,
          }}
        >
          {initials}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            mt: 2,
            color: "text.secondary",
            fontSize: "1rem",
          }}
        >
          Vous êtes invité
        </Typography>
        {children}
        {onComplete && (
          <Box sx={{ mt: 4 }}>
            <Typography
              component="span"
              onClick={onComplete}
              sx={{
                cursor: "pointer",
                color: "secondary.main",
                textDecoration: "underline",
                textUnderlineOffset: 4,
                "&:hover": { color: "secondary.dark" },
              }}
            >
              Ouvrir l&apos;invitation
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

import { Box, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import { AppButton } from "@/components/AppButton";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

interface WelcomeScreenProps {
  guestName: string;
  coupleNames?: string;
  weddingDate?: string;
  weddingVenue?: string;
  onStart: () => void;
}

export function WelcomeScreen({
  guestName,
  coupleNames = "Rodolphe et Vincent",
  weddingDate = "19 septembre 2026",
  weddingVenue = "Au Domaine du Beyssac",
  onStart,
}: WelcomeScreenProps) {
  return (
    <Box
      className="paper-surface"
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        px: 2,
      }}
    >
      {/* Lignes dorées */}
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background:
            "linear-gradient(90deg, transparent, rgba(201,162,74,0.95), transparent)",
          opacity: 0.8,
        }}
      />

      <Box
        sx={{
          animation: `${fadeIn} 0.8s ease-out`,
          textAlign: "center",
          zIndex: 1,
          maxWidth: 560,
          width: "100%",
          border: "1px solid rgba(201,162,74,0.5)",
          borderRadius: 1,
          background:
            "linear-gradient(180deg, rgba(247,243,236,0.96) 0%, rgba(239,231,218,0.9) 100%)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          p: { xs: 3, md: 4 },
        }}
      >
        <Typography
          variant="h4"
          sx={{
            color: "primary.main",
            fontWeight: 500,
            mb: 2,
            fontSize: { xs: "1.45rem", sm: "1.75rem" },
          }}
        >
          Bienvenue {guestName}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            mb: 1,
            lineHeight: 1.6,
          }}
        >
          Vous êtes invité(e)(s) au mariage de
        </Typography>
        <Typography
          variant="h5"
          sx={{
            color: "primary.main",
            fontWeight: 500,
            mb: 2,
            letterSpacing: "0.05em",
          }}
        >
          {coupleNames}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            mb: 0.5,
          }}
        >
          {weddingDate}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            mb: 3,
          }}
        >
          {weddingVenue}
        </Typography>
        <AppButton tone="primary" size="large" onClick={onStart}>
          Commencer
        </AppButton>
      </Box>
    </Box>
  );
}

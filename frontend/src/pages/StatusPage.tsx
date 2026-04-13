import { Box, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import { BrandMark } from "@/components/BrandMark";
import { AppButton } from "@/components/AppButton";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0% { opacity: 0.25; transform: translateX(-10%); }
  50% { opacity: 0.55; transform: translateX(0); }
  100% { opacity: 0.25; transform: translateX(10%); }
`;

export type StatusPageVariant = "server-error" | "guest-not-found" | "no-token";

const variants: Record<
  StatusPageVariant,
  {
    title: string;
    body: string;
    showContact?: boolean;
    primaryButton?: string;
    primaryAction?: "retry" | "home";
  }
> = {
  "server-error": {
    title: "Problème avec le serveur",
    body: "Le serveur ne répond pas pour le moment. Veuillez réessayer dans quelques instants.",
    primaryButton: "Réessayer",
    primaryAction: "retry",
  },
  "guest-not-found": {
    title: "Invitation non reconnue",
    body: "Le lien que vous avez utilisé ne correspond à aucune invitation. Si vous pensez qu'il s'agit d'une erreur, n'hésitez pas à contacter Rodolphe et Vincent.",
    showContact: true,
    primaryButton: "Retour à l'accueil",
    primaryAction: "home",
  },
  "no-token": {
    title: "Rodolphe & Vincent",
    body: "Scannez le QR code de votre invitation pour accéder à votre espace personnel.",
  },
};

interface StatusPageProps {
  variant: StatusPageVariant;
  contactEmail?: string;
  onRetry?: () => void;
}

export function StatusPage({
  variant,
  contactEmail,
  onRetry,
}: StatusPageProps) {
  const navigate = useNavigate();
  const config = variants[variant];

  const handlePrimaryAction = () => {
    if (config.primaryAction === "retry") {
      onRetry ? onRetry() : window.location.reload();
    } else if (config.primaryAction === "home") {
      navigate("/", { replace: true });
    }
  };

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
          animation: `${fadeIn} 0.8s ease-out`,
          textAlign: "center",
          zIndex: 1,
          p: { xs: 3, md: 4 },
          border: "1px solid rgba(230,192,74,0.35)",
          background: "rgba(250,248,245,0.95)",
          backdropFilter: "blur(4px)",
          maxWidth: 520,
          width: "100%",
        }}
      >
        <Box sx={{ mb: 2 }}>
          <BrandMark size={48} showWordmark />
        </Box>

        <Typography
          variant="h4"
          sx={{
            color: "primary.main",
            letterSpacing: "0.04em",
            fontWeight: 500,
            mt: 1,
            fontSize:
              variant === "no-token"
                ? { xs: "1.5rem", sm: "1.75rem" }
                : { xs: "1.4rem", sm: "1.6rem" },
          }}
        >
          {config.title}
        </Typography>

        <Typography
          sx={{
            mt: 2,
            color: "text.secondary",
            fontSize: "1rem",
            lineHeight: 1.6,
          }}
        >
          {config.body}
        </Typography>

        {config.showContact && contactEmail && (
          <Typography
            component="a"
            href={`mailto:${contactEmail}`}
            sx={{
              display: "inline-block",
              mt: 2,
              color: "secondary.main",
              fontSize: "0.95rem",
              textDecoration: "underline",
              textUnderlineOffset: 4,
              "&:hover": { color: "secondary.dark" },
            }}
          >
            {contactEmail}
          </Typography>
        )}

        {config.primaryButton && (
          <Box sx={{ mt: 4 }}>
            <AppButton tone="outline" onClick={handlePrimaryAction}>
              {config.primaryButton}
            </AppButton>
          </Box>
        )}
      </Box>
    </Box>
  );
}

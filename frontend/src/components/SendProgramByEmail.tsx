import { useState, useEffect } from "react";
import { Box, TextField, Typography } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { AppButton } from "@/components/AppButton";
import { sendProgramEmail } from "@/api/client";

interface SendProgramByEmailProps {
  style?: React.CSSProperties;
  userHash: string;
  initialEmail?: string | null;
  /** Titre affiché (optionnel) */
  title?: string;
  /** Description sous le titre (optionnel) */
  description?: string;
  /** Appelé après envoi réussi (ex: invalidation des queries) */
  onSuccess?: () => void;
}

export function SendProgramByEmail({
  style,
  userHash,
  initialEmail,
  title = "Recevoir le récapitulatif par mail",
  description,
  onSuccess,
}: SendProgramByEmailProps) {
  const queryClient = useQueryClient();
  const [programEmail, setProgramEmail] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    if (initialEmail?.trim() && !programEmail) {
      setProgramEmail(initialEmail.trim());
    }
  }, [initialEmail]);

  const handleSend = async () => {
    const email = programEmail.trim();
    if (!email) {
      setEmailError("Veuillez saisir votre adresse email.");
      return;
    }
    setEmailSending(true);
    setEmailError(null);
    try {
      const result = await sendProgramEmail(userHash, email);
      if (result.success) {
        setEmailSent(true);
        queryClient.invalidateQueries({ queryKey: ["guest", userHash] });
        onSuccess?.();
      } else {
        setEmailError(result.error ?? "Erreur lors de l'envoi.");
      }
    } catch {
      setEmailError("Impossible d'envoyer l'email. Réessayez plus tard.");
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <Box
      sx={{
        mt: 3,
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "rgba(247,243,236,0.5)",
        ...style,
        textAlign: "center",
      }}
    >
      <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {description}
        </Typography>
      )}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          maxWidth: 360,
          mx: "auto",
        }}
      >
        <TextField
          fullWidth
          size="small"
          type="email"
          label="Votre adresse email"
          placeholder="exemple@email.com"
          value={programEmail}
          onChange={(e) => {
            setProgramEmail(e.target.value);
            setEmailError(null);
          }}
          disabled={emailSent}
          error={!!emailError}
          helperText={emailError}
        />
        <AppButton
          tone="outline"
          onClick={handleSend}
          disabled={emailSending || emailSent || !programEmail.trim()}
        >
          {emailSending
            ? "Envoi en cours..."
            : emailSent
              ? "Récapitulatif envoyé"
              : "Envoyer le récapitulatif"}
        </AppButton>
        {emailSent && (
          <Typography color="success.main" variant="body2">
            Le récapitulatif a été envoyé à {programEmail}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

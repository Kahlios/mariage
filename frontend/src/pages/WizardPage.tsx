import { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchGuestByHash, submitRSVP } from "@/api/client";
import { WizardStepper } from "@/components/WizardStepper";
import { RSVPForm } from "@/components/RSVPForm";
import { PracticalInfoSection } from "@/components/PracticalInfoSection";
import { FAQSection } from "@/components/FAQSection";
import { SendProgramByEmail } from "@/components/SendProgramByEmail";
import { fetchSettings } from "@/api/client";
import { PageTransition } from "@/components/PageTransition";
import { BrandLoader } from "@/components/BrandLoader";
import { BrandMark } from "@/components/BrandMark";
import { WeddingFooter } from "@/components/WeddingFooter";
import { AppButton } from "@/components/AppButton";
import saveTheDateVideoAsset from "@/assets/saveTheDate.mp4";
import fondBlue from "@/assets/fond_blue.png";
import { weddingTheme } from "@/theme";

const API_BASE = import.meta.env.VITE_API_URL || "";

export function WizardPage() {
  const { userHash } = useParams<{ userHash: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeStep, setActiveStep] = useState(0);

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

  if (!userHash) {
    return (
      <Container>
        <Typography color="error">URL invalide</Typography>
      </Container>
    );
  }

  if (isLoading) {
    return <BrandLoader label="Préparation du formulaire..." />;
  }

  if (error || !profile) {
    return (
      <Container sx={{ py: 8, textAlign: "center" }}>
        <BrandMark size={48} />
        <Typography color="error">Invitation non trouvée</Typography>
      </Container>
    );
  }

  const saveTheDateImage = settings?.saveTheDateImage;
  const saveTheDateVideo = settings?.saveTheDateVideo;
  const imageUrl = saveTheDateImage?.url
    ? `${API_BASE}${saveTheDateImage.url}`
    : "https://images.unsplash.com/photo-1519741497674-611481863552?w=800";
  const videoUrl = saveTheDateVideo?.url
    ? `${API_BASE}${saveTheDateVideo.url}`
    : saveTheDateVideoAsset;

  const handleRSVPSubmit = async (data: Parameters<typeof submitRSVP>[1]) => {
    await submitRSVP(userHash, data);
    queryClient.invalidateQueries({ queryKey: ["guest", userHash] });
    setActiveStep(2);
  };

  return (
    <PageTransition duration={0.5}>
      <Box
        className="paper-surface"
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            py: { xs: 2, md: 4 },
          }}
        >
          <Container maxWidth="md">
            <Box
              sx={{
                mb: 2.5,
                p: 1.5,
                borderRadius: 1.5,
                border: "1px solid rgba(201,162,74,0.6)",
                backgroundColor: "#162C4F",
                backgroundImage: `url(${fondBlue})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                backgroundPosition: "center",
                boxShadow: "0 14px 34px rgba(15,23,42,0.45)",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <BrandMark size={42} showWordmark />
            </Box>
            <Typography
              variant="h6"
              sx={{
                textAlign: "center",
                mb: 1,
                color: weddingTheme.palette.primary.main,
                fontWeight: 500,
              }}
            >
              Bienvenue{" "}
              <span style={{ color: weddingTheme.palette.secondary.main }}>
                {profile.name}
              </span>
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: "center", mb: 2 }}
            >
              Réponse souhaitée avant le <strong>19 juillet 2026</strong>.
            </Typography>
            <Box
              sx={{
                border: "1px solid rgba(201,162,74,0.5)",
                borderRadius: 1,
                background:
                  "linear-gradient(180deg, rgba(247,243,236,0.96) 0%, rgba(239,231,218,0.9) 100%)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                p: { xs: 2, md: 3 },
                maxHeight: {
                  xs: "calc(100vh - 140px)",
                  md: "calc(100vh - 180px)",
                },
                overflowY: "auto",
              }}
            >
              <WizardStepper
                activeStep={activeStep}
                onStepClick={(s) => setActiveStep(s)}
              />

              {activeStep === 0 && (
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" sx={{ mb: 3 }}>
                    Vidéo du Save the Date
                  </Typography>
                  {videoUrl ? (
                    <Box
                      component="video"
                      controls
                      preload="metadata"
                      src={videoUrl}
                      sx={{
                        width: "auto",
                        maxHeight: 420,
                        maxWidth: "100%",
                        objectFit: "contain",
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                        mb: 3,
                        "&:fullscreen": {
                          width: "100vw",
                          height: "100vh",
                          maxWidth: "none",
                          maxHeight: "none",
                          objectFit: "contain",
                        },
                        "&:-webkit-full-screen": {
                          width: "100vw",
                          height: "100vh",
                          maxWidth: "none",
                          maxHeight: "none",
                          objectFit: "contain",
                        },
                        "&:-moz-full-screen": {
                          width: "100vw",
                          height: "100vh",
                          maxWidth: "none",
                          maxHeight: "none",
                          objectFit: "contain",
                        },
                      }}
                    />
                  ) : (
                    <Box
                      component="img"
                      src={imageUrl}
                      alt="Save the Date"
                      sx={{
                        maxHeight: 400,
                        objectFit: "cover",
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                        mb: 3,
                      }}
                    />
                  )}
                  <Box
                    sx={{
                      display: "flex",
                      gap: 2,
                      justifyContent: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <AppButton
                      tone="primary"
                      onClick={() =>
                        window.open(videoUrl, "_blank", "noopener,noreferrer")
                      }
                    >
                      Visionner
                    </AppButton>
                    <AppButton tone="outline" onClick={() => setActiveStep(1)}>
                      Continuer
                    </AppButton>
                  </Box>
                </Box>
              )}

              {activeStep === 1 && (
                <RSVPForm
                  profile={profile}
                  onSubmit={handleRSVPSubmit}
                  onBack={() => setActiveStep(0)}
                />
              )}

              {activeStep === 2 && (
                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-start",
                      mb: 2,
                    }}
                  >
                    <AppButton
                      tone="outline"
                      size="small"
                      onClick={() => setActiveStep(1)}
                    >
                      ← Modifier mes réponses
                    </AppButton>
                  </Box>
                  <Typography
                    variant="h5"
                    sx={{
                      mb: 3,
                      textAlign: "center",
                      fontFamily: '"Cormorant Garamond", serif',
                    }}
                  >
                    Infos pratiques
                  </Typography>
                  <PracticalInfoSection
                    settings={{
                      ...settings,
                      accommodationAddresses: settings?.accommodationAddresses,
                      importantContacts: settings?.importantContacts,
                    }}
                  />
                  <Typography
                    variant="h5"
                    sx={{
                      mt: 4,
                      mb: 2,
                      textAlign: "center",
                      fontFamily: '"Cormorant Garamond", serif',
                    }}
                  >
                    Questions fréquentes
                  </Typography>
                  <FAQSection items={settings?.faq ?? []} />
                  <SendProgramByEmail
                    userHash={userHash}
                    initialEmail={profile.email}
                  />
                  <Box
                    sx={{ mt: 4, display: "flex", justifyContent: "center" }}
                  >
                    <AppButton
                      tone="primary"
                      onClick={() =>
                        navigate(`/${userHash}/accueil`, {
                          state: { scrollToTop: true },
                        })
                      }
                    >
                      Accéder au site
                    </AppButton>
                  </Box>
                </Box>
              )}
            </Box>
          </Container>
        </Box>
        <WeddingFooter weddingDate={settings?.weddingDate} />
      </Box>
    </PageTransition>
  );
}

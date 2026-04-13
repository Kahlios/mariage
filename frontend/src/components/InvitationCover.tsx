import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import { AppButton } from "@/components/AppButton";
import domaineBeyssac from "@/assets/domaine_beyssac.png";
import fond from "@/assets/fond.png";
import { BrandMark } from "./BrandMark";
import { weddingTheme } from "@/theme";
import fondBlue from "@/assets/fond_blue.png";

// Volet gauche : pivot sur la tranche gauche → s'ouvre vers la droite (centre)
// Volet droit : pivot sur la tranche droite → s'ouvre vers la gauche (centre)
const openLeftFlap = keyframes`
  from { transform: rotateY(0deg); }
  to { transform: rotateY(-120deg); }
`;

const openRightFlap = keyframes`
  from { transform: rotateY(0deg); }
  to { transform: rotateY(120deg); }
`;

// Zoom in : comme si on entrait dans la carte
const zoomIn = keyframes`
  0%, 66% { transform: scale(1); opacity: 1; }
  100% { transform: scale(var(--cover-zoom-scale, 2.5)); opacity: 0; }
`;

interface InvitationCoverProps {
  leftImageUrl?: string;
  rightImageUrl?: string;
  centerImageUrl?: string;
  directToMain?: boolean;
  /** Nom des invités (pour "Invitation addressée à …") */
  guestName?: string;
  animationConfig?: {
    flapDurationMs?: number;
    zoomDurationMs?: number;
    revealDelayMs?: number;
    zoomScale?: number;
    easing?: string;
  };
  onEnter: () => void;
}

// Image provisoire par défaut pour les volets : fond texturé commun
const DEFAULT_PLACEHOLDER = fond;

const CENTER_PLACEHOLDER = domaineBeyssac;

export function InvitationCover({
  leftImageUrl = DEFAULT_PLACEHOLDER,
  rightImageUrl = DEFAULT_PLACEHOLDER,
  centerImageUrl = CENTER_PLACEHOLDER,
  directToMain = false,
  guestName,
  animationConfig,
  onEnter,
}: InvitationCoverProps) {
  const [isOpening, setIsOpening] = useState(false);
  const flapDuration = animationConfig?.flapDurationMs ?? 1200;
  const zoomDuration = animationConfig?.zoomDurationMs ?? 1800;
  const revealDelay = animationConfig?.revealDelayMs ?? 320;
  const zoomScale = animationConfig?.zoomScale ?? 2.5;
  const easing = animationConfig?.easing ?? "cubic-bezier(0.4, 0, 0.2, 1)";
  const enterDelay = directToMain
    ? Math.max(flapDuration + revealDelay, zoomDuration)
    : flapDuration + revealDelay;

  const handleOpen = () => {
    setIsOpening(true);
    setTimeout(() => {
      onEnter();
    }, enterDelay);
  };

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 10,
        overflow: "visible",
        background: "transparent",
        pointerEvents: isOpening ? "none" : "auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        perspective: "2000px",
        width: "100vw",
        height: "100vh",
        ["--cover-zoom-scale" as string]: zoomScale,
        animation:
          directToMain && isOpening
            ? `${zoomIn} ${zoomDuration}ms ${easing} forwards`
            : "none",
      }}
    >
      {/* Bandeau BrandMark en haut, position absolue pour ne pas affecter le centrage */}
      <Box
        sx={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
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

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          width: "100%",
        }}
      >
        {guestName && (
          <Typography
            variant="h6"
            sx={{
              color: weddingTheme.palette.primary.main,
              letterSpacing: "0.04em",
              fontWeight: 500,
              marginBottom: "-0.5rem",
            }}
          >
            À l'attention de{" "}
            <span style={{ color: weddingTheme.palette.secondary.main }}>
              {guestName}
            </span>
          </Typography>
        )}
        {/* Le dépliant - carte centrée */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            maxWidth: { xs: 340, sm: 520, md: 720 },
            height: { xs: 260, sm: 360, md: 480 },
            perspective: "2000px",
            cursor: "default" /*isOpening ? "default" : "pointer"*/,
          }}
        >
          {/* Ombre portée du dépliant */}
          <Box
            sx={{
              position: "absolute",
              inset: "-20px",
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0.15) 0%, transparent 70%)",
              borderRadius: 4,
              transform: "translateZ(-30px)",
              pointerEvents: "none",
            }}
          />

          {/* Intérieur de la carte - visible quand les volets s'ouvrent */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: 1,
              borderRadius: 1,
              overflow: "hidden",
              border: "1px solid",
              borderColor: "rgba(201, 162, 39, 0.2)",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "100%",
                backgroundImage: `url(${centerImageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
          </Box>

          {/* Volet gauche - pivot sur la tranche gauche */}
          <Box
            sx={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "calc(50% + 1px)",
              height: "100%",
              transformStyle: "preserve-3d",
              transformOrigin: "left center",
              animation: isOpening
                ? `${openLeftFlap} ${flapDuration}ms ${easing} forwards`
                : "none",
              zIndex: 2,
              boxShadow: isOpening ? "-10px 0 30px rgba(0,0,0,0.2)" : "none",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "100%",
                borderRadius: "0.5rem 0 0 0.5rem",
                overflow: "hidden",
                backfaceVisibility: "hidden",
                border: "1px solid",
                borderColor: "rgba(201, 162, 39, 0.3)",
                borderRight: "none",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  backgroundImage: `url(${leftImageUrl})`,
                  backgroundSize: "200% 100%",
                  backgroundPosition: "left center",
                }}
              />
            </Box>
          </Box>

          {/* Pli central (ligne de pliure) */}
          <Box
            sx={{
              position: "absolute",
              left: "50%",
              top: 0,
              bottom: 0,
              width: { xs: "0.5px", sm: "0.75px", md: "1px" },
              transform: {
                xs: "translateX(-0.25px)",
                sm: "translateX(-0.375px)",
                md: "translateX(-0.5px)",
              },
              background:
                "linear-gradient(180deg, transparent, rgba(201,162,39,0.4), transparent)",
              zIndex: 3,
              pointerEvents: "none",
              opacity: isOpening ? 0 : 1,
              transition: "opacity 400ms ease",
            }}
          />

          {/* Volet droit - pivot sur la tranche droite */}
          <Box
            sx={{
              position: "absolute",
              right: 0,
              top: 0,
              width: "50%",
              height: "100%",
              transformStyle: "preserve-3d",
              transformOrigin: "right center",
              animation: isOpening
                ? `${openRightFlap} ${flapDuration}ms ${easing} forwards`
                : "none",
              zIndex: 2,
              boxShadow: isOpening ? "10px 0 30px rgba(0,0,0,0.2)" : "none",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "100%",
                borderRadius: "0 0.5rem 0.5rem 0",
                overflow: "hidden",
                backfaceVisibility: "hidden",
                border: "1px solid",
                borderColor: "rgba(201, 162, 39, 0.3)",
                borderLeft: "none",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  backgroundImage: `url(${rightImageUrl})`,
                  backgroundSize: "200% 100%",
                  backgroundPosition: "right center",
                }}
              />
            </Box>
          </Box>

          {/* Monogramme R & V au centre de la face avant */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: isOpening ? 0 : 1,
              transition: "opacity 400ms ease",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 1.5,
                px: { xs: 2, md: 3 },
                zIndex: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Box
                  sx={{ width: 60, height: 1, bgcolor: "rgba(201,162,74,0.7)" }}
                />
                <Typography
                  component="span"
                  sx={{
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: { xs: "4rem", sm: "4rem", md: "8rem" },
                    fontWeight: 500,
                    letterSpacing: "0.12em",
                    color: "#1D3763",
                  }}
                >
                  R
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: { xs: "3rem", sm: "2rem", md: "6rem" },
                    fontWeight: 500,
                    color: "#C9A24A",
                  }}
                >
                  &
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: { xs: "4rem", sm: "4rem", md: "8rem" },
                    fontWeight: 500,
                    letterSpacing: "0.12em",
                    color: "#1D3763",
                  }}
                >
                  V
                </Typography>
                <Box
                  sx={{ width: 60, height: 1, bgcolor: "rgba(201,162,74,0.7)" }}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Texte et bouton centrés sous la carte */}
        <AppButton
          tone="outline"
          size="large"
          onClick={(e) => {
            e.stopPropagation();
            handleOpen();
          }}
          sx={{
            fontFamily: '"Cormorant Garamond", serif',
            borderColor: "primary.main",
            color: "primary.main",
            "&:hover": {
              borderColor: "primary.dark",
              color: "primary.dark",
            },
          }}
        >
          Ouvrir l'invitation
        </AppButton>
      </Box>
    </Box>
  );
}

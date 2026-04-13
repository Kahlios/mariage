import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  Link as MuiLink,
  Stack,
  useMediaQuery,
  IconButton,
  Typography,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import {
  IoHomeOutline,
  IoCalendarOutline,
  IoVideocamOutline,
  IoLocationOutline,
  IoImagesOutline,
  IoPeopleOutline,
  IoInformationCircleOutline,
  IoHelpCircleOutline,
  IoCheckmarkCircleOutline,
} from "react-icons/io5";
import { AppButton } from "@/components/AppButton";
import { BrandMark } from "@/components/BrandMark";
import fondBlue from "@/assets/fond_blue.png";
import { weddingTheme } from "@/theme";
import type { GuestProfile } from "@/api/client";

const ITEMS = [
  { id: "accueil", label: "Accueil", Icon: IoHomeOutline },
  { id: "jour-j", label: "Le grand jour", Icon: IoCalendarOutline },
  { id: "annonce", label: "Notre annonce", Icon: IoVideocamOutline },
  { id: "lieu", label: "Le lieu", Icon: IoLocationOutline },
  { id: "galerie", label: "Galerie", Icon: IoImagesOutline },
  { id: "equipe", label: "Équipe", Icon: IoPeopleOutline },
  { id: "infos", label: "Infos pratiques", Icon: IoInformationCircleOutline },
  { id: "faq", label: "FAQ", Icon: IoHelpCircleOutline },
  {
    id: "rsvp",
    label: "RSVP",
    Icon: IoCheckmarkCircleOutline,
    scrollId: "rsvp-final",
  },
];

export function StickyNav({
  profile,
  userHash,
  onRsvpClick,
  onNavigateToSection,
}: {
  profile: GuestProfile;
  userHash: string;
  onRsvpClick: () => void;
  onNavigateToSection?: (id: string) => void;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 900px)");
  const navigate = useNavigate();
  const location = useLocation();
  const isOnAccueil = location.pathname.endsWith("/accueil");
  const isOnGalerie = location.pathname.endsWith("/galerie");

  const scrollTo = (item: (typeof ITEMS)[0]): void => {
    const targetId = item.scrollId ?? item.id;
    if (item.id === "rsvp") {
      if (isOnAccueil) {
        onRsvpClick();
      } else if (onNavigateToSection) {
        onNavigateToSection(targetId);
      }
    } else if (item.id === "galerie") {
      if (!isOnGalerie && userHash) {
        navigate(`/${userHash}/galerie`);
      }
    } else if (isOnAccueil) {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (onNavigateToSection) {
      onNavigateToSection(targetId);
    }
    setIsMenuOpen(false);
  };

  const goToGalerie = () => {
    if (userHash && !isOnGalerie) navigate(`/${userHash}/galerie`);
    setIsMenuOpen(false);
  };

  const goToInfos = () => {
    if (isOnAccueil) {
      document
        .getElementById("infos")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (onNavigateToSection) {
      onNavigateToSection("infos");
    }
    setIsMenuOpen(false);
  };

  const handleLogoClick = () => {
    if (isOnGalerie && userHash) {
      navigate(`/${userHash}/accueil`, { state: { scrollToTop: true } });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <Box
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        padding: 0,
        paddingTop: 0,
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        width: "100%",
        alignItems: "center",
      }}
    >
      <Box
        sx={{
          width: "100%",
          mx: "auto",
          mb: 0.6,
          backgroundColor: "#162C4F",
          backgroundImage: `url(${fondBlue})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderBottom: "1px solid rgba(201,162,74,0.7)",
          boxShadow: "0 14px 34px rgba(3,7,18,0.55)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 1,
          borderBottomRightRadius: "1rem",
          borderBottomLeftRadius: "1rem",
        }}
      >
        {isMobile ? (
          <Box
            sx={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                component="button"
                onClick={handleLogoClick}
                sx={{
                  border: 0,
                  background: "transparent",
                  cursor: "pointer",
                  p: 0.5,
                  display: "flex",
                  alignItems: "center",
                  transition:
                    "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                  "@media (hover: hover)": {
                    "&:hover": { transform: "scale(1.12)" },
                  },
                }}
              >
                <BrandMark size={32} />
              </Box>
              <Typography
                sx={{
                  color: "white",
                  fontFamily: '"Cormorant Garamond", serif',
                  animation: "fadeSlideIn 0.6s ease forwards",
                  "@keyframes fadeSlideIn": {
                    from: { opacity: 0, transform: "translateY(-6px)" },
                    to: { opacity: 1, transform: "translateY(0)" },
                  },
                }}
              >
                Bienvenue{" "}
                <span
                  style={{
                    color: weddingTheme.palette.secondary.main,
                    textWrapMode: "nowrap",
                  }}
                >
                  {profile?.name}
                </span>
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <IconButton
                aria-label="Infos pratiques"
                onClick={goToInfos}
                sx={{
                  color: weddingTheme.palette.primary.contrastText,
                  borderRadius: 1,
                  //border: "1px solid rgba(201,162,74,0.7)",
                  //backgroundColor: "rgba(15,23,42,0.4)",
                  p: 0.75,
                }}
              >
                <IoInformationCircleOutline size={22} />
              </IconButton>
              <IconButton
                aria-label="Galerie"
                onClick={goToGalerie}
                sx={{
                  color: weddingTheme.palette.primary.contrastText,
                  borderRadius: 1,
                  //border: "1px solid rgba(201,162,74,0.7)",
                  //backgroundColor: "rgba(15,23,42,0.4)",
                  p: 0.75,
                }}
              >
                <IoImagesOutline size={20} />
              </IconButton>
              <IconButton
                aria-label="Ouvrir le menu"
                onClick={() => setIsMenuOpen(true)}
                sx={{
                  color: weddingTheme.palette.secondary.main,
                  borderRadius: 1,
                  border: "1px solid rgba(201,162,74,0.7)",
                  backgroundColor: "rgba(15,23,42,0.4)",
                }}
              >
                <MenuRoundedIcon />
              </IconButton>
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2.5,
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 1,
                background: (theme) =>
                  `linear-gradient(90deg, transparent, ${theme.palette.secondary.main}, transparent)`,
              }}
            />
            <BrandMark size={40} />
            <Box
              sx={{
                width: 80,
                height: 1,
                background: (theme) =>
                  `linear-gradient(90deg, transparent, ${theme.palette.secondary.main}, transparent)`,
              }}
            />
          </Box>
        )}
      </Box>

      {!isMobile && (
        <Box
          sx={{
            position: "relative",
            maxWidth: 1200,
            mx: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "3rem",
            px: { xs: 1.2, md: 2 },
            py: { xs: 0.7, md: 0.9 },
            minHeight: { xs: 56, md: 72 },
            width: "100%",
            marginTop: "-1rem",
            "&::after": {
              content: '""',
              position: "absolute",
              left: 18,
              right: 18,
              bottom: 6,
              height: "1px",
              background:
                "linear-gradient(90deg, transparent, rgba(201,162,74,0.5), transparent)",
              pointerEvents: "none",
            },
          }}
        >
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: "3rem",
              justifyContent: "center",
              flex: 1,
              marginLeft: "-6rem",
            }}
          >
            {ITEMS.map((item) => {
              return (
                <MuiLink
                  key={item.id}
                  component="button"
                  onClick={() => scrollTo(item)}
                  underline="none"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    textTransform: "uppercase",
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    color: "primary.main",
                    fontSize: "0.88rem",
                    fontWeight: 500,
                    letterSpacing: "0.04em",
                    transition: "all 160ms ease",
                    "&:hover": {
                      color: "secondary.dark",
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  {item.label}
                </MuiLink>
              );
            })}
          </Box>
        </Box>
      )}

      <Drawer
        anchor="right"
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        PaperProps={{
          sx: {
            width: "min(88vw, 320px)",
            p: 2,
            background:
              "linear-gradient(180deg, rgba(247,243,236,0.98) 0%, rgba(239,231,218,0.94) 100%)",
            borderLeft: "1px solid rgba(201,162,74,0.5)",
          },
        }}
      >
        <Stack spacing={1.2}>
          <Box
            component="button"
            onClick={handleLogoClick}
            sx={{
              alignSelf: "flex-start",
              border: 0,
              background: "transparent",
              cursor: "pointer",
              p: 0.5,
              display: "flex",
              alignItems: "center",
              transition: "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              "@media (hover: hover)": {
                "&:hover": { transform: "scale(1.08)" },
              },
            }}
          >
            <BrandMark size={32} showWordmark />
          </Box>
          {ITEMS.map((item) => {
            const Icon = item.Icon;
            return (
              <AppButton
                key={item.id}
                tone="soft"
                sx={{
                  textTransform: "uppercase",
                  justifyContent: "flex-start",
                }}
                onClick={() => scrollTo(item)}
                startIcon={<Icon size={20} style={{ flexShrink: 0 }} />}
              >
                {item.label}
              </AppButton>
            );
          })}
        </Stack>
      </Drawer>
    </Box>
  );
}

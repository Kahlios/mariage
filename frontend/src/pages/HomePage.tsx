import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
  useOutletContext,
  useLocation,
} from "react-router-dom";
import { keyframes } from "@emotion/react";
import { alpha, Box, Container, Grid, Typography } from "@mui/material";
import SaveTheDatePreview from "@/components/SaveTheDatePreview";
import { TimelineSection } from "@/components/TimelineSection";
import { PageTransition } from "@/components/PageTransition";
import { AppButton } from "@/components/AppButton";
import { PaperCard } from "@/components/PaperCard";
import { SectionTitle } from "@/components/SectionTitle";
import fondHero from "@/assets/fond_v4.png";
import domaineBeyssac from "@/assets/domaine_beyssac2_transparent.png";
import saveTheDateVideoAsset from "@/assets/saveTheDate.mp4";
import type { GuestProfile } from "@/api/client";
import { PracticalInfoSection } from "@/components/PracticalInfoSection";
import { FAQSection } from "@/components/FAQSection";
import { SendProgramByEmail } from "@/components/SendProgramByEmail";
import { TeamSection } from "@/components/TeamSection";
import { RSVPReadOnly } from "@/components/RSVPReadOnly";
import { BackToTop } from "@/components/BackToTop";
import { StickyNav } from "@/components/StickyNav";
import { WeddingFooter } from "@/components/WeddingFooter";
import { AnimateOnScroll } from "@/components/AnimateOnScroll";
import { weddingTheme } from "@/theme";

const API_BASE = import.meta.env.VITE_API_URL || "";

const heroFadeUp = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
`;

interface GuestContext {
  profile: GuestProfile;
  settings?: {
    welcomeMessage?: string;
    welcomeImage?: { url?: string };
    coupleNames?: string;
    weddingDate?: string;
    weddingVenue?: string;
    saveTheDateImage?: { url?: string };
    saveTheDateVideo?: { url?: string };
    weddingProgram?: { url?: string };
    timeline?: {
      day?: string;
      date?: string;
      time?: string;
      visibilityTarget?: "all" | "friday" | "potos_toulouse" | "others";
      visibilityTargets?: ("all" | "friday" | "potos_toulouse" | "others")[];
      title: string;
      description?: string;
    }[];
    teamMembers?: {
      name: string;
      role?: string;
      photo?: { url?: string };
      phone?: string;
      email?: string;
    }[];
    accommodationAddresses?: string;
    importantContacts?: string;
    faq?: { id?: string; question: string; answer: string }[];
  };
  userHash: string;
}

const HERO_BG_OPACITY_MIN = 0.5;
const HERO_BG_OPACITY_MAX = 1;

export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userHash } = useParams<{ userHash: string }>();
  const { profile, settings } = useOutletContext<GuestContext>();
  const [heroBgOpacity, setHeroBgOpacity] = useState(HERO_BG_OPACITY_MAX);

  useEffect(() => {
    if (!profile.rsvpCompleted) {
      navigate(`/${userHash}/wizard`, { replace: true });
    }
  }, [profile.rsvpCompleted, userHash, navigate]);

  useEffect(() => {
    const state = location.state as { scrollToTop?: boolean } | null;
    if (state?.scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      navigate(location.pathname, { replace: true, state: {} });
      return;
    }
    const hash = location.hash.slice(1);
    if (hash) {
      const el = document.getElementById(hash);
      if (el) {
        setTimeout(
          () => el.scrollIntoView({ behavior: "smooth", block: "start" }),
          150,
        );
      }
    }
  }, [location.hash, location.state, location.pathname, navigate]);

  useEffect(() => {
    const updateOpacity = () => {
      const y = window.scrollY;
      const fadeDistance = Math.max(100, window.innerHeight * 0.1);
      const t = Math.min(1, y / fadeDistance);
      const op =
        HERO_BG_OPACITY_MAX - t * (HERO_BG_OPACITY_MAX - HERO_BG_OPACITY_MIN);
      setHeroBgOpacity(op);
    };
    updateOpacity();
    window.addEventListener("scroll", updateOpacity, { passive: true });
    window.addEventListener("resize", updateOpacity, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateOpacity);
      window.removeEventListener("resize", updateOpacity);
    };
  }, []);

  if (!profile.rsvpCompleted) {
    return null;
  }

  const saturdayPresent = profile.participants?.some(
    (p) => p.attendance === true,
  );
  const hasFridayOption = profile.askFridayPresence === true;
  const hasBrunchPresence =
    profile.participants?.some((p) => p.brunchPresence === true) ?? false;
  const isPotosToulouse = profile.isPotosToulouse === true;

  const rawTimeline = settings?.timeline || [];
  const effectiveTimeline = rawTimeline.length
    ? rawTimeline
        .filter((item) => {
          const targets = item.visibilityTargets ?? [
            item.visibilityTarget ?? "all",
          ];
          const matchesTarget = targets.some(
            (target) =>
              target === "all" ||
              (target === "friday" && hasFridayOption) ||
              (target === "potos_toulouse" && isPotosToulouse) ||
              (target === "others" && !hasFridayOption && !isPotosToulouse),
          );
          if (!matchesTarget) return false;

          const d = (item.day || "").toLowerCase();
          if (d.includes("vendredi")) return hasFridayOption;
          if (d.includes("samedi")) return saturdayPresent;
          if (d.includes("dimanche")) return hasBrunchPresence;
          return true;
        })
        .map((item) => ({
          day: item.day ?? "",
          time: item.time ?? "",
          title: item.title ?? "",
          description: item.description,
          visibilityTargets: item.visibilityTargets ?? [
            item.visibilityTarget ?? "all",
          ],
        }))
    : [
        ...(hasFridayOption
          ? [
              {
                time: "Vendredi · 17h30",
                day: "Vendredi",
                title: "Arrivée au domaine",
                description: "Accueil au Domaine du Beyssac et installation.",
              },
              {
                time: "Vendredi · 19h30",
                day: "Vendredi",
                title: "Dîner au domaine",
                description:
                  "Dîner convivial avec les invités présents la veille.",
              },
            ]
          : []),
        {
          time: "Samedi · 16h00",
          day: "Samedi",
          title: "Cérémonie",
          description: "Cérémonie au Domaine du Beyssac.",
        },
        {
          time: "Samedi · 17h15",
          day: "Samedi",
          title: "Vin d'honneur",
          description: "Cocktail et photos dans le parc.",
        },
        {
          time: "Samedi · 19h45",
          day: "Samedi",
          title: "Dîner & soirée",
          description: "Dîner, animations et soirée dansante.",
        },
        ...(hasBrunchPresence
          ? [
              {
                time: "Dimanche · 11h00",
                day: "Dimanche",
                title: "Brunch",
                description: "Brunch de lendemain au domaine.",
              },
            ]
          : []),
      ];

  const toMediaUrl = (url?: string) => {
    if (!url) return undefined;
    return url.startsWith("http") ? url : `${API_BASE}${url}`;
  };

  const saveTheDateVideoUrl =
    toMediaUrl(settings?.saveTheDateVideo?.url) || saveTheDateVideoAsset;
  const venueImageUrl = toMediaUrl(settings?.welcomeImage?.url);

  const sectionSx = {
    maxWidth: 1100,
    mx: "auto",
    p: { xs: 2.2, sm: 2.8, md: 3.8 },
    borderRadius: 1,
    backdropFilter: "blur(3px)",
    transition: "transform 240ms ease, box-shadow 240ms ease",
    "@media (hover: hover)": {
      "&:hover": {
        transform: "translateY(-2px)",
        boxShadow: "0 14px 34px rgba(0,0,0,0.1)",
      },
    },
  };

  return (
    <PageTransition duration={0.5}>
      <Box
        className="paper-surface"
        sx={{
          minHeight: "100vh",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box />
        <Box
          component="img"
          src={fondHero}
          alt="Le lieu de réception"
          sx={{
            position: "fixed",
            inset: 0,
            height: "100vh",
            width: "100%",
            marginTop: { sm: "4rem", md: 0 },
            opacity: heroBgOpacity,
            objectFit: "cover",
            transition: "opacity 0.25s ease-out",
            pointerEvents: "none",
          }}
        />
        <StickyNav
          profile={profile}
          userHash={userHash!}
          onRsvpClick={() =>
            document
              .getElementById("rsvp-final")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        />

        <Container
          maxWidth="lg"
          sx={{
            flex: 1,
            px: { xs: 2, md: 3 },
            pb: { xs: 6, md: 10 },
            position: "relative",
            zIndex: 1,
          }}
        >
          <AnimateOnScroll variant="fadeIn" duration={0.5} threshold={0.05}>
            <Box
              sx={{
                minHeight: { xs: "82vh", md: "92vh" },
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                padding: 0,
                position: "relative",
                overflow: "hidden",
                marginTop: "1rem",
                height: "calc(100vh - 6rem)",
                justifyContent: "space-between",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    mt: 1.4,
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: { xs: "2.8rem", md: "4.4rem" },
                    color: "#1D3763",
                    fontWeight: 600,
                    opacity: 0,
                    animation: `${heroFadeUp} 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`,
                    animationDelay: "0.15s",
                    lineHeight: { xs: "2rem", md: "auto" },
                    display: { xs: "block", md: "flex" },
                    gap: "1rem",
                  }}
                >
                  Rodolphe
                  <Box
                    component="span"
                    sx={{
                      color: weddingTheme.palette.secondary.main,
                      fontSize: { xs: "7rem", md: "4.4rem" },
                      zIndex: -1,
                      display: "block",
                      position: "relative",
                      marginBottom: { xs: "-0.5rem", md: "0rem" },
                      marginTop: { xs: "0.5rem", md: "0rem" },
                      opacity: { xs: 0.6, md: 1 },
                    }}
                  >
                    &amp;
                  </Box>
                  Vincent
                </Box>

                <Box
                  sx={{
                    display: "inline-block",
                    mt: 1.6,
                    px: { xs: 1.8, md: 2.4 },
                    py: 1,
                    borderRadius: 1.5,
                    backgroundColor: "rgba(247,243,236,0.92)",
                    border: "1px solid rgba(201,162,74,0.45)",
                    boxShadow: "0 10px 24px rgba(15,23,42,0.18)",
                    opacity: 0,
                    animation: `${heroFadeUp} 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`,
                    animationDelay: "0.35s",
                  }}
                >
                  <Typography
                    sx={{
                      color: "#1D3763",
                      fontSize: { xs: "1.2rem", md: "1.8rem" },
                      fontFamily: '"Cormorant Garamond", serif',
                      fontWeight: 500,
                    }}
                  >
                    {settings?.weddingVenue || "Au Domaine du Beyssac"}
                  </Typography>
                  <Typography
                    sx={{
                      color: "#2B3550",
                      mt: 0.2,
                      fontSize: { xs: "1rem", md: "1.3rem" },
                      fontFamily: '"Cormorant Garamond", serif',
                      fontWeight: 500,
                    }}
                  >
                    Le{" "}
                    <span
                      style={{ color: weddingTheme.palette.secondary.main }}
                    >
                      19
                    </span>{" "}
                    septembre 2026
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  mt: 3.5,
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1.5,
                  opacity: 0,
                  animation: `${heroFadeUp} 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`,
                  animationDelay: "0.55s",
                }}
              >
                {/*<AppButton
                tone="primary"
                onClick={() => navigate(`/${userHash}/wizard`)}
              >
                Confirmer ma présence
              </AppButton>
              */}
                <AppButton
                  sx={{
                    marginBottom: "3rem",
                    fontFamily: '"Cormorant Garamond", serif',
                    fontWeight: 500,
                    fontSize: { xs: "1.2rem", md: "1.8rem" },
                    color: "#1D3763",
                  }}
                  tone="outline"
                  onClick={() =>
                    document
                      .getElementById("jour-j")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Découvrir le programme
                </AppButton>
              </Box>
            </Box>
          </AnimateOnScroll>
          {/* HERO */}
          {/*<Box
            id="accueil"
            sx={{
              scrollMarginTop: { xs: 100, md: 135 },
              minHeight: { xs: "82vh", md: "92vh" },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              py: { xs: 8, md: 14 },
              position: "relative",
              overflow: "hidden",
            }}
          >
            <PaperCard sx={{ ...sectionSx, height: "100%" }}>
              <Typography
                sx={{
                  mt: 0.5,
                  color: "#2B3550",
                  fontSize: { xs: "0.9rem", md: "0.95rem" },
                  maxWidth: 560,
                  mx: "auto",
                  lineHeight: 1.6,
                  fontWeight: 500,
                }}
              >
                Bienvenue {profile.name?.split(" ")[0] || profile.name}
              </Typography>
              <Typography
                sx={{
                  mt: 1.4,
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: { xs: "2.8rem", md: "4.4rem" },
                  color: "#1D3763",
                  lineHeight: 1.05,
                  fontWeight: 600,
                }}
              >
                Rodolphe &amp; Vincent
              </Typography>
              <Typography
                sx={{
                  color: "#1D3763",
                  mt: 1.4,
                  fontSize: { xs: "1.2rem", md: "1.8rem" },
                  fontFamily: '"Cormorant Garamond", serif',
                  fontWeight: 500,
                }}
              >
                {settings?.weddingVenue || "Au Domaine du Beyssac"}
              </Typography>
              <Typography
                sx={{
                  color: "#2B3550",
                  mt: 0.3,
                  fontSize: { xs: "1rem", md: "1.3rem" },
                  fontFamily: '"Cormorant Garamond", serif',
                  fontWeight: 500,
                }}
              >
                {settings?.weddingDate || "19 septembre 2026"}
              </Typography>
              <Box
                sx={{
                  mt: 3.5,
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1.5,
                }}
              >
                <AppButton
                  tone="primary"
                  onClick={() => navigate(`/${userHash}/wizard`)}
                >
                  Confirmer ma présence
                </AppButton>
                <AppButton
                  tone="outline"
                  onClick={() =>
                    document
                      .getElementById("jour-j")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Découvrir le programme
                </AppButton>
              </Box>
            </PaperCard>
          </Box>*/}

          {/* LE GRAND JOUR */}
          <AnimateOnScroll variant="fadeUp" duration={0.7}>
            <Box
              id="jour-j"
              sx={{
                py: { xs: 6, md: 11 },
              }}
            >
              <SectionTitle title="Le grand jour" align="center" />
              <Grid container spacing={"1rem"} sx={{ marginTop: "1rem" }}>
                <Grid size={{ xs: 12, md: 12 }}>
                  <PaperCard color="blue" sx={{ ...sectionSx, height: "100%" }}>
                    <Typography
                      variant="h5"
                      sx={{
                        textTransform: "uppercase",
                        fontFamily: '"Cormorant Garamond", serif',
                        color: weddingTheme.palette.background.default,
                        mb: 1.5,
                      }}
                    >
                      Mot d&apos;accueil
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        color: weddingTheme.palette.contrastTexts.paleGold,
                        lineHeight: 1.7,
                        whiteSpace: "pre-line",
                      }}
                    >
                      {settings?.welcomeMessage ||
                        "Après plus de 11 ans à deux, il était temps d’officialiser tout ça. Nous serions très heureux de vous avoir à nos côtés pour célébrer notre mariage."}
                    </Typography>
                  </PaperCard>
                </Grid>
                <Grid size={{ xs: 12, md: 12 }}>
                  <PaperCard color="blue" sx={{ ...sectionSx, height: "100%" }}>
                    <Typography
                      variant="h5"
                      sx={{
                        textTransform: "uppercase",
                        fontFamily: '"Cormorant Garamond", serif',

                        color: weddingTheme.palette.primary.contrastText,
                        mb: 1.5,
                      }}
                    >
                      Le déroulé du weekend
                    </Typography>
                    <Box sx={{ mb: 2.5 }}>
                      <Typography
                        variant="h6"
                        sx={{
                          mt: 0.5,
                          color: weddingTheme.palette.contrastTexts.paleGold,
                        }}
                      >
                        {isPotosToulouse ? (
                          <>
                            Nous vous attendons au Domaine du Beyssac dès le
                            samedi matin (horaire d’arrivée libre).
                            <br />
                            Idéalement, nous aimerions vous avoir avec nous pour
                            le déjeuner du samedi afin de commencer ce week-end
                            tous ensemble.
                            <br />
                            Nous partagerons ensuite le reste de la journée du
                            samedi ainsi que le dimanche, avant un départ en fin
                            d’après-midi.
                          </>
                        ) : hasFridayOption ? (
                          <>
                            Nous avons envie de profiter au maximum de ce
                            week-end avec vous.
                            <br />
                            Vous êtes donc attendus au Domaine du Beyssac dès le
                            vendredi après-midi (horaire d’arrivée libre).
                            <br />
                            Nous passerons ensuite ensemble les journées du
                            samedi et du dimanche, avant un départ en fin
                            d’après-midi le dimanche.
                          </>
                        ) : (
                          <>
                            Nous vous donnons rendez-vous au Domaine du Beyssac
                            à 15h30 pour la cérémonie laïque.
                            <br />
                            Nous passerons ensuite ensemble l’après-midi et la
                            soirée du samedi, ainsi que la journée du dimanche.
                            <br />
                            Le départ pourra se faire en fin d’après-midi le
                            dimanche.
                          </>
                        )}
                      </Typography>
                    </Box>

                    <TimelineSection items={effectiveTimeline} />
                  </PaperCard>
                </Grid>
                {/*<Grid size={{ xs: 12, md: 4 }}>
                <PaperCard
                  sx={{
                    ...sectionSx,
                    height: "100%",
                    textAlign: "left",
                    backgroundImage: `url(${fondGold})`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: '"Cormorant Garamond", serif',
                      fontSize: "1.6rem",
                      color: "#1D3763",
                      mb: 1.5,
                    }}
                  >
                    RSVP rapide
                  </Typography>
                  <Typography sx={{ color: "#2D4A78", mb: 2 }}>
                    Merci de confirmer votre présence avant le 19 juillet 2026.
                  </Typography>
                  <AppButton
                    tone="primary"
                    onClick={() => navigate(`/${userHash}/wizard`)}
                  >
                    Répondre à l&apos;invitation
                  </AppButton>
                </PaperCard>
              </Grid>*/}
              </Grid>
            </Box>
          </AnimateOnScroll>

          {/* SAVE THE DATE */}
          <AnimateOnScroll variant="fadeUp" duration={0.7} delay={0.1}>
            <Box
              id="annonce"
              sx={{
                py: { xs: 6, md: 11 },
              }}
            >
              <PaperCard sx={{ ...sectionSx, textAlign: "center" }}>
                <SectionTitle
                  label="Save the date"
                  title="Notre annonce"
                  align="center"
                />
                <Typography sx={{ color: "#667089", mb: 3 }}>
                  Une vidéo pensée comme un carton d&apos;invitation.
                </Typography>
                <SaveTheDatePreview
                  videoUrl={saveTheDateVideoUrl}
                  onOpenVideo={() => {
                    if (saveTheDateVideoUrl) {
                      window.open(
                        saveTheDateVideoUrl,
                        "_blank",
                        "noopener,noreferrer",
                      );
                    } else {
                      navigate(`/${userHash}/wizard`);
                    }
                  }}
                />
              </PaperCard>
            </Box>
          </AnimateOnScroll>

          {/* LE LIEU */}
          <AnimateOnScroll variant="fadeUp" duration={0.7} delay={0.05}>
            <Box
              id="lieu"
              sx={{
                py: { xs: 6, md: 11 },
              }}
            >
              <Grid
                container
                spacing={3}
                alignItems="center"
                sx={{ alignItems: "stretch" }}
              >
                <Grid size={{ xs: 12, md: 6 }}>
                  <PaperCard sx={{ ...sectionSx, p: 1.5 }} color="beige">
                    <Box
                      sx={{
                        overflow: "hidden",
                        borderRadius: 0.5,
                        "& > img": {
                          transition:
                            "transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                          "@media (hover: hover)": {
                            "&:hover": { transform: "scale(1.05)" },
                          },
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={venueImageUrl || domaineBeyssac}
                        alt="Le lieu de réception"
                        sx={{
                          width: "100%",
                          height: { xs: 230, md: 360 },
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    </Box>
                  </PaperCard>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <PaperCard
                    sx={{ ...sectionSx, height: "100%" }}
                    color="beige"
                  >
                    <SectionTitle title="Le Domaine du Beyssac" />
                    <Typography sx={{ color: "#667089", lineHeight: 1.75 }}>
                      Le Domaine du Beyssac est une ancienne abbaye bénédictine
                      du Xe siècle, nichée dans un cadre naturel exceptionnel.
                      Entre pierres chargées d’histoire, grands espaces et
                      jardins ouverts sur les Pyrénées, le lieu dégage une
                      atmosphère unique, à la fois paisible et chaleureuse.
                      <br />
                      Le domaine comprend également une métairie du XVIIe
                      siècle, qui abrite notamment des gîtes de charme où
                      certains d’entre vous séjourneront pendant le week-end.
                      <br />
                      Pour nous, le choix a été une évidence : dès notre
                      première visite, nous nous y sommes sentis immédiatement
                      bien… au point de ne plus avoir envie d’en partir.
                      <br />
                      C’est donc tout naturellement que nous avons choisi ce
                      lieu pour célébrer ce week-end avec vous, et nous avons
                      hâte de vous le faire découvrir.
                    </Typography>
                  </PaperCard>
                </Grid>
              </Grid>
            </Box>
          </AnimateOnScroll>

          {/* ÉQUIPE */}
          {settings?.teamMembers && settings.teamMembers.length > 0 && (
            <AnimateOnScroll variant="fadeUp" duration={0.7} delay={0.05}>
              <TeamSection members={settings.teamMembers} />
            </AnimateOnScroll>
          )}

          {/* INFOS */}
          <AnimateOnScroll variant="fadeUp" duration={0.7} delay={0.05}>
            <Box
              id="infos"
              sx={{
                py: { xs: 6, md: 11 },
              }}
            >
              <SectionTitle title="Infos pratiques" align="center" />
              <PracticalInfoSection
                settings={{
                  ...settings,
                  accommodationAddresses: settings?.accommodationAddresses,
                  importantContacts: settings?.importantContacts,
                }}
              />
              {userHash && (
                <Box sx={{ maxWidth: 980, mx: "auto", mt: 3 }}>
                  <SendProgramByEmail
                    style={{
                      backgroundColor: alpha(
                        weddingTheme.palette.primary.contrastText,
                        0.8,
                      ),
                    }}
                    userHash={userHash}
                    initialEmail={profile.email}
                    description=""
                  />
                </Box>
              )}
            </Box>
          </AnimateOnScroll>

          {/* FAQ */}
          <AnimateOnScroll variant="fadeUp" duration={0.7} delay={0.05}>
            <Box
              id="faq"
              sx={{
                py: { xs: 6, md: 11 },
              }}
            >
              <SectionTitle title="Questions fréquentes" align="center" />
              <FAQSection items={settings?.faq ?? []} />
            </Box>
          </AnimateOnScroll>

          {/* RSVP FINAL */}
          <AnimateOnScroll variant="fadeUp" duration={0.7} delay={0.05}>
            <Box
              id="rsvp-final"
              sx={{
                py: { xs: 6, md: 11 },
              }}
            >
              <PaperCard
                innerBorderColor={weddingTheme.palette.secondary.main}
                color="blue"
                sx={{ ...sectionSx, textAlign: "center" }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    textTransform: "uppercase",
                    fontFamily: '"Cormorant Garamond", serif',

                    mb: 2,
                    color: weddingTheme.palette.primary.contrastText,
                  }}
                >
                  Vos réponses à l&apos;invitation
                </Typography>
                <Box
                  sx={{
                    mt: 1,
                    textAlign: "left",
                  }}
                >
                  <RSVPReadOnly displayTitle={false} profile={profile} />
                </Box>
              </PaperCard>
            </Box>
          </AnimateOnScroll>
        </Container>
        <WeddingFooter weddingDate={settings?.weddingDate} />
        <BackToTop />
      </Box>
    </PageTransition>
  );
}

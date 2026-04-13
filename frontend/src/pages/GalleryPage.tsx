import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import { Box, Container } from "@mui/material";
import { PageTransition } from "@/components/PageTransition";
import { PaperCard } from "@/components/PaperCard";
import { SectionTitle } from "@/components/SectionTitle";
import { PhotoGallery } from "@/components/PhotoGallery";
import { PhotoUploader } from "@/components/PhotoUploader";
import { StickyNav } from "@/components/StickyNav";
import { WeddingFooter } from "@/components/WeddingFooter";
import { AnimateOnScroll } from "@/components/AnimateOnScroll";
import { BackToTop } from "@/components/BackToTop";
import fondHero from "@/assets/fond_v4.png";
import type { GuestProfile } from "@/api/client";

interface GuestContext {
  profile: GuestProfile;
  settings?: { weddingDate?: string };
  userHash: string;
}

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

export function GalleryPage() {
  const navigate = useNavigate();
  const { userHash } = useParams<{ userHash: string }>();
  const { profile, settings } = useOutletContext<GuestContext>();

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
        <Box
          component="img"
          src={fondHero}
          alt=""
          sx={{
            position: "fixed",
            inset: 0,
            height: "100vh",
            width: "100%",
            marginTop: { sm: "4rem", md: 0 },
            opacity: 0.9,
            objectFit: "cover",
          }}
        />
        <StickyNav
          profile={profile}
          userHash={userHash!}
          onRsvpClick={() => navigate(`/${userHash}/accueil#rsvp-final`)}
          onNavigateToSection={(id) => navigate(`/${userHash}/accueil#${id}`)}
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
          <AnimateOnScroll variant="fadeUp" duration={0.7}>
          <Box
            id="galerie"
            sx={{ py: { xs: 6, md: 11 }, scrollMarginTop: { xs: 100, md: 135 } }}
          >
            <PaperCard sx={{ ...sectionSx, textAlign: "center" }} color="beige">
              <SectionTitle
                label="Souvenirs"
                title="Galerie photos"
                align="center"
              />
              <PhotoGallery showTitle={false} />
              <PhotoUploader userHash={userHash!} />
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

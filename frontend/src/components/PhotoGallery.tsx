import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Box, IconButton, Typography } from "@mui/material";
import { AppButton } from "@/components/AppButton";
import { useQuery } from "@tanstack/react-query";
import { fetchPhotos } from "@/api/client";
import fondBeige from "@/assets/fond_beige.png";

const API_BASE = import.meta.env.VITE_API_URL || "";

type Photo = { id: string; image?: { url?: string }; approved?: boolean };

interface PhotoGalleryProps {
  limit?: number;
  showTitle?: boolean;
}

export function PhotoGallery({ limit, showTitle = true }: PhotoGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const thumbRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["photos"],
    queryFn: () => fetchPhotos(true),
  });

  const allPhotos: Photo[] = data?.docs ?? [];
  const displayLimit = limit && !showAll ? limit : undefined;
  const photos = displayLimit ? allPhotos.slice(0, displayLimit) : allPhotos;
  const hasMore = limit != null && !showAll && allPhotos.length > limit;

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const goToPhoto = (index: number) => {
    setLightboxIndex(index);
    // Scroll thumbnail into view
    thumbRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  const goPrev = () => {
    goToPhoto(lightboxIndex > 0 ? lightboxIndex - 1 : allPhotos.length - 1);
  };

  const goNext = () => {
    goToPhoto(lightboxIndex < allPhotos.length - 1 ? lightboxIndex + 1 : 0);
  };

  if (isLoading) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography color="text.secondary">
          Chargement de la galerie...
        </Typography>
      </Box>
    );
  }

  if (error || !allPhotos.length) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography sx={{ color: "#667089" }}>
          Aucune photo pour le moment. Soyez le premier à partager vos souvenirs
          !
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 2 }}>
      {showTitle && (
        <Typography variant="h5" sx={{ mb: 3, textAlign: "center" }}>
          Galerie photos
        </Typography>
      )}

      {/* Mur de photos - masonry hasardeux */}
      <Box
        sx={{
          columnCount: { xs: 2, sm: 3, md: 4 },
          columnGap: 2,
          "& > *": {
            breakInside: "avoid",
            mb: 2,
          },
        }}
      >
        {photos.map((photo, index) => {
          const src = photo.image?.url ? `${API_BASE}${photo.image.url}` : "";
          if (!src) return null;

          return (
            <Box
              key={photo.id}
              onClick={() => openLightbox(index)}
              sx={{
                height: "100%",
                width: "100%",
                cursor: "pointer",
                overflow: "hidden",
                borderRadius: 1.5,
                border: "1px solid rgba(201,162,74,0.4)",
                transition:
                  "transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.4s ease",
                "&:hover": {
                  transform: "scale(1.06)",
                  boxShadow: "0 12px 32px rgba(15,23,42,0.25)",
                },
              }}
            >
              <Box
                component="img"
                src={src}
                alt="Photo mariage"
                loading="lazy"
                sx={{
                  height: "100%",
                  width: "100%",
                  display: "block",
                  objectFit: "cover",
                  objectPosition: "center",
                }}
              />
            </Box>
          );
        })}
      </Box>

      {hasMore && (
        <Box sx={{ textAlign: "center", mt: 3 }}>
          <Typography sx={{ color: "#667089", mb: 1.5, fontSize: "0.95rem" }}>
            {allPhotos.length - limit} photo
            {allPhotos.length - limit > 1 ? "s" : ""} de plus
          </Typography>
          <AppButton tone="outline" onClick={() => setShowAll(true)}>
            Voir toute la galerie
          </AppButton>
        </Box>
      )}

      {/* Fullscreen viewer - portail dans document.body pour vrai plein écran */}
      {lightboxOpen &&
        createPortal(
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: "100vw",
              height: "100vh",
              zIndex: 9999,
              backgroundColor: "#EDE6DA",
              backgroundImage: `url(${fondBeige})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundPosition: "center",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Bouton télécharger */}
            <IconButton
              onClick={async () => {
                const src = allPhotos[lightboxIndex]?.image?.url
                  ? `${API_BASE}${allPhotos[lightboxIndex].image!.url}`
                  : "";
                if (!src) return;
                try {
                  const res = await fetch(src, { mode: "cors" });
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `20260919-RV-photo-${lightboxIndex + 1}.jpg`;
                  a.click();
                  URL.revokeObjectURL(url);
                } catch {
                  window.open(src, "_blank");
                }
              }}
              sx={{
                position: "absolute",
                top: 16,
                right: 56,
                zIndex: 2,
                color: "#1D3763",
                "&:hover": {
                  bgcolor: "rgba(201,162,74,0.2)",
                  color: "#C9A24A",
                },
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
              </svg>
            </IconButton>
            {/* Bouton fermer */}
            <IconButton
              onClick={() => setLightboxOpen(false)}
              sx={{
                position: "absolute",
                top: 16,
                right: 16,
                zIndex: 2,
                color: "#1D3763",
                "&:hover": {
                  bgcolor: "rgba(201,162,74,0.2)",
                  color: "#C9A24A",
                },
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </IconButton>

            {/* Flèches gauche/droite */}
            <IconButton
              onClick={goPrev}
              sx={{
                position: "absolute",
                left: 16,
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 2,
                color: "#1D3763",
                "&:hover": {
                  bgcolor: "rgba(201,162,74,0.2)",
                  color: "#C9A24A",
                },
              }}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
              </svg>
            </IconButton>
            <IconButton
              onClick={goNext}
              sx={{
                position: "absolute",
                right: 16,
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 2,
                color: "#1D3763",
                "&:hover": {
                  bgcolor: "rgba(201,162,74,0.2)",
                  color: "#C9A24A",
                },
              }}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" />
              </svg>
            </IconButton>

            {/* Image principale */}
            <Box
              sx={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: 2,
                pt: 8,
                pb: 14,
                height: "100%",
              }}
            >
              <Box
                component="img"
                src={
                  allPhotos[lightboxIndex]?.image?.url
                    ? `${API_BASE}${allPhotos[lightboxIndex].image!.url}`
                    : ""
                }
                alt="Photo"
                sx={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            </Box>

            {/* Carrousel thumbnails en bas */}
            <Box
              ref={thumbRef}
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                py: 2,
                px: 2,
                bgcolor: "rgba(237,230,218,0.95)",
                backgroundImage: `url(${fondBeige})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                borderTop: "1px solid rgba(201,162,74,0.4)",
                overflowX: "auto",
                overflowY: "hidden",
                display: "flex",
                gap: 1,
                justifyContent: "center",
                "&::-webkit-scrollbar": { height: 6 },
                "&::-webkit-scrollbar-thumb": {
                  bgcolor: "rgba(201,162,74,0.4)",
                  borderRadius: 3,
                },
              }}
            >
              {allPhotos.map((photo, index) => {
                const src = photo.image?.url
                  ? `${API_BASE}${photo.image.url}`
                  : "";
                if (!src) return null;
                const isActive = index === lightboxIndex;
                return (
                  <Box
                    key={photo.id}
                    data-index={index}
                    onClick={() => goToPhoto(index)}
                    sx={{
                      flexShrink: 0,
                      width: 64,
                      height: 64,
                      borderRadius: 1,
                      overflow: "hidden",
                      cursor: "pointer",
                      border: "2px solid",
                      borderColor: isActive ? "#C9A24A" : "transparent",
                      opacity: isActive ? 1 : 0.7,
                      transition: "all 0.2s",
                      "&:hover": {
                        opacity: 1,
                        borderColor: isActive
                          ? "#C9A24A"
                          : "rgba(247,243,236,0.5)",
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={src}
                      alt=""
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          </Box>,
          document.body,
        )}
    </Box>
  );
}

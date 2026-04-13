import { Box } from "@mui/material";
import { AppButton } from "@/components/AppButton";

const PLACEHOLDER =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#f5f2ed"/><text x="200" y="160" text-anchor="middle" fill="#c9a227" font-size="24" font-family="Georgia,serif">Save the Date</text><text x="200" y="200" text-anchor="middle" fill="#a6851f" font-size="14" font-family="Georgia,serif">19 septembre 2026</text></svg>',
  );

interface SaveTheDatePreviewProps {
  videoUrl?: string;
  onOpenVideo: () => void;
}

function SaveTheDatePreview({
  videoUrl,
  onOpenVideo,
}: SaveTheDatePreviewProps) {
  return (
    <Box
      sx={{
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {videoUrl ? (
        <Box
          component="video"
          controls
          preload="metadata"
          src={videoUrl}
          sx={{
            width: "auto",
            maxHeight: "320px",
            maxWidth: 720,
            objectFit: "contain",
            borderRadius: 0.5,
            border: "1px solid",
            borderColor: "divider",
            mb: 2,
            transition: "transform 0.35s ease",
            "@media (hover: hover)": {
              "&:hover": { transform: "scale(1.02)" },
            },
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
          src={PLACEHOLDER}
          alt="Save the Date"
          sx={{
            width: "100%",
            maxWidth: 720,
            maxHeight: 260,
            objectFit: "cover",
            borderRadius: 0.5,
            border: "1px solid",
            borderColor: "divider",
            mb: 2,
            transition: "transform 0.35s ease",
            "@media (hover: hover)": {
              "&:hover": { transform: "scale(1.02)" },
            },
          }}
        />
      )}
      <AppButton tone="primary" onClick={onOpenVideo}>
        Regarder la vidéo
      </AppButton>
    </Box>
  );
}

export default SaveTheDatePreview;

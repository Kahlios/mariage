import { useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import imageCompression from "browser-image-compression";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadPhoto } from "@/api/client";
import { AppButton } from "@/components/AppButton";
import { IoCloudUploadOutline } from "react-icons/io5";

interface PhotoUploaderProps {
  userHash: string;
}

export function PhotoUploader({ userHash }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [uploadingCount, setUploadingCount] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };
      const compressed = await imageCompression(file, options);
      await uploadPhoto(userHash, compressed);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["photos"] });
      setUploadingCount((c) => Math.max(0, c - 1));
    },
    onError: () => {
      setUploadingCount((c) => Math.max(0, c - 1));
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/"),
    );
    setUploadingCount((c) => c + imageFiles.length);
    for (const file of imageFiles) {
      uploadMutation.mutate(file);
    }
    e.target.value = "";
  };

  const isUploading = uploadingCount > 0;

  return (
    <Box
      sx={{
        py: 3,
        textAlign: "center",
        borderTop: "1px solid rgba(201,162,74,0.35)",
        mt: 3,
        pt: 3,
      }}
    >
      <Typography
        sx={{
          color: "#1D3763",
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: "1.15rem",
          mb: 1.5,
        }}
      >
        Partagez vos photos du mariage
      </Typography>
      <AppButton
        tone="outline"
        size="large"
        component="label"
        disabled={isUploading}
        startIcon={<IoCloudUploadOutline size={20} />}
        sx={{ px: 4, py: 1.5 }}
      >
        {isUploading ? "Envoi en cours..." : "Ajouter mes photos"}
        <input
          ref={inputRef}
          type="file"
          hidden
          accept="image/*"
          multiple
          onChange={handleFileChange}
        />
      </AppButton>
      <Typography
        variant="caption"
        display="block"
        sx={{ mt: 1.5, color: "#667089", fontSize: "0.8rem" }}
      >
        Choisir des photos • Envoi direct • Compressées automatiquement
      </Typography>
      {uploadMutation.isError && (
        <Typography sx={{ mt: 2, color: "#c62828" }}>
          Erreur lors de l&apos;envoi. Réessayez.
        </Typography>
      )}
    </Box>
  );
}

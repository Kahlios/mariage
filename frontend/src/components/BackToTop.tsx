import { useEffect, useState } from "react";
import { IconButton } from "@mui/material";
import KeyboardArrowUpRoundedIcon from "@mui/icons-material/KeyboardArrowUpRounded";
import { weddingTheme } from "@/theme";

const THRESHOLD_PX = 400;

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > THRESHOLD_PX);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <IconButton
      onClick={scrollToTop}
      aria-label="Retour en haut"
      sx={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 100,
        width: 48,
        height: 48,
        backgroundColor: "#162C4F",
        color: weddingTheme.palette.secondary.main,
        border: "1px solid rgba(201,162,74,0.6)",
        boxShadow: "0 8px 24px rgba(15,23,42,0.35)",
        "&:hover": {
          backgroundColor: "#1D3763",
          transform: "translateY(-2px)",
          boxShadow: "0 12px 28px rgba(15,23,42,0.4)",
        },
        transition: "transform 0.2s, box-shadow 0.2s, opacity 0.25s",
      }}
    >
      <KeyboardArrowUpRoundedIcon sx={{ fontSize: 28 }} />
    </IconButton>
  );
}

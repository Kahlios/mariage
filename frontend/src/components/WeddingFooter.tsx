import { Box, Typography } from "@mui/material";
import { BrandMark } from "@/components/BrandMark";
import fondBlue from "@/assets/fond_blue.png";
import { weddingTheme } from "@/theme";

interface WeddingFooterProps {
  weddingDate?: string;
}

export function WeddingFooter({
  weddingDate = "19 septembre 2026",
}: WeddingFooterProps) {
  return (
    <Box
      component="footer"
      sx={{
        width: "100%",
        mt: "auto",
        backgroundColor: "#162C4F",
        backgroundImage: `url(${fondBlue})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderBottom: "1px solid rgba(201,162,74,0.7)",
        boxShadow: "0 14px 34px rgba(3,7,18,0.55)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 1,
        borderTopRightRadius: "1rem",
        borderTopLeftRadius: "1rem",
      }}
    >
      <BrandMark size={40} showWordmark />
      <Typography
        sx={{
          color: weddingTheme.palette.primary.contrastText,
          mt: 0.2,
          fontSize: { xs: "1rem", md: "1.3rem" },
          fontFamily: '"Cormorant Garamond", serif',
          fontWeight: 500,
        }}
      >
        Le{" "}
        <span
          style={{
            fontSize: "1.5rem",
            lineHeight: "0rem",
            color: weddingTheme.palette.secondary.main,
            fontWeight: 600,
          }}
        >
          {weddingDate.split(" ")[0]}
        </span>{" "}
        {weddingDate.split(" ").slice(1).join(" ")}
      </Typography>
      <Typography
        sx={{
          mt: 1.2,
          color: "rgba(247,243,236,0.8)",
          fontSize: "0.78rem",
          letterSpacing: "0.06em",
        }}
      >
        Réalisé avec ❤️ par DigiBuddy
      </Typography>
    </Box>
  );
}

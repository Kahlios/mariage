import { Box, Typography } from "@mui/material";
import logo from "@/assets/logo.png";
import { weddingTheme } from "@/theme";

interface BrandMarkProps {
  size?: number;
  showWordmark?: boolean;
}

export function BrandMark({ size = 42, showWordmark = false }: BrandMarkProps) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: showWordmark ? 1.2 : 0,
      }}
    >
      <Box
        component="img"
        src={logo}
        alt="Rodolphe & Vincent"
        sx={{
          width: size,
          height: size,
          objectFit: "contain",
          display: "block",
        }}
      />
      {showWordmark && (
        <Typography
          sx={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: size * 0.42,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: weddingTheme.palette.secondary.main,
            whiteSpace: "nowrap",
            ml: 0.5,
          }}
        >
          Rodolphe &amp; Vincent
        </Typography>
      )}
    </Box>
  );
}

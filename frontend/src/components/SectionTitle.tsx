import { Stack, Typography } from "@mui/material";
import { GoldDivider } from "@/components/GoldDivider";

type SectionTitleProps = {
  label?: string;
  title: string;
  align?: "left" | "center";
};

export function SectionTitle({
  label,
  title,
  align = "left",
}: SectionTitleProps) {
  return (
    <Stack
      sx={{
        marginBottom: "1rem",
      }}
      spacing={1.5}
      alignItems={align === "center" ? "center" : "flex-start"}
    >
      {label ? (
        <Typography
          sx={{
            fontFamily: "Inter, sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.2em",
            fontSize: { xs: "0.72rem", md: "0.78rem" },
            color: "rgba(45,74,120,0.9)",
          }}
        >
          {label}
        </Typography>
      ) : null}
      <Typography
        component="h2"
        sx={{
          fontFamily: '"Cormorant Garamond", serif',
          fontWeight: 600,
          lineHeight: 1.05,
          color: "#1D3763",
          fontSize: { xs: "2rem", md: "3rem" },
          textAlign: align,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Typography>
      <GoldDivider sx={{ mx: align === "center" ? "auto" : 0 }} />
    </Stack>
  );
}

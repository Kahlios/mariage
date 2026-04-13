import { alpha, Box } from "@mui/material";
import type { BoxProps } from "@mui/material";
import fondBeige from "@/assets/fond_beige.png";
import fondBlue from "@/assets/fond_blue.png";
import fondGold from "@/assets/fond_gold.png";
import { weddingTheme } from "@/theme";

export function PaperCard({
  color = "beige",
  innerBorderColor = "rgba(201,162,74,0.45)",
  sx,
  ...props
}: Omit<BoxProps, "color"> & {
  color?: "beige" | "blue" | "gold";
  innerBorderColor?: string;
}) {
  const fondImage =
    color === "beige" ? fondBeige : color === "blue" ? fondBlue : fondGold;

  if (color === "beige") {
    innerBorderColor = alpha(weddingTheme.palette.secondary.light, 0.45);
  } else if (color === "blue") {
    innerBorderColor = alpha(weddingTheme.palette.primary.main, 0.45);
  } else if (color === "gold") {
    innerBorderColor = alpha(weddingTheme.palette.secondary.main, 0.45);
  }
  return (
    <Box
      {...props}
      sx={[
        {
          position: "relative",
          overflow: "hidden",
          padding: "1.5rem 1.25rem 1.5rem 1rem !important",

          border: `0.1rem solid ${innerBorderColor}`,
          borderRadius: 1,
          boxShadow: "0 10px 30px rgba(17,24,39,0.08)",
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: 0.8,
            backgroundImage: `url(${fondImage})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
          },
          "&::after": {
            content: '""',
            position: "absolute",
            pointerEvents: "none",
            top: "1rem",
            right: "1rem",
            width: "calc(100% - 2rem)",
            height: " calc(100% - 2rem)",
            borderTop: `0.1rem solid ${innerBorderColor}`,
            borderRight: `0.1rem solid ${innerBorderColor}`,
            opacity: 1,
          },
          "& > *": {
            position: "relative",
            zIndex: 1,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

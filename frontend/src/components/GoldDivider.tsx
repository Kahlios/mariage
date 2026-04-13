import { Box } from "@mui/material";
import type { BoxProps } from "@mui/material";

export function GoldDivider({ sx, ...props }: BoxProps) {
  return (
    <Box
      {...props}
      sx={[
        {
          width: 88,
          height: "1px",
          bgcolor: "rgba(201,162,74,0.6)",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

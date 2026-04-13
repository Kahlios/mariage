import { alpha } from "@mui/material/styles";
import { Box, Typography } from "@mui/material";
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from "@mui/lab";
import { weddingTheme } from "@/theme";

import fondBeige from "@/assets/fond_beige.png";

export type TimelineEntry = {
  day: string;
  time: string;
  title: string;
  description?: string;
};

interface TimelineSectionProps {
  items?: TimelineEntry[];
}

export function TimelineSection({ items = [] }: TimelineSectionProps) {
  if (!items.length) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography color="text.secondary">
          Le planning sera bientôt disponible.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        maxWidth: "100%",
        color: "primary.contrastText",
        marginTop: "1rem",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          textTransform: "uppercase",
          fontFamily: '"Cormorant Garamond", serif',

          color: weddingTheme.palette.primary.contrastText,
          mb: "1rem",
        }}
      >
        Le planning
      </Typography>

      <Timeline
        position="alternate"
        sx={{
          m: 0,
          p: "1rem 0rem",
          position: "relative",
          "& .MuiTimelineItem-root:before": {
            padding: { xs: "0.75rem", sm: "-0.5rem" },
          },
          "& .MuiTimelineConnector-root": {
            width: 2,
          },
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: 0.8,
            backgroundImage: `url(${fondBeige})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            borderRadius: 1,
          },
        }}
      >
        {items.map((item, index) => (
          <TimelineItem key={`${item.day}-${item.time}-${item.title}-${index}`}>
            <TimelineSeparator>
              <TimelineDot
                sx={{
                  bgcolor: weddingTheme.palette.primary.light,
                  borderColor: weddingTheme.palette.primary.main,
                  borderWidth: 1,
                  borderStyle: "solid",
                  boxShadow: `0 0 0 4px ${alpha(weddingTheme.palette.secondary.main, 0.25)}`,
                }}
              />
              {index < items.length - 1 && (
                <TimelineConnector
                  sx={{
                    bgcolor: alpha(
                      weddingTheme.palette.secondary.main,
                      0.9,
                    ),
                    opacity: 0.8,
                  }}
                />
              )}
            </TimelineSeparator>
            <TimelineContent
              sx={{
                pb: index === items.length - 1 ? 0 : 3,
                paddingLeft: index % 2 === 0 ? "1.5rem" : "0rem",
                paddingRight: index % 2 === 0 ? "0rem" : "1.5rem",
                marginTop: "0rem",
                marginLeft: index % 2 === 0 ? "-0.5rem" : "0rem",
                marginRight: index % 2 === 0 ? "0.5rem" : "0rem",
              }}
            >
              <Typography
                variant="overline"
                sx={{
                  color: weddingTheme.palette.primary.main,
                  fontWeight: "bold",
                  fontSize: "1.2rem",
                  lineHeight: 1.2,
                }}
              >
                {item.day}
              </Typography>
              <br />
              <Typography
                variant="body1"
                sx={{
                  color: weddingTheme.palette.primary.main,
                  fontWeight: "normal",
                  fontSize: "1rem",
                  lineHeight: 1.2,
                  opacity: 0.5,
                  textTransform: "normal",
                }}
              >
                {item.time}
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{
                  mt: "1rem",
                  fontWeight: 600,
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: "1.3rem",
                  color: "secondary.main",
                  lineHeight: "1.5rem",
                }}
              >
                {item.title}
              </Typography>
              {item.description && (
                <Typography
                  variant="body1"
                  sx={{
                    mt: "0.5rem",
                    lineHeight: "1.2rem",
                    color: weddingTheme.palette.primary.light,
                  }}
                >
                  {item.description}
                </Typography>
              )}
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </Box>
  );
}

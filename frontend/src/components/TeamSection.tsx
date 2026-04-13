import { Box, Typography } from "@mui/material";
import { PaperCard } from "./PaperCard";
import { SectionTitle } from "./SectionTitle";
import { weddingTheme } from "@/theme";

const API_BASE = import.meta.env.VITE_API_URL || "";

type TeamMember = {
  name: string;
  role?: string;
  photo?: { url?: string };
  phone?: string;
  email?: string;
};

interface TeamSectionProps {
  members?: TeamMember[];
}

function toMediaUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return url.startsWith("http") ? url : `${API_BASE}${url}`;
}

export function TeamSection({ members = [] }: TeamSectionProps) {
  if (!members.length) return null;

  return (
    <Box id="equipe" sx={{ py: { xs: 6, md: 11 } }}>
      <SectionTitle title="L'équipe" align="center" />
      <PaperCard color="beige">
        {members.map((m, i) => {
          const imageLeft = i % 2 === 0;
          return (
            <Box
              key={i}
              sx={{
                p: 0,
                overflow: "hidden",
                display: "flex",
                flexDirection: imageLeft ? "row" : "row-reverse",
                alignItems: { xs: "center", sm: "stretch" },
                minHeight: 140,
              }}
            >
              <Box
                component="img"
                src={m.photo?.url ? toMediaUrl(m.photo.url) : ""}
                alt={m.name}
                sx={{
                  width: { xs: "30%", md: "auto" },
                  height: { xs: "auto", md: "4rem" },
                  minHeight: { sm: "8rem" },
                  borderRadius: "50%",
                  border: "1px solid rgba(201,162,74,0.4)",
                  boxShadow: "0px 0px 10px 0px rgba(17, 24, 39, 0.08)",
                  objectFit: "cover",
                  flexShrink: 0,
                  padding: "0.25rem",
                  margin: "0.25rem",
                  aspectRatio: "1",
                }}
              />

              <Box
                sx={{
                  flex: 1,
                  p: "0.5rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  textAlign: imageLeft ? "left" : "right",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 600,
                    fontSize: "1.8rem",
                    color: weddingTheme.palette.primary.main,
                  }}
                >
                  {m.name}
                </Typography>
                {m.role && (
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: weddingTheme.palette.secondary.main,
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      marginTop: "-0.25rem",
                    }}
                  >
                    {m.role}
                  </Typography>
                )}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0rem",
                    alignItems: imageLeft ? "flex-start" : "flex-end",
                    marginTop: "0.5rem",
                  }}
                >
                  {m.phone && (
                    <Typography
                      component="a"
                      href={`tel:${m.phone.replace(/\s/g, "")}`}
                      sx={{
                        fontSize: "0.9rem",
                        color: "text.secondary",
                        textDecoration: "none",
                        "&:hover, &:focus, &:visited": {
                          textDecoration: "none",
                          color: "primary.main",
                        },
                      }}
                    >
                      {m.phone}
                    </Typography>
                  )}
                  {m.email && (
                    <Typography
                      component="a"
                      href={`mailto:${m.email}`}
                      sx={{
                        fontSize: "0.9rem",
                        color: "text.secondary",
                        textDecoration: "none",
                        opacity: "0.7",
                        "&:hover, &:focus, &:visited": {
                          textDecoration: "none",
                          color: "primary.main",
                        },
                      }}
                    >
                      {m.email}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          );
        })}
      </PaperCard>
    </Box>
  );
}

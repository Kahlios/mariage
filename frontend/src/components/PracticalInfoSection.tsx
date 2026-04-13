import { Box, Typography, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import { StructuredContent } from "@/components/StructuredContent";

export interface PracticalInfoSettings {
  accommodationAddresses?: string | null;
  importantContacts?: string | null;
}

interface PracticalInfoSectionProps {
  settings?: PracticalInfoSettings | null;
}

export function PracticalInfoSection({ settings }: PracticalInfoSectionProps) {
  const sections = [
    {
      title: "Suggestions d'hébergements",
      content: settings?.accommodationAddresses,
    },
    {
      title: "Contacts importants",
      content: settings?.importantContacts,
    },
  ].filter((section) => section.content?.trim());

  if (!sections.length) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography color="text.secondary">
          Les informations pratiques seront bientôt disponibles.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 980, mx: "auto", py: 2 }}>
      {sections.map((item) => (
        <Accordion
          key={item.title}
          disableGutters
          sx={{
            mb: 1.2,
            border: "1px solid rgba(201,162,74,0.5)",
            borderRadius: "8px !important",
            background: "rgba(247,243,236,0.9)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
            <Typography sx={{ fontWeight: 700, letterSpacing: "0.01em" }}>
              {item.title}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <StructuredContent text={item.content || ""} />
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}

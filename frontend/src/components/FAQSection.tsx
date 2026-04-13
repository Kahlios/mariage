import { Box, Typography, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import { StructuredContent } from "@/components/StructuredContent";

export type FAQEntry = {
  id?: string | null;
  question: string;
  answer: string;
};

export function FAQSection({ items }: { items: FAQEntry[] }) {
  const visible = items.filter((i) => i.question?.trim() && i.answer?.trim());

  if (!visible.length) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography color="text.secondary">La FAQ sera bientôt disponible.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 980, mx: "auto", py: 2 }}>
      {visible.map((item, index) => (
        <Accordion
          key={item.id || `faq-${index}`}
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
            <Typography sx={{ fontWeight: 700, letterSpacing: "0.01em", pr: 1 }}>
              {item.question.trim()}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <StructuredContent text={item.answer} />
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}

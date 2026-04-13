import { Box, Typography, Link } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { weddingTheme } from "@/theme";

const TOKEN_REGEX =
  /(https?:\/\/[^\s]+|www\.[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\b0\d(?:[\s.-]?\d{2}){4}\b)/gi;

function toPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function toUrlHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function getUrlLabel(url: string): string {
  try {
    const parsed = new URL(toUrlHref(url));
    const host = parsed.hostname.replace(/^www\./i, "");
    return `Voir la réservation (${host})`;
  } catch {
    return "Voir le lien";
  }
}

function isCustomTitleLine(line: string): boolean {
  const trimmed = line.trim();
  return /^##\s+/.test(trimmed) || /^\*\*.+\*\*$/.test(trimmed);
}

function isSemanticSectionTitle(line: string): boolean {
  const trimmed = line.trim();
  return /^(les mariés|les témoins)\b/i.test(trimmed);
}

function normalizeTitleLine(line: string): string {
  const trimmed = line.trim();
  if (/^##\s+/.test(trimmed)) return trimmed.replace(/^##\s+/, "");
  if (/^\*\*.+\*\*$/.test(trimmed))
    return trimmed.replace(/^\*\*(.+)\*\*$/, "$1");
  return trimmed;
}

function renderLinkedLine(line: string) {
  const parts = line.split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/^https?:\/\//i.test(part) || /^www\./i.test(part)) {
      return (
        <Link
          key={idx}
          href={toUrlHref(part)}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            color: "primary.main",
            fontWeight: 600,
            wordBreak: "break-word",
          }}
        >
          {getUrlLabel(part)}
        </Link>
      );
    }
    if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(part)) {
      return (
        <Link
          key={idx}
          href={`mailto:${part}`}
          sx={{
            color: "primary.main",
            fontWeight: 600,
            wordBreak: "break-word",
          }}
        >
          {part}
        </Link>
      );
    }
    if (/^0\d(?:[\s.-]?\d{2}){4}$/.test(part)) {
      return (
        <Link
          key={idx}
          href={toPhoneHref(part)}
          sx={{
            color: "primary.main",
            fontWeight: 600,
            wordBreak: "break-word",
          }}
        >
          {part}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function StructuredContent({ text }: { text: string }) {
  const lines = text.split("\n");
  let inBulletBlock = false;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          inBulletBlock = false;
          return null;
        }

        const isBullet = /^[-•]\s*/.test(line);
        const cleanLine = line.replace(/^[-•]\s*/, "");
        const isSectionTitle =
          (/^[🌿🚗🔍]/.test(cleanLine) &&
            !/^📞/.test(cleanLine) &&
            !/^📧/.test(cleanLine)) ||
          isSemanticSectionTitle(cleanLine);
        const isSectionSubtitle = isCustomTitleLine(cleanLine);
        const SectionHighlight = /[:：]$/.test(cleanLine);

        const isTelOrEmail =
          /^📞/.test(cleanLine) ||
          /^[📧]/.test(cleanLine) ||
          /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(cleanLine) ||
          /^0\d(?:[\s.-]?\d{2}){4}$/.test(cleanLine);
        if (isSectionTitle) {
          inBulletBlock = false;
          const titleLine = normalizeTitleLine(cleanLine);
          return (
            <Typography
              key={index}
              sx={{
                mt: "1.2rem",
                mb: "0rem",
                fontWeight: 700,
                color: "primary.main",

                fontSize: "1.1rem",
                textTransform: "uppercase",
              }}
            >
              {renderLinkedLine(titleLine)}
            </Typography>
          );
        } else if (isTelOrEmail) {
          return (
            <Box key={index} sx={{ pl: inBulletBlock ? 4.2 : 0 }}>
              <Typography
                sx={{
                  color: weddingTheme.palette.primary.light + " !important",
                  fontWeight: 600 + " !important",
                  wordBreak: "break-word" + " !important",
                  lineHeight: "1rem" + " !important",
                  textTransform: "none",
                }}
              >
                {renderLinkedLine(cleanLine)}
              </Typography>
            </Box>
          );
        } else if (SectionHighlight) {
          inBulletBlock = false;
          return (
            <Typography
              key={index}
              sx={{
                color: weddingTheme.palette.primary.main + "CC !important",
                fontWeight: 600 + " !important",
                fontSize: "1rem" + " !important",
                textTransform: "uppercase",
              }}
            >
              {renderLinkedLine(cleanLine)}
            </Typography>
          );
        }

        if (isSectionSubtitle) {
          inBulletBlock = false;
          const subtitleLine = normalizeTitleLine(cleanLine);
          return (
            <Typography
              key={index}
              sx={{
                mt: "1rem",
                mb: "0rem",
                color: weddingTheme.palette.secondary.main + " !important",
                fontSize: "1.1rem" + " !important",
                fontWeight: 600 + " !important",
              }}
            >
              {renderLinkedLine(subtitleLine)}
            </Typography>
          );
        }

        const isSubItem = !isBullet && inBulletBlock;
        const node = (
          <Box
            key={index}
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 0.8,
              pl: isBullet ? 0.2 : isSubItem ? 4.2 : 0,
            }}
          >
            {isBullet && (
              <ChevronRightRoundedIcon
                sx={{ mt: "2px", color: "secondary.main", fontSize: 18 }}
              />
            )}
            <Typography
              sx={{ color: "#667089", lineHeight: 1.7, whiteSpace: "pre-wrap" }}
            >
              {renderLinkedLine(cleanLine)}
            </Typography>
          </Box>
        );
        if (isBullet) inBulletBlock = true;
        return node;
      })}
    </Box>
  );
}

import { Box, Typography, Paper } from "@mui/material";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import type { GuestProfile, ParticipantData } from "@/api/client";
import { AppButton } from "@/components/AppButton";
import { weddingTheme } from "@/theme";

const MEAL_LABELS: Record<string, string> = {
  classic: "Classique",
  vegetarian: "Végétarien",
  allergies: "Allergies",
};

function ParticipantSummary({
  p,
  askFriday,
  offerAccommodationOnSite,
  sleepOnSite,
}: {
  p: ParticipantData;
  askFriday: boolean;
  offerAccommodationOnSite: boolean;
  sleepOnSite: boolean | null;
}) {
  const isPresent = p.attendance === true;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
        <PersonOutlineRoundedIcon fontSize="small" color="action" />
        <Typography fontWeight={600}>{p.name}</Typography>
        <Typography
          variant="caption"
          sx={{
            color: isPresent ? "success.main" : "text.secondary",
          }}
        >
          {isPresent ? "Présent" : "Absent"}
        </Typography>
      </Box>

      {!isPresent && (
        <Typography variant="body2" color="text.secondary">
          Ne pourra pas venir
        </Typography>
      )}

      {isPresent && (
        <Box sx={{ pl: 3 }}>
          {askFriday &&
            p.fridayPresence !== null &&
            p.fridayPresence !== undefined && (
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Vendredi :{" "}
                <span style={{ fontWeight: 600 }}>
                  {p.fridayPresence ? "Oui" : "Non"}
                </span>
              </Typography>
            )}
          {p.brunchPresence !== null && p.brunchPresence !== undefined && (
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Brunch dimanche :{" "}
              <span style={{ fontWeight: 600 }}>
                {p.brunchPresence ? "Oui" : "Non"}
              </span>
            </Typography>
          )}
          {p.meal && (
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Repas :{" "}
              <span style={{ fontWeight: 600 }}>
                {MEAL_LABELS[p.meal] || p.meal}
              </span>
              {p.meal === "allergies" &&
                p.allergiesText &&
                ` — ${p.allergiesText}`}
            </Typography>
          )}
          {p.transport !== null && p.transport !== undefined && (
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Voiture :{" "}
              <span style={{ fontWeight: 600 }}>
                {p.transport ? "Oui" : "Non"}
              </span>
            </Typography>
          )}
          {p.songForDJ && (
            <Typography variant="body2">Chanson DJ : {p.songForDJ}</Typography>
          )}
          {offerAccommodationOnSite &&
            sleepOnSite !== null &&
            sleepOnSite !== undefined && (
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Logement sur place (Beyssac) :{" "}
                <span style={{ fontWeight: 600 }}>
                  {sleepOnSite ? "Oui" : "Non"}
                </span>
              </Typography>
            )}
        </Box>
      )}
    </Paper>
  );
}

interface RSVPReadOnlyProps {
  profile: GuestProfile;
  contactEmail?: string;
  displayTitle?: boolean;
}

export function RSVPReadOnly({
  profile,
  contactEmail,
  displayTitle = true,
}: RSVPReadOnlyProps) {
  const saturdayPresent = profile.participants.some(
    (p) => p.attendance === true,
  );

  return (
    <Box sx={{ maxWidth: 480, mx: "auto" }}>
      {displayTitle && (
        <Typography variant="h6" sx={{ mb: 3, textAlign: "center" }}>
          Vos réponses
        </Typography>
      )}

      {profile.participants.map((p, i) => (
        <ParticipantSummary
          key={i}
          p={p}
          askFriday={profile.askFridayPresence}
          offerAccommodationOnSite={
            profile.offerAccommodationOnSite && saturdayPresent
          }
          sleepOnSite={profile.sleepOnSite ?? null}
        />
      ))}

      {profile.plusOneName && (
        <>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            sx={{ mb: 0.5 }}
          >
            Accompagnant (+1)
          </Typography>
          <Typography sx={{ mb: 1 }}>{profile.plusOneName}</Typography>
          {profile.plusOneMeal && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Repas : {MEAL_LABELS[profile.plusOneMeal] || profile.plusOneMeal}
              {profile.plusOneMeal === "allergies" &&
                profile.plusOneAllergiesText && (
                  <> — {profile.plusOneAllergiesText}</>
                )}
            </Typography>
          )}
          {profile.plusOneSongForDJ && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Chanson DJ : {profile.plusOneSongForDJ}
            </Typography>
          )}
          {!profile.plusOneMeal && !profile.plusOneSongForDJ && (
            <Typography sx={{ mb: 2 }} />
          )}
        </>
      )}

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mt: 3,
          textAlign: "center",
          color: weddingTheme.palette.primary.contrastText,
        }}
      >
        Pour toute modification, contactez directement les mariés.
      </Typography>
      {contactEmail && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
          <AppButton
            tone="outline"
            size="small"
            href={`mailto:${contactEmail}`}
            sx={{ textTransform: "none" }}
          >
            Contacter les mariés
          </AppButton>
        </Box>
      )}
    </Box>
  );
}

import { useState } from "react";
import {
  Box,
  Checkbox,
  FormControlLabel,
  FormGroup,
  TextField,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import type { GuestProfile, RSVPPayload, ParticipantInput } from "@/api/client";
import { AppButton } from "@/components/AppButton";
import { weddingTheme } from "@/theme";

interface RSVPFormProps {
  profile: GuestProfile;
  onSubmit: (data: RSVPPayload) => Promise<void>;
  onBack?: () => void;
}

type ParticipantFormState = {
  attendance: boolean | null;
  fridayPresence: boolean | null;
  brunchPresence: boolean | null;
  meal: "" | "classic" | "vegetarian" | "allergies";
  allergiesText: string;
  transport: boolean | null;
  songForDJ: string;
};

const MEAL_OPTIONS = [
  { value: "classic" as const, label: "Classique" },
  { value: "vegetarian" as const, label: "Végétarien/Hallal" },
  { value: "allergies" as const, label: "Autres restrictions" },
];

function getInitialParticipantState(p: {
  attendance?: boolean | null;
  fridayPresence?: boolean | null;
  brunchPresence?: boolean | null;
  meal?: string | null;
  allergiesText?: string | null;
  transport?: boolean | null;
  songForDJ?: string | null;
}): ParticipantFormState {
  return {
    attendance: p.attendance ?? null,
    fridayPresence: p.fridayPresence ?? null,
    brunchPresence: p.brunchPresence ?? null,
    meal: (p.meal as ParticipantFormState["meal"]) || "",
    allergiesText: p.allergiesText ?? "",
    transport: p.transport ?? null,
    songForDJ: p.songForDJ ?? "",
  };
}

export function RSVPForm({ profile, onSubmit, onBack }: RSVPFormProps) {
  const [participantStates, setParticipantStates] = useState<
    Record<number, ParticipantFormState>
  >(() =>
    Object.fromEntries(
      profile.participants.map((p, i) => [i, getInitialParticipantState(p)]),
    ),
  );
  const [sleepOnSite, setSleepOnSite] = useState<boolean | null>(
    profile.sleepOnSite ?? null,
  );
  const [addPlusOne, setAddPlusOne] = useState<boolean | null>(
    profile.plusOneName ? true : null,
  );
  const [plusOneName, setPlusOneName] = useState(profile.plusOneName ?? "");
  const [plusOneMeal, setPlusOneMeal] = useState<
    "" | "classic" | "vegetarian" | "allergies"
  >((profile.plusOneMeal as "" | "classic" | "vegetarian" | "allergies") || "");
  const [plusOneAllergiesText, setPlusOneAllergiesText] = useState(
    profile.plusOneAllergiesText ?? "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const askFriday = profile.askFridayPresence === true;
  const offerAccommodation = profile.offerAccommodationOnSite === true;
  const canAddPlusOne = profile.allowPlusOne === true;

  const updateParticipant = (
    index: number,
    updates: Partial<ParticipantFormState>,
  ) => {
    setParticipantStates((prev) => ({
      ...prev,
      [index]: { ...prev[index], ...updates },
    }));
  };

  const handleSubmit = async () => {
    setError(null);

    // Vérifier qu'au moins une réponse de présence par participant
    for (let i = 0; i < profile.participants.length; i++) {
      const state = participantStates[i];
      if (!state || state.attendance === null) {
        setError(
          `Veuillez indiquer la présence de ${profile.participants[i].name} le samedi.`,
        );
        return;
      }
    }

    const atLeastOnePresent = Object.values(participantStates).some(
      (s) => s.attendance === true,
    );

    if (atLeastOnePresent) {
      if (offerAccommodation && sleepOnSite === null) {
        setError("Veuillez indiquer si vous souhaitez vous loger sur place.");
        return;
      }

      for (let i = 0; i < profile.participants.length; i++) {
        const state = participantStates[i];
        if (!state || !state.attendance) continue;

        if (askFriday && state.fridayPresence === null) {
          setError(
            `Veuillez indiquer la présence vendredi de ${profile.participants[i].name}.`,
          );
          return;
        }
        if (state.brunchPresence === null) {
          setError(
            `Veuillez indiquer la présence au brunch de ${profile.participants[i].name}.`,
          );
          return;
        }
        if (!state.meal) {
          setError(
            `Veuillez choisir le type de repas de ${profile.participants[i].name}.`,
          );
          return;
        }
        if (state.meal === "allergies" && !state.allergiesText.trim()) {
          setError(
            `Veuillez préciser les allergies de ${profile.participants[i].name}.`,
          );
          return;
        }
        if (false && state.transport === null) {
          setError(
            `Veuillez indiquer si ${profile.participants[i].name} vient en voiture.`,
          );
          return;
        }
      }

      if (canAddPlusOne && addPlusOne === true) {
        if (!plusOneName.trim()) {
          setError("Veuillez saisir le nom et prénom du +1.");
          return;
        }
        if (!plusOneMeal) {
          setError("Veuillez choisir le type de repas du +1.");
          return;
        }
        if (plusOneMeal === "allergies" && !plusOneAllergiesText.trim()) {
          setError("Veuillez préciser les allergies du +1.");
          return;
        }
      }
    }

    setLoading(true);
    try {
      const participants: ParticipantInput[] = profile.participants.map(
        (p, i) => {
          const state = participantStates[i] ?? getInitialParticipantState(p);
          return {
            name: p.name,
            attendance: state.attendance ?? false,
            fridayPresence:
              state.attendance && askFriday
                ? (state.fridayPresence ?? undefined)
                : undefined,
            brunchPresence: state.attendance
              ? (state.brunchPresence ?? undefined)
              : undefined,
            meal: state.attendance && state.meal ? state.meal : undefined,
            allergiesText:
              state.attendance && state.meal === "allergies"
                ? state.allergiesText.trim() || undefined
                : undefined,
            transport: state.attendance
              ? (state.transport ?? undefined)
              : undefined,
            songForDJ: state.attendance
              ? state.songForDJ.trim() || undefined
              : undefined,
          };
        },
      );

      const payload: RSVPPayload = {
        participants,
        sleepOnSite: atLeastOnePresent ? (sleepOnSite ?? undefined) : undefined,
      };
      if (canAddPlusOne && addPlusOne === true && atLeastOnePresent) {
        payload.plusOneName = plusOneName.trim();
        payload.plusOneMeal = plusOneMeal as
          | "classic"
          | "vegetarian"
          | "allergies";
        payload.plusOneAllergiesText =
          plusOneMeal === "allergies" ? plusOneAllergiesText.trim() : undefined;
        payload.plusOneSongForDJ =
          profile.plusOneSongForDJ?.trim() || undefined;
      }
      await onSubmit(payload);
    } catch {
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 520, mx: "auto" }}>
      <Typography variant="h6" sx={{ mb: "0.5rem", textAlign: "center" }}>
        Confirmez votre présence
      </Typography>

      <Typography
        color="text.secondary"
        sx={{
          mb: 2,
          textAlign: "center",
          fontSize: "0.8rem",
          color: weddingTheme.palette.text.secondary,
        }}
      >
        Pour profiter pleinement de cette journée avec vous et vous permettre de
        savourer ce moment en toute légèreté, nous avons fait le choix d'un
        mariage réservé aux adultes.
      </Typography>

      {profile.participants.map((participant, index) => {
        const state =
          participantStates[index] ?? getInitialParticipantState(participant);
        const isPresent = state.attendance === true;

        return (
          <Paper
            key={index}
            elevation={0}
            sx={{
              mb: 2,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <Accordion
              defaultExpanded
              disableGutters
              sx={{ boxShadow: "none", "&:before": { display: "none" } }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreRoundedIcon />}
                sx={{
                  bgcolor: "rgba(201,162,74,0.08)",
                  borderBottom: isPresent ? "1px solid" : "none",
                  borderColor: "divider",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <PersonOutlineRoundedIcon color="action" fontSize="small" />
                  <Typography fontWeight={600}>{participant.name}</Typography>
                  {state.attendance !== null && (
                    <Typography
                      variant="caption"
                      sx={{
                        ml: 1,
                        color: state.attendance
                          ? "success.main"
                          : "text.secondary",
                      }}
                    >
                      {state.attendance ? "Présent" : "Absent"}
                    </Typography>
                  )}
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 2 }}>
                {/* Présence samedi */}
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Présence au mariage samedi
                </Typography>
                <FormGroup sx={{ mb: 2 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={state.attendance === true}
                        onChange={() =>
                          updateParticipant(index, { attendance: true })
                        }
                      />
                    }
                    label="Je serai là"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={state.attendance === false}
                        onChange={() =>
                          updateParticipant(index, { attendance: false })
                        }
                      />
                    }
                    label="Je ne pourrai pas venir"
                  />
                </FormGroup>

                {isPresent && (
                  <>
                    {askFriday && (
                      <>
                        <Typography
                          variant="subtitle2"
                          sx={{ mb: 1, mt: 2, fontWeight: 600 }}
                        >
                          Présence au dîner vendredi soir
                        </Typography>
                        <FormGroup sx={{ mb: 2 }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={state.fridayPresence === true}
                                onChange={() =>
                                  updateParticipant(index, {
                                    fridayPresence: true,
                                  })
                                }
                              />
                            }
                            label="Oui"
                          />
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={state.fridayPresence === false}
                                onChange={() =>
                                  updateParticipant(index, {
                                    fridayPresence: false,
                                  })
                                }
                              />
                            }
                            label="Non"
                          />
                        </FormGroup>
                      </>
                    )}

                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1, mt: 2, fontWeight: 600 }}
                    >
                      Présence au brunch dimanche
                    </Typography>
                    <FormGroup sx={{ mb: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={state.brunchPresence === true}
                            onChange={() =>
                              updateParticipant(index, { brunchPresence: true })
                            }
                          />
                        }
                        label="Oui"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={state.brunchPresence === false}
                            onChange={() =>
                              updateParticipant(index, {
                                brunchPresence: false,
                              })
                            }
                          />
                        }
                        label="Non"
                      />
                    </FormGroup>

                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1, mt: 2, fontWeight: 600 }}
                    >
                      Type de repas
                    </Typography>
                    <FormGroup sx={{ mb: 2 }}>
                      {MEAL_OPTIONS.map((opt) => (
                        <FormControlLabel
                          key={opt.value}
                          control={
                            <Checkbox
                              checked={state.meal === opt.value}
                              onChange={() =>
                                updateParticipant(index, { meal: opt.value })
                              }
                            />
                          }
                          label={opt.label}
                        />
                      ))}
                    </FormGroup>
                    {state.meal === "allergies" && (
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Précisez les restrictions"
                        value={state.allergiesText}
                        onChange={(e) =>
                          updateParticipant(index, {
                            allergiesText: e.target.value,
                          })
                        }
                        sx={{ mb: 2 }}
                      />
                    )}

                    {/*}
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1, mt: 2, fontWeight: 600 }}
                    >
                      Vient en voiture ?
                    </Typography>
                    <FormGroup sx={{ mb: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={state.transport === true}
                            onChange={() =>
                              updateParticipant(index, { transport: true })
                            }
                          />
                        }
                        label="Oui"
                      />
                      
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={state.transport === false}
                            onChange={() =>
                              updateParticipant(index, { transport: false })
                            }
                          />
                        }
                        label="Non"
                      />
                    </FormGroup>
*/}
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1, mt: 2, fontWeight: 600 }}
                    >
                      Une pepite musicale qui vous fait penser à nous?
                    </Typography>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        mb: 1,
                        textAlign: "left",
                        fontSize: "0.8rem",
                        lineHeight: "1.2",
                        color: weddingTheme.palette.text.secondary,
                      }}
                    >
                      Souvenirs, moments partagés, <br />
                      ou un son que vous adorez... sans garantie de diffusion.
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Ex: Dancing Queen - ABBA"
                      value={state.songForDJ}
                      onChange={(e) =>
                        updateParticipant(index, { songForDJ: e.target.value })
                      }
                      sx={{ mb: 1 }}
                    />
                  </>
                )}
              </AccordionDetails>
            </Accordion>
          </Paper>
        );
      })}

      {/* Logement sur place (une fois pour le groupe) */}
      {offerAccommodation &&
        Object.values(participantStates).some((s) => s.attendance === true) && (
          <Paper
            elevation={0}
            sx={{
              mb: 2,
              p: 2,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Un logement au <strong>Domaine du Beyssac</strong> vous est
              proposé.
              <br />
              Souhaitez-vous en bénéficier ?
            </Typography>

            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{
                mb: 1,
                textAlign: "left",
                fontSize: "0.8rem",
                lineHeight: "1.2",
                color: weddingTheme.palette.text.secondary,
              }}
            >
              - Proposé pour les 2 nuits de vendredi et samedi.
              <br />
              - A hauteur de 80€/personne pour les 2 nuits.
              <br />- Chambre potentiellement partagée.
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                mb: 1,
                textAlign: "left",
                fontSize: "0.8rem",
                lineHeight: "1.2",
                color: weddingTheme.palette.text.secondary,
              }}
            ></Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={sleepOnSite === true}
                    onChange={() => setSleepOnSite(true)}
                  />
                }
                label="Oui"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={sleepOnSite === false}
                    onChange={() => setSleepOnSite(false)}
                  />
                }
                label="Non"
              />
            </FormGroup>
          </Paper>
        )}

      {/* +1 */}
      {canAddPlusOne &&
        Object.values(participantStates).some((s) => s.attendance === true) && (
          <Paper
            elevation={0}
            sx={{
              mb: 2,
              p: 2,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Souhaitez-vous ajouter un accompagnant ?
            </Typography>
            <FormGroup sx={{ mb: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={addPlusOne === true}
                    onChange={() => setAddPlusOne(true)}
                  />
                }
                label="Oui"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={addPlusOne === false}
                    onChange={() => setAddPlusOne(false)}
                  />
                }
                label="Non"
              />
            </FormGroup>
            {addPlusOne === true && (
              <Box sx={{ pl: 2, borderLeft: 2, borderColor: "divider" }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Nom & Prénom du +1"
                  value={plusOneName}
                  onChange={(e) => setPlusOneName(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Type de repas
                </Typography>
                <FormGroup sx={{ mb: 2 }}>
                  {MEAL_OPTIONS.map((opt) => (
                    <FormControlLabel
                      key={opt.value}
                      control={
                        <Checkbox
                          checked={plusOneMeal === opt.value}
                          onChange={() => setPlusOneMeal(opt.value)}
                        />
                      }
                      label={opt.label}
                    />
                  ))}
                </FormGroup>
                {plusOneMeal === "allergies" && (
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Précisez les restrictions"
                    value={plusOneAllergiesText}
                    onChange={(e) => setPlusOneAllergiesText(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                )}
                {/*
                <TextField
                  fullWidth
                  size="small"
                  label="Chanson pour le DJ (optionnel)"
                  placeholder="Ex: Uptown Funk - Bruno Mars"
                  value={plusOneSongForDJ}
                  onChange={(e) => setPlusOneSongForDJ(e.target.value)}
                />
                */}
              </Box>
            )}
          </Paper>
        )}

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <Box sx={{ display: "flex", gap: 2, justifyContent: "center", mt: 4 }}>
        {onBack && (
          <AppButton tone="outline" onClick={onBack} disabled={loading}>
            Retour
          </AppButton>
        )}
        <AppButton tone="primary" onClick={handleSubmit} disabled={loading}>
          {loading ? "Envoi..." : "Confirmer"}
        </AppButton>
      </Box>
    </Box>
  );
}

import {
  Box,
  LinearProgress,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";

const steps = ["Notre annonce", "Vos réponses", "Infos pratiques"];

interface WizardStepperProps {
  activeStep: number;
  onStepClick?: (step: number) => void;
}

export function WizardStepper({ activeStep, onStepClick }: WizardStepperProps) {
  const totalSteps = steps.length;
  const progress = ((activeStep + 1) / totalSteps) * 100;

  return (
    <Box sx={{ width: "100%", mb: 4 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Étape {activeStep + 1} / {totalSteps}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 6,
          borderRadius: 3,
          mb: 3,
          bgcolor: "grey.200",
          "& .MuiLinearProgress-bar": {
            bgcolor: "secondary.main",
          },
        }}
      />
      <Stepper
        activeStep={activeStep}
        sx={{
          "& .MuiStepIcon-root": {
            color: "grey.300",
          },
          "& .MuiStepIcon-root.Mui-active": {
            color: "secondary.main",
          },
          "& .MuiStepIcon-root.Mui-completed": {
            color: "secondary.main",
          },
          "& .MuiStepLabel-label": {
            fontFamily: "inherit",
          },
        }}
      >
        {steps.map((label, index) => (
          <Step key={label} completed={index < activeStep}>
            <StepLabel
              onClick={() => onStepClick?.(index)}
              sx={
                onStepClick && index < activeStep
                  ? { cursor: "pointer" }
                  : undefined
              }
            >
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
}

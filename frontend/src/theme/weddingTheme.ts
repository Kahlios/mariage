import { createTheme, alpha } from '@mui/material/styles'

/**
 * Design system inspiré du faire-part de mariage
 * Palette : bleu profond, beige papier, doré, orange sable
 */

// Augmentation pour les couleurs de contraste étendues (zones fond sombre)
declare module '@mui/material/styles' {
  interface Palette {
    contrastTexts: {
      pale: string
      gray: string
      paleGold: string
    }
  }
  interface PaletteOptions {
    contrastTexts?: {
      pale: string
      gray: string
      paleGold: string
    }
  }
}

export const weddingTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1a365d', // Bleu profond
      light: '#2c5282',
      dark: '#0f2744',
      contrastText: '#faf8f5',
    },
    secondary: {
      main: '#c9a227', // Doré
      light: '#e6c04a',
      dark: '#a6851f',
      contrastText: '#1a365d',
    },
    // Variantes de contraste pour zones de texte sur fond sombre (timeline, cartes bleues…)
    contrastTexts: {
      pale: '#f7f3ec',      // Blanc cassé ivoire
      gray: '#d4cfc8',      // Gris chaud
      paleGold: '#f5ecd8',  // Jaune très pâle / crème doré
    },
    background: {
      default: '#faf8f5', // Beige papier
      paper: '#f5f2ed',
    },
    success: {
      main: '#c17f59', // Orange sable
      light: '#d49a7a',
      dark: '#a66b47',
    },
    text: {
      primary: '#1a365d',
      secondary: '#4a5568',
      disabled: '#a0aec0',
    },
  },
  typography: {
    fontFamily: '"Cormorant Garamond", "Playfair Display", "Georgia", serif',
    h1: {
      fontFamily: '"Cormorant Garamond", "Playfair Display", serif',
      fontWeight: 500,
      letterSpacing: '0.02em',
    },
    h2: {
      fontFamily: '"Cormorant Garamond", "Playfair Display", serif',
      fontWeight: 500,
    },
    h3: {
      fontFamily: '"Cormorant Garamond", "Playfair Display", serif',
      fontWeight: 500,
    },
    h4: {
      fontFamily: '"Cormorant Garamond", "Playfair Display", serif',
      fontWeight: 500,
    },
    h5: {
      fontFamily: '"Cormorant Garamond", "Playfair Display", serif',
      fontWeight: 500,
    },
    h6: {
      fontFamily: '"Cormorant Garamond", "Playfair Display", serif',
      fontWeight: 500,
    },
    body1: {
      fontFamily: '"Source Serif 4", "Lora", "Georgia", serif',
    },
    body2: {
      fontFamily: '"Source Serif 4", "Lora", "Georgia", serif',
    },
    button: {
      fontFamily: '"Source Serif 4", "Lora", "Georgia", serif',
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '12px 24px',
          fontSize: '1rem',
          fontWeight: 500,
          letterSpacing: '0.02em',
          transition: 'transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease',
          '&:hover': {
            transform: 'translateY(-1px) scale(1.02)',
          },
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(26, 54, 93, 0.2)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${alpha('#c9a227', 0.2)}`,
          transition: 'transform 220ms ease, box-shadow 220ms ease',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${alpha('#c9a227', 0.15)}`,
          transition: 'transform 220ms ease, box-shadow 220ms ease',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          background: 'linear-gradient(90deg, #c9a227, #e6c04a)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha('#c9a227', 0.5),
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#c9a227',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollPaddingTop: 0,
          '@media (min-width: 900px)': {
            scrollPaddingTop: 0,
          },
        },
      },
    },
  },
})

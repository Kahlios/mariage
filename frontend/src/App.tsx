import { Routes, Route } from 'react-router-dom'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { weddingTheme } from '@/theme'
import { AdminDashboard } from '@/pages/AdminDashboard'
import { AdminGuests } from '@/pages/AdminGuests'
import { AdminPrintQRCodes } from '@/pages/AdminPrintQRCodes'
import { AdminSingleQR } from '@/pages/AdminSingleQR'
import { AdminLayout } from '@/pages/AdminLayout'
import { LandingPage } from '@/pages/LandingPage'
import { GuestLayout } from '@/layouts/GuestLayout'
import { CoverPage } from '@/pages/CoverPage'
import { WelcomePage } from '@/pages/WelcomePage'
import { HomePage } from '@/pages/HomePage'
import { GalleryPage } from '@/pages/GalleryPage'
import { WizardPage } from '@/pages/WizardPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={weddingTheme}>
        <CssBaseline />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin-secret" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="guests" element={<AdminGuests />} />
          <Route path="print-qrcodes" element={<AdminPrintQRCodes />} />
          <Route path="qr/:userHash" element={<AdminSingleQR />} />
          </Route>
          <Route path="/:userHash" element={<GuestLayout />}>
            <Route index element={<CoverPage />} />
            <Route path="bienvenue" element={<WelcomePage />} />
            <Route path="accueil" element={<HomePage />} />
            <Route path="galerie" element={<GalleryPage />} />
            <Route path="wizard" element={<WizardPage />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App

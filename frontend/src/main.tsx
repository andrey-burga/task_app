import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // 1. Importa esto
import './index.css'
import App from './App.tsx'
import { AuthProvider }
  from "./context/AuthContext"
import { Toaster } from "react-hot-toast"
import {
  QueryClient,
  QueryClientProvider
}
  from "@tanstack/react-query"

import { UpgradeModalProvider } from "./features/billing/UpgradeModalContext";

const queryClient =
  new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <QueryClientProvider
          client={queryClient}
        >
          <UpgradeModalProvider>
            <App />
          </UpgradeModalProvider>
        </QueryClientProvider>
        <Toaster
          toastOptions={{
            duration: 3000
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

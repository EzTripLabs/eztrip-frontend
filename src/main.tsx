import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { defaultQueryClient } from './lib/query-client'
import { router } from './routes'
import './lib/i18n'
import './style.css'

const rootElement = document.getElementById('root')

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={defaultQueryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
}

// TODO: Validar se a pipeline de validation está funcionando
// TOOD: Criar um adaptar para o axios (HttpClient)


// TODO: Configurar estado global com Zustand

// TODO: Configurar testes automatizados com Vitest
// TODO: Configurar CI/CD
// TODO: Configurar o React Hook Form e Zod para formulários
// TODO: Configurar as variaveis do tailwindcss

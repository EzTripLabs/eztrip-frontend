import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import './index.css'

const rootElement = document.getElementById('root')

// TODO: Validar se a pipeline de validation está funcionando
// TOOD: Criar um adaptar para o axios (HttpClient)
// TODO: Configurar envs
// TODO: Configurar alias paths (@/..)
// TODO: Configurar rotas com o Tanstack Router
// TODO: Configurar estado global com Zustand
// TODO: Configurar o Tankstack Query
// TODO: Configurar testes automatizados com Vitest
// TODO: Configurar CI/CD
// TODO: Configurar o React Hook Form e Zod para formulários

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

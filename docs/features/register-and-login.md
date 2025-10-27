Perfeito 👌 — agora entendi totalmente o contexto técnico e o padrão do seu front-end.
Você está montando uma arquitetura moderna, reativa e muito bem estruturada (TanStack Router + Query + Zustand + Axios + RHF + Zod), com separação clara entre **estado do app** e **estado de autenticação** (que será tratado via requests e cache, sem Context API).

Abaixo está a versão **refinada e atualizada da task**, formatada para ser usada diretamente no **GitHub Projects**, refletindo com precisão o stack e o fluxo real da sua aplicação.

---

# 🧭 Implementar Autenticação (Login e Cadastro) — EzTrip Front-End

### 📘 **Contexto**

O módulo de autenticação do back-end já está finalizado, fornecendo endpoints para registro, login, refresh e logout de usuários.
Esta task tem como objetivo implementar as telas e fluxos de **Cadastro (Register)** e **Login**, integrando-as ao back-end e estabelecendo a base do sistema de autenticação no front-end.

A autenticação usará **JWT + Refresh Token via Cookie**, e todo o fluxo será implementado seguindo o padrão **reactivo com TanStack Router + Query + Zustand + Axios**.

---

## 🎯 **Objetivo**

Implementar o fluxo completo de autenticação no front-end, incluindo:

* Tela de **Cadastro (Register)** e **Login** com validações e feedback.
* Integração com o back-end para autenticação via JWT.
* Manuseio automático de **Refresh Token** em falhas `401 Unauthorized`.
* Proteção de rotas autenticadas.

---

## ⚙️ **Stack e Padrões Técnicos**

| Componente                       | Função                                                             |
| -------------------------------- | ------------------------------------------------------------------ |
| **TanStack Router (File-based)** | Roteamento da aplicação (sem Next.js).                             |
| **TanStack Query**               | Controle de cache e mutations das requisições.                     |
| **Zustand**                      | Estado global de autenticação (armazenar AccessToken e user data). |
| **Axios**                        | Cliente HTTP com interceptores para Refresh Token.                 |
| **React Hook Form + Zod**        | Validação e controle dos formulários.                              |
| **Figma**                        | Layout base das telas de Login e Cadastro.                         |

---

## 🧩 **1. Estrutura de Pastas**

```
src/
 ├── routes/
 │     ├── auth/
 │     │     ├── login.tsx
 │     │     └── register.tsx
 │     └── trips/
 │           └── index.tsx
 ├── lib/
 │     ├── api/
 │     │     └── api.ts         # Axios instance + interceptors
 │     └── store/
 │           └── auth.store.ts  # Zustand store
 ├── services/
 │     └── authService.ts       # Chamadas à API de autenticação
 ├── hooks/
 │     └── useAuth.ts           # Hook utilitário opcional (Zustand)
 └── components/
       └── forms/
             ├── LoginForm.tsx
             └── RegisterForm.tsx
```

---

## 🔌 **2. Integração com o Back-End**

Endpoints disponíveis:

| Ação      | Método | Rota                 | Corpo esperado                     |
| --------- | ------ | -------------------- | ---------------------------------- |
| Registrar | `POST` | `/api/auth/register` | `{ email, password, name }`        |
| Login     | `POST` | `/api/auth/login`    | `{ email, password }`              |
| Refresh   | `POST` | `/api/auth/refresh`  | — (cookie enviado automaticamente) |
| Logout    | `POST` | `/api/auth/logout`   | —                                  |

---

### **`api.ts` (Axios Instance)**

```typescript
import axios from 'axios';
import { useAuthStore } from '@/lib/store/auth.store';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // necessário para enviar cookies (refresh)
});

// Interceptor de resposta para tratar refresh automático
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const authStore = useAuthStore.getState();

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await api.post('/auth/refresh');
        authStore.setAccessToken(data.accessToken);
        originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch {
        authStore.logout();
      }
    }
    return Promise.reject(error);
  }
);
```

---

## 🧠 **3. Estado Global com Zustand**

### `auth.store.ts`

```typescript
import { create } from 'zustand';

type AuthState = {
  accessToken: string | null;
  user: { id: string; name: string; email: string } | null;
  setAccessToken: (token: string) => void;
  setUser: (user: AuthState['user']) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setAccessToken: (token) => set({ accessToken: token }),
  setUser: (user) => set({ user }),
  logout: () => set({ accessToken: null, user: null }),
}));
```

---

## 🔄 **4. AuthService**

### `authService.ts`

```typescript
import { api } from '@/lib/api/api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: () => api.post('/auth/refresh'),
  logout: () => api.post('/auth/logout'),
};
```

---

## 🧭 **5. Fluxo das Páginas**

### **`login.tsx`**

* Usa `useMutation` para autenticar via `authService.login`.
* Ao sucesso:

  * Atualiza `accessToken` no Zustand.
  * Redireciona para `/trips` via TanStack Router.
* Campos: E-mail e Senha.
* Validação com Zod e React Hook Form.

### **`register.tsx`**

* Usa `useMutation` para registro via `authService.register`.
* Redireciona para `/login` após sucesso.
* Campos: Nome, E-mail, Senha, Confirmar Senha.
* Validação com Zod e React Hook Form.

---

## 🧱 **6. Proteção de Rotas**

Crie um wrapper para proteger páginas autenticadas:

```tsx
import { useAuthStore } from '@/lib/store/auth.store';
import { Navigate, Outlet } from '@tanstack/react-router';

export const ProtectedRoute = () => {
  const { accessToken } = useAuthStore();
  if (!accessToken) return <Navigate to="/auth/login" replace />;
  return <Outlet />;
};
```

---

## ✅ **7. Critérios de Aceite**

* [ ] Telas de Login e Cadastro implementadas conforme Figma.
* [ ] Integração completa com o back-end via Axios.
* [ ] Refresh Token automático em erros 401.
* [ ] Zustand armazenando AccessToken e dados do usuário.
* [ ] Rotas protegidas com TanStack Router.
* [ ] Feedback visual (loading, erro, sucesso).
* [ ] Validações com Zod + React Hook Form.

---

## 💡 **Extras (Opcional / Futuro)**

* Persistir sessão em `localStorage` com **Zustand persist**.
* Adicionar botão “Sair” no menu principal (chamando `authService.logout`).
* Exibir dados do usuário logado (nome, avatar) no header.
* Implementar toast notifications com `sonner` ou `react-hot-toast`.

---

## 🧩 **Fluxo de Autenticação (Mermaid)**

```mermaid
sequenceDiagram
  participant User
  participant Frontend
  participant API

  User->>Frontend: Submete login
  Frontend->>API: POST /auth/login (email, senha)
  API-->>Frontend: accessToken + refreshToken (cookie)
  Frontend->>Frontend: Salva accessToken (Zustand)
  Frontend->>API: Requisições autenticadas (Bearer token)
  API-->>Frontend: 401 (token expirado)
  Frontend->>API: POST /auth/refresh (cookie)
  API-->>Frontend: Novo accessToken
  Frontend->>Frontend: Atualiza estado e repete requisição
```

---

Quer que eu adicione um pequeno **checklist técnico para o dev** (ex: criar schema Zod, configurar interceptors, definir mutation hooks, etc.) no final da task pra guiar a implementação passo a passo? Isso ajuda muito na hora de dividir a task entre o dev e o reviewer.

# EzTrip — Web

Interface do **EzTrip**, uma aplicação web para organizar viagens em grupo: convites, permissões, eventos, despesas divididas, lista de bagagem e notificações em tempo real.

Trabalho de conclusão de curso de Análise e Desenvolvimento de Sistemas (FATEC Ipiranga, 2026), desenvolvido em trio. Este repositório é a interface; a API está em [EzTripLabs/eztrip-backend](https://github.com/EzTripLabs/eztrip-backend) e a documentação do TCC em [EzTripLabs/documentation](https://github.com/EzTripLabs/documentation).

`React 19` · `TypeScript` · `Vite` · `TanStack Router` · `TanStack Query` · `Zustand` · `Tailwind CSS 4` · `Radix UI` · `SignalR` · `i18next`

## O que o sistema faz

- **Landing** pública, com termos de uso e política de privacidade.
- **Conta**: cadastro, confirmação de e-mail, recuperação de senha e login com Google.
- **Viagens**: listagem, criação, detalhes e configurações.
- **Convites**: link com QR code, convite por e-mail e tela pública de aceite.
- **Participantes** e permissões por módulo — quem não é administrador vê só o que foi liberado.
- **Eventos** da viagem, com tela de detalhe.
- **Despesas** e orçamento por participante.
- **Lista de bagagem** colaborativa.
- **Notificações em tempo real** por SignalR.
- **Perfil** com edição de dados e avatar com recorte.
- **Dois idiomas**: português e inglês.

## Arquitetura

Cada página segue MVVM, com três arquivos: `page.model.ts` (dados e regras), `page.tsx` (ligação com o estado) e `page.view.tsx` (componente sem lógica). O componente visual recebe tudo por props, então dá para olhar uma tela e saber o que ela mostra sem seguir efeito colateral.

```
src/
  pages/
    public/         landing, convite, termos, privacidade
    private/        viagens, eventos, despesas, bagagem, participantes, perfil
    auth/           login, cadastro, confirmação, recuperação
  components/       UI compartilhada
  services/         cliente HTTP e serviços por domínio
  stores/           estado global de UI (Zustand)
  real-time-handlers/  um handler por mensagem do SignalR
  hooks/            hooks reutilizáveis
  i18n/             pt-br, en-us e o contrato de tradução
  lib/              configuração de query client, i18n e utilitários
```

```mermaid
flowchart LR
  P[Página .view] --> V[page.tsx]
  V --> Q[TanStack Query]
  V --> Z[Zustand]
  Q --> H[services/http-client]
  H --> A[API .NET]
  A -. SignalR .-> R[real-time-handlers]
  R --> Q
```

## Decisões

**MVVM por página, não componente gigante.** A separação entre modelo, ligação e view deixa a regra testável sem renderizar, e a view reaproveitável. O custo é mais arquivos por tela — aceitável num projeto em que a mesma tela precisa de permissão, tempo real e dois idiomas.

**TanStack Query para estado do servidor, Zustand só para UI.** Dado que vem da API tem cache, invalidação e refetch; o que é escolha de tela (aba aberta, filtro) fica no Zustand. Misturar os dois é o caminho mais curto para cache inconsistente.

**TanStack Router com rotas tipadas.** Parâmetro de rota e busca são verificados em tempo de compilação; link quebrado vira erro de build, não tela em branco.

**React Hook Form com Zod.** O mesmo schema valida o formulário e tipa o payload. Erro de validação aparece antes de qualquer requisição.

**Radix UI com Tailwind e CVA.** Componente acessível por padrão (foco, teclado, ARIA) e variante de estilo declarada em vez de espalhada por classes condicionais.

**i18n com contrato tipado.** `translation-contract.ts` define o conjunto de chaves; `pt-br` e `en-us` precisam cobri-lo inteiro, ou o TypeScript quebra. Tradução faltando deixa de ser bug em produção.

**SignalR tratado por handler.** Cada mensagem do servidor tem um arquivo em `real-time-handlers`, que atualiza o cache do Query. O componente não sabe que existe WebSocket.

**Biome no lugar de ESLint e Prettier.** Uma ferramenta, uma configuração, e o mesmo comando no CI e no pre-commit via Husky.

**nginx com proxy para a API.** O mesmo container serve o SPA e encaminha `/api`, com os cabeçalhos de upgrade que o SignalR exige — sem CORS no navegador.

## Como rodar

Pré-requisitos: Node 24, pnpm 11 e a API rodando (http://localhost:5000).

```bash
pnpm install
cp .env.example .env    # VITE_API_URL=http://localhost:5000
pnpm dev
```

A aplicação sobe em http://localhost:5173.

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Checagem de tipos e build de produção |
| `pnpm test` | Testes com Vitest |
| `pnpm lint` | Biome check |
| `pnpm check-types` | `tsc -b` |

Para subir em container, o `Dockerfile` gera a imagem com nginx; no compose da organização, o proxy aponta para o serviço `api`.

## Testes

```bash
pnpm test
```

Vitest com Testing Library, cobrindo componentes e hooks.

## Deploy

| Workflow | O que faz |
| --- | --- |
| `validations.yml` | Formatação, lint, tipos e testes em pull request |
| `deploy.yml` | Build, envio para o S3 e invalidação do CloudFront |
| `app-publish.yml` | Imagem publicada no GHCR |

## Limites conhecidos

- SPA estática: sem SSR e sem renderização no servidor.
- Sem PWA nem cache offline.
- Sem teste de ponta a ponta; a cobertura é de componente e hook.

## Licença

Ver [LICENSE](LICENSE).

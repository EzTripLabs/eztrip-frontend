## Arquitetura v1 — Packing List com Auto-save (sem botão Salvar)

### Resumo
Vamos adotar uma arquitetura de **auto-save com patch granular** usando:
- **Persistência:** debounce de `600ms` para campos de texto + flush em eventos importantes.
- **Concorrência:** **Last write wins** com versionamento para detectar e tratar inconsistências.
- **Banco:** **modelo híbrido relacional** (tabelas para lista/categoria/item + JSON apenas para metadados/snapshot auxiliar).
- **Frontend forms:** **sem RHF na tela dinâmica**, usando estado local + React Query; **Zod na borda** (contrato de request/response no hook/service).
- **UX de falha:** banner discreto persistente + retry automático com backoff.

---

## Decisões Fechadas
1. Estratégia de salvamento: `Debounce + flush eventos`.
2. Política de concorrência: `Last write wins`.
3. Modelo de dados: `Híbrido relacional`.
4. Escrita para API: `Patch granular`.
5. Stack de formulário da tela: `Sem RHF, com Zod na borda`.
6. Debounce: `600ms`.
7. Erro de save: `Banner discreto + retry automático`.

---

## Design de Persistência (quando enviar ao servidor)

### Regras de envio
1. **Texto de item/categoria**
   - Enfileirar operação local.
   - Debounce de `600ms` por entidade/campo.
   - Enviar patch quando debounce expirar.

2. **Ações discretas (toggle/add/remove/reorder/apply template)**
   - Enviar patch **imediato** (sem esperar debounce), mantendo responsividade.

3. **Flush obrigatório**
   - `onBlur` de campos editáveis.
   - troca de rota/unmount da página.
   - `visibilitychange` para hidden.
   - `beforeunload` (com `sendBeacon`/fallback quando possível).

4. **Fila local de operações**
   - Garantir ordem de envio por lista (`packingListId`).
   - Coalescer operações redundantes (ex.: múltiplos edits do mesmo campo antes de enviar).

---

## Modelo de Dados Relacional (híbrido)

### Tabelas principais
1. `packing_lists`
   - `id`, `trip_id` (unique), `version` (int), `updated_at`, `updated_by`
   - `metadata_json` (jsonb, opcional: preferências, flags de UX)
   - `snapshot_json` (jsonb opcional para auditoria/debug/recovery; não como fonte primária)

2. `packing_categories`
   - `id`, `packing_list_id`, `name`, `icon_key`, `is_custom`, `sort_order`, `deleted_at`

3. `packing_items`
   - `id`, `category_id`, `title`, `checked`, `quantity`, `sort_order`, `deleted_at`, `updated_at`

### Por que esse desenho
- Permite writes granulares e menor colisão no auto-save.
- Mantém consultas futuras eficientes (analytics, filtros, relatórios).
- JSON fica para flexibilidade pontual, sem comprometer integridade principal.

---

## Contratos de API (v1 sugerida)

### Leitura
1. `GET /trips/:tripId/packing-list`
   - Retorna lista completa normalizada + `version`.

### Escrita incremental
1. `PATCH /packing-lists/:id`
   - Body:
     - `baseVersion` (opcional/recomendado)
     - `operations: Array<Operation>`
   - `Operation` (union):
     - `category.create | update | delete | reorder`
     - `item.create | update | toggle | delete | reorder`
     - `template.apply`
   - Resposta:
     - `appliedVersion`
     - `serverState` (opcional parcial) ou `changedEntities`

### Concorrência (LWW com segurança mínima)
- Servidor sempre incrementa `version`.
- Se `baseVersion` muito defasada:
  - ainda pode aplicar (LWW), mas retorna `conflictHint: true`.
- Frontend invalida/refetch quando detectar drift relevante.

---

## Integração Frontend (sem código, apenas desenho)

### Estado e sync
1. `draftState` local para edição imediata.
2. `syncState` por lista:
   - `idle | saving | synced | error | retrying`.
3. Hook dedicado de autosave:
   - recebe mudanças semânticas (`operation builder`),
   - gerencia debounce, fila, flush e retry/backoff.

### React Query
- Query principal da lista por `tripId`.
- Mutation única de patch com `onMutate` otimista.
- Em erro: rollback seletivo apenas quando necessário + manter banner de erro.
- Em sucesso: atualizar cache com `appliedVersion`.

### Zod (na borda)
- Validar:
  - payload de operações antes de enviar.
  - resposta da API.
- Objetivo: detectar contratos quebrados cedo sem acoplar RHF à UI dinâmica.

### RHF
- Não usar no miolo da lista dinâmica.
- Pode ser usado só em inputs pontuais de modal/drawer simples no futuro, se necessário.

---

## UX/Produto (comportamento esperado)

1. Usuário edita sem pensar em salvar.
2. Indicador discreto de estado:
   - `Saving...`, `Saved`, `Connection issue - retrying`.
3. Em falha:
   - banner fixo discreto no topo da tela de packing.
   - retry automático exponencial.
   - ação manual “Tentar novamente”.

---

## Casos de Teste e Cenários

### Unidade
1. Coalescência de operações de texto no debounce.
2. Flush em blur/route leave/visibility change.
3. Construção correta de `Operation` por ação de UI.
4. Zod rejeitando payload/resposta inválidos.

### Integração frontend
1. Toggle/add/remove enviados imediatamente.
2. Digitação rápida gera 1 patch final por debounce.
3. Erro de rede ativa banner + retry + recuperação.
4. Reabertura da tela reflete estado persistido.

### Concorrência
1. Duas abas editando o mesmo item (LWW).
2. Respostas fora de ordem não corrompem o estado local.
3. Drift de versão dispara refetch controlado.

### E2E
1. Fluxo completo: criar categoria, editar item, fechar tela, voltar e validar persistência.
2. Aplicar template inicial no empty state e validar foco no primeiro item vazio.
3. Simular offline/online e validar retry.

---

## Rollout sugerido

1. **Fase A:** leitura + patch mínimo (`item.update/toggle`, `category.create`) com autosave.
2. **Fase B:** operações restantes (reorder/delete/template.apply).
3. **Fase C:** observabilidade e tuning (latência média de save, taxa de erro, retries).

---

## Assumptions e Defaults explícitos
1. Não haverá implementação de backend nesta etapa, apenas especificação.
2. `trip_id` tem no máximo uma packing list ativa.
3. Soft delete será usado para categorias/itens.
4. Debounce global inicial de `600ms`.
5. LWW é aceitável para v1 sem merge semântico.
6. JSON não será fonte primária de leitura de negócio.

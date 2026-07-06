# TODO — Arquitetura (App/Backend separados)

Roadmap técnico. Não confundir com `.claude/TODO.md` (checklist de features do produto).

## Decisão

Alvo: **API/backend separado do app** — o app RN vira client puro, sem lógica de
servidor dentro do mesmo repo/bundle. Motivo: hoje o backend (tRPC/Express/Drizzle
em `server/`, `drizzle/`, `shared/_core`) existe no repo mas não é usado — o app é
100% local-first (AsyncStorage) e busca alimentos direto do client na Open Food
Facts, sem proxy.

**Enquanto essa migração não acontece: não mudar o comportamento atual.** O app
precisa continuar funcionando exatamente como hoje. As mudanças abaixo são só
preparação (isolar pontos de acoplamento) até decidir migrar de verdade.

## Estado atual (as-is)

- App: RN/Expo, estado local via `lib/macro-context.tsx` + AsyncStorage.
- Busca de alimento: client → Open Food Facts direto (`lib/food-api.ts`), sem
  proxy, sem cache persistente (só `Map` em memória, perdido a cada restart).
- STT: `expo-speech-recognition`, on-device, não depende de backend.
- Backend: `server/` + `drizzle/` + `shared/_core` — infra de tRPC/Express/OAuth
  Manus/MySQL completa, mas **zero uso real** pelo app. `.env`/keys nem existem
  no projeto (`BUILT_IN_FORGE_API_URL`/`KEY` ausentes).
- URLs externas hardcoded centralizadas em `lib/config.ts` (feito — ver Fase 1).

## Estado alvo (to-be)

- App RN só client: nenhuma chamada direta a API de terceiro.
- Backend próprio (fora do repo do app, ou pasta irmã com deploy independente)
  expõe API estável:
  - proxy de busca de alimento (cache real com TTL, rate-limit, normalização
    dos dados da OFF antes de chegar no client)
  - eventualmente sync/backup entre devices (hoje é só local, um device = um
    histórico)
- App fala só com esse backend via um client tipado — nunca direto com OFF/Whisper.

## Fases

### Fase 1 — Preparação (agora, sem quebrar nada)

- [x] Centralizar URLs externas hardcoded num único lugar (`lib/config.ts`) em
      vez de espalhadas em `lib/food-api.ts`.
- [x] Marcar `server/`, `drizzle/`, `shared/_core` como "não usado, decisão
      pendente" com comentário apontando pra este arquivo.
- [ ] Isolar toda chamada de rede de alimento atrás de uma interface única
      (`FoodApiClient` ou similar) em `lib/food-api.ts` — mesma assinatura
      pública (`searchFoods`, `searchFoodsWithManual`, `searchFoodsByBarcode`),
      implementação trocável por dentro. Hoje as funções já são a fronteira de
      fato; falta só formalizar como "a única porta de saída pra rede".
- [ ] Mesma coisa pro STT: hoje `ExpoSpeechRecognitionModule` é chamado direto
      dentro de `lib/use-speech-to-text.ts` (usado por `food-search.tsx`). Se um
      dia quisermos fallback via Whisper (backend), isolar atrás de um client
      também evita reescrever a tela.

### Fase 2 — Decisão sobre o backend atual

- [ ] Escolher entre:
  - (a) **Deletar** `server/`, `drizzle/`, `shared/_core`, `app/oauth/`, deps
    relacionadas (`express`, `mysql2`, `drizzle-orm`, `drizzle-kit`, `axios`,
    `jose`, `cookie`) — reduz peso e confusão se não vamos aproveitar nada.
  - (b) **Promover** esse boilerplate como esqueleto real do futuro backend
    (já tem tRPC + auth + Whisper prontos) — só faria sentido se a stack MySQL/
    Manus OAuth for a que realmente queremos usar em produção.
  - Sem decisão tomada ainda. Enquanto isso, não expandir nem deletar.

### Fase 3 — Extração

- [ ] Mover o backend (escolhido na Fase 2) pra fora do repo do app — repo
      próprio ou pasta irmã fora do bundle RN (Metro não deve nem enxergar).
- [ ] Implementar endpoint de busca de alimento (proxy OFF + cache real).
- [ ] Trocar a implementação interna do `FoodApiClient` (da Fase 1) pra apontar
      pro backend próprio, atrás de env var / feature flag — rollback fácil se
      der problema.

### Fase 4 — Sync (opcional, futuro, sem compromisso ainda)

- [ ] Avaliar se histórico/metas devem sincronizar entre devices (hoje um
      device = um AsyncStorage local, sem sync).
- [ ] Se sim: endpoint de sync + auth de verdade (o `oauth/`/`_core` atual é
      boilerplate de template, não validado pra esse uso).

## Riscos / não fazer agora

- Não remover `server/`/`drizzle/` ainda — nada depende deles hoje, mas a
  decisão de deletar vs. promover (Fase 2) ainda não foi tomada.
- Não trocar comportamento de busca hoje — só isolar atrás de interface.
- App tem que continuar 100% funcional local-first durante todo esse processo.

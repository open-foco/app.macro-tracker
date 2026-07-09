# TODO — Arquitetura (App/Backend separados)

Roadmap técnico de uma eventual separação app/backend. Fora de escopo por agora
(ver decisão abaixo) — não confundir com um backlog de features.

## Decisão

O boilerplate de backend que vinha no template (`server/`, `drizzle/`,
`shared/`, tRPC, OAuth/Manus, MySQL) foi **removido** (2026-07): tinha zero uso
real pelo app, que é 100% local-first via AsyncStorage e busca alimentos direto
do client na Open Food Facts, sem proxy. Nada dependia dessa infra, então não
fazia sentido continuar carregando esse peso morto no repo.

Uma separação app/API "de verdade" (proxy de busca com cache real, sync entre
devices) é uma evolução válida, mas fica para um momento futuro, sob demanda —
não é trabalho em andamento agora.

## Estado atual (as-is)

- App: RN/Expo, estado local via `lib/macro-context.tsx` + AsyncStorage.
- Busca de alimento: TACO local primeiro (`lib/taco-foods.ts`), fallback client
  → Open Food Facts direto (`lib/food-api.ts`), sem proxy, sem cache
  persistente (só `Map` em memória, perdido a cada restart).
- STT: `expo-speech-recognition`, on-device, não depende de backend.
- URLs externas hardcoded centralizadas em `lib/config.ts`.

## Se/quando essa separação voltar à mesa

- Isolar toda chamada de rede de alimento atrás de uma interface única
  (`FoodApiClient` ou similar) em `lib/food-api.ts` — mesma assinatura pública
  (`searchFoods`, `searchFoodsByBarcode`), implementação trocável por dentro.
- Mesma coisa pro STT: hoje `ExpoSpeechRecognitionModule` é chamado direto
  dentro de `lib/use-speech-to-text.ts` (usado por `food-search.tsx`). Se um
  dia quisermos fallback via Whisper (backend), isolar atrás de um client
  também evita reescrever a tela.
- Implementar o backend (proxy OFF com cache real + rate-limit) fora do repo
  do app — repo próprio ou pasta irmã fora do bundle RN (Metro não deve nem
  enxergar).
- Avaliar sync de histórico/metas entre devices (hoje é só local, um device =
  um histórico) — precisaria de auth de verdade, a ser desenhada do zero (o
  OAuth/Manus removido não era validado pra esse uso).

## Riscos / não fazer agora

- Não trocar o comportamento de busca hoje — qualquer isolamento futuro
  (`FoodApiClient`) deve preservar a mesma assinatura e resultado.
- App tem que continuar 100% funcional local-first durante todo esse processo.

# CONTEXT.md — MacroTracker

Contexto técnico do projeto pra referência rápida (humano ou IA).

## O que é

App mobile (Expo/React Native) de controle de macronutrientes, dark mode, em pt-BR.
Nome: MacroTracker. Versão atual v2.0. Licença MIT.

## Stack

- **React Native 0.81** + **Expo 54** (Expo Router p/ navegação file-based)
- **NativeWind** (Tailwind pra RN) + tema custom dark mode
- **react-native-svg** — anel de calorias, gráficos de linha
- **AsyncStorage** — persistência local (fonte de verdade dos dados do app)
- **TanStack Query + tRPC + Drizzle ORM + Express** — infra de backend presente no repo, mas é boilerplate de template (pasta `_core` em `lib/`, `server/`, `shared/`). App real roda 100% local, sem backend próprio em uso ativo.
- **Zod** — validação
- **Vitest** — testes unitários (25 passando: text-parser, macro-calculations, undo stack)
- Gerenciador de pacotes: **pnpm 9.12**

## Estrutura

```
app/                  Telas (Expo Router)
  (tabs)/             index (Home/Dashboard), meals, history, stats, more
  food-search.tsx      modal de busca de alimento (TACO local + Open Food Facts), com mic pra ditar
                        a busca; detecta múltiplos alimentos no texto/fala ("50g aveia 10g feijão")
                        e vira tela de revisão em lote (checkbox + troca de candidato)
  barcode-scanner.tsx    leitor de código de barras
  favorites.tsx / saved-meals.tsx / notifications-settings.tsx
  dev/theme-lab.tsx      tela de dev pra testar tema
  oauth/callback.tsx     leftover de template (não usado no fluxo real)
  _layout.tsx

lib/
  macro-context.tsx    Estado global (Context API) — dia atual, refeições, metas,
                        histórico, undo stack, settings. Persiste via AsyncStorage.
  types.ts             Tipos centrais: Food, FoodEntry, MealSection, DayLog, Goals,
                        SavedMeal, AppSettings, CalendarDay + helpers de cálculo
                        (calculateMacros, sumMacros, getTodayDate etc.)
  food-api.ts          Client Open Food Facts (endpoint BR + fallback world),
                        cache de busca, dedupe/filtro de alimentos BR, busca por barcode
  text-parser.ts       Parser de texto livre → múltiplos alimentos
  _core/               boilerplate de template (api, auth, theme, manus-runtime) — infra
                        genérica não específica do MacroTracker

server/ , shared/      Infra tRPC/Express/Drizzle de template — não é o backend do app
                        (dados ficam no device via AsyncStorage)

drizzle/               Schema/migrations SQL — parte do boilerplate, não usado pelo
                        fluxo principal do app (sem persistência remota ativa)

components/            MacroRing, MacroBar, MacroCard, ScreenContainer, ThemedView etc.
constants/theme.ts     Paleta de cores
.claude/DESIGN.md       Doc de design (paleta, telas, fluxos, componentes)
.claude/TODO.md         Checklist de features (v1.0 + v2.0), praticamente tudo [x]
tests/                  vitest: auth.logout, macro-calculations, text-parser
```

## Modelo de dados (lib/types.ts)

- `Food` — nome, marca, `per100g` (Macros), opcional serving/barcode/isManual
- `FoodEntry` — Food + quantidade(g) + macros calculadas + timestamp
- `MealSection` — seção de refeição (nome, entries, order)
- `DayLog` — dia (data, meals, totalMacros, manuallyMarked)
- `Goals` — metas diárias (calories/protein/carbs/fat)
- `SavedMeal` — template de refeição reutilizável
- `AppSettings` — margem de erro do calendário de aderência (padrão 5%), notificações

## Paleta (dark mode default)

| Token | Hex |
|---|---|
| Background | `#0D0D0D` |
| Surface | `#1A1A1A` |
| Primary (verde) | `#00E5A0` |
| Accent (laranja) | `#FF6B35` |
| Protein (azul) | `#3B82F6` |
| Carbs (amarelo) | `#F59E0B` |
| Fat (vermelho) | `#EF4444` |

## Navegação (tab bar)

Home (Dashboard) · Refeições · Histórico · Estatísticas · Mais (Metas/Favoritos/Refeições Salvas/Config)

## Features principais

Metas diárias · registro de refeições por seção · busca Open Food Facts (filtro BR) ·
dashboard com anel SVG · calendário de aderência (margem configurável) · gráficos 7 dias
(stats.tsx) · favoritos · refeições salvas (templates) · registro por texto multi-alimento ·
undo de remoção (últimos 5) · alimentos manuais · scanner de código de barras ·
notificações (3 lembretes/dia) · copiar dia anterior · reset diário automático.

## Scripts

```
pnpm dev          # server + Metro juntos
pnpm dev:metro    # só Metro/Expo
pnpm test         # vitest
pnpm check        # tsc --noEmit
pnpm lint         # expo lint
pnpm db:push      # drizzle generate + migrate (infra de template, não usada pelo app)
pnpm qr           # gera QR pro Expo Go
```

## Pontos de atenção

- Repo nasceu de um **template genérico** (pastas `_core`, `server/`, `drizzle/`, oauth) —
  essa infra de backend/auth/db não é usada pela lógica real do app, que é local-first
  via AsyncStorage. Ao mexer em algo, checar se é boilerplate ou código do app antes de
  "consertar" ou remover.
- Trabalho em andamento (working tree sujo no momento desta análise): mudanças em
  `app/(tabs)/meals.tsx`, `app/food-search.tsx`, `lib/food-api.ts` — parecem ajustes na
  busca/adição de alimentos. `app/text-input.tsx` e `app/audio-input.tsx` foram removidos:
  fundidos dentro de `food-search.tsx`, que agora cobre busca única e registro em lote
  (texto ou voz) na mesma tela.
- Commits de checkpoint até agora estão em português, mensagens grandes (não seguem
  Conventional Commits estrito, exceto os 2 últimos).

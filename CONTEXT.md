# CONTEXT.md — MacroTracker

Contexto técnico do projeto pra referência rápida (humano ou IA).

## O que é

App mobile (Expo/React Native) de controle de macronutrientes, dark mode, em pt-BR.
Nome: MacroTracker. Versão atual v2.0. Licença MIT.

## Stack

- **React Native 0.81** + **Expo 54** (Expo Router p/ navegação file-based)
- **NativeWind** (Tailwind pra RN) + tema custom dark mode
- **react-native-svg** — anel de calorias, gráficos de linha
- **AsyncStorage** — persistência local (única fonte de verdade dos dados do app, sem backend)
- **expo-speech-recognition** — dictation on-device (busca e registro por voz), sem depender de backend
- **Zod** — validação
- **Vitest** — testes unitários (text-parser, macro-calculations, taco-foods)
- Gerenciador de pacotes: **pnpm 9.12**

O repo nasceu de um template genérico que incluía backend (tRPC/Express/Drizzle/MySQL)
e OAuth (Manus). Essa infra tinha zero uso real pelo app e foi **removida** (2026-07) —
ver `TODO.md` para o histórico da decisão e o que fica pra uma eventual separação
app/API futura.

## Estrutura

```
app/                  Telas (Expo Router)
  (tabs)/             index (Home/Dashboard), meals, history, stats, more
  food-search.tsx      tela única de busca/adição de alimento: aba Buscar (TACO local +
                        Open Food Facts, com mic pra ditar) + Favoritos + Manual. Detecta
                        múltiplos alimentos no texto/fala ("50g aveia 10g feijão") e troca
                        pra fluxo de revisão em lote (FoodReviewList) em vez de busca única
  barcode-scanner.tsx    leitor de código de barras
  favorites.tsx / saved-meals.tsx / notifications-settings.tsx
  dev/theme-lab.tsx      tela de dev pra testar tema
  _layout.tsx

lib/
  macro-context.tsx    Estado global (Context API) — dia atual, refeições, metas,
                        histórico, favoritos, settings. Persiste via AsyncStorage.
  types.ts             Tipos centrais: Food, FoodEntry, MealSection, DayLog, Goals,
                        SavedMeal, AppSettings, CalendarDay + helpers de cálculo
                        (calculateMacros, sumMacros, getTodayDate etc.)
  config.ts            Único ponto de URLs externas hardcoded (Open Food Facts base/world)
  food-api.ts          Busca de alimento: TACO local primeiro (page 1), fallback Open Food
                        Facts (endpoint BR + fallback world) se TACO não achar nada; cache
                        de busca em memória (Map, até 100 entradas); fila com gap mínimo
                        entre requests pra evitar rate-limit (503/429) da OFF; busca por
                        barcode
  taco-foods.ts        Busca por palavra-chave na Tabela TACO local (`taco-data.json`,
                        NEPA/UNICAMP, domínio público) — evita que termos genéricos
                        ("arroz", "batata") caiam em produtos industrializados aleatórios
                        da OFF em vez do alimento em si
  taco-data.json       Dados da tabela TACO (~1500+ alimentos), trimmed pros macros usados
  text-parser.ts       Parser de texto livre → múltiplos alimentos (quantidade + unidade:
                        g, unidade, colher de sopa/chá, xícara)
  use-food-review.ts   Hook com estado/lógica compartilhada do fluxo "texto/voz → parse →
                        busca candidatos por item → usuário confirma/troca → adiciona em lote"
  use-speech-to-text.ts Hook de STT (expo-speech-recognition) usado pelo mic em food-search
  theme-provider.tsx   Contexto de tema (dark mode default) + integração com NativeWind
  _core/               nativewind-pressable.ts (fix de className+Pressable) e
                        manus-runtime.ts (sync de safe-area quando roda em iframe de preview)

components/
  food-review-list.tsx  Lista de revisão do fluxo de registro em lote (checkbox por item,
                        troca de candidato via picker, selecionar todos)
  macro-ring.tsx / macro-bar.tsx / macro-card.tsx / screen-container.tsx / themed-view.tsx
  ui/icon-symbol.tsx (+ .ios.tsx) / haptic-tab.tsx

constants/theme.ts     Paleta de cores (re-exporta de lib/_core/theme.ts)
TODO.md                Histórico da remoção do boilerplate de backend + roadmap pra uma
                        eventual separação app/API futura (fora de escopo por agora)
tests/                  vitest: macro-calculations, text-parser, taco-foods
```

## Modelo de dados (lib/types.ts)

- `Food` — nome, marca, `per100g` (Macros), `source` ('manual' | 'openfoodfacts' | 'taco' | 'saved'), opcional serving/barcode/isManual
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

Metas diárias · registro de refeições por seção · busca de alimento com TACO local
(prioritário pra genéricos/caseiros) + Open Food Facts (filtro BR) como fallback ·
dashboard com anel SVG · calendário de aderência (margem configurável) · gráficos 7 dias
(stats.tsx) · favoritos · refeições salvas (templates) · registro por texto/voz
multi-alimento com tela de revisão em lote · scanner de código de barras · notificações
(3 lembretes/dia) · copiar dia anterior · reset diário automático.

## Scripts

```
pnpm dev          # Metro/Expo
pnpm test         # vitest
pnpm check        # tsc --noEmit
pnpm lint         # expo lint
pnpm qr           # gera QR pro Expo Go
```

## Pontos de atenção

- Todo `StyleSheet.create` de tela é memoizado com `useMemo(() => ..., [colors])` — evita
  recriar os objetos de estilo em todo re-render (ex.: a cada tecla digitada). Ao adicionar
  uma tela nova, seguir o mesmo padrão.
- `hooks/use-color-scheme.ts` delega pro `theme-provider.tsx` (contexto próprio do app, dark
  por padrão) — não existe mais variante `.web.ts` separada; web e native usam a mesma fonte
  de verdade de tema.
- `lib/_core/manus-runtime.ts` ainda é usado (sync de safe-area insets quando o app roda
  dentro do iframe de preview da plataforma Manus, via `app/_layout.tsx`) — não é dead code,
  mesmo sendo específico da plataforma onde o projeto foi criado.
- Commits de checkpoint estão em português, mensagens grandes (não seguem Conventional
  Commits estrito).

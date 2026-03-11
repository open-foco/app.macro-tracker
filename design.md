# MacroTracker — Design Document

## Brand & Visual Identity

- **App Name:** MacroTracker
- **Tagline:** Controle seus macros, conquiste seus objetivos
- **Color Palette (Dark Mode Default):**
  - Background: `#0D0D0D` (quase preto, mais profundo)
  - Surface: `#1A1A1A` (cards e painéis)
  - Surface2: `#242424` (elementos elevados)
  - Primary: `#00E5A0` (verde neon — energia, saúde)
  - Accent: `#FF6B35` (laranja — calorias, destaque)
  - Protein: `#3B82F6` (azul — proteína)
  - Carbs: `#F59E0B` (amarelo — carboidratos)
  - Fat: `#EF4444` (vermelho — gordura)
  - Foreground: `#F0F0F0`
  - Muted: `#6B7280`
  - Border: `#2A2A2A`
  - Success: `#00E5A0`
  - Warning: `#F59E0B`
  - Error: `#EF4444`

## Screen List

1. **Dashboard (Home)** — Visão geral do dia atual
2. **Refeições** — Lista de refeições do dia com alimentos
3. **Buscar Alimento** — Modal de busca + adição manual
4. **Metas** — Configuração de metas diárias de macros
5. **Histórico** — Lista de dias passados com macros
6. **Calendário** — Calendário de aderência à dieta
7. **Favoritos** — Alimentos e refeições favoritas
8. **Refeições Salvas** — Templates de refeições reutilizáveis
9. **Configurações** — Margem de erro, preferências

## Primary Content & Functionality

### Dashboard (Home)
- Anel/barra circular de calorias (consumido vs meta)
- Cards de macros: Proteína, Carboidrato, Gordura
- Barras de progresso para cada macro
- Resumo rápido: kcal restante, proteína restante
- Lista compacta das refeições do dia
- Botão de ação rápida: "Adicionar Refeição"
- Data atual no topo

### Refeições
- Lista de seções de refeições (Café, Almoço, Jantar, Lanche, Ceia)
- Cada seção expansível mostrando alimentos
- Total de macros por seção
- Botão "+" para adicionar alimento em cada seção
- Botão para adicionar nova seção customizada
- Opção de copiar dia anterior

### Buscar Alimento (Modal)
- Campo de busca com debounce
- Resultados da Open Food Facts API
- Opção "Adicionar manualmente"
- Ao selecionar: input de quantidade (g ou porção)
- Preview dos macros calculados em tempo real

### Metas
- Inputs para: Calorias, Proteína, Carboidrato, Gordura
- Calculadora de TDEE (opcional)
- Salvar e aplicar

### Histórico
- Lista de dias anteriores
- Cada item: data, calorias, macros, status (dentro/fora da meta)
- Tap para ver detalhes do dia

### Calendário
- Calendário mensal
- Dias coloridos: verde (dentro da meta), vermelho (fora), cinza (sem dados)
- Margem de erro configurável
- Tap para marcar dia manualmente

### Favoritos
- Lista de alimentos favoritos
- Adicionar/remover favorito
- Tap para adicionar ao dia atual

### Refeições Salvas
- Templates de refeições (ex: "Prato padrão de almoço")
- Adicionar todos os alimentos com 1 clique
- Criar/editar/deletar templates

## Key User Flows

### Fluxo Principal: Registrar Alimento
1. Home → Tela Refeições
2. Tap "+" na seção desejada
3. Modal de busca abre
4. Digitar nome do alimento → resultados aparecem
5. Selecionar alimento → input de quantidade
6. Confirmar → macros calculados e adicionados
7. Dashboard atualiza em tempo real

### Fluxo: Configurar Metas
1. Tab "Metas" → formulário
2. Inserir valores → Salvar
3. Dashboard reflete novas metas

### Fluxo: Ver Histórico
1. Tab "Histórico" → lista de dias
2. Tap em um dia → detalhes
3. Ver alimentos e macros daquele dia

### Fluxo: Usar Refeição Salva
1. Tela Refeições → "Refeições Salvas"
2. Selecionar template
3. Escolher seção destino
4. Confirmar → todos os alimentos adicionados

## Navigation Structure

```
Tab Bar:
├── 🏠 Home (Dashboard)
├── 🍽️ Refeições
├── 📅 Histórico
└── ⚙️ Mais (Metas, Favoritos, Refeições Salvas, Config)
```

## Typography

- **Headings:** SF Pro Display Bold (system font)
- **Body:** SF Pro Text Regular
- **Numbers/Macros:** Monospace feel, bold
- **Sizes:** 32px (hero), 20px (section), 16px (body), 13px (caption)

## Component Patterns

- **MacroRing:** Anel circular SVG para calorias
- **MacroBar:** Barra de progresso colorida por macro
- **FoodCard:** Card de alimento com macros inline
- **MealSection:** Seção expansível de refeição
- **ProgressSummary:** Resumo numérico de progresso

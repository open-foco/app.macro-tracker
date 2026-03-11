# MacroTracker — TODO

## Setup & Configuração
- [x] Inicializar projeto Expo
- [x] Criar design.md
- [x] Configurar tema dark mode (cores customizadas)
- [x] Gerar logo do app
- [x] Configurar branding (app.config.ts)

## Dados & Persistência
- [x] Definir tipos/interfaces de dados (Food, Meal, DayLog, Goals)
- [x] Criar contexto global (MacroContext)
- [x] Persistência com AsyncStorage
- [x] Reset diário automático à meia-noite
- [x] Salvar histórico de dias anteriores

## Navegação
- [x] Configurar 4 abas: Home, Refeições, Histórico, Mais
- [x] Mapear ícones no icon-symbol.tsx

## Dashboard (Home)
- [x] Anel de calorias (SVG circular)
- [x] Cards de macros com barras de progresso
- [x] Resumo: kcal restante, proteína restante
- [x] Lista compacta das refeições do dia
- [x] Data atual no topo

## Metas
- [x] Tela de configuração de metas
- [x] Inputs para: Calorias, Proteína, Carboidrato, Gordura
- [x] Persistência das metas

## Refeições
- [x] Tela de refeições com seções customizáveis
- [x] Seções padrão: Café, Almoço, Jantar, Lanche, Ceia
- [x] Adicionar/renomear/deletar seções
- [x] Total de macros por seção
- [x] Botão "+" por seção

## Busca de Alimentos
- [x] Modal de busca de alimentos
- [x] Integração com Open Food Facts API
- [x] Busca com debounce
- [x] Exibir resultados com macros
- [x] Input de quantidade com cálculo automático
- [x] Preview de macros em tempo real
- [x] Adicionar alimento manualmente

## Histórico
- [x] Tela de histórico de dias anteriores
- [x] Lista com data, calorias, macros, status
- [x] Tela de detalhes de um dia

## Calendário de Aderência
- [x] Calendário mensal
- [x] Dias coloridos por status (dentro/fora/sem dados)
- [x] Margem de erro configurável
- [x] Marcar dia manualmente como "dentro da dieta"

## Alimentos Favoritos
- [x] Salvar/remover alimentos favoritos
- [x] Tela de favoritos
- [x] Adicionar favorito diretamente ao dia

## Refeições Salvas
- [x] Criar templates de refeições
- [x] Adicionar todos os alimentos com 1 clique
- [x] Editar/deletar templates

## Copiar Dia Anterior
- [x] Botão para copiar refeições do dia anterior
- [x] Confirmação antes de copiar

## Configurações
- [x] Margem de erro para calendário (padrão ±5%)
- [x] Preferências gerais

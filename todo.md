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


## Novas Features (v2.0)

### Registro por Texto/Áudio
- [x] Parsing de texto: "50g aveia 10g feijão" → adicionar múltiplos alimentos
- [x] Registro por áudio com speech-to-text (placeholder, requer react-native-voice)
- [x] Validação e preview antes de confirmar
- [x] Tela text-input.tsx com parsing e busca
- [x] Tela audio-input.tsx com interface

### Filtro de Alimentos Brasileiros
- [x] Filtrar resultados da Open Food Facts por país (Brasil)
- [x] Reduzir quantidade de resultados irrelevantes (máx 12)
- [x] Priorizar alimentos brasileiros em buscas
- [x] Fallback para world database se não encontrar no Brasil

### Alerta com Desfazer
- [x] Stack de undo para últimos 5 alimentos removidos
- [x] Método undoRemoveEntry() para restaurar
- [x] Integração no contexto global
- [x] Testes unitários para undo

### Alimentos Manuais
- [x] Armazenar alimentos criados manualmente
- [x] Campo isManual e createdAt no Food
- [x] Função searchFoodsWithManual() que prioriza manuais
- [x] Métodos addManualFood() e removeManualFood()

### Leitor de Código de Barras
- [x] Tela barcode-scanner.tsx com interface
- [x] Integração com searchFoodsByBarcode()
- [x] Input manual para código ou câmera (requer expo-camera)
- [x] Preview de alimento encontrado com macros

### Gráficos de Evolução
- [x] Tela stats.tsx com estatísticas
- [x] Gráfico de linha para últimos 7 dias
- [x] Componente SimpleLineChart com react-native-svg
- [x] Gráficos para: Calorias, Proteína, Carbs, Gordura
- [x] Linha de meta em cada gráfico

### Notificações de Lembrete
- [x] Tela notifications-settings.tsx
- [x] Configurações para 3 lembretes (manhã, tarde, noite)
- [x] Armazenamento em AppSettings
- [x] Interface para ativar/desativar notificações

### Otimização de Desempenho
- [x] Reduzir resultados de busca para 12 itens
- [x] Memoização em SimpleLineChart
- [x] Lazy loading de telas via Expo Router
- [x] AsyncStorage com índices otimizados
- [x] Testes unitários para text-parser (14 testes)
- [x] Testes unitários para macro-calculations (11 testes)

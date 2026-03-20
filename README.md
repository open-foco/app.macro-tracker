<div align="center">

<img src="./assets/images/icon.png" alt="MacroTracker Logo" width="100" height="100" />

# MacroTracker

**Controle seus macros, conquiste seus objetivos**

Aplicativo móvel de controle de macronutrientes com design dark mode minimalista.

![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?style=flat-square&logo=react)
![Expo](https://img.shields.io/badge/Expo-54.0-000020?style=flat-square&logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)
![Version](https://img.shields.io/badge/Version-1.0.0-00E5A0?style=flat-square)

</div>

---

## 📱 Screenshots

<div align="center">
<table>
  <tr>
    <td align="center">
      <img src="./assets/screenshots/home.jpeg" width="200" alt="Dashboard" />
      <br /><sub><b>Dashboard</b></sub>
    </td>
    <td align="center">
      <img src="./assets/screenshots/refeicoes.jpeg" width="200" alt="Refeições" />
      <br /><sub><b>Refeições</b></sub>
    </td>
    <td align="center">
      <img src="./assets/screenshots/historico.jpeg" width="200" alt="Histórico" />
      <br /><sub><b>Histórico</b></sub>
    </td>
    <td align="center">
      <img src="./assets/screenshots/mais.jpeg" width="200" alt="Mais" />
      <br /><sub><b>Mais</b></sub>
    </td>
  </tr>
</table>
</div>

---

## ✨ Funcionalidades

- 🎯 **Metas Diárias** — Configure metas personalizadas de calorias, proteínas, carboidratos e gorduras
- 🍽️ **Registro de Refeições** — Organize alimentos por refeição (Café, Almoço, Jantar, Lanche, Ceia)
- 🔍 **Busca de Alimentos** — Integração com a Open Food Facts API com filtro para alimentos brasileiros
- 📊 **Dashboard Visual** — Anel de progresso e barras de macronutrientes em tempo real
- 📅 **Calendário de Aderência** — Visualize dias dentro/fora da meta com margem de erro configurável
- 📈 **Estatísticas** — Gráficos de evolução dos últimos 7 dias por macro
- ⭐ **Favoritos** — Salve alimentos frequentes para acesso rápido
- 📋 **Refeições Salvas** — Templates de refeições para adicionar com um clique
- 📝 **Registro por Texto** — Adicione múltiplos alimentos de uma vez (`"50g aveia 10g whey"`)
- 🔔 **Notificações** — Lembretes configuráveis para manhã, tarde e noite
- ↩️ **Desfazer Remoção** — Restaure os últimos 5 alimentos removidos
- 📦 **Leitor de Código de Barras** — Busque alimentos pelo código de barras

---

## 🛠️ Stack

| Tecnologia | Uso |
|---|---|
| [React Native 0.81](https://reactnative.dev/) | Framework mobile |
| [Expo 54](https://expo.dev/) | Plataforma de desenvolvimento |
| [Expo Router](https://expo.github.io/router/) | Navegação baseada em arquivos |
| [NativeWind](https://www.nativewind.dev/) | Estilização com Tailwind CSS |
| [React Native SVG](https://github.com/software-mansion/react-native-svg) | Gráficos e anel de calorias |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Persistência local de dados |
| [TanStack Query](https://tanstack.com/query) | Cache e gerenciamento de estado do servidor |
| [tRPC](https://trpc.io/) | API type-safe client-server |
| [Drizzle ORM](https://orm.drizzle.team/) | ORM e migrações de banco |
| [Zod](https://zod.dev/) | Validação de schemas |
| [Vitest](https://vitest.dev/) | Testes unitários |

---

## 🚀 Como rodar

### Pré-requisitos

- Node.js 18+
- pnpm 9.12+
- Expo Go no celular **ou** Android/iOS emulator

### Instalação

```bash
# Clone o repositório
git clone https://github.com/valb-mig/react-native.macro-tracker.git
cd react-native.macro-tracker

# Instale as dependências
pnpm install
```

### Variáveis de ambiente

```bash
cp .env.example .env
# Configure as variáveis necessárias
```

### Rodando o projeto

```bash
# Inicia o servidor + Metro bundler
pnpm dev

# Apenas o Metro (sem servidor)
pnpm dev:metro

# Android
pnpm android

# iOS
pnpm ios

# Gera QR code para Expo Go
pnpm qr
```

---

## 🧪 Testes

```bash
pnpm test
```

O projeto conta com testes unitários para:
- **text-parser** — Parsing de texto para registro de múltiplos alimentos (14 testes)
- **macro-calculations** — Cálculos de macronutrientes (11 testes)
- **undo stack** — Lógica de desfazer remoção de alimentos

---

## 📁 Estrutura do Projeto

```
├── app/                    # Telas (Expo Router)
│   ├── (tabs)/             # Abas principais
│   │   ├── index.tsx       # Dashboard (Home)
│   │   ├── refeicoes.tsx   # Refeições
│   │   ├── historico.tsx   # Histórico / Calendário
│   │   └── mais.tsx        # Configurações e mais
│   └── _layout.tsx
├── assets/
│   └── screenshots/        # ← Coloque as screenshots aqui
├── components/             # Componentes reutilizáveis
├── context/                # MacroContext (estado global)
├── server/                 # Backend tRPC + Express
├── scripts/                # Scripts utilitários
└── package.json
```

---

## 🎨 Paleta de Cores

| Token | Cor | Hex |
|---|---|---|
| Primary | Verde Neon | `#00E5A0` |
| Accent | Laranja | `#FF6B35` |
| Protein | Azul | `#3B82F6` |
| Carbs | Amarelo | `#F59E0B` |
| Fat | Vermelho | `#EF4444` |
| Background | Preto | `#0D0D0D` |
| Surface | Cinza escuro | `#1A1A1A` |

---

## 🗺️ Navegação

```
Tab Bar
├── 🏠 Home       — Dashboard com progresso do dia
├── 🍽️ Refeições  — Registro de alimentos por refeição
├── 📅 Histórico  — Calendário e lista de dias anteriores
└── ⚙️  Mais       — Metas, Favoritos, Refeições Salvas, Configurações
```

## 📄 Licença

Distribuído sob a licença MIT. Veja [LICENSE](./LICENSE) para mais informações.
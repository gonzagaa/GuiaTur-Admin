# GuiaTur Admin

Painel administrativo web para gerenciar o conteúdo do app GuiaTur (turismo).
Conecta no mesmo projeto Firebase do app mobile (`guiatur-new`) e expõe um CRUD
para as coleções do Firestore.

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4
- shadcn/ui-style components (escritos à mão, baseados em Radix UI)
- Firebase 12 (Firestore)
- react-router-dom

## Como rodar

```bash
npm install
npm run dev
```

A configuração do Firebase está hardcoded em [src/lib/firebase.ts](src/lib/firebase.ts)
e usa o mesmo projeto do app mobile, então qualquer alteração feita aqui já
aparece no app.

Para gerar build de produção:

```bash
npm run build
npm run preview
```

## Seções

A sidebar dá acesso às seções abaixo. Todas têm tabela, botão "Adicionar",
editar e excluir por linha.

- **Cidades** (`cities`) — fonte de verdade do `cityId`. O `cityId` é gerado
  automaticamente via `slugify(cityName, state)` (ex.: "Rio de Janeiro" + "RJ"
  → `rio-de-janeiro-rj`).
- **Dicas** (`places`)
- **Mais Visitados** (`mostVisitedPlaces`)
- **Agências** (`tourAgencies`)
- **Hotéis** (`hotels`)
- **Intercâmbio** (`exchanges`)
- **Zonas de Risco** (`riskZones`)

Em todas as coleções (exceto Cidades), o campo `cityId` é selecionado num
dropdown alimentado pela coleção `cities` — não digite à mão. Onde a coleção
também tem `city` e `state` em texto, eles são preenchidos automaticamente a
partir da cidade selecionada.

Campos do tipo array (`tips`, `bullets`, `currencies`) são editados em um
textarea com **um item por linha** e convertidos para array no momento de
salvar.

## Estrutura

- [src/lib/firebase.ts](src/lib/firebase.ts) — inicialização do Firebase
- [src/lib/firestore.ts](src/lib/firestore.ts) — helpers list/create/update/delete
- [src/lib/utils.ts](src/lib/utils.ts) — `slugify`, `arrayToLines`, `linesToArray`, `cn`
- [src/components/CrudPage.tsx](src/components/CrudPage.tsx) — página de CRUD genérica
- [src/config/collections.ts](src/config/collections.ts) — configuração de cada coleção
- [src/context/CitiesContext.tsx](src/context/CitiesContext.tsx) — cache de cidades para os dropdowns

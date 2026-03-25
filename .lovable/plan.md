

# Trocar "departamento" por "setor"

Renomear o campo `department` para `sector` em todo o código e atualizar os textos exibidos na interface de "Departamento" para "Setor".

## Arquivos afetados

### 1. `src/data/mockData.ts`
- Renomear campo `department` → `sector` na interface `VehicleRequest`
- Atualizar todos os dados mock de `department:` para `sector:`

### 2. `src/contexts/AuthContext.tsx`
- Renomear `department` → `sector` na interface `User`
- Atualizar os valores nos usuários mock

### 3. `src/components/AppLayout.tsx`
- `user.department` → `user.sector`

### 4. `src/pages/RequestVehicle.tsx`
- `user?.department` → `user?.sector`

### 5. `src/pages/ApprovalPanel.tsx`
- `req.department` → `req.sector`

### 6. `src/pages/Reports.tsx`
- Renomear variáveis e referências de `department` → `sector`
- Atualizar labels de tabela de "Departamento" para "Setor"

### 7. `src/pages/Dashboard.tsx`
- Qualquer referência a `department` → `sector`

### 8. `.lovable/plan.md`
- Atualizar referências de "departamento" para "setor" no plano


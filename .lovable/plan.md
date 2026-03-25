

# Remover prefixo "RA-" dos valores de RA

## Resumo
Alterar os valores de RA nos dados mock para conter apenas o número, sem o prefixo "RA-". Assim a coluna RA na tabela e nos detalhes exibirá apenas o número (ex: `10001` em vez de `RA-10001`).

## Alteração

**`src/data/mockData.ts`**
- Alterar os RAs dos usuários mock:
  - `"RA-10001"` → `"10001"`
  - `"RA-10002"` → `"10002"`
  - `"RA-10003"` → `"10003"`

**`src/pages/Register.tsx`**
- Atualizar o placeholder do campo RA de `"Ex: RA-12345"` para `"Ex: 12345"`

**`src/pages/UserManagement.tsx`**
- Atualizar o placeholder do campo RA de `"Ex: RA-12345"` para `"Ex: 12345"`

Nenhuma outra alteração necessária — a exibição na tabela e no calendário já usa o valor direto do campo `ra`.


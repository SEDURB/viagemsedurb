

# Adicionar campo RA (Registro Administrativo) ao cadastro de usuários

## Resumo

Adicionar o campo `ra` como identificador único de servidor público em todas as interfaces de usuário e modelo de dados.

## Alterações

### 1. `src/data/mockData.ts`
- Adicionar `ra: string` à interface `MockUser`
- Adicionar valores de RA aos usuários mock existentes (ex: `"RA-10001"`)

### 2. `src/contexts/AuthContext.tsx`
- Adicionar `ra: string` à interface `User`
- Atualizar função `register` para receber e salvar o `ra`
- Validar unicidade do RA no cadastro

### 3. `src/pages/Register.tsx`
- Adicionar campo `ra` ao formulário (antes do e-mail)
- Placeholder: `"Ex: RA-12345"`
- Validação: campo obrigatório, verificar duplicidade

### 4. `src/pages/UserManagement.tsx`
- Adicionar campo `ra` ao formulário de convite
- Exibir coluna RA na tabela de usuários

### 5. `src/components/MonthlyCalendar.tsx` (dialog de detalhes)
- Onde exibe solicitante, mostrar também o RA


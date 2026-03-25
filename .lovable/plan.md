

# Validação de domínio no convite de usuários

Adicionar a mesma checagem `@sedurb.es.gov.br` no `handleInvite` de `src/pages/UserManagement.tsx`, logo no início das validações (antes da checagem de perfil).

## Alteração

**`src/pages/UserManagement.tsx`** — inserir após `setError("")` (linha 39):

```typescript
if (!form.email.endsWith("@sedurb.es.gov.br")) {
  setError("Apenas e-mails com domínio @sedurb.es.gov.br são permitidos.");
  return;
}
```

Uma única adição de 4 linhas. Nenhum outro arquivo afetado.


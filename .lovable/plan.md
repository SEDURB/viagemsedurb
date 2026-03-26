

# Aumentar tamanho do Brasão do Espírito Santo

## Verificação
O brasão aparece corretamente nas 3 telas:
- **Login** - visível e centralizado
- **Cadastro** - visível e centralizado  
- **Sidebar** - visível mas pequeno

## Alterações

### 1. `src/pages/Login.tsx`
- Container: `h-16 w-16` → `h-20 w-20`
- Imagem: `h-12 w-12` → `h-16 w-16`

### 2. `src/pages/Register.tsx`
- Container: `h-16 w-16` → `h-20 w-20`
- Imagem: `h-12 w-12` → `h-16 w-16`

### 3. `src/components/AppLayout.tsx`
- Container: `h-10 w-10` → `h-12 w-12`
- Imagem: `h-8 w-8` → `h-10 w-10`




# Substituir ícone Shield pelo Brasão do Espírito Santo

## Resumo
Trocar o ícone `Shield` (lucide) pelo brasão do estado do Espírito Santo nos 3 locais onde aparece: Login, Cadastro e Sidebar.

## Imagem
URL pública do SVG: `https://upload.wikimedia.org/wikipedia/commons/a/a0/Bras%C3%A3o_do_Esp%C3%ADrito_Santo.svg`

## Alterações

### 1. `src/pages/Login.tsx`
- Remover import do `Shield`
- Substituir o `<div>` com `<Shield>` por uma `<img>` do brasão, com tamanho adequado (`h-12 w-12 object-contain`) dentro do container arredondado (fundo branco para contraste)

### 2. `src/pages/Register.tsx`
- Mesma substituição: remover `Shield`, usar `<img>` do brasão

### 3. `src/components/AppLayout.tsx`
- Remover import do `Shield`
- No header da sidebar, substituir `<Shield>` por `<img>` do brasão (`h-8 w-8 object-contain`)
- Ajustar o container para fundo claro para o brasão ficar visível na sidebar escura

Todos os `<img>` terão `alt="Brasão do Espírito Santo"` para acessibilidade.


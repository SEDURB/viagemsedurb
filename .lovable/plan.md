

# Filtros, Busca, Edição e Cancelamento de Solicitações

## Resumo

Adicionar barra de filtros (status + busca por texto) em 3 telas e permitir editar/cancelar solicitações pendentes em "Minhas Solicitações".

## Alterações

### 1. `src/pages/MyRequests.tsx`
- Adicionar estados: `searchTerm`, `statusFilter`
- Barra de filtros no topo: Input de busca + Select de status (Todos, Pendente, Aprovada, Rejeitada, Concluída)
- Filtrar `mockRequests` por texto (destino, motivo) e status antes de renderizar
- Para solicitações com status `pendente`, exibir dois botoes no card:
  - **Editar**: abre Dialog com formulario pre-preenchido (destino, motivo, passageiros, datas/horarios) e salva alteracoes no array mock via splice/mutacao
  - **Cancelar**: abre AlertDialog de confirmacao, remove do array mock e exibe toast

### 2. `src/pages/ApprovalPanel.tsx`
- Mudar para mostrar todas as solicitacoes (nao so pendentes), com filtro de status padrao "pendente"
- Adicionar estados: `searchTerm`, `statusFilter`
- Barra de filtros: Input de busca (destino, solicitante) + Select de status
- Secoes de aprovacao/rejeicao so aparecem para itens pendentes

### 3. `src/pages/FleetManagement.tsx`
- Dentro de cada aba (Veiculos e Motoristas), adicionar barra com:
  - Input de busca (placa/modelo para veiculos, nome para motoristas)
  - Select de filtro por status (Todos + status especificos de cada entidade)
- Filtrar as listas antes de renderizar na tabela

### 4. `src/data/mockData.ts`
- Exportar `mockRequests` como `let` (nao `const`) para permitir mutacao em edicao/cancelamento
- Ou usar abordagem de state lifting (manter `useState` em MyRequests com copia do array)

## Detalhes tecnicos

- Componentes usados: `Input` (busca), `Select` (filtro status), `Dialog` (edicao), `AlertDialog` (cancelamento)
- Filtragem com `.filter()` encadeado: primeiro por status, depois por texto (`toLowerCase().includes()`)
- Edicao: Dialog com form identico ao RequestVehicle, pre-preenchido, que altera o item no array local via `useState`
- Cancelamento: `AlertDialog` com confirmacao, remove item do state local


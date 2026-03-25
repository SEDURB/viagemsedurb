

# Calendário Visual da Semana no Dashboard

## O que será feito
Adicionar um componente de calendário semanal entre os cards de estatísticas e as solicitações recentes no Dashboard. O calendário mostrará os 7 dias da semana atual em colunas, com os agendamentos posicionados nos respectivos dias e coloridos por status.

## Implementação

### 1. Criar componente `WeeklyCalendar` (`src/components/WeeklyCalendar.tsx`)
- Calcula os 7 dias da semana atual (segunda a domingo)
- Renderiza uma grade com 7 colunas (responsiva: empilha em mobile)
- Filtra `mockRequests` por `departureDate` para cada dia
- Cada agendamento aparece como um bloco colorido por status:
  - **Pendente**: amarelo/amber
  - **Aprovada**: verde
  - **Rejeitada**: vermelho
  - **Concluída**: azul/cinza
- Mostra destino, horário e solicitante no bloco
- Legenda de cores abaixo do calendário

### 2. Atualizar `Dashboard.tsx`
- Importar e inserir o `WeeklyCalendar` entre os cards de recursos e a lista de solicitações recentes, dentro de um Card com título "Agendamentos da Semana"

### Detalhes Técnicos
- Sem dependências externas -- usa apenas os componentes UI existentes (Card, Badge) e utilitários de data nativos
- Layout responsivo: grade de 7 colunas em desktop, scroll horizontal ou empilhado em mobile
- Usa as cores do design system (warning, success, destructive, info)




# Detalhes dos agendamentos ao clicar no dia

## Resumo

Ao clicar em qualquer dia do calendário mensal, abrir um `Dialog` mostrando todos os agendamentos daquele dia com informações completas.

## Alteração

**`src/components/MonthlyCalendar.tsx`**

- Adicionar estado `selectedDate: string | null` para controlar qual dia foi clicado
- Tornar cada célula do dia clicável (cursor pointer, hover highlight) — ao clicar, seta `selectedDate`
- Adicionar um `Dialog` que abre quando `selectedDate` não é null, mostrando:
  - Titulo: data formatada (ex: "26 de Março de 2026")
  - Lista de todos os agendamentos do dia, cada um com:
    - Badge de status colorido
    - Destino, Motivo
    - Solicitante, Setor
    - Horario saida/retorno
    - Numero de passageiros
    - Notas (se houver)
  - Se nenhum agendamento: mensagem "Nenhum agendamento neste dia"
- Imports adicionais: `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `Badge`

Apenas um arquivo alterado, sem novos componentes.




# Calendário Mensal de Agendamentos

Transformar o componente `WeeklyCalendar` em um calendário mensal completo, com navegação entre meses e exibição dos agendamentos nos dias correspondentes.

## Alterações

### `src/components/WeeklyCalendar.tsx` → renomear para `src/components/MonthlyCalendar.tsx`

- Criar novo componente `MonthlyCalendar` com:
  - Estado `currentMonth` (Date) para controlar o mês exibido
  - Botoes de navegação `< Mês Anterior | Mês Atual | Próximo Mês >`
  - Grid 7 colunas (Seg-Dom) com header dos dias da semana
  - Gerar todas as datas do mês, incluindo dias do mês anterior/posterior para preencher a grade
  - Para cada dia, exibir as solicitações com blocos coloridos por status (mesmo esquema de cores atual)
  - Destaque visual no dia atual
  - Dias fora do mês corrente com opacidade reduzida
  - Legenda de status no rodapé (mantida)

### `src/pages/Dashboard.tsx`

- Trocar import de `WeeklyCalendar` para `MonthlyCalendar`

### `src/components/WeeklyCalendar.tsx`

- Pode ser removido (substituído pelo mensal)

## Layout do grid mensal

```text
┌─────┬─────┬─────┬─────┬─────┬─────┬─────┐
│ Seg │ Ter │ Qua │ Qui │ Sex │ Sáb │ Dom │
├─────┼─────┼─────┼─────┼─────┼─────┼─────┤
│  23 │  24 │  25 │  26 │  27 │  28 │   1 │
│     │     │ ██  │     │     │     │     │
├─────┼─────┼─────┼─────┼─────┼─────┼─────┤
│   2 │   3 │ ... │ ... │ ... │ ... │   8 │
└─────┴─────┴─────┴─────┴─────┴─────┴─────┘
```

Cada `██` e um bloco colorido com destino + horario, igual ao visual atual mas dentro da celula do dia.


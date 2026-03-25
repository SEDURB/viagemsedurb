
# Sistema de Agendamento de Veículos — Secretaria do Governo

## Visão Geral
Sistema intermediário de agendamento de veículos com visual institucional (azul/verde), login com perfis diferenciados, painel de aprovação e gestão de frota.

## Perfis de Usuário
- **Administrador**: Gerencia veículos, motoristas, usuários e acessa relatórios completos
- **Gestor/Aprovador**: Aprova ou rejeita solicitações de veículos
- **Solicitante**: Cria e acompanha suas solicitações

## Páginas e Funcionalidades

### 1. Tela de Login
- Login com email e senha
- Visual institucional com brasão/logo da secretaria

### 2. Dashboard (após login)
- Resumo de solicitações (pendentes, aprovadas, rejeitadas)
- Calendário visual com agendamentos do dia/semana
- Acesso rápido às principais ações conforme o perfil

### 3. Solicitar Veículo (Solicitante)
- Formulário com: data/horário de saída e retorno, destino, motivo, número de passageiros, observações
- Visualização do status das suas solicitações (pendente, aprovada, rejeitada, concluída)

### 4. Painel de Aprovação (Gestor)
- Lista de solicitações pendentes com detalhes
- Botões de aprovar/rejeitar com campo de justificativa
- Atribuição de veículo e motorista ao aprovar

### 5. Cadastro de Frota (Admin)
- CRUD de veículos: placa, modelo, ano, tipo, status (disponível/manutenção)
- CRUD de motoristas: nome, CNH, telefone, status
- Visualização de disponibilidade em calendário

### 6. Relatórios (Admin)
- Histórico de viagens com filtros (período, veículo, solicitante)
- Resumo de uso por veículo e por setor
- Exportação em formato de tabela

## Design
- Paleta institucional: tons de azul escuro e verde, com fundo claro
- Layout limpo e formal, com sidebar de navegação
- Ícones claros e tipografia legível
- Responsivo para uso em desktop e tablet

## Backend (Lovable Cloud + Supabase)
- Autenticação com perfis via tabela de roles
- Tabelas: veículos, motoristas, solicitações, usuários
- RLS para controle de acesso por perfil
- Notificação por e-mail na aprovação/rejeição (fase futura)

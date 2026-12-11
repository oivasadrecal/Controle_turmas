# Histórico de Versões — Controle de Turmas & Minha Escala

Padrão adotado: **Versionamento Semântico (`MAJOR.MINOR.PATCH`)**
- **MAJOR (`X.0.0`):** grande mudança estrutural ou novo layout completo.
- **MINOR (`1.X.0`):** nova funcionalidade adicionada ao sistema.
- **PATCH (`1.0.X`):** correção de erro, ajuste de texto ou pequeno refinamento.

## v1.0.3 — 2026-12-11
- Desabilitada temporariamente a opção **Solicitar Troca** no Portal do Colaborador (`escala.html`) enquanto o fluxo de trocas é definido (estrutura mantida pronta para reativação).

## v1.0.2 — 2026-12-09
- Corrigidos os horários padrão da **Escala 24h (4x2 — Manhã → Madrugada → Tarde)**: Manhã de **07:00 às 16:00**, Madrugada de **22:30 às 07:30** e Tarde mantida de **14:00 às 23:00** (tanto no painel de controle quanto no Portal da Escala).
- Migração automática atualiza as equipes 24h já cadastradas para os novos horários.

## v1.0.1 — 2026-12-09
- Removida a lista suspensa de todos os colaboradores/matrículas no campo de acesso do Portal da Escala (`escala.html`), garantindo privacidade na consulta.
- Consulta no portal ajustada para exigir a matrícula exata do colaborador (mantendo acesso por nome exato para Gestores de Apoio sem matrícula) e removida a exibição da matrícula de terceiros no seletor de troca.

## v1.0.0 — 2026-12-06
- Lançamento inicial consolidado do **Painel de Controle de Apresentação das Turmas** (`index.html`) e do **Portal / App Minha Escala** (`escala.html`).
- Sincronização em tempo real via Firebase Cloud Firestore.
- Escalas automáticas 4x2 (16h, 24h, Gestores de Campo com guarda compartilhada, Gestores de Apoio, Gestor TOR e Revezamento 3x).
- Exportação em Excel (`.xlsx`) e Print completo de alta definição para WhatsApp.
- Portal do colaborador com consulta por matrícula/nome, navegação de data, tela animada de folga e solicitação de troca com notificação por e-mail e painel de trocas recebidas.
- App instalável no celular (PWA) exclusivo para o Portal da Escala (`Minha Escala`).

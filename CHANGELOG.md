# Histórico de Versões — Controle de Turmas & Minha Escala

Padrão adotado: **Versionamento Semântico (`MAJOR.MINOR.PATCH`)**
- **MAJOR (`X.0.0`):** grande mudança estrutural ou novo layout completo.
- **MINOR (`1.X.0`):** nova funcionalidade adicionada ao sistema.
- **PATCH (`1.0.X`):** correção de erro, ajuste de texto ou pequeno refinamento.

## v1.0.0 — 2026-12-06
- Lançamento inicial consolidado do **Painel de Controle de Apresentação das Turmas** (`index.html`) e do **Portal / App Minha Escala** (`escala.html`).
- Sincronização em tempo real via Firebase Cloud Firestore.
- Escalas automáticas 4x2 (16h, 24h, Gestores de Campo com guarda compartilhada, Gestores de Apoio, Gestor TOR e Revezamento 3x).
- Exportação em Excel (`.xlsx`) e Print completo de alta definição para WhatsApp.
- Portal do colaborador com consulta por matrícula/nome, navegação de data, tela animada de folga e solicitação de troca com notificação por e-mail e painel de trocas recebidas.
- App instalável no celular (PWA) exclusivo para o Portal da Escala (`Minha Escala`).

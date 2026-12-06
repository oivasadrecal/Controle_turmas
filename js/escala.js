'use strict';

(() => {
  const DAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const LAST_MAT_KEY = 'controle_turmas_portal_mat_v1';

  const CYCLE_4X2_MT = [
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 1/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 2/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 3/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 4/4' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 2/2' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 1/4' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 2/4' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 3/4' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 4/4' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 2/2' },
  ];

  const CYCLE_4X2_MTN = [
    ...CYCLE_4X2_MT,
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 1/4' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 2/4' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 3/4' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 4/4' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 2/2' },
  ];

  const CYCLE_4X2_24H = [
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 1/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 2/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 3/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', short: 'MANHÃ 4/4' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 2/2' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 1/4' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 2/4' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 3/4' },
    { works: true,  guarda: 'NOITE', code: 'N', short: 'NOITE 4/4' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 2/2' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 1/4' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 2/4' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 3/4' },
    { works: true,  guarda: 'TARDE', code: 'T', short: 'TARDE 4/4' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', short: 'FOLGA 2/2' },
  ];

  function getCycle4x2Fixo(guarda) {
    const g = guarda || 'MANHÃ';
    const code = g === 'TARDE' ? 'T' : g === 'NOITE' ? 'N' : 'M';
    return [
      { works: true,  guarda: g,    code, short: `${g} 1/4` },
      { works: true,  guarda: g,    code, short: `${g} 2/4` },
      { works: true,  guarda: g,    code, short: `${g} 3/4` },
      { works: true,  guarda: g,    code, short: `${g} 4/4` },
      { works: false, guarda: null, code: 'F', short: 'FOLGA 1/2' },
      { works: false, guarda: null, code: 'F', short: 'FOLGA 2/2' },
    ];
  }

  let db = null;
  let activeColab = null;
  let selectedDate = getLocalTodayIso();
  const realTodayIso = getLocalTodayIso();

  function getLocalTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseIsoDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  }

  function addDaysIso(iso, delta) {
    const dt = parseIsoDate(iso);
    dt.setDate(dt.getDate() + delta);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateBr(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function getWeekdayName(iso) {
    return DAYS_FULL[parseIsoDate(iso).getDay()];
  }

  function diffDaysIso(dateA, dateB) {
    const [ay, am, ad] = dateA.split('-').map(Number);
    const [by, bm, bd] = dateB.split('-').map(Number);
    return Math.round((Date.UTC(ay, am - 1, ad) - Date.UTC(by, bm - 1, bd)) / 86400000);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function displayColabName(colab) {
    return colab.apelido && colab.apelido.trim() ? colab.apelido.trim().toUpperCase() : colab.nome;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  function getShiftTimeRange(guarda, loginPadrao) {
    if (loginPadrao === '07:00') return '07:00 às 16:00';
    if (loginPadrao === '22:30') return '22:30 às 07:30';
    if (guarda === 'MANHÃ') return '06:00 às 15:00';
    if (guarda === 'TARDE') return '14:00 às 23:00';
    if (guarda === 'NOITE') return '22:00 às 07:00';
    return '';
  }

  function getColaboradorShift(colab, dateIso) {
    if (!colab || colab.ativo === false) {
      return { works: false, guarda: null, code: 'A', reason: 'INATIVO', short: 'INATIVO', faixa: '' };
    }
    if (colab.status === 'AFASTADO') {
      return { works: false, guarda: null, code: 'A', reason: 'AFASTADO', short: 'AFASTADO', faixa: '' };
    }
    if (colab.status === 'FERIAS') {
      if (!colab.feriasInicio || !colab.feriasFim || (dateIso >= colab.feriasInicio && dateIso <= colab.feriasFim)) {
        return { works: false, guarda: null, code: 'A', reason: 'FÉRIAS', short: 'FÉRIAS', faixa: '' };
      }
    }
    if (!colab.escalaDefinida) {
      return { works: false, guarda: null, code: 'P', reason: 'AGUARDANDO', short: 'Escala não definida', faixa: '' };
    }

    const esc = colab.escala || { tipo: '4X2_MT', dataBase: dateIso, offset: 0 };
    const tipo = esc.tipo || '4X2_MT';

    if (tipo === 'SEG_SEX_07' || tipo === 'SEG_SEX_14') {
      const dow = parseIsoDate(dateIso).getDay();
      const is14 = tipo === 'SEG_SEX_14';
      if (dow >= 1 && dow <= 5) {
        const g = is14 ? 'TARDE' : 'MANHÃ';
        const login = is14 ? '14:00' : '07:00';
        return {
          works: true,
          guarda: g,
          code: is14 ? 'T' : 'M',
          loginPadrao: login,
          faixa: getShiftTimeRange(g, login),
          reason: g,
          short: is14 ? 'TARDE (Seg–Sex)' : 'MANHÃ (Seg–Sex)',
        };
      }
      return { works: false, guarda: null, code: 'F', reason: 'FOLGA', short: 'FOLGA (FDS)', faixa: '' };
    }

    if (tipo === '4X2_MT' || tipo === '4X2_24H' || tipo === '4X2_MTN' || tipo === '4X2_FIXO') {
      const cycle =
        tipo === '4X2_MT'
          ? CYCLE_4X2_MT
          : tipo === '4X2_24H'
            ? CYCLE_4X2_24H
            : tipo === '4X2_MTN'
              ? CYCLE_4X2_MTN
              : getCycle4x2Fixo(colab.guarda);
      const base = esc.dataBase || dateIso;
      const offset = Number(esc.offset) || 0;
      const diff = diffDaysIso(dateIso, base);
      const pos = (((diff + offset) % cycle.length) + cycle.length) % cycle.length;
      const step = cycle[pos];
      const loginPadrao = esc.loginPadrao || '';
      return {
        works: step.works,
        guarda: step.guarda,
        code: step.code,
        loginPadrao,
        dayInShift: step.works ? (pos % 6) + 1 : 0,
        faixa: step.works ? getShiftTimeRange(step.guarda, loginPadrao) : '',
        reason: step.works ? step.guarda : 'FOLGA',
        short: step.short,
      };
    }

    const fixedGuarda = colab.guarda || 'MANHÃ';
    const fixedCode = fixedGuarda === 'TARDE' ? 'T' : fixedGuarda === 'NOITE' ? 'N' : 'M';
    if (tipo === 'CICLO') {
      const trab = Math.max(1, Number(esc.diasTrabalho) || 4);
      const folg = Math.max(0, Number(esc.diasFolga) || 2);
      const total = trab + folg;
      const diff = diffDaysIso(dateIso, esc.dataBase || dateIso);
      const mod = ((diff % total) + total) % total;
      if (mod < trab) {
        return { works: true, guarda: fixedGuarda, code: fixedCode, faixa: getShiftTimeRange(fixedGuarda, ''), reason: fixedGuarda, short: `${fixedGuarda} ${mod + 1}/${trab}` };
      }
      return { works: false, guarda: null, code: 'F', reason: 'FOLGA', short: 'FOLGA', faixa: '' };
    }

    const dow = parseIsoDate(dateIso).getDay();
    const dias = Array.isArray(esc.diasSemana) ? esc.diasSemana : [];
    if (dias.includes(dow)) {
      return { works: true, guarda: fixedGuarda, code: fixedCode, faixa: getShiftTimeRange(fixedGuarda, ''), reason: fixedGuarda, short: fixedGuarda };
    }
    return { works: false, guarda: null, code: 'F', reason: 'FOLGA', short: 'FOLGA', faixa: '' };
  }

  function normText(str) {
    return String(str == null ? '' : str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toUpperCase();
  }

  function matchesGestorShortName(fullName, shortName) {
    const colWords = normText(fullName).split(/\s+/).filter(Boolean);
    const gestWords = normText(shortName).split(/\s+/).filter(Boolean);
    if (colWords.length === 0 || gestWords.length < 2) return false;
    if (colWords[0] !== gestWords[0]) return false;
    return gestWords.every((w) => colWords.includes(w));
  }

  function enrichColaboradorIfGestor(colab) {
    if (!colab || colab.isGestor || !db || !db.config) return colab;
    const campoEscala = db.config.gestoresCampoEscala || {};
    const gestoresCampo = db.config.gestoresCampo || [];
    const matchedCampo = gestoresCampo.find((gn) => matchesGestorShortName(colab.nome, gn));
    if (matchedCampo) {
      const cfg = campoEscala[matchedCampo];
      if (cfg && cfg.definida && cfg.dataBase) {
        return {
          ...colab,
          isGestor: true,
          gestorTipo: 'CAMPO',
          gestorNome: matchedCampo,
          cargo: 'Gestor de Campo',
          escalaDefinida: true,
          escala: {
            tipo: '4X2_24H',
            dataBase: cfg.dataBase,
            offset: Number(cfg.offset) || 0,
          },
        };
      }
      if (!colab.escalaDefinida) {
        return {
          ...colab,
          isGestor: true,
          gestorTipo: 'CAMPO',
          gestorNome: matchedCampo,
          cargo: 'Gestor de Campo',
        };
      }
    }
    return colab;
  }

  function getGestorRecords() {
    if (!db || !db.config) return [];
    const list = [];
    const campoEscala = db.config.gestoresCampoEscala || {};
    (db.config.gestoresCampo || []).forEach((nome) => {
      const cfg = campoEscala[nome];
      list.push({
        isGestor: true,
        gestorTipo: 'CAMPO',
        gestorNome: nome,
        cargo: 'Gestor de Campo',
        matricula: `GESTOR_CAMPO:${nome}`,
        nome,
        apelido: '',
        guarda: 'MANHÃ',
        ativo: true,
        status: 'ATIVO',
        escalaDefinida: Boolean(cfg && cfg.definida && cfg.dataBase),
        escala: {
          tipo: '4X2_24H',
          dataBase: (cfg && cfg.dataBase) || selectedDate,
          offset: (cfg && Number(cfg.offset)) || 0,
        },
      });
    });

    const apoioEscala = db.config.gestoresApoioEscala || {};
    (db.config.gestoresApoio || []).forEach((nome) => {
      const cfg = apoioEscala[nome];
      list.push({
        isGestor: true,
        gestorTipo: 'APOIO',
        gestorNome: nome,
        cargo: 'Gestor de Apoio',
        matricula: `GESTOR_APOIO:${nome}`,
        nome,
        apelido: '',
        guarda: 'MANHÃ',
        ativo: true,
        status: 'ATIVO',
        escalaDefinida: Boolean(cfg && cfg.definida && cfg.dataBase),
        escala: {
          tipo: (cfg && cfg.ciclo) || '4X2_MT',
          dataBase: (cfg && cfg.dataBase) || selectedDate,
          offset: (cfg && Number(cfg.offset)) || 0,
        },
      });
    });

    return list;
  }

  function getShiftGestoresInfo(dateIso, guarda) {
    if (!db) return { gestorCampo: '', gestorApoio: '', gestorTor: '' };
    const saved = db.escalasDiarias && db.escalasDiarias[`${dateIso}|${guarda}`];
    const savedRows = saved && Array.isArray(saved.rows) ? saved.rows : [];
    const firstSavedField = (field) => {
      const hit = savedRows.find((r) => r && r[field] && String(r[field]).trim());
      return hit ? String(hit[field]).trim() : '';
    };

    const scheduledByTipo = (tipo) => {
      const ativos = getGestorRecords()
        .filter((g) => g.gestorTipo === tipo && g.escalaDefinida)
        .map((g) => ({ nome: g.nome, sh: getColaboradorShift(g, dateIso) }))
        .filter((x) => x.sh.works && x.sh.guarda === guarda);
      ativos.sort((a, b) => (b.sh.dayInShift || 0) - (a.sh.dayInShift || 0));
      return ativos.map((a) => a.nome).join(' / ');
    };

    const defMap = (db.config && db.config.gestoresPorGuarda && db.config.gestoresPorGuarda[guarda]) || {};
    return {
      gestorCampo: firstSavedField('gestorCampo') || scheduledByTipo('CAMPO') || defMap.gestorCampo || '',
      gestorApoio: firstSavedField('gestorApoio') || scheduledByTipo('APOIO') || defMap.gestorApoio || '',
      gestorTor: firstSavedField('gestorTor') || defMap.gestorTor || '',
    };
  }

  function findPartnerOnDate(colab, dateIso, guarda) {
    if (!db || !colab) return null;

    // For Gestores de Campo / Apoio, check if another gestor of the same role shares this guarda (guarda compartilhada)
    if (colab.isGestor) {
      const selfKey = colab.gestorNome || colab.nome;
      const peers = getGestorRecords().filter(
        (g) => g.gestorTipo === colab.gestorTipo && g.nome !== selfKey
      );
      const shared = peers.filter((p) => {
        const sh = getColaboradorShift(p, dateIso);
        return sh.works && sh.guarda === guarda;
      });
      return {
        partnerName: shared.map((p) => p.nome).join(' / '),
        auto: '',
        viaturaOfs: '',
      };
    }

    if (!Array.isArray(db.duplasPadrao)) return null;
    for (let i = 0; i < db.duplasPadrao.length; i++) {
      const d = db.duplasPadrao[i];
      if (Array.isArray(d.membros) && d.membros.length >= 3) {
        if (d.ativa === false) continue;
        if (!d.membros.includes(colab.matricula)) continue;
        const other = d.membros
          .filter((m) => m !== colab.matricula)
          .map((m) => db.colaboradores.find((c) => c.matricula === m))
          .find((c) => {
            if (!c) return false;
            const sh = getColaboradorShift(c, dateIso);
            return sh.works && sh.guarda === guarda;
          });
        return {
          partnerName: other ? displayColabName(other) : '',
          auto: d.auto || '',
          viaturaOfs: d.viaturaOfs || '',
        };
      }
      if (d.matriculaElet1 === colab.matricula || d.matriculaElet2 === colab.matricula) {
        if (d.matriculaElet2 === 'UMPLA') {
          return { partnerName: 'UMPLA (Individual)', auto: d.auto || '', viaturaOfs: d.viaturaOfs || '' };
        }
        const otherMat = d.matriculaElet1 === colab.matricula ? d.matriculaElet2 : d.matriculaElet1;
        const other = otherMat ? db.colaboradores.find((c) => c.matricula === otherMat) : null;
        return {
          partnerName: other ? displayColabName(other) : '',
          auto: d.auto || '',
          viaturaOfs: d.viaturaOfs || '',
        };
      }
    }
    return null;
  }

  function findColaborador(inputVal) {
    if (!inputVal || !db) return null;
    const rawTrim = String(inputVal).trim();
    if (!rawTrim) return null;

    const gestores = getGestorRecords();
    const allPeople = [...(db.colaboradores || []), ...gestores];

    // Direct match by synthetic gestor key (used in localStorage)
    const byKey = gestores.find((g) => g.matricula === rawTrim);
    if (byKey) return byKey;

    const raw = normText(rawTrim);
    const parenMatch = raw.match(/\((\d+)\)\s*$/);
    if (parenMatch) {
      const byMat = (db.colaboradores || []).find((c) => c.matricula === parenMatch[1]);
      if (byMat) return enrichColaboradorIfGestor(byMat);
    }

    // Strip optional " — GESTOR DE CAMPO" / " — GESTOR DE APOIO" suffix
    const stripped = raw.replace(/\s*[—-]\s*GESTOR DE (CAMPO|APOIO)\s*$/, '').trim();

    let found = allPeople.find((c) => normText(c.matricula) === stripped);
    if (found) return enrichColaboradorIfGestor(found);

    found = allPeople.find(
      (c) => normText(c.nome) === stripped || (c.apelido && normText(c.apelido) === stripped)
    );
    if (found) return enrichColaboradorIfGestor(found);

    const matches = allPeople.filter(
      (c) =>
        normText(c.nome).includes(stripped) ||
        (c.apelido && normText(c.apelido).includes(stripped)) ||
        (!c.isGestor && c.matricula.includes(stripped))
    );
    if (matches.length === 1) return enrichColaboradorIfGestor(matches[0]);
    // If both the colaborador record and the synthetic gestor record matched the same person, prefer the enriched colaborador
    if (matches.length === 2) {
      const colRec = matches.find((m) => !m.isGestor);
      const gesRec = matches.find((m) => m.isGestor);
      if (colRec && gesRec && matchesGestorShortName(colRec.nome, gesRec.nome)) {
        return enrichColaboradorIfGestor(colRec);
      }
    }
    return null;
  }

  function getEscalaLabel(colab) {
    const tipo = (colab && colab.escala && colab.escala.tipo) || '';
    if (tipo === '4X2_24H') return 'Escala 4x2 (24h — Manhã / Madrugada / Tarde)';
    if (tipo === '4X2_MT') return 'Escala 4x2 (16h — Manhã / Tarde)';
    if (tipo === '4X2_FIXO') return `Escala 4x2 Fixo (${colab.guarda || 'NOITE'})`;
    if (tipo === 'SEG_SEX_07') return 'Segunda a Sexta (07:00 às 16:00)';
    if (tipo === 'SEG_SEX_14') return 'Segunda a Sexta (14:00 às 23:00)';
    return 'Escala 4x2';
  }

  function buildBeachSvg() {
    return `
      <svg viewBox="0 0 300 175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bonequinho na praia tomando água de coco">
        <defs>
          <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7dd3fc"/>
            <stop offset="100%" stop-color="#e0f2fe"/>
          </linearGradient>
          <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
          <linearGradient id="sandG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde68a"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
        </defs>

        <!-- Sky -->
        <rect x="0" y="0" width="300" height="115" rx="14" fill="url(#skyG)"/>

        <!-- Soft clouds -->
        <g fill="#ffffff" opacity="0.82">
          <ellipse cx="95" cy="34" rx="22" ry="9"/>
          <ellipse cx="110" cy="30" rx="16" ry="8"/>
          <ellipse cx="190" cy="48" rx="18" ry="7"/>
        </g>

        <!-- Sun -->
        <g class="anim-sun">
          <circle cx="248" cy="42" r="24" fill="#fde047" opacity="0.35"/>
          <circle cx="248" cy="42" r="16" fill="#facc15"/>
        </g>

        <!-- Ocean -->
        <rect x="0" y="96" width="300" height="32" fill="url(#seaG)"/>
        <path class="anim-wave" d="M-10 108 Q15 102 40 108 T90 108 T140 108 T190 108 T240 108 T310 108" fill="none" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round"/>
        <path class="anim-wave" d="M-10 118 Q20 113 50 118 T110 118 T170 118 T230 118 T310 118" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7" stroke-linecap="round"/>

        <!-- Sandy beach -->
        <path d="M0 124 Q150 112 300 126 L300 175 L0 175 Z" fill="url(#sandG)"/>

        <!-- Palm tree (left) -->
        <g class="anim-palm">
          <path d="M54 148 Q42 106 56 64" fill="none" stroke="#92400e" stroke-width="9" stroke-linecap="round"/>
          <path d="M54 148 Q42 106 56 64" fill="none" stroke="#b45309" stroke-width="4" stroke-dasharray="4 5" stroke-linecap="round"/>
          <path d="M56 64 Q26 52 14 70 Q34 65 56 64 Z" fill="#15803d"/>
          <path d="M56 64 Q36 36 16 42 Q38 49 56 64 Z" fill="#16a34a"/>
          <path d="M56 64 Q68 34 94 42 Q72 52 56 64 Z" fill="#22c55e"/>
          <path d="M56 64 Q86 52 104 72 Q78 65 56 64 Z" fill="#15803d"/>
          <circle cx="51" cy="70" r="4.5" fill="#78350f"/>
          <circle cx="60" cy="72" r="4.5" fill="#92400e"/>
        </g>

        <!-- Beach Umbrella (behind chair) -->
        <line x1="214" y1="68" x2="206" y2="146" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M162 84 Q214 42 266 84 Z" fill="#ef4444"/>
        <path d="M184 84 Q214 48 244 84 Z" fill="#ffffff"/>
        <path d="M202 84 Q214 52 226 84 Z" fill="#009a93"/>

        <!-- Lounge chair -->
        <line x1="126" y1="142" x2="118" y2="156" stroke="#475569" stroke-width="3" stroke-linecap="round"/>
        <line x1="184" y1="142" x2="192" y2="156" stroke="#475569" stroke-width="3" stroke-linecap="round"/>
        <path d="M116 122 L144 140 L196 140" fill="none" stroke="#009a93" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M118 122 L144 139 L194 139" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/>

        <!-- Relaxing character -->
        <!-- Legs & shorts -->
        <path d="M150 132 L188 132" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>
        <path d="M168 132 L195 130" stroke="#fbbf24" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="145" y="126" width="22" height="10" rx="4" fill="#2563eb"/>
        <!-- Torso -->
        <path d="M129 114 L149 131" stroke="#009a93" stroke-width="11" stroke-linecap="round"/>
        <!-- Head -->
        <circle cx="127" cy="101" r="11" fill="#fde0c2" stroke="#d97706" stroke-width="1"/>
        <!-- Sunglasses -->
        <rect x="122" y="97" width="7" height="4.5" rx="1.5" fill="#0f172a"/>
        <rect x="131" y="97" width="7" height="4.5" rx="1.5" fill="#0f172a"/>
        <line x1="129" y1="99" x2="131" y2="99" stroke="#0f172a" stroke-width="1.4"/>
        <!-- Happy smile -->
        <path d="M126 105 Q130 109 134 105" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Arm holding coconut -->
        <path d="M137 118 L154 114" stroke="#fde0c2" stroke-width="4.5" stroke-linecap="round"/>

        <!-- Green Coconut with straw (água de coco!) -->
        <circle cx="158" cy="112" r="7.5" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/>
        <ellipse cx="158" cy="106.5" rx="4.5" ry="1.8" fill="#fef9c3"/>
        <path d="M158 106 L154 96 L146 95" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Little flip-flops on sand -->
        <ellipse cx="136" cy="159" rx="7" ry="3" fill="#009a93"/>
        <ellipse cx="154" cy="161" rx="7" ry="3" fill="#009a93"/>
      </svg>`;
  }

  function findNextWorkDay(colab, fromIso) {
    for (let i = 1; i <= 30; i++) {
      const dIso = addDaysIso(fromIso, i);
      const sh = getColaboradorShift(colab, dIso);
      if (sh.works) return { dateIso: dIso, sh };
    }
    return null;
  }

  function renderHeroToday(colab) {
    const hero = document.getElementById('heroTodayCard');
    const scheduleCard = document.getElementById('scheduleCard');
    const sh = getColaboradorShift(colab, selectedDate);
    const weekday = getWeekdayName(selectedDate);
    const dateBr = formatDateBr(selectedDate);
    const isRealToday = selectedDate === realTodayIso;

    if (!sh.works && sh.reason === 'FOLGA') {
      hero.className = 'hero-card theme-folga';
      hero.innerHTML = `
        <div class="folga-pill">🏖️ ${isRealToday ? 'HOJE • ' : ''}${escapeHtml(weekday)}, ${escapeHtml(dateBr)} • ${escapeHtml(sh.short)}</div>
        <div class="beach-scene-wrap">${buildBeachSvg()}</div>
        <h2>Você está de folga. Aproveite seu dia.</h2>
      `;
      if (scheduleCard) scheduleCard.style.display = 'none';
      return false;
    }

    if (!sh.works) {
      hero.className = 'hero-card theme-away';
      hero.innerHTML = `
        <div class="hero-kicker">${isRealToday ? 'HOJE • ' : ''}${escapeHtml(weekday)}, ${escapeHtml(dateBr)}</div>
        <h2 class="hero-shift-title">${escapeHtml(sh.short)}</h2>
        <p style="margin:6px 0 0;font-size:13px;">Consulte a gestão caso precise atualizar sua escala.</p>
      `;
      if (scheduleCard) scheduleCard.style.display = 'none';
      return false;
    }

    const themeCls = sh.guarda === 'MANHÃ' ? 'theme-manha' : sh.guarda === 'TARDE' ? 'theme-tarde' : 'theme-noite';
    const icon = sh.guarda === 'MANHÃ' ? '☀️' : sh.guarda === 'TARDE' ? '🌇' : '🌙';
    const partnerInfo = findPartnerOnDate(colab, selectedDate, sh.guarda);
    const myName = displayColabName(colab);
    const partnerName = partnerInfo && partnerInfo.partnerName ? partnerInfo.partnerName : '';

    const roleLbl1 = colab.isGestor ? `👔 ${colab.cargo}` : '👷 Colaborador 1';
    const roleLbl2 = colab.isGestor ? `👔 Guarda Compartilhada` : '👷 Colaborador 2';
    const duplaColsHtml = colab.isGestor && !partnerName
      ? `<div class="hero-dupla-box" style="grid-template-columns:1fr;">
           <div class="hero-dupla-col">
             <small>${escapeHtml(roleLbl1)}</small>
             <strong>${escapeHtml(myName)}</strong>
           </div>
         </div>`
      : `<div class="hero-dupla-box">
           <div class="hero-dupla-col">
             <small>${escapeHtml(roleLbl1)}</small>
             <strong>${escapeHtml(myName)}</strong>
           </div>
           <div class="hero-dupla-col">
             <small>${escapeHtml(roleLbl2)}</small>
             <strong>${partnerName ? escapeHtml(partnerName) : 'Sem parceiro definido'}</strong>
           </div>
         </div>`;

    const shiftGestores = getShiftGestoresInfo(selectedDate, sh.guarda);
    const gestoresParts = [];
    if (shiftGestores.gestorCampo) gestoresParts.push(`<span>👔 <strong>Gestor Campo:</strong> ${escapeHtml(shiftGestores.gestorCampo)}</span>`);
    if (shiftGestores.gestorApoio) gestoresParts.push(`<span>🎧 <strong>Gestor Apoio:</strong> ${escapeHtml(shiftGestores.gestorApoio)}</span>`);
    if (shiftGestores.gestorTor) gestoresParts.push(`<span>📡 <strong>Gestor TOR:</strong> ${escapeHtml(shiftGestores.gestorTor)}</span>`);
    const heroGestoresHtml = gestoresParts.length
      ? `<div class="hero-gestores-bar">${gestoresParts.join('')}</div>`
      : '';

    hero.className = `hero-card ${themeCls}`;
    hero.innerHTML = `
      <div>
        <div class="hero-kicker">${isRealToday ? 'HOJE • ' : ''}${escapeHtml(weekday)}, ${escapeHtml(dateBr)}</div>
        <h2 class="hero-shift-title">${icon} Plantão: ${escapeHtml(sh.guarda)} <small style="font-size:13px;opacity:0.85;">(${escapeHtml(sh.short)})</small></h2>
        <div class="hero-time-big">🕒 Horário: ${escapeHtml(sh.faixa)}${partnerInfo && partnerInfo.auto ? ` <span style="font-size:13px;font-weight:600;margin-left:8px;">• 🚐 Auto ${escapeHtml(partnerInfo.auto)}</span>` : ''}</div>
        ${duplaColsHtml}
        ${heroGestoresHtml}
      </div>
    `;
    if (scheduleCard) scheduleCard.style.display = 'block';
    return true;
  }

  function getCurrentShiftBlockDates(colab, refDateIso) {
    const refSh = getColaboradorShift(colab, refDateIso);
    if (!refSh.works) return [];
    const targetGuarda = refSh.guarda;

    // Walk backward to find the 1st day of this same consecutive shift block
    let startIso = refDateIso;
    for (let b = 1; b <= 6; b++) {
      const prevIso = addDaysIso(refDateIso, -b);
      const prevSh = getColaboradorShift(colab, prevIso);
      if (prevSh.works && prevSh.guarda === targetGuarda) {
        startIso = prevIso;
      } else {
        break;
      }
    }

    // Walk forward from startIso through all consecutive days of this same shift block
    const block = [];
    for (let f = 0; f < 7; f++) {
      const dIso = addDaysIso(startIso, f);
      const sh = getColaboradorShift(colab, dIso);
      if (sh.works && sh.guarda === targetGuarda) {
        block.push({ dateIso: dIso, sh });
      } else {
        break;
      }
    }
    return block;
  }

  function renderScheduleList(colab) {
    const container = document.getElementById('dayList');
    const titleEl = document.getElementById('scheduleCardTitle');
    const myName = displayColabName(colab);
    const block = getCurrentShiftBlockDates(colab, selectedDate);

    if (titleEl && block.length > 0) {
      titleEl.textContent = `📅 Escala Atual — ${block.length} Dias de Trabalho (${block[0].sh.guarda})`;
    }

    const rows = block.map(({ dateIso: dIso, sh }) => {
      const weekday = getWeekdayName(dIso);
      const dateBr = formatDateBr(dIso);
      const isSelected = dIso === selectedDate;
      const isRealToday = dIso === realTodayIso;

      const tagCls =
        sh.guarda === 'MANHÃ'
          ? 'tag-m'
          : sh.guarda === 'TARDE'
            ? 'tag-t'
            : 'tag-n';

      const icon = sh.guarda === 'MANHÃ' ? '☀️' : sh.guarda === 'TARDE' ? '🌇' : '🌙';
      const partnerInfo = findPartnerOnDate(colab, dIso, sh.guarda);
      const partnerName = partnerInfo && partnerInfo.partnerName ? partnerInfo.partnerName : '';

      const pIcon = colab.isGestor ? '👔' : '👷';
      const membersHtml = colab.isGestor && !partnerName
        ? `<div class="dupla-members-line" style="grid-template-columns:1fr;">
             <span class="member-pill is-me">${pIcon} ${escapeHtml(myName)}</span>
           </div>`
        : `<div class="dupla-members-line">
             <span class="member-pill is-me">${pIcon} ${escapeHtml(myName)}</span>
             <span class="member-pill">${pIcon} ${partnerName ? escapeHtml(partnerName) : '—'}</span>
           </div>`;

      const dayGestores = getShiftGestoresInfo(dIso, sh.guarda);
      const dayGestParts = [];
      if (dayGestores.gestorCampo) dayGestParts.push(`<span>👔 <strong>Campo:</strong> ${escapeHtml(dayGestores.gestorCampo)}</span>`);
      if (dayGestores.gestorApoio) dayGestParts.push(`<span>🎧 <strong>Apoio:</strong> ${escapeHtml(dayGestores.gestorApoio)}</span>`);
      if (dayGestores.gestorTor) dayGestParts.push(`<span>📡 <strong>TOR:</strong> ${escapeHtml(dayGestores.gestorTor)}</span>`);
      const dayGestHtml = dayGestParts.length
        ? `<div class="day-gestores-line">${dayGestParts.join('')}</div>`
        : '';

      return `
        <div class="day-row ${isSelected ? 'is-today' : ''}">
          <div class="day-date-col">
            <strong>${escapeHtml(dateBr)}${isRealToday ? '<span class="today-chip">HOJE</span>' : ''}</strong>
            <span>${escapeHtml(weekday)}</span>
          </div>
          <div class="day-shift-col">
            <span class="shift-tag ${tagCls}">${icon} ${escapeHtml(sh.short)} • 🕒 ${escapeHtml(sh.faixa)}</span>
            ${membersHtml}
            ${dayGestHtml}
          </div>
        </div>
      `;
    });

    container.innerHTML = rows.length
      ? rows.join('')
      : '<div style="padding:16px;text-align:center;color:#64748b;font-size:13px;">Nenhum dia de trabalho nesta data.</div>';
  }

  function renderColabPortal(colab) {
    activeColab = colab;
    try {
      localStorage.setItem(LAST_MAT_KEY, colab.matricula);
    } catch (e) {
      // ignore
    }

    document.getElementById('lookupSection').style.display = 'none';
    document.getElementById('portalContent').style.display = 'block';
    document.getElementById('btnSwitchUser').style.display = 'inline-flex';

    document.getElementById('colabNomeTitle').textContent = colab.nome;
    const hasRealMat = colab.matricula && !String(colab.matricula).startsWith('GESTOR_');
    document.getElementById('colabInfoSub').textContent = colab.isGestor
      ? `${hasRealMat ? `Matrícula: ${colab.matricula} • ` : ''}${colab.cargo} • ${getEscalaLabel(colab)}`
      : `Matrícula: ${colab.matricula} • ${getEscalaLabel(colab)}`;
    document.getElementById('portalDateInput').value = selectedDate;
    document.getElementById('portalDateReadable').textContent = `${getWeekdayName(selectedDate)}, ${formatDateBr(selectedDate)}`;

    const isWorkingOnSelectedDate = renderHeroToday(colab);
    if (isWorkingOnSelectedDate) {
      renderScheduleList(colab);
    }
  }

  function updateSwapModalTargetList() {
    if (!db || !activeColab) return;
    const tipo = (document.querySelector('input[name="swapTipo"]:checked') || {}).value || 'DUPLA';
    const dataOrigem = document.getElementById('swapDataOrigem').value || selectedDate;
    const sh = getColaboradorShift(activeColab, dataOrigem);
    const partnerInfo = sh.works ? findPartnerOnDate(activeColab, dataOrigem, sh.guarda) : null;

    const noteEl = document.getElementById('swapPartnerNote');
    const lblEl = document.getElementById('swapAlvoLabel');
    const dl = document.getElementById('listSwapTargets');

    if (tipo === 'DUPLA') {
      lblEl.textContent = 'Com qual dupla deseja trocar? *';
      if (partnerInfo && partnerInfo.partnerName) {
        noteEl.style.display = 'block';
        noteEl.innerHTML = `👥 Sua dupla neste dia: <strong>${escapeHtml(displayColabName(activeColab))} + ${escapeHtml(partnerInfo.partnerName)}</strong>.`;
      } else {
        noteEl.style.display = 'block';
        noteEl.innerHTML = `👥 Troca de dupla selecionada — informe abaixo a dupla com quem vocês vão trocar.`;
      }

      const opts = [];
      (db.duplasPadrao || []).forEach((d) => {
        if (d.matriculaElet1 === activeColab.matricula || d.matriculaElet2 === activeColab.matricula) return;
        if (Array.isArray(d.membros) && d.membros.includes(activeColab.matricula)) return;
        const n1 = d.nomeElet1 || d.matriculaElet1;
        const n2 = d.matriculaElet2 === 'UMPLA' ? 'UMPLA' : d.nomeElet2 || '';
        const val = n2 ? `${n1} + ${n2}` : n1;
        if (val) opts.push(`<option value="${escapeHtml(val)}"></option>`);
      });
      (db.colaboradores || []).forEach((c) => {
        if (c.matricula === activeColab.matricula) return;
        opts.push(`<option value="${escapeHtml(displayColabName(c))} (${escapeHtml(c.matricula)})"></option>`);
      });
      dl.innerHTML = opts.join('');
    } else {
      lblEl.textContent = activeColab.isGestor ? `Com qual ${activeColab.cargo} deseja trocar? *` : 'Com qual colaborador deseja trocar? *';
      noteEl.style.display = 'none';
      const targets = activeColab.isGestor
        ? getGestorRecords()
            .filter((g) => g.gestorTipo === activeColab.gestorTipo && g.nome !== (activeColab.gestorNome || activeColab.nome))
            .map((g) => `<option value="${escapeHtml(g.nome)}">${escapeHtml(g.cargo)}</option>`)
        : (db.colaboradores || [])
            .filter((c) => c.matricula !== activeColab.matricula)
            .map((c) => `<option value="${escapeHtml(displayColabName(c))} (${escapeHtml(c.matricula)})"></option>`);
      dl.innerHTML = targets.join('');
    }
  }

  function openSwapModal(prefillDateIso) {
    if (!activeColab) return;
    document.getElementById('formTroca').reset();
    document.getElementById('formTroca').style.display = 'block';
    document.getElementById('swapSuccessState').style.display = 'none';
    document.getElementById('swapFooterForm').style.display = 'flex';
    document.getElementById('swapFooterSuccess').style.display = 'none';

    const defaultOrigin = prefillDateIso || (findNextWorkDay(activeColab, addDaysIso(selectedDate, -1)) || { dateIso: selectedDate }).dateIso;
    document.getElementById('swapDataOrigem').value = defaultOrigin;
    document.getElementById('swapDataDestino').value = addDaysIso(defaultOrigin, 1);
    updateSwapModalTargetList();
    document.getElementById('modalTroca').style.display = 'flex';
  }

  function closeSwapModal() {
    document.getElementById('modalTroca').style.display = 'none';
  }

  async function saveSwapRequestToFirebase(payload) {
    try {
      if (!window.firebase || !window.firebase.apps || window.firebase.apps.length === 0) return false;
      const fs = window.firebase.apps[0].firestore();
      const docRef = fs.collection('controle_turmas').doc('solicitacoes_troca');
      const snap = await docRef.get();
      const prevList = snap.exists && Array.isArray(snap.data().itens) ? snap.data().itens : [];
      const updated = [...prevList, payload].slice(-200);
      await docRef.set({ atualizadoEm: new Date().toISOString(), itens: updated });
      return true;
    } catch (err) {
      console.error('Erro ao salvar solicitação no Firebase:', err);
      return false;
    }
  }

  async function sendSwapEmailIfConfigured(payload) {
    const emailDestino = db && db.config && String(db.config.emailTrocas || '').trim();
    if (!emailDestino) return { sent: false, configured: false, message: 'E-mail não configurado' };
    try {
      const resp = await fetch(`https://formsubmit.co/ajax/${emailDestino}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Solicitacao de Troca (${payload.tipoLabel}) - ${payload.solicitanteNome}`,
          _template: 'table',
          _captcha: 'false',
          Solicitante: `${payload.solicitanteNome} (${payload.solicitanteMatricula})`,
          Tipo_de_Troca: payload.tipoLabel,
          Parceiro_da_Dupla: payload.parceiro || '-',
          Data_do_Plantao: `${formatDateBr(payload.dataOrigem)} (${getWeekdayName(payload.dataOrigem)}) - ${payload.turnoOrigem}`,
          Data_da_Troca: `${formatDateBr(payload.dataDestino)} (${getWeekdayName(payload.dataDestino)})`,
          Trocar_Com: payload.alvo,
          Contato: payload.contato || 'Nao informado',
          Observacao: payload.observacao || '-',
        }),
      });
      const json = await resp.json().catch(() => ({}));
      const ok = resp.ok && (json.success === 'true' || json.success === true);
      return { sent: ok, configured: true, message: json.message || (ok ? 'Enviado' : `HTTP ${resp.status}`) };
    } catch (err) {
      console.error('Erro ao enviar e-mail da troca:', err);
      return { sent: false, configured: true, message: String(err && err.message ? err.message : err) };
    }
  }

  function populateAllColabsDatalist() {
    if (!db) return;
    const colabOpts = (db.colaboradores || []).map(
      (c) => `<option value="${escapeHtml(c.matricula)}">${escapeHtml(c.nome)}</option>`
    );
    const gestorOpts = getGestorRecords().map(
      (g) => `<option value="${escapeHtml(g.nome)}">${escapeHtml(g.cargo)}</option>`
    );
    document.getElementById('listAllColabs').innerHTML = [...colabOpts, ...gestorOpts].join('');
  }

  async function initData() {
    const statusEl = document.getElementById('cloudStatusText');
    const fb = window.TurmasFirebase;
    if (fb && fb.isAvailable()) {
      try {
        const res = await fb.loadAll();
        if (res.available && res.exists && res.data) {
          db = res.data;
          if (statusEl) statusEl.textContent = '☁️ Conectado à escala atualizada em tempo real';
        }
      } catch (err) {
        console.error('Erro ao carregar Firebase:', err);
      }
    }
    if (!db) {
      db = JSON.parse(JSON.stringify(window.TURMAS_INITIAL_DB));
      if (statusEl) statusEl.textContent = 'Base local carregada';
    }

    populateAllColabsDatalist();

    // Check URL query (?mat=4008256) or remembered matrícula
    const params = new URLSearchParams(window.location.search);
    const urlMat = params.get('mat') || params.get('matricula');
    const savedMat = urlMat || (function () {
      try { return localStorage.getItem(LAST_MAT_KEY); } catch (e) { return ''; }
    })();

    if (savedMat) {
      const col = findColaborador(savedMat);
      if (col) renderColabPortal(col);
    }
  }

  function initEvents() {
    document.getElementById('formLookup').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('lookupError');
      errEl.style.display = 'none';
      const val = document.getElementById('inputMatricula').value;
      const col = findColaborador(val);
      if (!col) {
        errEl.textContent = 'Matrícula ou nome não encontrado. Confira os números e tente novamente.';
        errEl.style.display = 'block';
        return;
      }
      renderColabPortal(col);
    });

    document.getElementById('btnSwitchUser').addEventListener('click', () => {
      activeColab = null;
      try { localStorage.removeItem(LAST_MAT_KEY); } catch (e) {}
      document.getElementById('portalContent').style.display = 'none';
      document.getElementById('btnSwitchUser').style.display = 'none';
      document.getElementById('lookupSection').style.display = 'block';
      document.getElementById('inputMatricula').value = '';
      document.getElementById('inputMatricula').focus();
    });

    document.getElementById('btnOpenSwapTop').addEventListener('click', () => openSwapModal(null));

    document.getElementById('portalContent').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-swap-date]');
      if (btn) {
        openSwapModal(btn.getAttribute('data-open-swap-date'));
      }
    });

    document.getElementById('btnPortalPrevDay').addEventListener('click', () => {
      selectedDate = addDaysIso(selectedDate, -1);
      if (activeColab) renderColabPortal(activeColab);
    });
    document.getElementById('btnPortalNextDay').addEventListener('click', () => {
      selectedDate = addDaysIso(selectedDate, 1);
      if (activeColab) renderColabPortal(activeColab);
    });
    document.getElementById('btnPortalToday').addEventListener('click', () => {
      selectedDate = getLocalTodayIso();
      if (activeColab) renderColabPortal(activeColab);
    });
    document.getElementById('portalDateInput').addEventListener('change', (e) => {
      if (e.target.value) {
        selectedDate = e.target.value;
        if (activeColab) renderColabPortal(activeColab);
      }
    });

    document.querySelectorAll('input[name="swapTipo"]').forEach((r) => {
      r.addEventListener('change', updateSwapModalTargetList);
    });
    document.getElementById('swapDataOrigem').addEventListener('change', updateSwapModalTargetList);

    document.getElementById('btnCloseSwapX').addEventListener('click', closeSwapModal);
    document.getElementById('btnCancelSwap').addEventListener('click', closeSwapModal);
    document.getElementById('btnDoneSwap').addEventListener('click', closeSwapModal);
    document.getElementById('modalTroca').addEventListener('click', (e) => {
      if (e.target.id === 'modalTroca') closeSwapModal();
    });

    document.getElementById('formTroca').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activeColab) return;
      const btn = document.getElementById('btnSubmitSwap');
      btn.disabled = true;
      btn.textContent = 'Enviando...';

      const tipo = (document.querySelector('input[name="swapTipo"]:checked') || {}).value || 'DUPLA';
      const dataOrigem = document.getElementById('swapDataOrigem').value;
      const dataDestino = document.getElementById('swapDataDestino').value;
      const alvo = document.getElementById('swapAlvo').value.trim().toUpperCase();
      const contato = document.getElementById('swapContato').value.trim();
      const observacao = document.getElementById('swapObs').value.trim();

      const shOrigem = getColaboradorShift(activeColab, dataOrigem);
      const partnerInfo = shOrigem.works ? findPartnerOnDate(activeColab, dataOrigem, shOrigem.guarda) : null;

      const payload = {
        id: `troca-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        criadoEm: new Date().toISOString(),
        status: 'EM_ANALISE',
        solicitanteMatricula: String(activeColab.matricula || '').startsWith('GESTOR_') ? activeColab.cargo : activeColab.matricula,
        solicitanteNome: activeColab.nome,
        tipo,
        tipoLabel: tipo === 'DUPLA' ? 'Troca com a Dupla' : 'Troca Individual (1 pessoa)',
        parceiro: tipo === 'DUPLA' && partnerInfo ? partnerInfo.partnerName : '',
        dataOrigem,
        turnoOrigem: shOrigem.works ? `${shOrigem.guarda} (${shOrigem.faixa})` : shOrigem.short,
        dataDestino,
        alvo,
        contato,
        observacao,
      };

      const emailRes = await sendSwapEmailIfConfigured(payload);
      payload.emailEnviado = Boolean(emailRes.sent);
      payload.emailRetorno = emailRes.message || '';
      await saveSwapRequestToFirebase(payload);

      btn.disabled = false;
      btn.textContent = '📨 Enviar Solicitação de Troca';

      document.getElementById('formTroca').style.display = 'none';
      document.getElementById('swapFooterForm').style.display = 'none';
      document.getElementById('swapSuccessState').style.display = 'block';
      document.getElementById('swapFooterSuccess').style.display = 'flex';

      document.getElementById('swapSummaryCard').innerHTML = `
        <div><strong>Colaborador:</strong> ${escapeHtml(payload.solicitanteNome)} (${escapeHtml(payload.solicitanteMatricula)})</div>
        <div><strong>Modalidade:</strong> ${escapeHtml(payload.tipoLabel)}</div>
        ${payload.parceiro ? `<div><strong>Parceiro:</strong> ${escapeHtml(payload.parceiro)}</div>` : ''}
        <div><strong>Seu plantão:</strong> ${formatDateBr(payload.dataOrigem)} (${getWeekdayName(payload.dataOrigem)}) — ${escapeHtml(payload.turnoOrigem)}</div>
        <div><strong>Data da troca:</strong> ${formatDateBr(payload.dataDestino)} (${getWeekdayName(payload.dataDestino)})</div>
        <div><strong>Trocar com:</strong> ${escapeHtml(payload.alvo)}</div>
      `;
    });
  }

  function initPwaInstall() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw-escala.js', { scope: './escala.html' }).catch(() => {});
    }

    const btnInstall = document.getElementById('btnInstallApp');
    const modalHelp = document.getElementById('modalInstallHelp');
    const iosBox = document.getElementById('installStepsIos');
    const androidBox = document.getElementById('installStepsAndroid');
    if (!btnInstall) return;

    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    if (isStandalone) {
      btnInstall.style.display = 'none';
      return;
    }

    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMobile = isIos || /Android|Mobile/i.test(ua);
    let deferredPrompt = null;

    if (isMobile) {
      btnInstall.style.display = 'inline-flex';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      btnInstall.style.display = 'inline-flex';
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      btnInstall.style.display = 'none';
      showToast('Ícone "Minha Escala" adicionado à tela inicial!');
    });

    const closeHelp = () => {
      if (modalHelp) modalHelp.style.display = 'none';
    };

    const btnCloseX = document.getElementById('btnCloseInstallX');
    const btnCloseOk = document.getElementById('btnCloseInstallOk');
    if (btnCloseX) btnCloseX.addEventListener('click', closeHelp);
    if (btnCloseOk) btnCloseOk.addEventListener('click', closeHelp);
    if (modalHelp) {
      modalHelp.addEventListener('click', (e) => {
        if (e.target.id === 'modalInstallHelp') closeHelp();
      });
    }

    btnInstall.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
        deferredPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          btnInstall.style.display = 'none';
        }
        return;
      }
      if (iosBox) iosBox.style.display = isIos ? 'block' : 'none';
      if (androidBox) androidBox.style.display = isIos ? 'none' : 'block';
      if (modalHelp) modalHelp.style.display = 'flex';
    });
  }

  initEvents();
  initPwaInstall();
  initData();
})();

'use strict';

(() => {
  const DAYS_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const DAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const GUARDAS = ['MANHÃ', 'TARDE', 'NOITE'];

  // 12-day cycle: 4d MANHÃ (06:00-15:00) -> 2d FOLGA -> 4d TARDE (14:00-23:00) -> 2d FOLGA
  const CYCLE_4X2_MT = [
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '1º dia MANHÃ (06:00–15:00)',  short: 'MANHÃ 1/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '2º dia MANHÃ (06:00–15:00)',  short: 'MANHÃ 2/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '3º dia MANHÃ (06:00–15:00)',  short: 'MANHÃ 3/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '4º dia MANHÃ (06:00–15:00)',  short: 'MANHÃ 4/4' },
    { works: false, guarda: null,    code: 'F', label: '1º dia FOLGA (pós-Manhã)',    short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', label: '2º dia FOLGA (pós-Manhã)',    short: 'FOLGA 2/2' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '1º dia TARDE (14:00–23:00)',  short: 'TARDE 1/4' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '2º dia TARDE (14:00–23:00)',  short: 'TARDE 2/4' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '3º dia TARDE (14:00–23:00)',  short: 'TARDE 3/4' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '4º dia TARDE (14:00–23:00)',  short: 'TARDE 4/4' },
    { works: false, guarda: null,    code: 'F', label: '1º dia FOLGA (pós-Tarde)',    short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', label: '2º dia FOLGA (pós-Tarde)',    short: 'FOLGA 2/2' },
  ];

  // 18-day cycle: 4d MANHÃ -> 2d FOLGA -> 4d TARDE -> 2d FOLGA -> 4d NOITE -> 2d FOLGA
  const CYCLE_4X2_MTN = [
    ...CYCLE_4X2_MT,
    { works: true,  guarda: 'NOITE', code: 'N', label: '1º dia NOITE (22:00–07:00)',  short: 'NOITE 1/4' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '2º dia NOITE (22:00–07:00)',  short: 'NOITE 2/4' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '3º dia NOITE (22:00–07:00)',  short: 'NOITE 3/4' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '4º dia NOITE (22:00–07:00)',  short: 'NOITE 4/4' },
    { works: false, guarda: null,    code: 'F', label: '1º dia FOLGA (pós-Noite)',    short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', label: '2º dia FOLGA (pós-Noite)',    short: 'FOLGA 2/2' },
  ];

  // 18-day cycle (Escala 24h): 4d MANHÃ (07:00–16:00) -> 2d FOLGA -> 4d MADRUGADA/NOITE (22:30–07:30) -> 2d FOLGA -> 4d TARDE (14:00–23:00) -> 2d FOLGA
  const CYCLE_4X2_24H = [
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '1º dia MANHÃ (07:00–16:00)',           short: 'MANHÃ 1/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '2º dia MANHÃ (07:00–16:00)',           short: 'MANHÃ 2/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '3º dia MANHÃ (07:00–16:00)',           short: 'MANHÃ 3/4' },
    { works: true,  guarda: 'MANHÃ', code: 'M', label: '4º dia MANHÃ (07:00–16:00)',           short: 'MANHÃ 4/4' },
    { works: false, guarda: null,    code: 'F', label: '1º dia FOLGA (pós-Manhã)',             short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', label: '2º dia FOLGA (pós-Manhã)',             short: 'FOLGA 2/2' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '1º dia MADRUGADA / NOITE (22:30–07:30)', short: 'NOITE 1/4' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '2º dia MADRUGADA / NOITE (22:30–07:30)', short: 'NOITE 2/4' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '3º dia MADRUGADA / NOITE (22:30–07:30)', short: 'NOITE 3/4' },
    { works: true,  guarda: 'NOITE', code: 'N', label: '4º dia MADRUGADA / NOITE (22:30–07:30)', short: 'NOITE 4/4' },
    { works: false, guarda: null,    code: 'F', label: '1º dia FOLGA (pós-Madrugada)',         short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', label: '2º dia FOLGA (pós-Madrugada)',         short: 'FOLGA 2/2' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '1º dia TARDE (14:00–23:00)',           short: 'TARDE 1/4' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '2º dia TARDE (14:00–23:00)',           short: 'TARDE 2/4' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '3º dia TARDE (14:00–23:00)',           short: 'TARDE 3/4' },
    { works: true,  guarda: 'TARDE', code: 'T', label: '4º dia TARDE (14:00–23:00)',           short: 'TARDE 4/4' },
    { works: false, guarda: null,    code: 'F', label: '1º dia FOLGA (pós-Tarde)',             short: 'FOLGA 1/2' },
    { works: false, guarda: null,    code: 'F', label: '2º dia FOLGA (pós-Tarde)',             short: 'FOLGA 2/2' },
  ];

  function getCycle4x2Fixo(guarda) {
    const g = guarda || 'MANHÃ';
    const code = g === 'TARDE' ? 'T' : g === 'NOITE' ? 'N' : 'M';
    return [
      { works: true,  guarda: g,    code, label: `1º dia ${g}`, short: `${g} 1/4` },
      { works: true,  guarda: g,    code, label: `2º dia ${g}`, short: `${g} 2/4` },
      { works: true,  guarda: g,    code, label: `3º dia ${g}`, short: `${g} 3/4` },
      { works: true,  guarda: g,    code, label: `4º dia ${g}`, short: `${g} 4/4` },
      { works: false, guarda: null, code: 'F', label: '1º dia FOLGA', short: 'FOLGA 1/2' },
      { works: false, guarda: null, code: 'F', label: '2º dia FOLGA', short: 'FOLGA 2/2' },
    ];
  }

  let db = null;
  let selectedDate = getLocalTodayIso();
  let selectedGuarda = 'MANHÃ';
  let currentRows = [];
  let isDirty = false;
  let selectedColabMats = new Set();
  let saveTimer = null;

  // ==================== DATE & 4x2 SCHEDULE ENGINE ====================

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

  function formatReadableDate(iso) {
    const dt = parseIsoDate(iso);
    return `${DAYS_FULL[dt.getDay()]}, ${formatDateBr(iso)}`;
  }

  function diffDaysIso(dateA, dateB) {
    const [ay, am, ad] = dateA.split('-').map(Number);
    const [by, bm, bd] = dateB.split('-').map(Number);
    const a = Date.UTC(ay, am - 1, ad);
    const b = Date.UTC(by, bm - 1, bd);
    return Math.round((a - b) / 86400000);
  }

  function getColaboradorShift(colab, dateIso) {
    if (!colab || colab.ativo === false) {
      return { works: false, guarda: null, code: 'A', reason: 'INATIVO', short: 'INATIVO' };
    }
    if (colab.status === 'AFASTADO') {
      return { works: false, guarda: null, code: 'A', reason: 'AFASTADO', short: 'AFASTADO' };
    }
    if (colab.status === 'FERIAS') {
      if (colab.feriasInicio && colab.feriasFim) {
        if (dateIso >= colab.feriasInicio && dateIso <= colab.feriasFim) {
          return { works: false, guarda: null, code: 'A', reason: 'FÉRIAS', short: 'FÉRIAS' };
        }
      } else {
        return { works: false, guarda: null, code: 'A', reason: 'FÉRIAS', short: 'FÉRIAS' };
      }
    }

    if (!colab.escalaDefinida) {
      return { works: false, guarda: null, code: 'P', reason: 'NOVO', short: 'Aguardando 1º dia' };
    }

    const esc = colab.escala || { tipo: '4X2_MT', dataBase: dateIso, offset: 0 };
    const tipo = esc.tipo || '4X2_MT';

    if (tipo === 'SEG_SEX_07' || tipo === 'SEG_SEX_14') {
      const dow = parseIsoDate(dateIso).getDay();
      const is14 = tipo === 'SEG_SEX_14';
      if (dow >= 1 && dow <= 5) {
        return {
          works: true,
          guarda: is14 ? 'TARDE' : 'MANHÃ',
          code: is14 ? 'T14' : 'M7',
          loginPadrao: is14 ? '14:00' : '07:00',
          reason: is14 ? 'TARDE 14h' : 'MANHÃ 07h',
          short: is14 ? 'TARDE 14h–23h' : 'MANHÃ 07h–16h',
        };
      }
      return {
        works: false,
        guarda: null,
        code: 'F',
        loginPadrao: '',
        reason: 'FOLGA',
        short: 'FOLGA (FDS)',
      };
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
      const default24hLogin =
        tipo === '4X2_24H' && step.works
          ? (step.guarda === 'MANHÃ' ? '07:00' : step.guarda === 'NOITE' ? '22:30' : '14:00')
          : '';
      const loginPadrao = esc.loginPadrao || default24hLogin;
      return {
        works: step.works,
        guarda: step.guarda,
        code: step.code,
        loginPadrao,
        dayInShift: step.works ? (pos % 6) + 1 : 0,
        reason: step.works ? step.guarda : 'FOLGA',
        short: step.works && loginPadrao ? `${step.short} (${loginPadrao})` : step.short,
      };
    }

    const fixedGuarda = colab.guarda || 'MANHÃ';
    const fixedCode = fixedGuarda === 'TARDE' ? 'T' : fixedGuarda === 'NOITE' ? 'N' : 'M';

    if (tipo === 'CICLO') {
      const trab = Math.max(1, Number(esc.diasTrabalho) || 4);
      const folg = Math.max(0, Number(esc.diasFolga) || 2);
      const total = trab + folg;
      const base = esc.dataBase || dateIso;
      const diff = diffDaysIso(dateIso, base);
      const mod = ((diff % total) + total) % total;
      if (mod < trab) {
        return { works: true, guarda: fixedGuarda, code: fixedCode, reason: fixedGuarda, short: `${fixedGuarda} ${mod + 1}/${trab}` };
      }
      return { works: false, guarda: null, code: 'F', reason: 'FOLGA', short: `FOLGA ${mod - trab + 1}/${folg}` };
    }

    // SEMANAL
    const dow = parseIsoDate(dateIso).getDay();
    const dias = Array.isArray(esc.diasSemana) ? esc.diasSemana : [];
    if (dias.includes(dow)) {
      return { works: true, guarda: fixedGuarda, code: fixedCode, reason: fixedGuarda, short: fixedGuarda };
    }
    return { works: false, guarda: null, code: 'F', reason: 'FOLGA', short: 'FOLGA' };
  }

  function worksInGuarda(colab, dateIso, guarda) {
    const sh = getColaboradorShift(colab, dateIso);
    return sh.works && sh.guarda === guarda;
  }

  function getDayKey(dateIso, guarda) {
    return `${dateIso}|${guarda}`;
  }

  function displayColabName(colab) {
    return colab.apelido && colab.apelido.trim() ? colab.apelido.trim().toUpperCase() : colab.nome;
  }

  function findColaborador(inputVal) {
    if (!inputVal || !db) return null;
    const raw = String(inputVal).trim().toUpperCase();
    if (!raw || raw === 'UMPLA') return null;

    const parenMatch = raw.match(/\((\d+)\)\s*$/);
    if (parenMatch) {
      const byMat = db.colaboradores.find((c) => c.matricula === parenMatch[1]);
      if (byMat) return byMat;
    }

    let found = db.colaboradores.find((c) => c.matricula.toUpperCase() === raw);
    if (found) return found;

    found = db.colaboradores.find(
      (c) => c.nome.toUpperCase() === raw || (c.apelido && c.apelido.toUpperCase() === raw)
    );
    if (found) return found;

    const matches = db.colaboradores.filter(
      (c) =>
        c.nome.toUpperCase().includes(raw) ||
        (c.apelido && c.apelido.toUpperCase().includes(raw)) ||
        c.matricula.includes(raw)
    );
    if (matches.length === 1) return matches[0];
    return null;
  }

  function findViaturaByAuto(auto) {
    if (!auto || !db) return null;
    const key = String(auto).trim().toUpperCase();
    return db.viaturas.find((v) => v.auto.toUpperCase() === key) || null;
  }

  function findViaturaByOfs(ofs) {
    if (!ofs || !db) return null;
    const key = String(ofs).trim().toUpperCase();
    return db.viaturas.find((v) => v.viaturaOfs.toUpperCase() === key) || null;
  }

  function getGestorCampoShiftFromCfg(cfg, dateIso) {
    if (!cfg || !cfg.definida || !cfg.dataBase) {
      return { works: false, guarda: null, code: 'P', reason: 'NOVO', short: 'Aguardando 1º dia', dayInShift: 0 };
    }
    const diff = diffDaysIso(dateIso, cfg.dataBase);
    const offset = Number(cfg.offset) || 0;
    const len = CYCLE_4X2_24H.length; // 18 dias: 4M 2F 4N (Madrugada) 2F 4T 2F
    const pos = (((diff + offset) % len) + len) % len;
    const step = CYCLE_4X2_24H[pos];
    return {
      works: step.works,
      guarda: step.guarda,
      code: step.code,
      reason: step.works ? step.guarda : 'FOLGA',
      short: step.short,
      dayInShift: step.works ? (pos % 6) + 1 : 0,
    };
  }

  function getGestorCampoShift(nome, dateIso) {
    const map = (db && db.config && db.config.gestoresCampoEscala) || {};
    return getGestorCampoShiftFromCfg(map[nome], dateIso);
  }

  function getScheduledGestoresCampo(dateIso, guarda) {
    const lista = (db && db.config && db.config.gestoresCampo) || [];
    const ativos = [];
    for (let i = 0; i < lista.length; i++) {
      const nome = lista[i];
      const sh = getGestorCampoShift(nome, dateIso);
      if (sh.works && sh.guarda === guarda) {
        ativos.push({ nome, dayInShift: sh.dayInShift || 1, short: sh.short });
      }
    }
    // Quem está mais avançado na guarda (ex.: 3/4, 4/4) vem primeiro, seguido por quem entrou (1/4, 2/4)
    ativos.sort((a, b) => b.dayInShift - a.dayInShift);
    return ativos;
  }

  function getScheduledGestorCampo(dateIso, guarda) {
    return getScheduledGestoresCampo(dateIso, guarda)
      .map((a) => a.nome)
      .join(' / ');
  }

  function parseGestorCampoNames(raw) {
    return String(raw || '')
      .split(/\s*(?:\/|,|\+|&|\be\b)\s*/i)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
  }

  function anchorGestorCampoOnDate(nome, dateIso, guarda, forceReset) {
    const clean = String(nome || '').trim().toUpperCase();
    if (!clean) return [];
    if (!db.config.gestoresCampoEscala) db.config.gestoresCampoEscala = {};
    const prev = db.config.gestoresCampoEscala[clean];
    const anchored = [];

    if (!db.config.gestoresCampo.includes(clean)) {
      db.config.gestoresCampo.push(clean);
    }

    const offset = guarda === 'NOITE' ? 6 : guarda === 'TARDE' ? 12 : 0;
    if (!prev || !prev.definida || forceReset) {
      db.config.gestoresCampoEscala[clean] = {
        definida: true,
        ciclo: '4X2_24H',
        dataBase: dateIso,
        offset,
      };
      anchored.push(clean);
    }

    // Guarda compartilhada fixa: quando FELIPE BARRETO está no 3º dia, DERLINGER LUIZ está no 1º dia (+2 dias)
    const felipeCfg = db.config.gestoresCampoEscala['FELIPE BARRETO'];
    const derlCfg = db.config.gestoresCampoEscala['DERLINGER LUIZ'];
    if (clean === 'FELIPE BARRETO' && felipeCfg && felipeCfg.definida) {
      if (!db.config.gestoresCampo.includes('DERLINGER LUIZ')) {
        db.config.gestoresCampo.push('DERLINGER LUIZ');
      }
      if (!derlCfg || !derlCfg.definida || forceReset) {
        db.config.gestoresCampoEscala['DERLINGER LUIZ'] = {
          definida: true,
          ciclo: '4X2_24H',
          dataBase: addDaysIso(felipeCfg.dataBase, 2),
          offset: Number(felipeCfg.offset) || 0,
        };
        anchored.push('DERLINGER LUIZ');
      }
    } else if (clean === 'DERLINGER LUIZ' && derlCfg && derlCfg.definida) {
      if (!db.config.gestoresCampo.includes('FELIPE BARRETO')) {
        db.config.gestoresCampo.push('FELIPE BARRETO');
      }
      if (!felipeCfg || !felipeCfg.definida) {
        db.config.gestoresCampoEscala['FELIPE BARRETO'] = {
          definida: true,
          ciclo: '4X2_24H',
          dataBase: addDaysIso(derlCfg.dataBase, -2),
          offset: Number(derlCfg.offset) || 0,
        };
        anchored.push('FELIPE BARRETO');
      }
    }

    return anchored;
  }

  function getGestorApoioShiftFromCfg(cfg, dateIso) {
    if (!cfg || !cfg.definida || !cfg.dataBase) {
      return { works: false, guarda: null, code: 'P', reason: 'NOVO', short: 'Aguardando 1º dia', dayInShift: 0 };
    }
    const tipo = cfg.ciclo || '4X2_MT';
    const cycle = tipo === '4X2_24H' ? CYCLE_4X2_24H : CYCLE_4X2_MT;
    const diff = diffDaysIso(dateIso, cfg.dataBase);
    const offset = Number(cfg.offset) || 0;
    const len = cycle.length;
    const pos = (((diff + offset) % len) + len) % len;
    const step = cycle[pos];
    return {
      works: step.works,
      guarda: step.guarda,
      code: step.code,
      reason: step.works ? step.guarda : 'FOLGA',
      short: step.short,
      dayInShift: step.works ? (pos % 6) + 1 : 0,
    };
  }

  function getGestorApoioShift(nome, dateIso) {
    const map = (db && db.config && db.config.gestoresApoioEscala) || {};
    return getGestorApoioShiftFromCfg(map[nome], dateIso);
  }

  function getScheduledGestoresApoio(dateIso, guarda) {
    const lista = (db && db.config && db.config.gestoresApoio) || [];
    const ativos = [];
    for (let i = 0; i < lista.length; i++) {
      const nome = lista[i];
      const sh = getGestorApoioShift(nome, dateIso);
      if (sh.works && sh.guarda === guarda) {
        ativos.push({ nome, dayInShift: sh.dayInShift || 1, short: sh.short });
      }
    }
    ativos.sort((a, b) => b.dayInShift - a.dayInShift);
    return ativos;
  }

  function getScheduledGestorApoio(dateIso, guarda) {
    return getScheduledGestoresApoio(dateIso, guarda)
      .map((a) => a.nome)
      .join(' / ');
  }

  function anchorGestorApoioOnDate(nome, dateIso, guarda, forceReset) {
    const clean = String(nome || '').trim().toUpperCase();
    if (!clean) return false;
    if (!db.config.gestoresApoioEscala) db.config.gestoresApoioEscala = {};
    const prev = db.config.gestoresApoioEscala[clean];
    if (prev && prev.definida && !forceReset) return false;

    if (!db.config.gestoresApoio.includes(clean)) {
      db.config.gestoresApoio.push(clean);
    }

    const ciclo = guarda === 'NOITE' ? '4X2_24H' : '4X2_MT';
    const offset = guarda === 'NOITE' ? 6 : guarda === 'TARDE' ? 6 : 0;
    db.config.gestoresApoioEscala[clean] = {
      definida: true,
      ciclo,
      dataBase: dateIso,
      offset,
    };
    return true;
  }

  function getDefaultGestores(guarda, dateIso = selectedDate) {
    const map = (db && db.config && db.config.gestoresPorGuarda) || {};
    const base = map[guarda] || { gestorTor: '', gestorCampo: '', gestorApoio: '' };
    const autoCampo = getScheduledGestorCampo(dateIso, guarda);
    const autoApoio = getScheduledGestorApoio(dateIso, guarda);
    return {
      gestorTor: base.gestorTor || '',
      gestorCampo: autoCampo || base.gestorCampo || '',
      gestorApoio: autoApoio || base.gestorApoio || '',
    };
  }

  function getDefaultHorarios(guarda) {
    const defaults = {
      'MANHÃ': { login: '06:00', refeicao: '12:00', faixa: '06:00 às 15:00' },
      'TARDE': { login: '14:00', refeicao: '18:30', faixa: '14:00 às 23:00' },
      'NOITE': { login: '22:00', refeicao: '02:00', faixa: '22:00 às 07:00' },
    };
    const cfg = db && db.config && db.config.horariosPadraoPorGuarda && db.config.horariosPadraoPorGuarda[guarda];
    return cfg || defaults[guarda] || defaults['MANHÃ'];
  }

  function createEmptyRow(dateIso = selectedDate, guarda = selectedGuarda) {
    const g = getDefaultGestores(guarda, dateIso);
    return {
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      data: dateIso,
      guarda,
      gestorTor: g.gestorTor || '',
      gestorCampo: g.gestorCampo || '',
      gestorApoio: g.gestorApoio || '',
      matriculaElet1: '',
      nomeElet1: '',
      matriculaElet2: '',
      nomeElet2: '',
      telefone: '',
      auto: '',
      tipo: '',
      horarioLogin: '',
      viaturaOfs: '',
      horarioRefeicao: '',
      kitMd: '',
      infoGuarda: '',
    };
  }

  function isRowFilled(row) {
    return Boolean(
      (row.nomeElet1 && row.nomeElet1.trim()) ||
      (row.matriculaElet1 && row.matriculaElet1.trim()) ||
      (row.nomeElet2 && row.nomeElet2.trim()) ||
      (row.auto && row.auto.trim()) ||
      (row.viaturaOfs && row.viaturaOfs.trim())
    );
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== API & PERSISTENCE ====================

  function setSaveIndicator(state, text) {
    const el = document.getElementById('saveIndicator');
    el.className = `save-indicator ${state}`;
    el.textContent = text;
  }

  let toastTimeout = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 3600);
  }

  function ensureDbSchema(loaded) {
    if (!loaded.config) loaded.config = {};
    if (!Array.isArray(loaded.config.gestoresCampo) || loaded.config.gestoresCampo.length === 0) {
      loaded.config.gestoresCampo = [
        'PAULO BENTO',
        'FELIPE BARRETO',
        'RICARDO MARIANO',
        'LEONARDO ROCHA',
        'JOSÉ CONSTANTINO',
        'DERLINGER LUIZ',
        'RAMILSON PAREDES',
      ];
    }
    if (!loaded.config.gestoresCampo.includes('DERLINGER LUIZ')) {
      loaded.config.gestoresCampo.push('DERLINGER LUIZ');
    }
    // Remove accidental combined "A / B" entries from gestoresCampo list
    loaded.config.gestoresCampo = loaded.config.gestoresCampo.filter((n) => n && !String(n).includes('/'));

    if (!loaded.config.gestoresCampoEscala) {
      loaded.config.gestoresCampoEscala = {};
    } else {
      // Migrate legacy MTN offsets (4M -> 4T -> 4N) to 24h (4M -> 4N -> 4T) once
      Object.keys(loaded.config.gestoresCampoEscala).forEach((nome) => {
        if (nome.includes('/')) {
          delete loaded.config.gestoresCampoEscala[nome];
          return;
        }
        const cfg = loaded.config.gestoresCampoEscala[nome];
        if (!cfg || cfg.ciclo === '4X2_24H') return;
        const off = Number(cfg.offset) || 0;
        if (off >= 6 && off <= 11) cfg.offset = off + 6;
        else if (off >= 12 && off <= 17) cfg.offset = off - 6;
        cfg.ciclo = '4X2_24H';
      });
    }
    const DEFAULT_GESTORES_TOR = [
      'FELIPE HENRIQUE',
      'SERGIO ABREU',
      'FLAVIO MACHADO',
      'MATEUS BARBOSA',
      'DIEGO CASTRO',
      'ALEXANDRO',
    ];
    if (!Array.isArray(loaded.config.gestoresTor) || loaded.config.gestoresTor.length === 0) {
      loaded.config.gestoresTor = [...DEFAULT_GESTORES_TOR];
      loaded._needsSaveAfterMigration = true;
    } else {
      DEFAULT_GESTORES_TOR.forEach((nome) => {
        if (!loaded.config.gestoresTor.includes(nome)) {
          loaded.config.gestoresTor.push(nome);
          loaded._needsSaveAfterMigration = true;
        }
      });
    }

    if (!Array.isArray(loaded.config.gestoresApoio) || loaded.config.gestoresApoio.length === 0) {
      loaded.config.gestoresApoio = ['LARISSA', 'LUIZ', 'PITER'];
    } else {
      const cleanedApoio = loaded.config.gestoresApoio.filter(
        (n) => n && !String(n).includes('/') && !DEFAULT_GESTORES_TOR.includes(n) && n !== 'JEAN'
      );
      if (cleanedApoio.length !== loaded.config.gestoresApoio.length) {
        loaded.config.gestoresApoio = cleanedApoio.length ? cleanedApoio : ['LARISSA', 'LUIZ', 'PITER'];
        loaded._needsSaveAfterMigration = true;
      }
    }
    if (!loaded.config.gestoresApoioEscala) {
      loaded.config.gestoresApoioEscala = {};
    } else if (loaded.config.gestoresApoioEscala['JEAN']) {
      delete loaded.config.gestoresApoioEscala['JEAN'];
      loaded._needsSaveAfterMigration = true;
    }
    if (!loaded.config.horariosPadraoPorGuarda) {
      loaded.config.horariosPadraoPorGuarda = {
        'MANHÃ': { login: '06:00', refeicao: '12:00', faixa: '06:00 às 15:00' },
        'TARDE': { login: '14:00', refeicao: '18:30', faixa: '14:00 às 23:00' },
        'NOITE': { login: '22:00', refeicao: '02:00', faixa: '22:00 às 07:00' },
      };
    }
    if (Array.isArray(loaded.config.horariosLogin) && !loaded.config.horariosLogin.includes('22:30')) {
      const idx22 = loaded.config.horariosLogin.indexOf('22:00');
      if (idx22 >= 0) loaded.config.horariosLogin.splice(idx22 + 1, 0, '22:30');
      else loaded.config.horariosLogin.push('22:30');
      loaded._needsSaveAfterMigration = true;
    }
    if (!Array.isArray(loaded.duplasPadrao)) loaded.duplasPadrao = [];
    // Deduplicate duplasPadrao keeping the latest entry for each collaborator
    const seenMat = new Set();
    const cleanedDuplas = [];
    for (let i = loaded.duplasPadrao.length - 1; i >= 0; i--) {
      const d = { ...loaded.duplasPadrao[i] };
      if (Array.isArray(d.membros) && d.membros.length >= 3) {
        if (d.ativa !== false) {
          d.membros.forEach((m) => {
            if (m) seenMat.add(m);
          });
        }
        cleanedDuplas.unshift(d);
        continue;
      }
      if (d.matriculaElet1 && seenMat.has(d.matriculaElet1)) {
        d.matriculaElet1 = '';
        d.nomeElet1 = '';
      }
      if (d.matriculaElet2 && d.matriculaElet2 !== 'UMPLA' && seenMat.has(d.matriculaElet2)) {
        d.matriculaElet2 = '';
        d.nomeElet2 = '';
      }
      if (!d.matriculaElet1 && d.matriculaElet2 && d.matriculaElet2 !== 'UMPLA') {
        d.matriculaElet1 = d.matriculaElet2;
        d.nomeElet1 = d.nomeElet2;
        d.matriculaElet2 = '';
        d.nomeElet2 = '';
      }
      if (d.matriculaElet1) {
        seenMat.add(d.matriculaElet1);
        if (d.matriculaElet2 && d.matriculaElet2 !== 'UMPLA') seenMat.add(d.matriculaElet2);
        cleanedDuplas.unshift(d);
      }
    }
    loaded.duplasPadrao = cleanedDuplas;
    if (!loaded.escalasDiarias) loaded.escalasDiarias = {};
    loaded.colaboradores.forEach((c) => {
      if (!c.escala) {
        c.escala = { tipo: '4X2_MT', dataBase: selectedDate, offset: 0, diasSemana: [1, 2, 3, 4, 5], diasTrabalho: 4, diasFolga: 2 };
      }
      if (c.escala.offset == null) c.escala.offset = 0;
      if (typeof c.escalaDefinida !== 'boolean') {
        c.escalaDefinida = false;
      }
    });

    if (!loaded.migracoes) loaded.migracoes = {};
    if (!loaded.migracoes.remove_4012587_nov26_29) {
      const targetMat = '4012587';
      const targetDates = ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'];
      targetDates.forEach((dIso) => {
        const key = `${dIso}|MANHÃ`;
        const entry = loaded.escalasDiarias && loaded.escalasDiarias[key];
        if (entry && Array.isArray(entry.rows)) {
          entry.rows.forEach((r) => {
            if (r.matriculaElet1 === targetMat) {
              r.matriculaElet1 = '';
              r.nomeElet1 = '';
            }
            if (r.matriculaElet2 === targetMat) {
              r.matriculaElet2 = '';
              r.nomeElet2 = '';
            }
          });
        }
      });

      loaded.duplasPadrao = loaded.duplasPadrao.reduce((acc, d) => {
        const copy = { ...d };
        if (copy.matriculaElet1 === targetMat) {
          copy.matriculaElet1 = '';
          copy.nomeElet1 = '';
        }
        if (copy.matriculaElet2 === targetMat) {
          copy.matriculaElet2 = '';
          copy.nomeElet2 = '';
        }
        if (!copy.matriculaElet1 && copy.matriculaElet2 && copy.matriculaElet2 !== 'UMPLA') {
          copy.matriculaElet1 = copy.matriculaElet2;
          copy.nomeElet1 = copy.nomeElet2;
          copy.matriculaElet2 = '';
          copy.nomeElet2 = '';
        }
        if (copy.matriculaElet1) acc.push(copy);
        return acc;
      }, []);

      const gab = loaded.colaboradores.find((c) => c.matricula === targetMat);
      if (gab) {
        gab.escalaDefinida = false;
      }

      loaded.migracoes.remove_4012587_nov26_29 = true;
      loaded._needsSaveAfterMigration = true;
    }

    // Guarda compartilhada FELIPE BARRETO (3º dia) + DERLINGER LUIZ (1º dia)
    const felipeCfg = loaded.config.gestoresCampoEscala['FELIPE BARRETO'];
    if (felipeCfg && felipeCfg.definida && felipeCfg.dataBase) {
      const derlCfg = loaded.config.gestoresCampoEscala['DERLINGER LUIZ'];
      if (!derlCfg || !derlCfg.definida || !loaded.migracoes.sync_derlinger_felipe_v1) {
        const newDerl = {
          definida: true,
          ciclo: '4X2_24H',
          dataBase: addDaysIso(felipeCfg.dataBase, 2),
          offset: Number(felipeCfg.offset) || 0,
        };
        loaded.config.gestoresCampoEscala['DERLINGER LUIZ'] = newDerl;

        // Also update already-saved shared days where only FELIPE BARRETO was filled
        const migratedDays = [];
        Object.keys(loaded.escalasDiarias || {}).forEach((dayKey) => {
          const entry = loaded.escalasDiarias[dayKey];
          if (!entry || !entry.data || !entry.guarda || !Array.isArray(entry.rows)) return;
          const shF = getGestorCampoShiftFromCfg(felipeCfg, entry.data);
          const shD = getGestorCampoShiftFromCfg(newDerl, entry.data);
          if (shF.works && shD.works && shF.guarda === entry.guarda && shD.guarda === entry.guarda) {
            let changed = false;
            entry.rows.forEach((r) => {
              if (String(r.gestorCampo || '').trim().toUpperCase() === 'FELIPE BARRETO') {
                r.gestorCampo = 'FELIPE BARRETO / DERLINGER LUIZ';
                changed = true;
              }
            });
            if (changed) migratedDays.push(dayKey);
          }
        });
        if (migratedDays.length > 0) {
          loaded._migratedDayKeys = migratedDays;
        }
        loaded.migracoes.sync_derlinger_felipe_v1 = true;
        loaded._needsSaveAfterMigration = true;
      }
    }

    // Revezamento 4x2 Madrugada (22:30–07:30): Igor Martins (1º dia 30/11), Francisco (3º dia 30/11), João Carlos (1ª folga 30/11)
    if (!loaded.migracoes.add_trio_madrugada_2230_v1) {
      const trioSpecs = [
        { matricula: '4008256', nome: 'IGOR MARTINS RIBEIRO', offset: 0 },
        { matricula: '4008929', nome: 'FRANCISCO DE ASSIS MARCELINO FERREIRA JUNIOR', offset: 2 },
        { matricula: '4012593', nome: 'JOAO CARLOS DE LIMA', offset: 4 },
      ];
      trioSpecs.forEach((sp) => {
        let col = loaded.colaboradores.find((c) => c.matricula === sp.matricula);
        if (!col) {
          col = {
            matricula: sp.matricula,
            nome: sp.nome,
            apelido: '',
            guarda: 'NOITE',
            ativo: true,
            status: 'ATIVO',
            feriasInicio: '',
            feriasFim: '',
            escala: {},
          };
          loaded.colaboradores.push(col);
        }
        col.guarda = 'NOITE';
        col.escalaDefinida = true;
        col.escala = {
          ...(col.escala || {}),
          tipo: '4X2_FIXO',
          dataBase: '2026-11-30',
          offset: sp.offset,
          loginPadrao: '22:30',
          diasSemana: [1, 2, 3, 4, 5],
          diasTrabalho: 4,
          diasFolga: 2,
        };
      });

      const trioId = 'trio-madrugada-2230-igor-francisco-joao';
      const trioMats = new Set(trioSpecs.map((s) => s.matricula));
      // Remove any old solo/partial dupla containing these 3 before inserting the trio
      loaded.duplasPadrao = loaded.duplasPadrao.filter(
        (d) => d.id !== trioId && !trioMats.has(d.matriculaElet1) && !trioMats.has(d.matriculaElet2)
      );
      loaded.duplasPadrao.push({
        id: trioId,
        tipoEquipe: 'REVEZAMENTO',
        guarda: 'NOITE',
        membros: ['4008256', '4008929', '4012593'],
        matriculaElet1: '4008929',
        nomeElet1: 'FRANCISCO DE ASSIS MARCELINO FERREIRA JUNIOR',
        matriculaElet2: '4008256',
        nomeElet2: 'IGOR MARTINS RIBEIRO',
        telefone: '',
        auto: '',
        tipo: '',
        viaturaOfs: '',
        kitMd: '',
        infoGuarda: '',
        horariosPorGuarda: {
          'NOITE': { login: '22:30', refeicao: '02:30' },
        },
      });
      loaded.migracoes.add_trio_madrugada_2230_v1 = true;
      loaded._needsSaveAfterMigration = true;
    }

    // Limpa o texto automático "REVEZAMENTO 4x2 ..." de Informações de Guarda
    if (!loaded.migracoes.clear_revezamento_default_info_v1) {
      const isAutoRevInfo = (txt) => /^REVEZAMENTO\s+4X2\b/i.test(String(txt || '').trim());
      (loaded.duplasPadrao || []).forEach((d) => {
        if (isAutoRevInfo(d.infoGuarda)) {
          d.infoGuarda = '';
          loaded._needsSaveAfterMigration = true;
        }
      });
      const migratedDays = Array.isArray(loaded._migratedDayKeys) ? [...loaded._migratedDayKeys] : [];
      Object.keys(loaded.escalasDiarias || {}).forEach((dayKey) => {
        const entry = loaded.escalasDiarias[dayKey];
        if (!entry || !Array.isArray(entry.rows)) return;
        let changed = false;
        entry.rows.forEach((r) => {
          if (isAutoRevInfo(r.infoGuarda)) {
            r.infoGuarda = '';
            changed = true;
          }
        });
        if (changed) {
          if (!migratedDays.includes(dayKey)) migratedDays.push(dayKey);
          loaded._needsSaveAfterMigration = true;
        }
      });
      if (migratedDays.length > 0) loaded._migratedDayKeys = migratedDays;
      loaded.migracoes.clear_revezamento_default_info_v1 = true;
      loaded._needsSaveAfterMigration = true;
    }

    // Atualiza horários padrão das equipes Escala 24h (4X2_24H): Manhã 07:00–16:00, Madrugada 22:30–07:30, Tarde 14:00–23:00
    if (!loaded.migracoes.fix_24h_horarios_07_2230_v1) {
      const mats24h = new Set(
        (loaded.colaboradores || [])
          .filter((c) => c.escalaDefinida && c.escala && c.escala.tipo === '4X2_24H')
          .map((c) => c.matricula)
      );
      (loaded.duplasPadrao || []).forEach((d) => {
        if (mats24h.has(d.matriculaElet1) || mats24h.has(d.matriculaElet2)) {
          const hMap = d.horariosPorGuarda || {};
          if (!hMap['MANHÃ'] || !hMap['MANHÃ'].login || hMap['MANHÃ'].login === '06:00') {
            hMap['MANHÃ'] = { login: '07:00', refeicao: (hMap['MANHÃ'] && hMap['MANHÃ'].refeicao) || '12:00' };
          }
          if (!hMap['NOITE'] || !hMap['NOITE'].login || hMap['NOITE'].login === '22:00') {
            const refN = hMap['NOITE'] && hMap['NOITE'].refeicao && hMap['NOITE'].refeicao !== '02:00'
              ? hMap['NOITE'].refeicao
              : '02:30';
            hMap['NOITE'] = { login: '22:30', refeicao: refN };
          }
          if (!hMap['TARDE'] || !hMap['TARDE'].login) {
            hMap['TARDE'] = { login: '14:00', refeicao: (hMap['TARDE'] && hMap['TARDE'].refeicao) || '18:30' };
          }
          d.horariosPorGuarda = hMap;
        }
      });

      const todayIso = getLocalTodayIso();
      const migratedDays = Array.isArray(loaded._migratedDayKeys) ? [...loaded._migratedDayKeys] : [];
      Object.keys(loaded.escalasDiarias || {}).forEach((dayKey) => {
        const entry = loaded.escalasDiarias[dayKey];
        if (!entry || !Array.isArray(entry.rows) || (entry.data && entry.data < todayIso)) return;
        let changed = false;
        entry.rows.forEach((r) => {
          if (!mats24h.has(r.matriculaElet1) && !mats24h.has(r.matriculaElet2)) return;
          if (entry.guarda === 'MANHÃ' && r.horarioLogin === '06:00') {
            r.horarioLogin = '07:00';
            changed = true;
          } else if (entry.guarda === 'NOITE' && r.horarioLogin === '22:00') {
            r.horarioLogin = '22:30';
            if (r.horarioRefeicao === '02:00') r.horarioRefeicao = '02:30';
            changed = true;
          }
        });
        if (changed) {
          if (!migratedDays.includes(dayKey)) migratedDays.push(dayKey);
        }
      });
      if (migratedDays.length > 0) loaded._migratedDayKeys = migratedDays;
      loaded.migracoes.fix_24h_horarios_07_2230_v1 = true;
      loaded._needsSaveAfterMigration = true;
    }

    return loaded;
  }

  const STORAGE_KEY = 'controle_turmas_light_v2';
  let linkedFileHandle = null;
  let cloudConnected = false;
  let unsubscribeCloud = null;

  function cloneInitialDb() {
    return JSON.parse(JSON.stringify(window.TURMAS_INITIAL_DB));
  }

  function loadLocalDbOrInitial() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return ensureDbSchema(JSON.parse(raw));
    } catch (err) {
      console.error('Erro ao ler cache local:', err);
    }
    return ensureDbSchema(cloneInitialDb());
  }

  function startCloudRealtimeSync() {
    if (!window.TurmasFirebase || !window.TurmasFirebase.isAvailable()) return;
    if (unsubscribeCloud) {
      unsubscribeCloud();
      unsubscribeCloud = null;
    }

    let remoteToastTimer = null;
    const notifyRemoteUpdate = (alsoReloadDay) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      } catch (e) {
        // ignore quota errors
      }
      refreshDatalists();
      renderAllTabs();
      if (alsoReloadDay && !isDirty) {
        loadCurrentDay();
      } else {
        updateGuardaCountsAndBanner();
        renderAvailableChips();
      }
      setSaveIndicator('saved', 'Nuvem sincronizada ☁️');
      clearTimeout(remoteToastTimer);
      remoteToastTimer = setTimeout(() => {
        showToast(
          isDirty
            ? '☁️ Outro dispositivo salvou alterações (suas edições atuais foram mantidas).'
            : '☁️ Escala atualizada em tempo real pela nuvem!'
        );
      }, 250);
    };

    unsubscribeCloud = window.TurmasFirebase.subscribe({
      onStateChange: (remoteState) => {
        if (!db) return;
        const currentDays = db.escalasDiarias || {};
        db = ensureDbSchema({ ...remoteState, escalasDiarias: currentDays });
        delete db._needsSaveAfterMigration;
        notifyRemoteUpdate(true);
      },
      onDayChange: (dayKey, dayEntry) => {
        if (!db) return;
        if (!db.escalasDiarias) db.escalasDiarias = {};
        db.escalasDiarias[dayKey] = dayEntry;
        const isCurrentView = dayKey === getDayKey(selectedDate, selectedGuarda);
        notifyRemoteUpdate(isCurrentView);
      },
      onDayRemoved: (dayKey) => {
        if (!db || !db.escalasDiarias) return;
        delete db.escalasDiarias[dayKey];
        const isCurrentView = dayKey === getDayKey(selectedDate, selectedGuarda);
        notifyRemoteUpdate(isCurrentView);
      },
    });
  }

  async function writeLinkedFileIfAny() {
    if (!linkedFileHandle) return false;
    try {
      const writable = await linkedFileHandle.createWritable();
      await writable.write(JSON.stringify(db, null, 2));
      await writable.close();
      return true;
    } catch (err) {
      console.error('Erro ao gravar arquivo vinculado:', err);
      linkedFileHandle = null;
      return false;
    }
  }

  async function loadDb() {
    setSaveIndicator('saving', 'Conectando à nuvem...');
    const fb = window.TurmasFirebase;
    if (fb && fb.isAvailable()) {
      try {
        const res = await fb.loadAll();
        if (res.available && res.exists && res.data) {
          db = ensureDbSchema(res.data);
          const needsMigSave = Boolean(db._needsSaveAfterMigration);
          const migratedDayKeys = Array.isArray(db._migratedDayKeys) ? [...db._migratedDayKeys] : [];
          delete db._needsSaveAfterMigration;
          delete db._migratedDayKeys;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
          cloudConnected = true;
          setSaveIndicator('saved', 'Nuvem sincronizada ☁️');
          refreshDatalists();
          loadCurrentDay();
          renderAllTabs();
          startCloudRealtimeSync();
          if (needsMigSave) {
            fb.saveState(db).catch((e) => console.error('Erro ao salvar migração na nuvem:', e));
            migratedDayKeys.forEach((dk) => {
              if (db.escalasDiarias && db.escalasDiarias[dk]) {
                fb.saveDay(dk, db.escalasDiarias[dk]).catch((e) => console.error('Erro ao migrar escala na nuvem:', e));
              }
            });
          }
          return;
        }

        if (res.available && !res.exists) {
          // Primeiro acesso com banco vazio no Firebase: envia os dados locais/iniciais para a nuvem
          db = loadLocalDbOrInitial();
          delete db._needsSaveAfterMigration;
          delete db._migratedDayKeys;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
          await fb.saveState(db);
          await fb.syncAllDays(db.escalasDiarias || {});
          cloudConnected = true;
          setSaveIndicator('saved', 'Nuvem sincronizada ☁️');
          refreshDatalists();
          loadCurrentDay();
          renderAllTabs();
          startCloudRealtimeSync();
          showToast('☁️ Firebase conectado! Base inicial enviada para a nuvem.');
          return;
        }
      } catch (err) {
        console.error('Falha ao carregar Firebase, usando cache local:', err);
        cloudConnected = false;
        showToast('⚠️ Sem acesso à nuvem no momento — carregado do navegador.');
      }
    }

    // Fallback local (offline ou sem SDK Firebase)
    try {
      db = loadLocalDbOrInitial();
      delete db._needsSaveAfterMigration;
      delete db._migratedDayKeys;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      setSaveIndicator('saved', 'Salvo no navegador (local)');
      refreshDatalists();
      loadCurrentDay();
      renderAllTabs();
    } catch (err) {
      console.error(err);
      db = ensureDbSchema(cloneInitialDb());
      setSaveIndicator('saved', 'Salvo no navegador (local)');
      refreshDatalists();
      loadCurrentDay();
      renderAllTabs();
    }
  }

  async function persistDb(silent = false, options = {}) {
    if (!db) return;
    setSaveIndicator('saving', 'Salvando na nuvem...');
    let localOk = false;
    let wroteFile = false;
    try {
      db.atualizadoEm = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      localOk = true;
      wroteFile = await writeLinkedFileIfAny();
    } catch (err) {
      console.error('Erro ao salvar localmente:', err);
    }

    const fb = window.TurmasFirebase;
    if (fb && fb.isAvailable()) {
      try {
        await fb.saveState(db);
        if (options.syncAllDays) {
          await fb.syncAllDays(db.escalasDiarias || {});
        } else if (options.dayKey && db.escalasDiarias && db.escalasDiarias[options.dayKey]) {
          await fb.saveDay(options.dayKey, db.escalasDiarias[options.dayKey]);
        }
        cloudConnected = true;
        if (!unsubscribeCloud) startCloudRealtimeSync();
        setSaveIndicator(
          'saved',
          wroteFile && linkedFileHandle
            ? `Nuvem ☁️ + ${linkedFileHandle.name}`
            : 'Nuvem sincronizada ☁️'
        );
        if (!silent) showToast('Dados salvos na nuvem com sucesso! ☁️');
        return;
      } catch (err) {
        console.error('Erro ao salvar no Firebase:', err);
        cloudConnected = false;
        if (localOk) {
          setSaveIndicator('error', 'Erro na nuvem (salvo local)');
          if (!silent) showToast('⚠️ Erro ao salvar no Firebase — salvo localmente no navegador.');
          return;
        }
      }
    }

    if (localOk) {
      setSaveIndicator(
        'saved',
        wroteFile && linkedFileHandle
          ? `Salvo em ${linkedFileHandle.name} ✓`
          : 'Salvo no navegador ✓'
      );
      if (!silent) showToast('Dados salvos com sucesso!');
    } else {
      setSaveIndicator('error', 'Erro ao salvar');
      showToast('Erro ao salvar dados.');
    }
  }

  function schedulePersist() {
    clearTimeout(saveTimer);
    setSaveIndicator('saving', 'Salvando...');
    saveTimer = setTimeout(() => persistDb(true), 450);
  }

  // ==================== DATALISTS ====================

  function refreshDatalists() {
    if (!db) return;
    const colabOpts1 = db.colaboradores
      .map((c) => {
        const label = displayColabName(c);
        const fullExtra = c.apelido ? ` - ${c.nome}` : '';
        return `<option value="${escapeHtml(label)} (${escapeHtml(c.matricula)})">${escapeHtml(c.matricula)}${escapeHtml(fullExtra)}</option>`;
      })
      .join('');

    document.getElementById('listColabs1').innerHTML = colabOpts1;
    document.getElementById('listColabs2').innerHTML =
      `<option value="UMPLA">UMPLA (Turma individual / 1 eletricista)</option>` + colabOpts1;

    const campos = (db.config && db.config.gestoresCampo) || [
      'PAULO BENTO',
      'FELIPE BARRETO',
      'RICARDO MARIANO',
      'LEONARDO ROCHA',
      'JOSÉ CONSTANTINO',
      'DERLINGER LUIZ',
      'RAMILSON PAREDES',
    ];
    const autoCampo = getScheduledGestorCampo(selectedDate, selectedGuarda);
    const isSharedCampo = autoCampo.includes(' / ');
    document.getElementById('listGestorCampo').innerHTML =
      (isSharedCampo ? `<option value="${escapeHtml(autoCampo)}">Guarda Compartilhada</option>` : '') +
      campos.map((nome) => `<option value="${escapeHtml(nome)}"></option>`).join('');

    const quickCampo = document.getElementById('quickGestorCampo');
    if (quickCampo) {
      const prevC = quickCampo.value;
      const sharedOpt = isSharedCampo
        ? `<option value="${escapeHtml(autoCampo)}">${escapeHtml(autoCampo)} ★ (Guarda Compartilhada)</option>`
        : '';
      quickCampo.innerHTML =
        `<option value="">Selecionar...</option>` +
        sharedOpt +
        campos
          .map((nome) => {
            const sh = getGestorCampoShift(nome, selectedDate);
            const tag = sh.works && sh.guarda === selectedGuarda ? ` ★ (${sh.short})` : sh.works ? ` (${sh.short})` : sh.reason === 'FOLGA' ? ' (FOLGA)' : '';
            return `<option value="${escapeHtml(nome)}">${escapeHtml(nome)}${escapeHtml(tag)}</option>`;
          })
          .join('');
      if (autoCampo && (isSharedCampo || campos.includes(autoCampo))) quickCampo.value = autoCampo;
      else if (campos.includes(prevC)) quickCampo.value = prevC;
      else quickCampo.value = '';
    }

    const tors = (db.config && db.config.gestoresTor) || [
      'FELIPE HENRIQUE',
      'SERGIO ABREU',
      'FLAVIO MACHADO',
      'MATEUS BARBOSA',
      'DIEGO CASTRO',
      'ALEXANDRO',
    ];
    const listTor = document.getElementById('listGestorTor');
    if (listTor) {
      listTor.innerHTML = tors.map((nome) => `<option value="${escapeHtml(nome)}"></option>`).join('');
    }
    const quickTor = document.getElementById('quickGestorTor');
    if (quickTor) {
      const rowTor = (currentRows.find((r) => r.gestorTor && r.gestorTor.trim()) || {}).gestorTor || '';
      quickTor.innerHTML =
        `<option value="">Selecionar...</option>` +
        tors.map((nome) => `<option value="${escapeHtml(nome)}">${escapeHtml(nome)}</option>`).join('');
      quickTor.value = tors.includes(rowTor) ? rowTor : '';
    }

    const apoios = (db.config && db.config.gestoresApoio) || ['LARISSA', 'LUIZ', 'PITER'];
    const autoApoio = getScheduledGestorApoio(selectedDate, selectedGuarda);
    const isSharedApoio = autoApoio.includes(' / ');
    document.getElementById('listGestorApoio').innerHTML =
      (isSharedApoio ? `<option value="${escapeHtml(autoApoio)}">Guarda Compartilhada</option>` : '') +
      apoios.map((nome) => `<option value="${escapeHtml(nome)}"></option>`).join('');

    const quickApoio = document.getElementById('quickGestorApoio');
    if (quickApoio) {
      const rowApoio = (currentRows.find((r) => r.gestorApoio && r.gestorApoio.trim()) || {}).gestorApoio || '';
      const sharedOptA = isSharedApoio
        ? `<option value="${escapeHtml(autoApoio)}">${escapeHtml(autoApoio)} ★ (Guarda Compartilhada)</option>`
        : '';
      quickApoio.innerHTML =
        `<option value="">Selecionar...</option>` +
        sharedOptA +
        apoios
          .map((nome) => {
            const sh = getGestorApoioShift(nome, selectedDate);
            const tag =
              sh.works && sh.guarda === selectedGuarda
                ? ` ★ (${sh.short})`
                : sh.works
                  ? ` (${sh.short})`
                  : sh.reason === 'FOLGA'
                    ? ' (FOLGA)'
                    : '';
            return `<option value="${escapeHtml(nome)}">${escapeHtml(nome)}${escapeHtml(tag)}</option>`;
          })
          .join('');
      if (rowApoio && Array.from(quickApoio.options).some((o) => o.value === rowApoio)) {
        quickApoio.value = rowApoio;
      } else {
        quickApoio.value = '';
      }
    }

    document.getElementById('listAutos').innerHTML = db.viaturas
      .map((v) => `<option value="${escapeHtml(v.auto)}">${escapeHtml(v.tipo)} | ${escapeHtml(v.viaturaOfs)} | ${escapeHtml(v.telefone)}</option>`)
      .join('');

    document.getElementById('listViaturasOfs').innerHTML = db.viaturas
      .map((v) => `<option value="${escapeHtml(v.viaturaOfs)}">Auto ${escapeHtml(v.auto)} (${escapeHtml(v.tipo)})</option>`)
      .join('');

    document.getElementById('listTipos').innerHTML = (db.config.tiposViatura || [])
      .map((t) => `<option value="${escapeHtml(t)}"></option>`)
      .join('');

    document.getElementById('listLogin').innerHTML = (db.config.horariosLogin || [])
      .map((h) => `<option value="${escapeHtml(h)}"></option>`)
      .join('');

    document.getElementById('listRefeicao').innerHTML = (db.config.horariosRefeicao || [])
      .map((h) => `<option value="${escapeHtml(h)}"></option>`)
      .join('');

    document.getElementById('tabCountColab').textContent = db.colaboradores.length;
    document.getElementById('tabCountDuplas').textContent = db.duplasPadrao.length;
  }

  // ==================== TAB 1: APRESENTAÇÃO DO DIA ====================

  function countScheduledInGuarda(guarda) {
    const colabsCount = db.colaboradores.filter((c) => worksInGuarda(c, selectedDate, guarda)).length;
    const duplasCount = db.duplasPadrao.filter((d) => {
      if (d.guarda !== 'AUTO' && d.guarda !== guarda) return false;
      if (Array.isArray(d.membros) && d.membros.length >= 3) {
        if (d.ativa === false) return false;
        return d.membros.some((m) => {
          const c = db.colaboradores.find((x) => x.matricula === m);
          return c ? worksInGuarda(c, selectedDate, guarda) : false;
        });
      }
      const c1 = d.matriculaElet1 ? db.colaboradores.find((c) => c.matricula === d.matriculaElet1) : null;
      const isUmpla = d.matriculaElet2 === 'UMPLA';
      const c2 = !isUmpla && d.matriculaElet2 ? db.colaboradores.find((c) => c.matricula === d.matriculaElet2) : null;
      const w1 = c1 ? worksInGuarda(c1, selectedDate, guarda) : false;
      const w2 = isUmpla ? false : c2 ? worksInGuarda(c2, selectedDate, guarda) : false;
      return w1 || w2;
    }).length;
    return { colabsCount, duplasCount };
  }

  function getMissingScheduledDuplaRows(dateIso, guarda, rows) {
    const used = new Set();
    (rows || []).forEach((r) => {
      if (r.matriculaElet1) used.add(r.matriculaElet1);
      if (r.matriculaElet2 && r.matriculaElet2 !== 'UMPLA') used.add(r.matriculaElet2);
    });
    return buildScheduledDuplaRows(dateIso, guarda).filter((gen) => {
      const m1 = gen.matriculaElet1;
      const m2 = gen.matriculaElet2 && gen.matriculaElet2 !== 'UMPLA' ? gen.matriculaElet2 : '';
      return (!m1 || !used.has(m1)) && (!m2 || !used.has(m2));
    });
  }

  function insertRowsIntoCurrentSheet(newRows) {
    if (!Array.isArray(newRows) || newRows.length === 0) return 0;
    const firstFilled = currentRows.find(isRowFilled);
    const gTor = (firstFilled && firstFilled.gestorTor) || '';
    const gCampo = (firstFilled && firstFilled.gestorCampo) || '';
    const gApoio = (firstFilled && firstFilled.gestorApoio) || '';
    let added = 0;

    newRows.forEach((nr) => {
      const merged = {
        ...nr,
        data: selectedDate,
        guarda: selectedGuarda,
        gestorTor: gTor || nr.gestorTor,
        gestorCampo: gCampo || nr.gestorCampo,
        gestorApoio: gApoio || nr.gestorApoio,
      };
      const emptyIdx = currentRows.findIndex((r) => !isRowFilled(r));
      if (emptyIdx >= 0) currentRows[emptyIdx] = merged;
      else currentRows.push(merged);
      added += 1;
    });
    return added;
  }

  function updateGuardaCountsAndBanner() {
    const counts = {};
    GUARDAS.forEach((g) => {
      counts[g] = countScheduledInGuarda(g);
      const el = document.getElementById(`countGuarda${g}`);
      if (el) {
        el.textContent = db.duplasPadrao.length > 0 ? counts[g].duplasCount : counts[g].colabsCount;
        el.title = `${counts[g].duplasCount} dupla(s) salva(s) / ${counts[g].colabsCount} colaborador(es) escalado(s)`;
      }
    });

    const banner = document.getElementById('shiftInfoBanner');
    if (!banner) return;
    const cur = counts[selectedGuarda];
    if (cur.colabsCount === 0) {
      const others = GUARDAS.filter((g) => g !== selectedGuarda && counts[g].colabsCount > 0);
      if (others.length > 0) {
        const resumo = others
          .map((g) => `<strong>${g}</strong> (${counts[g].duplasCount} dupla(s) / ${counts[g].colabsCount} colab.)`)
          .join(' e ');
        const btns = others
          .map((g) => `<button type="button" class="btn btn-primary btn-sm" data-jump-guarda="${g}">Ir para ${g}</button>`)
          .join('');
        banner.style.display = 'flex';
        banner.innerHTML = `
          <div>ℹ️ Em <strong>${formatDateBr(selectedDate)}</strong> não há ninguém escalado para <strong>${selectedGuarda}</strong> pela data base atual — as turmas rotacionaram para ${resumo}. Para definir quem está na <strong>${selectedGuarda}</strong> hoje, ajuste o dia do ciclo 4x2 em <em>Duplas Salvas</em> ou <em>Colaboradores</em>.</div>
          <div class="info-banner-actions">
            ${btns}
            <button type="button" class="btn btn-outline-sm" data-jump-tab="duplas">Ajustar em Duplas Salvas</button>
          </div>`;
        return;
      }
    }

    const dayKey = getDayKey(selectedDate, selectedGuarda);
    if (db.escalasDiarias && db.escalasDiarias[dayKey]) {
      const missing = getMissingScheduledDuplaRows(selectedDate, selectedGuarda, currentRows);
      if (missing.length > 0) {
        const nomes = missing
          .map((m) => `${m.nomeElet1}${m.nomeElet2 ? ` + ${m.nomeElet2}` : m.matriculaElet2 === 'UMPLA' ? ' (UMPLA)' : ''}`)
          .join('; ');
        banner.style.display = 'flex';
        banner.innerHTML = `
          <div>ℹ️ Esta escala de <strong>${formatDateBr(selectedDate)} (${selectedGuarda})</strong> já estava salva antes — há <strong>${missing.length}</strong> equipe(s) escalada(s) fora da tabela: <strong>${escapeHtml(nomes)}</strong>.</div>
          <div class="info-banner-actions">
            <button type="button" class="btn btn-auto-sm" data-include-missing="1">+ Incluir na Tabela</button>
          </div>`;
        return;
      }
    }

    banner.style.display = 'none';
  }

  function loadCurrentDay() {
    document.getElementById('inputDate').value = selectedDate;
    document.getElementById('dateReadable').textContent = formatReadableDate(selectedDate);
    document.getElementById('colabRefDateLabel').textContent = formatDateBr(selectedDate);
    document.getElementById('duplasRefDateLabel').textContent = formatDateBr(selectedDate);
    document.getElementById('availGuardaLabel').textContent = selectedGuarda;

    document.querySelectorAll('.guarda-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.guarda === selectedGuarda);
    });

    const key = getDayKey(selectedDate, selectedGuarda);
    const saved = db.escalasDiarias && db.escalasDiarias[key];

    const autoCampo = getScheduledGestorCampo(selectedDate, selectedGuarda);
    const autoApoio = getScheduledGestorApoio(selectedDate, selectedGuarda);

    if (saved && Array.isArray(saved.rows) && saved.rows.length > 0) {
      currentRows = saved.rows.map((r) => ({
        ...r,
        data: selectedDate,
        guarda: selectedGuarda,
        gestorCampo: r.gestorCampo || autoCampo,
        gestorApoio: r.gestorApoio || autoApoio,
      }));
      isDirty = false;
      updateDayStatusBadge('saved', 'Escala salva ✓');
    } else {
      const autoRows = buildScheduledDuplaRows(selectedDate, selectedGuarda);
      const minRows = Math.max(autoRows.length + 4, (db.config && db.config.linhasVaziasPadrao) || 13);
      currentRows = [...autoRows];
      while (currentRows.length < minRows) {
        currentRows.push(createEmptyRow(selectedDate, selectedGuarda));
      }
      isDirty = false;
      if (autoRows.length > 0) {
        updateDayStatusBadge('auto', `Automático 4x2 (${autoRows.length} turmas)`);
      } else {
        updateDayStatusBadge('empty', 'Escala vazia');
      }
    }

    refreshDatalists();
    updateGuardaCountsAndBanner();
    renderApresentacaoTable();
    renderAvailableChips();
  }

  function updateDayStatusBadge(cls, text) {
    const badge = document.getElementById('dayStatusBadge');
    badge.className = `day-status ${cls}`;
    badge.textContent = text;
  }

  function markDirty() {
    isDirty = true;
    updateDayStatusBadge('dirty', 'Alterações não salvas');
  }

  function computeConflicts() {
    const colabRows = new Map();
    const autoCount = new Map();
    const ofsCount = new Map();

    const addColabRow = (mat, rowNum) => {
      if (!colabRows.has(mat)) colabRows.set(mat, []);
      colabRows.get(mat).push(rowNum);
    };

    currentRows.forEach((r, idx) => {
      const rowNum = idx + 1;
      if (r.matriculaElet1) addColabRow(r.matriculaElet1, rowNum);
      if (r.matriculaElet2 && r.matriculaElet2 !== 'UMPLA') addColabRow(r.matriculaElet2, rowNum);
      if (r.auto && r.auto.trim()) {
        const k = r.auto.trim().toUpperCase();
        autoCount.set(k, (autoCount.get(k) || 0) + 1);
      }
      if (r.viaturaOfs && r.viaturaOfs.trim()) {
        const k = r.viaturaOfs.trim().toUpperCase();
        ofsCount.set(k, (ofsCount.get(k) || 0) + 1);
      }
    });

    const alerts = [];
    const conflictRows = new Set();

    currentRows.forEach((r, idx) => {
      const rowNum = idx + 1;
      const issues = [];
      if (r.matriculaElet1 && r.matriculaElet2 && r.matriculaElet1 === r.matriculaElet2) {
        issues.push(`Linha ${rowNum}: mesmo colaborador nos dois campos`);
      }
      if (r.matriculaElet1 && colabRows.get(r.matriculaElet1).length > 1) {
        issues.push(`Linha ${rowNum}: ${r.nomeElet1 || r.matriculaElet1} repetido nas linhas ${colabRows.get(r.matriculaElet1).join(' e ')}`);
      }
      if (r.matriculaElet2 && r.matriculaElet2 !== 'UMPLA' && colabRows.get(r.matriculaElet2).length > 1) {
        issues.push(`Linha ${rowNum}: ${r.nomeElet2 || r.matriculaElet2} repetido nas linhas ${colabRows.get(r.matriculaElet2).join(' e ')}`);
      }
      if (r.auto && autoCount.get(r.auto.trim().toUpperCase()) > 1) {
        issues.push(`Linha ${rowNum}: Auto ${r.auto} repetido`);
      }
      if (r.viaturaOfs && ofsCount.get(r.viaturaOfs.trim().toUpperCase()) > 1) {
        issues.push(`Linha ${rowNum}: Viatura OFS ${r.viaturaOfs} repetida`);
      }
      if (issues.length > 0) {
        conflictRows.add(idx);
        alerts.push(...issues);
      }
    });

    return { alerts: Array.from(new Set(alerts)), conflictRows };
  }

  function isSavedAsDupla(row) {
    if (!row.matriculaElet1) return false;
    const mat2 = row.matriculaElet2 || '';
    const g = row.guarda || selectedGuarda;
    return db.duplasPadrao.some((d) => {
      if (d.guarda !== 'AUTO' && d.guarda !== g) return false;
      if (Array.isArray(d.membros) && d.membros.length >= 3) {
        if (d.ativa === false) return false;
        const has1 = d.membros.includes(row.matriculaElet1);
        const has2 = !mat2 || mat2 === 'UMPLA' || d.membros.includes(mat2);
        return has1 && has2;
      }
      return d.matriculaElet1 === row.matriculaElet1 && (d.matriculaElet2 || '') === mat2;
    });
  }

  function renderShiftWarningTag(colab) {
    if (!colab) return { cellCls: 'cell-blue', tagHtml: '' };
    if (!colab.escalaDefinida) {
      return {
        cellCls: 'cell-blue',
        tagHtml: `<span class="folga-tag other-shift" style="background:#0d9488;" title="Ao salvar, esta data será o 1º dia do ciclo 4x2 deste colaborador">1º DIA</span>`,
      };
    }
    const sh = getColaboradorShift(colab, selectedDate);
    if (sh.works && sh.guarda === selectedGuarda) {
      return { cellCls: 'cell-blue', tagHtml: '' };
    }
    if (sh.works && sh.guarda !== selectedGuarda) {
      return {
        cellCls: 'cell-warn',
        tagHtml: `<span class="folga-tag other-shift" title="Escalado para ${sh.guarda} nesta data">${sh.guarda}</span>`,
      };
    }
    return {
      cellCls: 'cell-warn',
      tagHtml: `<span class="folga-tag" title="Escalado como ${sh.short} nesta data">${sh.reason}</span>`,
    };
  }

  function renderApresentacaoTable() {
    const tbody = document.getElementById('apresentacaoBody');
    const { alerts, conflictRows } = computeConflicts();

    tbody.innerHTML = currentRows
      .map((row, idx) => {
        const col1 = row.matriculaElet1 ? db.colaboradores.find((c) => c.matricula === row.matriculaElet1) : null;
        const col2 =
          row.matriculaElet2 && row.matriculaElet2 !== 'UMPLA'
            ? db.colaboradores.find((c) => c.matricula === row.matriculaElet2)
            : null;
        const w1 = renderShiftWarningTag(col1);
        const w2 = renderShiftWarningTag(col2);
        const isOmblc = String(row.viaturaOfs || '').toUpperCase().startsWith('OMBLC');
        const savedStar = isSavedAsDupla(row);
        const defH = getDefaultHorarios(selectedGuarda);

        return `
        <tr data-row="${idx}" class="${conflictRows.has(idx) ? 'row-conflict' : ''}">
          <td class="cell-idx">${idx + 1}</td>
          <td class="cell-static">${escapeHtml(formatDateBr(row.data || selectedDate))}</td>
          <td class="cell-static">${escapeHtml(row.guarda || selectedGuarda)}</td>
          <td><input class="cell-input cell-center" data-field="gestorTor" list="listGestorTor" value="${escapeHtml(row.gestorTor)}" placeholder="TOR..." /></td>
          <td><input class="cell-input cell-center" data-field="gestorCampo" list="listGestorCampo" value="${escapeHtml(row.gestorCampo)}" placeholder="Campo..." /></td>
          <td><input class="cell-input cell-center" data-field="gestorApoio" list="listGestorApoio" value="${escapeHtml(row.gestorApoio)}" placeholder="Apoio..." /></td>
          <td><input class="cell-input cell-mat" data-field="matriculaElet1" value="${escapeHtml(row.matriculaElet1)}" /></td>
          <td class="${w1.cellCls}">
            <div class="cell-nome-wrap">
              <input class="cell-input" data-field="nomeElet1" list="listColabs1" value="${escapeHtml(row.nomeElet1)}" placeholder="Selecionar..." />
              ${w1.tagHtml}
            </div>
          </td>
          <td><input class="cell-input cell-mat" data-field="matriculaElet2" value="${escapeHtml(row.matriculaElet2)}" /></td>
          <td class="${w2.cellCls}">
            <div class="cell-nome-wrap">
              <input class="cell-input" data-field="nomeElet2" list="listColabs2" value="${escapeHtml(row.nomeElet2)}" placeholder="Selecionar / UMPLA" />
              ${w2.tagHtml}
            </div>
          </td>
          <td><input class="cell-input cell-center" data-field="telefone" value="${escapeHtml(row.telefone)}" /></td>
          <td><input class="cell-input cell-center" data-field="auto" list="listAutos" value="${escapeHtml(row.auto)}" /></td>
          <td class="cell-blue"><input class="cell-input cell-center" data-field="tipo" list="listTipos" value="${escapeHtml(row.tipo)}" /></td>
          <td><input class="cell-input cell-center" data-field="horarioLogin" list="listLogin" value="${escapeHtml(row.horarioLogin)}" placeholder="${escapeHtml(defH.login)}" /></td>
          <td class="${isOmblc ? 'cell-omblc' : ''}"><input class="cell-input cell-center ${isOmblc ? 'cell-omblc' : ''}" data-field="viaturaOfs" list="listViaturasOfs" value="${escapeHtml(row.viaturaOfs)}" /></td>
          <td><input class="cell-input cell-center" data-field="horarioRefeicao" list="listRefeicao" value="${escapeHtml(row.horarioRefeicao)}" placeholder="${escapeHtml(defH.refeicao)}" /></td>
          <td><input class="cell-input cell-center" data-field="kitMd" value="${escapeHtml(row.kitMd)}" /></td>
          <td><input class="cell-input" data-field="infoGuarda" value="${escapeHtml(row.infoGuarda)}" /></td>
          <td class="row-actions-cell">
            <button class="icon-btn ${savedStar ? 'star-saved' : ''}" data-action="saveDuplaRow" title="Salvar esta dupla como padrão (rodízio automático)">${savedStar ? '★' : '☆'}</button>
            <button class="icon-btn del" data-action="deleteRow" title="Remover linha">✕</button>
          </td>
        </tr>`;
      })
      .join('');

    updateSummary(alerts);
  }

  function updateSummary(alerts) {
    const filled = currentRows.filter(isRowFilled);
    const allocatedMats = new Set();
    filled.forEach((r) => {
      if (r.matriculaElet1) allocatedMats.add(r.matriculaElet1);
      if (r.matriculaElet2 && r.matriculaElet2 !== 'UMPLA') allocatedMats.add(r.matriculaElet2);
    });

    const workingInShift = db.colaboradores.filter((c) => worksInGuarda(c, selectedDate, selectedGuarda));
    const livres = workingInShift.filter((c) => !allocatedMats.has(c.matricula));

    document.getElementById('sumTurmas').textContent = filled.length;
    document.getElementById('sumAlocados').textContent = allocatedMats.size;
    document.getElementById('sumLivres').textContent = livres.length;

    const alertBox = document.getElementById('sumAlertBox');
    const alertBanner = document.getElementById('alertBanner');
    if (alerts.length > 0) {
      alertBox.style.display = 'flex';
      document.getElementById('sumAlertText').textContent = alerts.length;
      alertBanner.style.display = 'block';
      alertBanner.innerHTML = '⚠️ Conflitos detectados: ' + alerts.map(escapeHtml).join(' &nbsp;|&nbsp; ');
    } else {
      alertBox.style.display = 'none';
      alertBanner.style.display = 'none';
    }
  }

  function renderAvailableChips() {
    const search = (document.getElementById('availSearch').value || '').trim().toUpperCase();
    const allocatedMats = new Set();
    currentRows.forEach((r) => {
      if (r.matriculaElet1) allocatedMats.add(r.matriculaElet1);
      if (r.matriculaElet2 && r.matriculaElet2 !== 'UMPLA') allocatedMats.add(r.matriculaElet2);
    });

    const available = db.colaboradores.filter((c) => {
      if (!worksInGuarda(c, selectedDate, selectedGuarda)) return false;
      if (allocatedMats.has(c.matricula)) return false;
      if (search) {
        return (
          c.nome.toUpperCase().includes(search) ||
          (c.apelido && c.apelido.toUpperCase().includes(search)) ||
          c.matricula.includes(search)
        );
      }
      return true;
    });

    document.getElementById('availCount').textContent = available.length;
    const container = document.getElementById('availableChips');
    if (available.length === 0) {
      container.innerHTML = `<span class="muted-text">Nenhum colaborador livre escalado para ${escapeHtml(selectedGuarda)} em ${formatDateBr(selectedDate)}.</span>`;
      return;
    }

    container.innerHTML = available
      .map((c) => {
        const sh = getColaboradorShift(c, selectedDate);
        return `<button type="button" class="colab-chip" data-assign-mat="${escapeHtml(c.matricula)}" title="${escapeHtml(sh.short)} — Clique para alocar na próxima vaga">
          <span>+ ${escapeHtml(displayColabName(c))}</span>
          <small>${escapeHtml(c.matricula)}</small>
        </button>`;
      })
      .join('');
  }

  function assignAvailableColaborador(matricula) {
    const col = db.colaboradores.find((c) => c.matricula === matricula);
    if (!col) return;

    let targetRow = currentRows.find((r) => r.matriculaElet1 && !r.matriculaElet2 && r.nomeElet2 !== 'UMPLA');
    if (targetRow) {
      targetRow.matriculaElet2 = col.matricula;
      targetRow.nomeElet2 = displayColabName(col);
    } else {
      targetRow = currentRows.find((r) => !r.matriculaElet1 && !r.nomeElet1);
      if (!targetRow) {
        targetRow = createEmptyRow(selectedDate, selectedGuarda);
        currentRows.push(targetRow);
      }
      targetRow.matriculaElet1 = col.matricula;
      targetRow.nomeElet1 = displayColabName(col);
    }

    markDirty();
    renderApresentacaoTable();
    renderAvailableChips();
  }

  function handleSheetCellChange(rowIdx, field, rawValue, isFinalCommit) {
    const row = currentRows[rowIdx];
    if (!row) return;

    const val = String(rawValue || '').toUpperCase();
    row[field] = val;

    let needsRerender = false;

    if (field === 'nomeElet1' && isFinalCommit) {
      const col = findColaborador(val);
      if (col) {
        row.matriculaElet1 = col.matricula;
        row.nomeElet1 = displayColabName(col);
        needsRerender = true;
      } else if (!val.trim()) {
        row.matriculaElet1 = '';
        needsRerender = true;
      }
    } else if (field === 'matriculaElet1' && isFinalCommit) {
      const col = db.colaboradores.find((c) => c.matricula === val.trim());
      if (col) {
        row.nomeElet1 = displayColabName(col);
        needsRerender = true;
      }
    } else if (field === 'nomeElet2' && isFinalCommit) {
      if (val.trim() === 'UMPLA') {
        row.matriculaElet2 = 'UMPLA';
        row.nomeElet2 = '';
        needsRerender = true;
      } else {
        const col = findColaborador(val);
        if (col) {
          row.matriculaElet2 = col.matricula;
          row.nomeElet2 = displayColabName(col);
          needsRerender = true;
        } else if (!val.trim()) {
          row.matriculaElet2 = '';
          needsRerender = true;
        }
      }
    } else if (field === 'matriculaElet2' && isFinalCommit) {
      if (val.trim() === 'UMPLA') {
        row.matriculaElet2 = 'UMPLA';
        row.nomeElet2 = '';
        needsRerender = true;
      } else {
        const col = db.colaboradores.find((c) => c.matricula === val.trim());
        if (col) {
          row.nomeElet2 = displayColabName(col);
          needsRerender = true;
        }
      }
    } else if (field === 'auto' && isFinalCommit) {
      const vt = findViaturaByAuto(val);
      if (vt) {
        row.auto = vt.auto;
        row.tipo = vt.tipo;
        row.viaturaOfs = vt.viaturaOfs;
        row.telefone = vt.telefone;
        needsRerender = true;
      }
    } else if (field === 'viaturaOfs' && isFinalCommit) {
      const vt = findViaturaByOfs(val);
      if (vt) {
        row.auto = vt.auto;
        row.tipo = vt.tipo;
        row.viaturaOfs = vt.viaturaOfs;
        row.telefone = vt.telefone;
      }
      needsRerender = true;
    } else if ((field === 'gestorTor' || field === 'gestorApoio') && isFinalCommit) {
      const clean = val.trim();
      if (clean) {
        currentRows.forEach((r) => {
          r[field] = clean;
        });
        const quickEl = document.getElementById(field === 'gestorTor' ? 'quickGestorTor' : 'quickGestorApoio');
        if (quickEl && Array.from(quickEl.options).some((o) => o.value === clean)) {
          quickEl.value = clean;
        }
        needsRerender = true;
      }
    }

    markDirty();

    if (needsRerender) {
      renderApresentacaoTable();
      renderAvailableChips();
    } else {
      const { alerts } = computeConflicts();
      updateSummary(alerts);
    }
  }

  function getDuplaHorarios(dupla, guarda, fallbackLogin = '') {
    const def = getDefaultHorarios(guarda);
    const map = dupla.horariosPorGuarda || {};
    const h = map[guarda] || {};
    return {
      login: h.login || (dupla.guarda === guarda ? dupla.horarioLogin : '') || fallbackLogin || def.login,
      refeicao: h.refeicao || (dupla.guarda === guarda ? dupla.horarioRefeicao : '') || def.refeicao,
    };
  }

  function upsertDuplaFromRow(row) {
    if (!row.matriculaElet1) return false;
    const guardaRow = row.guarda || selectedGuarda;
    const mat1 = row.matriculaElet1;
    const mat2 = row.matriculaElet2 || '';

    // If this row belongs to an active 3+ person rotation team (REVEZAMENTO), update its vehicle/hours in place
    const revIdx = db.duplasPadrao.findIndex(
      (d) =>
        Array.isArray(d.membros) &&
        d.membros.length >= 3 &&
        d.ativa !== false &&
        d.membros.includes(mat1) &&
        (!mat2 || mat2 === 'UMPLA' || d.membros.includes(mat2))
    );
    if (revIdx >= 0) {
      const prevRev = db.duplasPadrao[revIdx];
      const hMap = { ...(prevRev.horariosPorGuarda || {}) };
      if (row.horarioLogin || row.horarioRefeicao) {
        hMap[guardaRow] = {
          login: row.horarioLogin || (hMap[guardaRow] && hMap[guardaRow].login) || '',
          refeicao: row.horarioRefeicao || (hMap[guardaRow] && hMap[guardaRow].refeicao) || '',
        };
      }
      db.duplasPadrao[revIdx] = {
        ...prevRev,
        telefone: row.telefone || prevRev.telefone || '',
        auto: row.auto || prevRev.auto || '',
        tipo: row.tipo || prevRev.tipo || '',
        viaturaOfs: row.viaturaOfs || prevRev.viaturaOfs || '',
        kitMd: row.kitMd || prevRev.kitMd || '',
        infoGuarda: row.infoGuarda || prevRev.infoGuarda || '',
        horariosPorGuarda: hMap,
      };
      return true;
    }

    const existingIdx = db.duplasPadrao.findIndex(
      (d) =>
        (d.matriculaElet1 === mat1 && (d.matriculaElet2 || '') === mat2) ||
        (d.matriculaElet1 === mat1 && !d.matriculaElet2 && mat2)
    );

    const prev = existingIdx >= 0 ? db.duplasPadrao[existingIdx] : null;
    const targetId = prev ? prev.id : `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Remove mat1/mat2 from any OTHER saved dupla so a collaborator never appears in 2 duplas
    const movingMats = new Set([mat1]);
    if (mat2 && mat2 !== 'UMPLA') movingMats.add(mat2);

    db.duplasPadrao = db.duplasPadrao.reduce((acc, d) => {
      if (d.id === targetId) {
        acc.push(d);
        return acc;
      }
      const copy = { ...d };
      if (copy.matriculaElet1 && movingMats.has(copy.matriculaElet1)) {
        copy.matriculaElet1 = '';
        copy.nomeElet1 = '';
      }
      if (copy.matriculaElet2 && copy.matriculaElet2 !== 'UMPLA' && movingMats.has(copy.matriculaElet2)) {
        copy.matriculaElet2 = '';
        copy.nomeElet2 = '';
      }
      if (!copy.matriculaElet1 && copy.matriculaElet2 && copy.matriculaElet2 !== 'UMPLA') {
        copy.matriculaElet1 = copy.matriculaElet2;
        copy.nomeElet1 = copy.nomeElet2;
        copy.matriculaElet2 = '';
        copy.nomeElet2 = '';
      }
      if (copy.matriculaElet1) acc.push(copy);
      return acc;
    }, []);

    const finalIdx = db.duplasPadrao.findIndex((d) => d.id === targetId);
    const horariosPorGuarda = { ...(prev && prev.horariosPorGuarda ? prev.horariosPorGuarda : {}) };
    if (row.horarioLogin || row.horarioRefeicao) {
      horariosPorGuarda[guardaRow] = {
        login: row.horarioLogin || (horariosPorGuarda[guardaRow] && horariosPorGuarda[guardaRow].login) || '',
        refeicao: row.horarioRefeicao || (horariosPorGuarda[guardaRow] && horariosPorGuarda[guardaRow].refeicao) || '',
      };
    }

    const payload = {
      id: targetId,
      guarda: prev ? prev.guarda : 'AUTO',
      matriculaElet1: mat1,
      nomeElet1: row.nomeElet1 || '',
      matriculaElet2: mat2,
      nomeElet2: row.nomeElet2 || '',
      telefone: row.telefone || '',
      auto: row.auto || '',
      tipo: row.tipo || '',
      viaturaOfs: row.viaturaOfs || '',
      kitMd: row.kitMd || '',
      infoGuarda: row.infoGuarda || '',
      horariosPorGuarda,
    };

    if (finalIdx >= 0) db.duplasPadrao[finalIdx] = payload;
    else db.duplasPadrao.push(payload);
    return true;
  }

  function buildScheduledDuplaRows(dateIso, guarda) {
    const g = getDefaultGestores(guarda, dateIso);
    const duplasElegiveis = db.duplasPadrao.filter((d) => d.guarda === 'AUTO' || d.guarda === guarda);
    const generated = [];
    const usedMats = new Set();

    duplasElegiveis.forEach((d) => {
      // Equipe em revezamento (3+ colaboradores onde 2 trabalham por vez)
      if (Array.isArray(d.membros) && d.membros.length >= 3) {
        if (d.ativa === false) return;
        const ativos = d.membros
          .filter((m) => m && !usedMats.has(m))
          .map((m) => {
            const col = db.colaboradores.find((c) => c.matricula === m);
            const sh = col ? getColaboradorShift(col, dateIso) : { works: false, guarda: null, dayInShift: 0 };
            return { col, sh };
          })
          .filter((x) => x.col && x.sh.works && x.sh.guarda === guarda);

        if (ativos.length === 0) return;
        // Quem está mais avançado na sequência (3/4, 4/4) entra como Elet 1; quem acabou de entrar (1/4, 2/4) como Elet 2
        ativos.sort((a, b) => (b.sh.dayInShift || 0) - (a.sh.dayInShift || 0));
        const c1 = ativos[0].col;
        const c2 = ativos[1] ? ativos[1].col : null;
        usedMats.add(c1.matricula);
        if (c2) usedMats.add(c2.matricula);
        const fallbackLogin = ativos[0].sh.loginPadrao || (ativos[1] && ativos[1].sh.loginPadrao) || '';
        const h = getDuplaHorarios(d, guarda, fallbackLogin);
        generated.push({
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          data: dateIso,
          guarda,
          gestorTor: g.gestorTor,
          gestorCampo: g.gestorCampo,
          gestorApoio: g.gestorApoio,
          matriculaElet1: c1.matricula,
          nomeElet1: displayColabName(c1),
          matriculaElet2: c2 ? c2.matricula : '',
          nomeElet2: c2 ? displayColabName(c2) : '',
          telefone: d.telefone || '',
          auto: d.auto || '',
          tipo: d.tipo || '',
          horarioLogin: h.login,
          viaturaOfs: d.viaturaOfs || '',
          horarioRefeicao: h.refeicao,
          kitMd: d.kitMd || '',
          infoGuarda: d.infoGuarda || '',
        });
        return;
      }

      const col1 = d.matriculaElet1 && !usedMats.has(d.matriculaElet1)
        ? db.colaboradores.find((c) => c.matricula === d.matriculaElet1)
        : null;
      const isUmpla = d.matriculaElet2 === 'UMPLA';
      const col2 =
        d.matriculaElet2 && !isUmpla && !usedMats.has(d.matriculaElet2)
          ? db.colaboradores.find((c) => c.matricula === d.matriculaElet2)
          : null;

      const sh1 = col1 ? getColaboradorShift(col1, dateIso) : { works: false, guarda: null };
      const sh2 = isUmpla ? sh1 : col2 ? getColaboradorShift(col2, dateIso) : { works: false, guarda: null };
      const w1 = sh1.works && sh1.guarda === guarda;
      const w2 = isUmpla ? true : sh2.works && sh2.guarda === guarda;
      const fallbackLogin = sh1.loginPadrao || sh2.loginPadrao || '';
      const h = getDuplaHorarios(d, guarda, fallbackLogin);

      if (w1 && w2 && col1) {
        usedMats.add(col1.matricula);
        if (col2) usedMats.add(col2.matricula);
        generated.push({
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          data: dateIso,
          guarda,
          gestorTor: g.gestorTor,
          gestorCampo: g.gestorCampo,
          gestorApoio: g.gestorApoio,
          matriculaElet1: col1 ? col1.matricula : d.matriculaElet1,
          nomeElet1: col1 ? displayColabName(col1) : d.nomeElet1,
          matriculaElet2: isUmpla ? 'UMPLA' : col2 ? col2.matricula : '',
          nomeElet2: isUmpla ? '' : col2 ? displayColabName(col2) : '',
          telefone: d.telefone || '',
          auto: d.auto || '',
          tipo: d.tipo || '',
          horarioLogin: h.login,
          viaturaOfs: d.viaturaOfs || '',
          horarioRefeicao: h.refeicao,
          kitMd: d.kitMd || '',
          infoGuarda: d.infoGuarda || '',
        });
      } else if (w1 && !w2 && col1) {
        usedMats.add(col1.matricula);
        generated.push({
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          data: dateIso,
          guarda,
          gestorTor: g.gestorTor,
          gestorCampo: g.gestorCampo,
          gestorApoio: g.gestorApoio,
          matriculaElet1: col1.matricula,
          nomeElet1: displayColabName(col1),
          matriculaElet2: '',
          nomeElet2: '',
          telefone: d.telefone || '',
          auto: d.auto || '',
          tipo: d.tipo || '',
          horarioLogin: h.login,
          viaturaOfs: d.viaturaOfs || '',
          horarioRefeicao: h.refeicao,
          kitMd: d.kitMd || '',
          infoGuarda: d.infoGuarda || '',
        });
      } else if (!w1 && w2 && col2) {
        usedMats.add(col2.matricula);
        generated.push({
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          data: dateIso,
          guarda,
          gestorTor: g.gestorTor,
          gestorCampo: g.gestorCampo,
          gestorApoio: g.gestorApoio,
          matriculaElet1: col2.matricula,
          nomeElet1: displayColabName(col2),
          matriculaElet2: '',
          nomeElet2: '',
          telefone: d.telefone || '',
          auto: d.auto || '',
          tipo: d.tipo || '',
          horarioLogin: h.login,
          viaturaOfs: d.viaturaOfs || '',
          horarioRefeicao: h.refeicao,
          kitMd: d.kitMd || '',
          infoGuarda: d.infoGuarda || '',
        });
      }
    });

    generated.sort((a, b) => String(a.horarioLogin || '99:99').localeCompare(String(b.horarioLogin || '99:99')));
    return generated;
  }

  function runAutoFill() {
    const g = getDefaultGestores(selectedGuarda, selectedDate);
    const defH = getDefaultHorarios(selectedGuarda);
    const duplasElegiveis = db.duplasPadrao.filter((d) => d.guarda === 'AUTO' || d.guarda === selectedGuarda);
    let generated = buildScheduledDuplaRows(selectedDate, selectedGuarda);

    // 2. If there are NO saved duplas yet, suggest pairings from scheduled workers in selectedGuarda
    let msg = '';
    if (duplasElegiveis.length === 0) {
      const workingToday = db.colaboradores.filter((c) => worksInGuarda(c, selectedDate, selectedGuarda));
      if (workingToday.length === 0) {
        showToast(`Nenhum colaborador escalado para ${selectedGuarda} em ${formatDateBr(selectedDate)}. Cadastre as duplas no 1º dia de trabalho e clique em Salvar.`);
        return;
      }

      const groupsByLogin = new Map();
      workingToday.forEach((c) => {
        const sh = getColaboradorShift(c, selectedDate);
        const hr = sh.loginPadrao || defH.login;
        if (!groupsByLogin.has(hr)) groupsByLogin.set(hr, []);
        groupsByLogin.get(hr).push(c);
      });

      const viaturas = db.viaturas || [];
      const refCycle =
        selectedGuarda === 'MANHÃ'
          ? ['11:30', '12:00', '12:30', '13:00', '13:30']
          : selectedGuarda === 'TARDE'
            ? ['18:00', '18:30', '19:00', '19:30']
            : ['02:30', '03:00', '02:00'];

      let vtIdx = 0;
      const pushGroup = (grp, loginHour) => {
        for (let i = 0; i < grp.length; i += 2) {
          const c1 = grp[i];
          const c2 = grp[i + 1] || null;
          const vt = viaturas[vtIdx] || {};
          generated.push({
            id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            data: selectedDate,
            guarda: selectedGuarda,
            gestorTor: g.gestorTor,
            gestorCampo: g.gestorCampo,
            gestorApoio: g.gestorApoio,
            matriculaElet1: c1.matricula,
            nomeElet1: displayColabName(c1),
            matriculaElet2: c2 ? c2.matricula : 'UMPLA',
            nomeElet2: c2 ? displayColabName(c2) : '',
            telefone: vt.telefone || '',
            auto: vt.auto || '',
            tipo: vt.tipo || '',
            horarioLogin: loginHour,
            viaturaOfs: vt.viaturaOfs || '',
            horarioRefeicao: refCycle[vtIdx % refCycle.length],
            kitMd: '',
            infoGuarda: '',
          });
          vtIdx += 1;
        }
      };

      Array.from(groupsByLogin.keys())
        .sort()
        .forEach((hr) => pushGroup(groupsByLogin.get(hr), hr));
      msg = ` (${generated.length} turmas sugeridas para ${selectedGuarda}!)`;
    } else {
      const filledCount = generated.length;
      const minRows = Math.max(filledCount + 4, (db.config && db.config.linhasVaziasPadrao) || 13);
      while (generated.length < minRows) {
        generated.push(createEmptyRow(selectedDate, selectedGuarda));
      }
      msg =
        filledCount > 0
          ? ` (${filledCount} turma(s) preenchida(s) automaticamente para ${selectedGuarda}!)`
          : ` (Nenhuma dupla está escalada para ${selectedGuarda} em ${formatDateBr(selectedDate)})`;
    }

    currentRows = generated;
    markDirty();
    renderApresentacaoTable();
    renderAvailableChips();
    showToast(`Preenchimento automático concluído${msg}`);
  }

  function anchorCollaboratorOnDate(matricula, dateIso, guarda, horarioLogin, forceReset) {
    if (!matricula || matricula === 'UMPLA') return false;
    const col = db.colaboradores.find((c) => c.matricula === matricula);
    if (!col) return false;
    if (col.escalaDefinida && !forceReset) return false;

    if (String(horarioLogin || '').trim() === '07:00' && guarda === 'MANHÃ') {
      col.guarda = 'MANHÃ';
      col.escala = { ...col.escala, tipo: 'SEG_SEX_07', diasSemana: [1, 2, 3, 4, 5] };
    } else if (guarda === 'NOITE') {
      col.escala = { ...col.escala, tipo: '4X2_24H', dataBase: dateIso, offset: 6 };
    } else if (guarda === 'TARDE') {
      col.escala = { ...col.escala, tipo: '4X2_MT', dataBase: dateIso, offset: 6 };
    } else {
      // MANHÃ: 1º dia de MANHÃ -> 4d Manhã, 2d Folga, 4d Tarde, 2d Folga...
      col.escala = { ...col.escala, tipo: '4X2_MT', dataBase: dateIso, offset: 0 };
    }
    col.escalaDefinida = true;
    return true;
  }

  async function saveCurrentDay() {
    const filledRows = currentRows.filter(isRowFilled);
    const syncDuplas = document.getElementById('chkSyncDuplas').checked;
    const forceReset = document.getElementById('chkResetCycle') && document.getElementById('chkResetCycle').checked;

    let anchoredCount = 0;
    const anchoredGestoresCampo = [];
    const seenGestoresCampo = new Set();
    const anchoredGestoresApoio = [];
    const seenGestoresApoio = new Set();

    // Check Gestor Campo & Gestor Apoio from rows
    currentRows.forEach((row) => {
      parseGestorCampoNames(row.gestorCampo).forEach((gc) => {
        if (gc && !seenGestoresCampo.has(gc)) {
          seenGestoresCampo.add(gc);
          const anchored = anchorGestorCampoOnDate(gc, selectedDate, selectedGuarda, forceReset);
          anchored.forEach((n) => {
            if (!anchoredGestoresCampo.includes(n)) anchoredGestoresCampo.push(n);
          });
        }
      });
      parseGestorCampoNames(row.gestorApoio).forEach((ga) => {
        if (ga && !seenGestoresApoio.has(ga)) {
          seenGestoresApoio.add(ga);
          if (anchorGestorApoioOnDate(ga, selectedDate, selectedGuarda, forceReset)) {
            anchoredGestoresApoio.push(ga);
          }
        }
      });
    });

    filledRows.forEach((row) => {
      if (anchorCollaboratorOnDate(row.matriculaElet1, selectedDate, selectedGuarda, row.horarioLogin, forceReset)) {
        anchoredCount += 1;
      }
      if (anchorCollaboratorOnDate(row.matriculaElet2, selectedDate, selectedGuarda, row.horarioLogin, forceReset)) {
        anchoredCount += 1;
      }
      if (syncDuplas && row.matriculaElet1) {
        upsertDuplaFromRow(row);
      }
    });

    if (forceReset && document.getElementById('chkResetCycle')) {
      document.getElementById('chkResetCycle').checked = false;
    }

    const key = getDayKey(selectedDate, selectedGuarda);
    if (!db.escalasDiarias) db.escalasDiarias = {};
    db.escalasDiarias[key] = {
      data: selectedDate,
      guarda: selectedGuarda,
      salvoEm: new Date().toISOString(),
      rows: currentRows.map((r) => ({ ...r, data: selectedDate, guarda: selectedGuarda })),
    };

    isDirty = false;
    updateDayStatusBadge('saved', 'Escala salva ✓');
    refreshDatalists();
    updateGuardaCountsAndBanner();
    renderApresentacaoTable();
    renderColaboradoresTable();
    renderDuplasTable();
    renderViaturasAndConfig();
    const hasAutoMsg = anchoredCount > 0 || anchoredGestoresCampo.length > 0 || anchoredGestoresApoio.length > 0;
    await persistDb(hasAutoMsg, { dayKey: key });
    if (hasAutoMsg) {
      const parts = [];
      if (anchoredCount > 0) parts.push(`${anchoredCount} colaborador(es)`);
      if (anchoredGestoresCampo.length > 0) parts.push(`Gestor Campo ${anchoredGestoresCampo.join(', ')} (Escala 24h)`);
      if (anchoredGestoresApoio.length > 0) parts.push(`Gestor Apoio ${anchoredGestoresApoio.join(', ')} (4x2)`);
      showToast(`Escala salva! Iniciado 1º dia de ${selectedGuarda} em ${formatDateBr(selectedDate)} para: ${parts.join(' e ')}.`);
    }
  }

  async function exportCurrentDayXlsx() {
    const filledRows = currentRows.filter(isRowFilled);
    const rowsToExport = filledRows.length > 0 ? filledRows : currentRows;
    try {
      const blob = window.TurmasXlsx.generateXlsxBlob({
        dateIso: selectedDate,
        guarda: selectedGuarda,
        rows: rowsToExport,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeGuarda = selectedGuarda.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      a.download = `Controle_Turmas_${selectedDate}_${safeGuarda}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Planilha Excel (.xlsx) exportada com sucesso!');
    } catch (err) {
      console.error(err);
      showToast('Erro ao exportar arquivo Excel.');
    }
  }

  // ==================== TAB 2: COLABORADORES & ESCALA 4x2 ====================

  function getOffsetOptionsHtml(tipo, guarda, selectedOffset) {
    const cycle =
      tipo === '4X2_MT'
        ? CYCLE_4X2_MT
        : tipo === '4X2_24H'
          ? CYCLE_4X2_24H
          : tipo === '4X2_MTN'
            ? CYCLE_4X2_MTN
            : getCycle4x2Fixo(guarda);
    return cycle
      .map((step, idx) => `<option value="${idx}" ${Number(selectedOffset) === idx ? 'selected' : ''}>${escapeHtml(step.label)}</option>`)
      .join('');
  }

  function getFilteredColaboradores() {
    if (!db) return [];
    const q = (document.getElementById('colabSearch').value || '').trim().toUpperCase();
    const fEscala = document.getElementById('colabFilterEscala').value;
    const fStatus = document.getElementById('colabFilterStatus').value;

    return db.colaboradores.filter((c) => {
      const tipo = (c.escala && c.escala.tipo) || '4X2_MT';
      if (fEscala !== 'TODAS' && tipo !== fEscala) return false;
      if (q) {
        const hit =
          c.nome.toUpperCase().includes(q) ||
          c.matricula.includes(q) ||
          (c.apelido && c.apelido.toUpperCase().includes(q));
        if (!hit) return false;
      }
      if (fStatus !== 'TODOS') {
        const sh = getColaboradorShift(c, selectedDate);
        if (fStatus === 'MANHÃ' && sh.guarda !== 'MANHÃ') return false;
        if (fStatus === 'TARDE' && sh.guarda !== 'TARDE') return false;
        if (fStatus === 'NOITE' && sh.guarda !== 'NOITE') return false;
        if (fStatus === 'FOLGA' && (sh.works || c.status !== 'ATIVO')) return false;
        if (fStatus === 'FERIAS' && c.status === 'ATIVO') return false;
      }
      return true;
    });
  }

  function renderMini7Days(colab) {
    const cells = [];
    for (let i = 0; i < 7; i++) {
      const dIso = addDaysIso(selectedDate, i);
      const dayNum = dIso.slice(8, 10);
      const sh = getColaboradorShift(colab, dIso);
      const txt = sh.code === 'M7' ? '7h' : sh.code === 'T14' ? '14h' : sh.code === 'P' ? '—' : sh.code;
      cells.push(
        `<span class="mini-day ${sh.code} ${i === 0 ? 'today' : ''}" title="${formatDateBr(dIso)}: ${sh.short}">
          <small>${dayNum}</small>${txt}
        </span>`
      );
    }
    return `<div class="mini-strip">${cells.join('')}</div>`;
  }

  function renderColaboradoresTable() {
    const list = getFilteredColaboradores();
    document.getElementById('colabShowingCount').textContent = `Exibindo ${list.length} de ${db.colaboradores.length} colaboradores`;
    document.getElementById('batchSelectedCount').textContent = selectedColabMats.size;

    const tbody = document.getElementById('colabBody');
    tbody.innerHTML = list
      .map((c) => {
        const checked = selectedColabMats.has(c.matricula) ? 'checked' : '';
        const esc = c.escala || { tipo: '4X2_MT', dataBase: selectedDate, offset: 0, diasSemana: [1, 2, 3, 4, 5], diasTrabalho: 4, diasFolga: 2 };
        const tipo = esc.tipo || '4X2_MT';
        const sh = getColaboradorShift(c, selectedDate);

        const badgeCls =
          sh.code === 'M7'
            ? 'shift-m7'
            : sh.code === 'T14'
              ? 'shift-t14'
              : sh.guarda === 'MANHÃ'
                ? 'shift-m'
                : sh.guarda === 'TARDE'
                  ? 'shift-t'
                  : sh.guarda === 'NOITE'
                    ? 'shift-n'
                    : sh.reason === 'FOLGA'
                      ? 'off'
                      : 'away';

        let scheduleUi = '';
        if (tipo === 'SEG_SEX_07') {
          scheduleUi = `<span class="muted-text"><strong>Seg a Sex • 07:00 às 16:00</strong> (Folga Sáb e Dom)</span>`;
        } else if (tipo === 'SEG_SEX_14') {
          scheduleUi = `<span class="muted-text"><strong>Seg a Sex • 14:00 às 23:00</strong> (Folga Sáb e Dom)</span>`;
        } else if (tipo === '4X2_MT' || tipo === '4X2_24H' || tipo === '4X2_MTN' || tipo === '4X2_FIXO') {
          const guardaSelect =
            tipo === '4X2_FIXO'
              ? `<select class="select-input-sm" data-cfield="guarda" title="Turno fixo">
                  ${GUARDAS.map((g) => `<option value="${g}" ${c.guarda === g ? 'selected' : ''}>${g}</option>`).join('')}
                </select>`
              : '';
          scheduleUi = `
            <div class="cycle-controls">
              ${guardaSelect}
              <input type="date" class="date-input-sm" data-cfield="dataBase" value="${escapeHtml(esc.dataBase || selectedDate)}" title="Data de referência" />
              <select class="select-input-sm" data-cfield="offset" title="Posição do colaborador no ciclo 4x2 na data base">
                ${getOffsetOptionsHtml(tipo, c.guarda, esc.offset || 0)}
              </select>
            </div>`;
        } else if (tipo === 'CICLO') {
          scheduleUi = `
            <div class="cycle-controls">
              <select class="select-input-sm" data-cfield="guarda">
                ${GUARDAS.map((g) => `<option value="${g}" ${c.guarda === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
              <span>Trab</span>
              <input type="number" min="1" max="30" class="cycle-num" data-cfield="diasTrabalho" value="${esc.diasTrabalho || 4}" />
              <span>x Folga</span>
              <input type="number" min="0" max="30" class="cycle-num" data-cfield="diasFolga" value="${esc.diasFolga ?? 2}" />
              <input type="date" class="date-input-sm" data-cfield="dataBase" value="${escapeHtml(esc.dataBase || selectedDate)}" />
            </div>`;
        } else {
          const dias = Array.isArray(esc.diasSemana) ? esc.diasSemana : [];
          scheduleUi = `
            <div class="cycle-controls">
              <select class="select-input-sm" data-cfield="guarda">
                ${GUARDAS.map((g) => `<option value="${g}" ${c.guarda === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
              <div class="weekday-group">
                ${DAYS_SHORT.map(
                  (lbl, dow) =>
                    `<button type="button" class="day-toggle ${dias.includes(dow) ? 'on' : ''}" data-dow="${dow}" title="${DAYS_FULL[dow]}">${lbl}</button>`
                ).join('')}
              </div>
            </div>`;
        }

        const feriasUi =
          c.status === 'FERIAS'
            ? `<div class="ferias-dates">
                <input type="date" data-cfield="feriasInicio" value="${escapeHtml(c.feriasInicio || '')}" title="Início férias" />
                <span>a</span>
                <input type="date" data-cfield="feriasFim" value="${escapeHtml(c.feriasFim || '')}" title="Fim férias" />
              </div>`
            : '';

        return `
        <tr data-mat="${escapeHtml(c.matricula)}">
          <td><input type="checkbox" class="chk-colab" value="${escapeHtml(c.matricula)}" ${checked} /></td>
          <td><code>${escapeHtml(c.matricula)}</code></td>
          <td>
            <div class="colab-name-main">${escapeHtml(c.nome)}</div>
            <input type="text" class="colab-apelido-input" data-cfield="apelido" value="${escapeHtml(c.apelido || '')}" placeholder="Apelido curto na planilha (opcional)" />
          </td>
          <td>
            <select class="select-input-sm" data-cfield="escalaTipo" style="width:162px;">
              <option value="4X2_MT" ${tipo === '4X2_MT' ? 'selected' : ''}>4x2 Manhã/Tarde (16h)</option>
              <option value="4X2_24H" ${tipo === '4X2_24H' ? 'selected' : ''}>4x2 24h (M/Mad/T)</option>
              <option value="4X2_MTN" ${tipo === '4X2_MTN' ? 'selected' : ''}>4x2 3 Turnos (M/T/N)</option>
              <option value="SEG_SEX_07" ${tipo === 'SEG_SEX_07' ? 'selected' : ''}>Seg a Sex (07:00–16:00)</option>
              <option value="SEG_SEX_14" ${tipo === 'SEG_SEX_14' ? 'selected' : ''}>Seg a Sex (14:00–23:00)</option>
              <option value="4X2_FIXO" ${tipo === '4X2_FIXO' ? 'selected' : ''}>4x2 Turno Fixo</option>
              <option value="SEMANAL" ${tipo === 'SEMANAL' ? 'selected' : ''}>Dias Fixos Semana</option>
              <option value="CICLO" ${tipo === 'CICLO' ? 'selected' : ''}>Ciclo Personalizado</option>
            </select>
          </td>
          <td>${scheduleUi}</td>
          <td>
            <select class="select-input-sm" data-cfield="status">
              <option value="ATIVO" ${c.status === 'ATIVO' ? 'selected' : ''}>Ativo</option>
              <option value="FERIAS" ${c.status === 'FERIAS' ? 'selected' : ''}>Férias</option>
              <option value="AFASTADO" ${c.status === 'AFASTADO' ? 'selected' : ''}>Afastado</option>
            </select>
            ${feriasUi}
          </td>
          <td>
            <span class="status-badge ${badgeCls}">${escapeHtml(sh.short)}</span>
            ${renderMini7Days(c)}
          </td>
        </tr>`;
      })
      .join('');
  }

  function updateBatchControls() {
    const preset = document.getElementById('batchPreset').value;
    const dateWrap = document.getElementById('batchDateWrap');
    const offsetWrap = document.getElementById('batchOffsetWrap');
    const offsetSel = document.getElementById('batchOffset');

    if (preset.startsWith('4X2_')) {
      dateWrap.style.display = 'inline-flex';
      offsetWrap.style.display = 'inline-flex';
      if (!document.getElementById('batchDataBase').value) {
        document.getElementById('batchDataBase').value = selectedDate;
      }
      if (preset === '4X2_MT') offsetSel.innerHTML = getOffsetOptionsHtml('4X2_MT', 'MANHÃ', 0);
      else if (preset === '4X2_24H') offsetSel.innerHTML = getOffsetOptionsHtml('4X2_24H', 'MANHÃ', 0);
      else if (preset === '4X2_MTN') offsetSel.innerHTML = getOffsetOptionsHtml('4X2_MTN', 'MANHÃ', 0);
      else if (preset === '4X2_FIXO_M') offsetSel.innerHTML = getOffsetOptionsHtml('4X2_FIXO', 'MANHÃ', 0);
      else if (preset === '4X2_FIXO_T') offsetSel.innerHTML = getOffsetOptionsHtml('4X2_FIXO', 'TARDE', 0);
      else if (preset === '4X2_FIXO_N') offsetSel.innerHTML = getOffsetOptionsHtml('4X2_FIXO', 'NOITE', 0);
    } else {
      dateWrap.style.display = 'none';
      offsetWrap.style.display = 'none';
    }
  }

  function applyBatchSchedule() {
    if (selectedColabMats.size === 0) {
      showToast('Selecione pelo menos um colaborador na tabela.');
      return;
    }
    const preset = document.getElementById('batchPreset').value;
    if (!preset) {
      showToast('Escolha um tipo de escala em lote para aplicar.');
      return;
    }

    const dataBase = document.getElementById('batchDataBase').value || selectedDate;
    const offset = Number(document.getElementById('batchOffset').value) || 0;

    db.colaboradores.forEach((c) => {
      if (!selectedColabMats.has(c.matricula)) return;
      c.escalaDefinida = true;
      if (preset === '4X2_MT') {
        c.escala = { ...c.escala, tipo: '4X2_MT', dataBase, offset };
      } else if (preset === '4X2_24H') {
        c.escala = { ...c.escala, tipo: '4X2_24H', dataBase, offset };
      } else if (preset === '4X2_MTN') {
        c.escala = { ...c.escala, tipo: '4X2_MTN', dataBase, offset };
      } else if (preset === '4X2_FIXO_M') {
        c.guarda = 'MANHÃ';
        c.escala = { ...c.escala, tipo: '4X2_FIXO', dataBase, offset };
      } else if (preset === '4X2_FIXO_T') {
        c.guarda = 'TARDE';
        c.escala = { ...c.escala, tipo: '4X2_FIXO', dataBase, offset };
      } else if (preset === '4X2_FIXO_N') {
        c.guarda = 'NOITE';
        c.escala = { ...c.escala, tipo: '4X2_FIXO', dataBase, offset };
      } else if (preset === 'SEG_SEX_07') {
        c.guarda = 'MANHÃ';
        c.escala = { ...c.escala, tipo: 'SEG_SEX_07', diasSemana: [1, 2, 3, 4, 5] };
      } else if (preset === 'SEG_SEX_14') {
        c.guarda = 'TARDE';
        c.escala = { ...c.escala, tipo: 'SEG_SEX_14', diasSemana: [1, 2, 3, 4, 5] };
      } else if (preset === 'SEG_SAB') {
        c.guarda = 'MANHÃ';
        c.escala = { ...c.escala, tipo: 'SEMANAL', diasSemana: [1, 2, 3, 4, 5, 6] };
      }
    });

    schedulePersist();
    updateGuardaCountsAndBanner();
    renderColaboradoresTable();
    renderAvailableChips();
    renderApresentacaoTable();
    renderDuplasTable();
    showToast(`Escala aplicada a ${selectedColabMats.size} colaborador(es)!`);
  }

  // ==================== TAB 3: DUPLAS SALVAS ====================

  function renderDuplasTable() {
    const empty = document.getElementById('duplasEmptyState');
    const wrap = document.getElementById('duplasTableWrap');
    const tbody = document.getElementById('duplasBody');
    document.getElementById('tabCountDuplas').textContent = db.duplasPadrao.length;

    if (db.duplasPadrao.length === 0) {
      empty.style.display = 'block';
      wrap.style.display = 'none';
      return;
    }

    empty.style.display = 'none';
    wrap.style.display = 'block';

    tbody.innerHTML = db.duplasPadrao
      .map((d) => {
        if (Array.isArray(d.membros) && d.membros.length >= 3) {
          const detalhes = d.membros.map((m) => {
            const c = db.colaboradores.find((x) => x.matricula === m);
            const sh = c ? getColaboradorShift(c, selectedDate) : { works: false, guarda: null, short: '—', dayInShift: 0 };
            return { mat: m, col: c, sh };
          });
          const trabalhando = detalhes
            .filter((x) => x.col && x.sh.works && (d.guarda === 'AUTO' || x.sh.guarda === d.guarda))
            .sort((a, b) => (b.sh.dayInShift || 0) - (a.sh.dayInShift || 0));
          const folgando = detalhes.filter((x) => !trabalhando.includes(x));
          const t1 = trabalhando[0];
          const t2 = trabalhando[1];
          const isAtiva = d.ativa !== false;
          const gTarget = d.guarda === 'AUTO' ? 'NOITE' : d.guarda;
          const hn = getDuplaHorarios(d, gTarget);
          const gBadgeCls = gTarget === 'MANHÃ' ? 'shift-m' : gTarget === 'TARDE' ? 'shift-t' : 'shift-n';
          const gShort = gTarget === 'MANHÃ' ? 'M' : gTarget === 'TARDE' ? 'T' : 'N';
          const folgaLbl = isAtiva
            ? folgando.map((x) => `${x.col ? displayColabName(x.col) : x.mat} (${x.sh.short})`).join(', ')
            : detalhes.map((x) => (x.col ? displayColabName(x.col) : x.mat)).join(' • ');
          const statusPill = isAtiva
            ? `<span class="rev-badge-on">● ATIVADA</span>`
            : `<span class="rev-badge-off">○ DESATIVADA</span>`;
          return `
          <tr data-dupla-id="${escapeHtml(d.id)}" style="${isAtiva ? '' : 'opacity:0.72;'}">
            <td><strong>🔁 Revezamento (${d.membros.length}x)</strong><br/><small>${escapeHtml(gTarget)}</small> ${statusPill}</td>
            <td>${isAtiva && t1 ? `<code>${escapeHtml(t1.mat)}</code> — ${escapeHtml(displayColabName(t1.col))} <small>(${escapeHtml(t1.sh.short)})</small>` : '<span class="muted-text">Escala desativada</span>'}</td>
            <td>${isAtiva && t2 ? `<code>${escapeHtml(t2.mat)}</code> — ${escapeHtml(displayColabName(t2.col))} <small>(${escapeHtml(t2.sh.short)})</small>` : '<span class="muted-text">—</span>'}${folgaLbl ? `<div class="muted-text" style="font-size:11px;margin-top:2px;">${isAtiva ? 'Folga hoje:' : 'Integrantes:'} ${escapeHtml(folgaLbl)}</div>` : ''}</td>
            <td>
              <strong>${escapeHtml(d.auto || '—')}</strong> / ${escapeHtml(d.tipo || '—')} /
              <span style="${String(d.viaturaOfs || '').startsWith('OMBLC') ? 'background:#fff200;padding:1px 5px;font-weight:700;' : ''}">${escapeHtml(d.viaturaOfs || '—')}</span>
            </td>
            <td>${escapeHtml(d.telefone || '—')}</td>
            <td><small>${gShort}: ${escapeHtml(hn.login)} / ${escapeHtml(hn.refeicao)}</small></td>
            <td>${escapeHtml(d.infoGuarda || '—')}</td>
            <td>${isAtiva ? `<span class="status-badge ${gBadgeCls}">${escapeHtml(gTarget)} ${escapeHtml(hn.login)}</span>` : statusPill}</td>
            <td>
              <button class="btn ${isAtiva ? 'btn-rev-deactivate' : 'btn-rev-activate'}" data-dupla-action="toggle-rev" title="${isAtiva ? 'Desativar escala' : 'Ativar escala'}">${isAtiva ? 'Desativar' : 'Ativar'}</button>
              <button class="btn btn-outline-sm" data-dupla-action="edit">Editar</button>
              <button class="icon-btn del" data-dupla-action="delete" title="Excluir revezamento">✕</button>
            </td>
          </tr>`;
        }

        const c1 = db.colaboradores.find((c) => c.matricula === d.matriculaElet1);
        const isUmpla = d.matriculaElet2 === 'UMPLA';
        const c2 = !isUmpla && d.matriculaElet2 ? db.colaboradores.find((c) => c.matricula === d.matriculaElet2) : null;

        const sh1 = c1 ? getColaboradorShift(c1, selectedDate) : { works: false, guarda: null, short: '—' };
        const sh2 = isUmpla ? sh1 : c2 ? getColaboradorShift(c2, selectedDate) : { works: false, guarda: null, short: '—' };

        let sitBadge = '';
        if (sh1.works && (isUmpla || (sh2.works && sh1.guarda === sh2.guarda))) {
          const bCls = sh1.guarda === 'MANHÃ' ? 'shift-m' : sh1.guarda === 'TARDE' ? 'shift-t' : 'shift-n';
          sitBadge = `<span class="status-badge ${bCls}">${escapeHtml(sh1.short)}</span>`;
        } else if (sh1.works || sh2.works) {
          sitBadge = `<span class="status-badge warn">Parcial (${escapeHtml(sh1.short)} / ${escapeHtml(sh2.short)})</span>`;
        } else {
          sitBadge = `<span class="status-badge off">${escapeHtml(sh1.short)}</span>`;
        }

        const hm = getDuplaHorarios(d, 'MANHÃ');
        const ht = getDuplaHorarios(d, 'TARDE');

        const quickShiftOptions = [
          `<option value="">Definir escala em ${formatDateBr(selectedDate)}...</option>`,
          ...CYCLE_4X2_MT.map((st, idx) => `<option value="4X2_MT|${idx}">4x2 M/T: ${escapeHtml(st.label)}</option>`),
          ...CYCLE_4X2_24H.map((st, idx) => `<option value="4X2_24H|${idx}">4x2 24h (M→Mad→T): ${escapeHtml(st.label)}</option>`),
          `<option value="SEG_SEX_07|0">Seg a Sex (07:00–16:00)</option>`,
          `<option value="SEG_SEX_14|0">Seg a Sex (14:00–23:00)</option>`,
          ...CYCLE_4X2_MTN.slice(12).map((st, idx) => `<option value="4X2_MTN|${idx + 12}">4x2 3 Turnos: ${escapeHtml(st.label)}</option>`),
        ].join('');

        return `
        <tr data-dupla-id="${escapeHtml(d.id)}">
          <td><strong>${d.guarda === 'AUTO' ? '🔄 Automático (4x2)' : escapeHtml(d.guarda)}</strong></td>
          <td><code>${escapeHtml(d.matriculaElet1)}</code> — ${escapeHtml(c1 ? displayColabName(c1) : d.nomeElet1)}</td>
          <td>${
            isUmpla
              ? '<code>UMPLA</code> (Individual)'
              : d.matriculaElet2
                ? `<code>${escapeHtml(d.matriculaElet2)}</code> — ${escapeHtml(c2 ? displayColabName(c2) : d.nomeElet2)}`
                : '<span class="muted-text">—</span>'
          }</td>
          <td>
            <strong>${escapeHtml(d.auto || '—')}</strong> / ${escapeHtml(d.tipo || '—')} /
            <span style="${String(d.viaturaOfs || '').startsWith('OMBLC') ? 'background:#fff200;padding:1px 5px;font-weight:700;' : ''}">${escapeHtml(d.viaturaOfs || '—')}</span>
          </td>
          <td>${escapeHtml(d.telefone || '—')}</td>
          <td>
            <small>M: ${escapeHtml(hm.login)} / ${escapeHtml(hm.refeicao)}</small><br/>
            <small>T: ${escapeHtml(ht.login)} / ${escapeHtml(ht.refeicao)}</small>
          </td>
          <td>${escapeHtml(d.infoGuarda || '—')}</td>
          <td>
            <div>${sitBadge}</div>
            <select class="select-input-sm" data-dupla-shift style="margin-top:4px;max-width:210px;font-size:11px;">
              ${quickShiftOptions}
            </select>
          </td>
          <td>
            <button class="btn btn-outline-sm" data-dupla-action="edit">Editar</button>
            <button class="icon-btn del" data-dupla-action="delete" title="Excluir dupla">✕</button>
          </td>
        </tr>`;
      })
      .join('');
  }

  function openDuplaModal(dupla = null) {
    document.getElementById('modalDuplaTitle').textContent = dupla ? 'Editar Dupla Padrão' : 'Nova Dupla Padrão';
    document.getElementById('duplaId').value = dupla ? dupla.id : '';
    document.getElementById('duplaGuarda').value = dupla ? dupla.guarda || 'AUTO' : 'AUTO';
    document.getElementById('duplaAuto').value = dupla ? dupla.auto || '' : '';
    document.getElementById('duplaElet1Nome').value = dupla ? `${dupla.nomeElet1} (${dupla.matriculaElet1})` : '';
    document.getElementById('duplaElet1MatHint').textContent = dupla ? `Matrícula: ${dupla.matriculaElet1}` : '';
    document.getElementById('duplaElet2Nome').value = dupla
      ? dupla.matriculaElet2 === 'UMPLA'
        ? 'UMPLA'
        : dupla.matriculaElet2
          ? `${dupla.nomeElet2} (${dupla.matriculaElet2})`
          : ''
      : '';
    document.getElementById('duplaElet2MatHint').textContent = dupla && dupla.matriculaElet2 ? `Matrícula: ${dupla.matriculaElet2}` : '';
    document.getElementById('duplaTipo').value = dupla ? dupla.tipo || '' : '';
    document.getElementById('duplaViaturaOfs').value = dupla ? dupla.viaturaOfs || '' : '';
    document.getElementById('duplaTelefone').value = dupla ? dupla.telefone || '' : '';
    document.getElementById('duplaKitMd').value = dupla ? dupla.kitMd || '' : '';

    const hm = dupla ? getDuplaHorarios(dupla, 'MANHÃ') : getDefaultHorarios('MANHÃ');
    const ht = dupla ? getDuplaHorarios(dupla, 'TARDE') : getDefaultHorarios('TARDE');
    document.getElementById('duplaLoginM').value = hm.login;
    document.getElementById('duplaRefM').value = hm.refeicao;
    document.getElementById('duplaLoginT').value = ht.login;
    document.getElementById('duplaRefT').value = ht.refeicao;
    document.getElementById('duplaInfo').value = dupla ? dupla.infoGuarda || '' : '';

    document.getElementById('modalDupla').style.display = 'flex';
  }

  // ==================== TAB 4: VIATURAS & PADRÕES ====================

  function renderViaturasAndConfig() {
    const vBody = document.getElementById('viaturasBody');
    vBody.innerHTML = db.viaturas
      .map(
        (v, idx) => `
      <tr data-vidx="${idx}">
        <td><input class="input-sm" style="width:90px" data-vfield="auto" value="${escapeHtml(v.auto)}" /></td>
        <td><input class="input-sm" style="width:90px" data-vfield="tipo" list="listTipos" value="${escapeHtml(v.tipo)}" /></td>
        <td><input class="input-sm" style="width:115px;${String(v.viaturaOfs || '').startsWith('OMBLC') ? 'background:#fff200;font-weight:700;' : ''}" data-vfield="viaturaOfs" value="${escapeHtml(v.viaturaOfs)}" /></td>
        <td><input class="input-sm" style="width:115px" data-vfield="telefone" value="${escapeHtml(v.telefone)}" /></td>
        <td><button class="icon-btn del" data-vaction="delete" title="Remover viatura">✕</button></td>
      </tr>`
      )
      .join('');

    const gcBody = document.getElementById('gestoresCampoEscalaBody');
    if (gcBody) {
      const lista = (db.config && db.config.gestoresCampo) || [];
      gcBody.innerHTML = lista
        .map((nome) => {
          const sh = getGestorCampoShift(nome, selectedDate);
          const bCls =
            sh.guarda === 'MANHÃ'
              ? 'shift-m'
              : sh.guarda === 'TARDE'
                ? 'shift-t'
                : sh.guarda === 'NOITE'
                  ? 'shift-n'
                  : 'off';
          const cells = [];
          for (let i = 0; i < 7; i++) {
            const dIso = addDaysIso(selectedDate, i);
            const s = getGestorCampoShift(nome, dIso);
            const txt = s.code === 'P' ? '—' : s.code;
            cells.push(
              `<span class="mini-day ${s.code} ${i === 0 ? 'today' : ''}" title="${formatDateBr(dIso)}: ${s.short}"><small>${dIso.slice(8, 10)}</small>${txt}</span>`
            );
          }
          const cfg = (db.config.gestoresCampoEscala || {})[nome];
          return `
          <tr>
            <td><strong>${escapeHtml(nome)}</strong></td>
            <td>
              <span class="status-badge ${bCls}">${escapeHtml(sh.short)}</span>
              <div class="mini-strip">${cells.join('')}</div>
            </td>
            <td>
              ${cfg && cfg.definida ? `<button type="button" class="btn btn-outline-sm" data-reset-gcampo="${escapeHtml(nome)}">Zerar</button>` : '<span class="muted-text">—</span>'}
            </td>
          </tr>`;
        })
        .join('');
    }

    const gaBody = document.getElementById('gestoresApoioEscalaBody');
    if (gaBody) {
      const listaA = (db.config && db.config.gestoresApoio) || ['LARISSA', 'LUIZ', 'PITER'];
      gaBody.innerHTML = listaA
        .map((nome) => {
          const cfg = (db.config.gestoresApoioEscala || {})[nome];
          const ciclo = (cfg && cfg.ciclo) || '4X2_MT';
          const dataBase = (cfg && cfg.dataBase) || selectedDate;
          const offset = cfg && cfg.offset != null ? Number(cfg.offset) : 0;
          const sh = getGestorApoioShift(nome, selectedDate);
          const bCls =
            sh.guarda === 'MANHÃ'
              ? 'shift-m'
              : sh.guarda === 'TARDE'
                ? 'shift-t'
                : sh.guarda === 'NOITE'
                  ? 'shift-n'
                  : 'off';
          const cells = [];
          for (let i = 0; i < 7; i++) {
            const dIso = addDaysIso(selectedDate, i);
            const s = getGestorApoioShift(nome, dIso);
            const txt = s.code === 'P' ? '—' : s.code;
            cells.push(
              `<span class="mini-day ${s.code} ${i === 0 ? 'today' : ''}" title="${formatDateBr(dIso)}: ${s.short}"><small>${dIso.slice(8, 10)}</small>${txt}</span>`
            );
          }
          return `
          <tr data-gapoio="${escapeHtml(nome)}">
            <td><strong>${escapeHtml(nome)}</strong></td>
            <td>
              <div class="cycle-controls">
                <select class="select-input-sm" data-gafield="ciclo" title="Tipo de ciclo 4x2">
                  <option value="4X2_MT" ${ciclo === '4X2_MT' ? 'selected' : ''}>4x2 Manhã/Tarde (16h)</option>
                  <option value="4X2_24H" ${ciclo === '4X2_24H' ? 'selected' : ''}>4x2 24h (M/Mad/T)</option>
                </select>
                <input type="date" class="date-input-sm" data-gafield="dataBase" value="${escapeHtml(dataBase)}" title="Data base de referência" />
                <select class="select-input-sm" data-gafield="offset" title="Dia do ciclo na data base">
                  ${getOffsetOptionsHtml(ciclo, 'MANHÃ', offset)}
                </select>
              </div>
            </td>
            <td>
              <span class="status-badge ${bCls}">${escapeHtml(sh.short)}</span>
              <div class="mini-strip">${cells.join('')}</div>
            </td>
            <td>
              ${cfg && cfg.definida ? `<button type="button" class="btn btn-outline-sm" data-reset-gapoio="${escapeHtml(nome)}">Zerar</button>` : '<span class="muted-text">—</span>'}
            </td>
          </tr>`;
        })
        .join('');
    }

    const gArea = document.getElementById('gestoresConfigArea');
    gArea.innerHTML = GUARDAS.map((guarda) => {
      const g = ((db.config && db.config.gestoresPorGuarda) || {})[guarda] || { gestorTor: '', gestorCampo: '', gestorApoio: '' };
      const h = getDefaultHorarios(guarda);
      return `
      <div class="gestor-group" data-cfg-guarda="${guarda}">
        <h4>Guarda: ${guarda} (${escapeHtml(h.faixa || '')})</h4>
        <div class="gestor-fields">
          <div class="field">
            <label>Gestor TOR</label>
            <input type="text" data-gfield="gestorTor" list="listGestorTor" value="${escapeHtml(g.gestorTor || '')}" placeholder="Selecionar gestor TOR..." />
          </div>
          <div class="field">
            <label>Gestor Campo</label>
            <input type="text" data-gfield="gestorCampo" list="listGestorCampo" value="${escapeHtml(g.gestorCampo || '')}" placeholder="Selecionar gestor..." />
          </div>
          <div class="field">
            <label>Gestor Apoio</label>
            <input type="text" data-gfield="gestorApoio" list="listGestorApoio" value="${escapeHtml(g.gestorApoio || '')}" placeholder="LARISSA / LUIZ / PITER" />
          </div>
          <div class="field">
            <label>Login Padrão</label>
            <input type="text" data-gfield="login" value="${escapeHtml(h.login || '')}" />
          </div>
          <div class="field">
            <label>Refeição Padrão</label>
            <input type="text" data-gfield="refeicao" value="${escapeHtml(h.refeicao || '')}" />
          </div>
        </div>
      </div>`;
    }).join('');

    document.getElementById('cfgLinhasVazias').value = (db.config && db.config.linhasVaziasPadrao) || 13;
    const emailEl = document.getElementById('cfgEmailTrocas');
    if (emailEl) emailEl.value = (db.config && db.config.emailTrocas) || '';
    loadAndRenderTrocasRecebidas();
  }

  async function loadAndRenderTrocasRecebidas() {
    const listEl = document.getElementById('listTrocasRecebidas');
    const countEl = document.getElementById('countTrocasRecebidas');
    if (!listEl || !countEl) return;

    if (!window.firebase || !window.firebase.apps || window.firebase.apps.length === 0) {
      countEl.textContent = '0';
      listEl.innerHTML = '<span class="muted-text">Conecte ao Firebase para visualizar solicitações de troca.</span>';
      return;
    }
    try {
      const fs = window.firebase.apps[0].firestore();
      const snap = await fs.collection('controle_turmas').doc('solicitacoes_troca').get();
      const itens = snap.exists && Array.isArray(snap.data().itens) ? [...snap.data().itens].reverse() : [];
      countEl.textContent = itens.length;
      if (itens.length === 0) {
        listEl.innerHTML = '<span class="muted-text">Nenhuma solicitação de troca recebida ainda.</span>';
        return;
      }
      listEl.innerHTML = itens
        .map((it) => {
          const emailTag = it.emailEnviado
            ? `<span class="rev-badge-on">E-mail OK</span>`
            : it.emailRetorno
              ? `<span class="rev-badge-off" title="${escapeHtml(it.emailRetorno)}">E-mail pendente</span>`
              : '';
          return `
          <div class="segsex-item">
            <div class="escala24h-item-info">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong>${escapeHtml(it.solicitanteNome)}</strong>
                <small>(${escapeHtml(it.solicitanteMatricula || '')})</small>
                <span class="status-badge shift-m">${escapeHtml(it.tipoLabel || it.tipo)}</span>
                ${emailTag}
              </div>
              <div class="escala24h-item-meta">
                <span>Plantão: <strong>${escapeHtml(formatDateBr(it.dataOrigem))}</strong> (${escapeHtml(it.turnoOrigem || '')}) → Trocar para: <strong>${escapeHtml(formatDateBr(it.dataDestino))}</strong></span>
                <span>• Com: <strong>${escapeHtml(it.alvo || '—')}</strong></span>
                ${it.contato ? `<span>• Contato: ${escapeHtml(it.contato)}</span>` : ''}
                ${it.observacao ? `<span>• Obs: <em>${escapeHtml(it.observacao)}</em></span>` : ''}
              </div>
            </div>
            <div class="escala24h-item-actions">
              <button type="button" class="icon-btn del" data-del-troca="${escapeHtml(it.id)}" title="Remover solicitação">✕</button>
            </div>
          </div>`;
        })
        .join('');
    } catch (err) {
      console.error('Erro ao carregar solicitações de troca:', err);
      listEl.innerHTML = '<span class="muted-text">Erro ao carregar solicitações.</span>';
    }
  }

  function renderAllTabs() {
    renderColaboradoresTable();
    renderDuplasTable();
    renderViaturasAndConfig();
  }

  // ==================== EVENT WIRING ====================

  function formatDateShortBr(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
    const [, m, d] = iso.split('-');
    return `${d}/${m}`;
  }

  function populate24hOffsetSelect(selectedOffset = 0) {
    const sel = document.getElementById('escala24hOffset');
    if (!sel) return;
    const quick = [
      { value: 0, label: '☀️ 1º dia MANHÃ (07:00–16:00) → depois Madrugada → depois Tarde' },
      { value: 6, label: '🌙 1º dia MADRUGADA / NOITE (22:30–07:30) → depois Tarde → depois Manhã' },
      { value: 12, label: '🌇 1º dia TARDE (14:00–23:00) → depois Manhã → depois Madrugada' },
    ];
    const quickValues = new Set(quick.map((q) => q.value));
    const quickOpts = quick
      .map((q) => `<option value="${q.value}" ${Number(selectedOffset) === q.value ? 'selected' : ''}>${escapeHtml(q.label)}</option>`)
      .join('');
    const otherOpts = CYCLE_4X2_24H
      .map((st, idx) =>
        quickValues.has(idx)
          ? ''
          : `<option value="${idx}" ${Number(selectedOffset) === idx ? 'selected' : ''}>${escapeHtml(st.label)}</option>`
      )
      .join('');
    sel.innerHTML = `<optgroup label="Começando no 1º dia do turno">${quickOpts}</optgroup><optgroup label="Ou outro dia específico do ciclo (18 dias)">${otherOpts}</optgroup>`;
  }

  function render24hPreview() {
    const box = document.getElementById('escala24hPreview');
    const dateInput = document.getElementById('escala24hDataInicio');
    const offSel = document.getElementById('escala24hOffset');
    if (!box || !dateInput || !offSel) return;

    const base = dateInput.value || selectedDate;
    const offset = Number(offSel.value) || 0;
    const len = CYCLE_4X2_24H.length;

    const blocks = [];
    for (let d = 0; d < len; d++) {
      const iso = addDaysIso(base, d);
      const step = CYCLE_4X2_24H[(offset + d) % len];
      const last = blocks[blocks.length - 1];
      if (last && last.code === step.code) {
        last.endIso = iso;
        last.count += 1;
      } else {
        blocks.push({ code: step.code, startIso: iso, endIso: iso, count: 1 });
      }
    }

    const meta = {
      M: { cls: 'step-m', title: '☀️ Manhã' },
      N: { cls: 'step-n', title: '🌙 Madrugada' },
      T: { cls: 'step-t', title: '🌇 Tarde' },
      F: { cls: 'step-f', title: 'Folga' },
    };

    box.innerHTML =
      `<span class="muted-text" style="font-weight:600;margin-right:2px;">Ciclo 18d:</span>` +
      blocks
        .map((b) => {
          const m = meta[b.code] || meta.F;
          const range = b.startIso === b.endIso
            ? formatDateShortBr(b.startIso)
            : `${formatDateShortBr(b.startIso)}–${formatDateShortBr(b.endIso)}`;
          return `<span class="escala24h-step ${m.cls}">${m.title} <small>(${range})</small></span>`;
        })
        .join('<span class="escala24h-arrow">→</span>');
  }

  function render24hModalList() {
    const listEl = document.getElementById('list24h');
    const countEl = document.getElementById('count24h');
    if (!listEl || !countEl) return;

    const colabs24h = db.colaboradores.filter((c) => c.escalaDefinida && c.escala && c.escala.tipo === '4X2_24H');
    const shownMats = new Set();
    const items = [];

    const makeStatusBadge = (col) => {
      const sh = getColaboradorShift(col, selectedDate);
      const cls =
        sh.guarda === 'MANHÃ'
          ? 'shift-m'
          : sh.guarda === 'TARDE'
            ? 'shift-t'
            : sh.guarda === 'NOITE'
              ? 'shift-n'
              : sh.reason === 'FOLGA'
                ? 'off'
                : 'away';
      return `<span class="status-badge ${cls}">${escapeHtml(sh.short)}</span>`;
    };

    const makeStartMeta = (col) => {
      const esc = col.escala || {};
      const baseBr = esc.dataBase ? formatDateBr(esc.dataBase) : '—';
      const step = CYCLE_4X2_24H[(Number(esc.offset) || 0) % CYCLE_4X2_24H.length];
      return `<span>Início: <strong>${escapeHtml(baseBr)}</strong> (${escapeHtml(step.short)})</span>`;
    };

    db.duplasPadrao.forEach((d) => {
      const c1 = colabs24h.find((c) => c.matricula === d.matriculaElet1);
      const c2 = d.matriculaElet2 && d.matriculaElet2 !== 'UMPLA'
        ? colabs24h.find((c) => c.matricula === d.matriculaElet2)
        : null;
      if (c1 || c2) {
        if (c1) shownMats.add(c1.matricula);
        if (c2) shownMats.add(c2.matricula);
        const refCol = c1 || c2;
        const lbl1 = c1 ? displayColabName(c1) : d.nomeElet1;
        const lbl2 = d.matriculaElet2 === 'UMPLA' ? 'UMPLA' : c2 ? displayColabName(c2) : d.nomeElet2;
        const vt = d.auto ? ` <small>(Auto ${escapeHtml(d.auto)})</small>` : '';
        items.push(
          `<div class="segsex-item">
            <div class="escala24h-item-info">
              <span><strong>${escapeHtml(lbl1)}</strong>${lbl2 ? ` + ${escapeHtml(lbl2)}` : ''}${vt}</span>
              <div class="escala24h-item-meta">
                ${makeStartMeta(refCol)}
                <span>• Em ${formatDateBr(selectedDate)}: ${makeStatusBadge(refCol)}</span>
              </div>
            </div>
            <div class="escala24h-item-actions">
              <button type="button" class="icon-btn" data-edit-24h-dupla="${escapeHtml(d.id)}" title="Alterar data de início / turno">✎</button>
              <button type="button" class="icon-btn del" data-remove-24h-dupla="${escapeHtml(d.id)}" title="Remover da escala 24h">✕</button>
            </div>
          </div>`
        );
      }
    });

    colabs24h.forEach((c) => {
      if (shownMats.has(c.matricula)) return;
      items.push(
        `<div class="segsex-item">
          <div class="escala24h-item-info">
            <span><strong>${escapeHtml(displayColabName(c))}</strong> <small>(${escapeHtml(c.matricula)})</small></span>
            <div class="escala24h-item-meta">
              ${makeStartMeta(c)}
              <span>• Em ${formatDateBr(selectedDate)}: ${makeStatusBadge(c)}</span>
            </div>
          </div>
          <div class="escala24h-item-actions">
            <button type="button" class="icon-btn" data-edit-24h-mat="${escapeHtml(c.matricula)}" title="Alterar data de início / turno">✎</button>
            <button type="button" class="icon-btn del" data-remove-24h-mat="${escapeHtml(c.matricula)}" title="Remover da escala 24h">✕</button>
          </div>
        </div>`
      );
    });

    countEl.textContent = items.length;
    listEl.innerHTML = items.length ? items.join('') : '<span class="muted-text">Nenhuma equipe cadastrada na escala 24h ainda.</span>';
  }

  function resetRevezamentoForm() {
    const form = document.getElementById('formRevezamento');
    if (!form) return;
    form.reset();
    document.getElementById('revId').value = '';
    document.getElementById('revDataBase').value = selectedDate;
    const defaultG = selectedGuarda === 'MANHÃ' || selectedGuarda === 'TARDE' ? selectedGuarda : 'NOITE';
    document.getElementById('revGuarda').value = defaultG;
    if (defaultG === 'NOITE') {
      document.getElementById('revLogin').value = '22:30';
      document.getElementById('revRefeicao').value = '02:30';
    } else {
      const defH = getDefaultHorarios(defaultG);
      document.getElementById('revLogin').value = defH.login;
      document.getElementById('revRefeicao').value = defH.refeicao;
    }
    const btnSave = document.getElementById('btnSaveRev');
    const btnCancel = document.getElementById('btnCancelEditRev');
    if (btnSave) btnSave.textContent = '+ Salvar Revezamento 3x';
    if (btnCancel) btnCancel.style.display = 'none';
    renderRevezamentoPreview();
  }

  function renderRevezamentoPreview() {
    const box = document.getElementById('revPreview');
    if (!box) return;
    const base = document.getElementById('revDataBase').value || selectedDate;
    const guarda = document.getElementById('revGuarda').value || 'NOITE';
    const shortName = (inputId, fallback) => {
      const raw = (document.getElementById(inputId).value || '').trim();
      if (!raw) return fallback;
      const col = findColaborador(raw);
      const full = col ? displayColabName(col) : raw.replace(/\s*\(\d+\)\s*$/, '');
      return full.split(/\s+/).slice(0, 2).join(' ');
    };
    const n1 = shortName('revMembro1', 'Int. 1');
    const n2 = shortName('revMembro2', 'Int. 2');
    const n3 = shortName('revMembro3', 'Int. 3');
    const stepCls = guarda === 'MANHÃ' ? 'step-m' : guarda === 'TARDE' ? 'step-t' : 'step-n';

    const blocks = [
      { d0: 0, d1: 1, pair: `${n2} + ${n1}`, off: n3 },
      { d0: 2, d1: 3, pair: `${n1} + ${n3}`, off: n2 },
      { d0: 4, d1: 5, pair: `${n3} + ${n2}`, off: n1 },
    ];
    box.innerHTML =
      `<span class="muted-text" style="font-weight:600;margin-right:2px;">Ciclo 6d:</span>` +
      blocks
        .map((b) => {
          const r = `${formatDateShortBr(addDaysIso(base, b.d0))}–${formatDateShortBr(addDaysIso(base, b.d1))}`;
          return `<span class="escala24h-step ${stepCls}">${escapeHtml(r)}: ${escapeHtml(b.pair)} <small>(Folga: ${escapeHtml(b.off)})</small></span>`;
        })
        .join('<span class="escala24h-arrow">→</span>');
  }

  function renderRevezamentoModalList() {
    const listEl = document.getElementById('listRevezamento');
    const countEl = document.getElementById('countRevezamento');
    if (!listEl || !countEl) return;

    const trios = db.duplasPadrao.filter((d) => Array.isArray(d.membros) && d.membros.length >= 3);
    countEl.textContent = trios.length;

    if (trios.length === 0) {
      listEl.innerHTML = '<span class="muted-text">Nenhuma equipe de revezamento 3x ativa.</span>';
      return;
    }

    listEl.innerHTML = trios
      .map((d) => {
        const isAtiva = d.ativa !== false;
        const gTarget = d.guarda === 'AUTO' ? 'NOITE' : d.guarda;
        const hn = getDuplaHorarios(d, gTarget);
        const detalhes = d.membros.map((m) => {
          const c = db.colaboradores.find((x) => x.matricula === m);
          const sh = c ? getColaboradorShift(c, selectedDate) : { works: false, guarda: null, short: '—', dayInShift: 0 };
          return { mat: m, col: c, sh };
        });
        const trabalhando = detalhes
          .filter((x) => x.col && x.sh.works && x.sh.guarda === gTarget)
          .sort((a, b) => (b.sh.dayInShift || 0) - (a.sh.dayInShift || 0));
        const folgando = detalhes.filter((x) => !trabalhando.includes(x));
        const cfgMap = d.membrosConfig || {};
        const firstCfgBase = d.membros.map((m) => cfgMap[m] && cfgMap[m].dataBase).find(Boolean);
        const refCol = detalhes.find((x) => x.col && x.col.escala && x.col.escala.dataBase);
        const baseBr = firstCfgBase ? formatDateBr(firstCfgBase) : refCol ? formatDateBr(refCol.col.escala.dataBase) : '—';
        const nomesTodos = detalhes.map((x) => (x.col ? displayColabName(x.col) : x.mat)).join(' • ');
        const hojeStr = trabalhando.map((x) => displayColabName(x.col)).join(' + ') || '—';
        const folgaStr = folgando.map((x) => (x.col ? displayColabName(x.col) : x.mat)).join(', ') || '—';
        const vt = d.auto ? ` <small>(Auto ${escapeHtml(d.auto)})</small>` : '';
        const bCls = gTarget === 'MANHÃ' ? 'shift-m' : gTarget === 'TARDE' ? 'shift-t' : 'shift-n';
        const statusBadge = isAtiva
          ? `<span class="rev-badge-on">● ATIVADA</span>`
          : `<span class="rev-badge-off">○ DESATIVADA</span>`;
        const toggleBtn = isAtiva
          ? `<button type="button" class="btn btn-rev-deactivate" data-toggle-rev="${escapeHtml(d.id)}" title="Desativar esta escala de revezamento sem perder o cadastro">⏸ Desativar Escala</button>`
          : `<button type="button" class="btn btn-rev-activate" data-toggle-rev="${escapeHtml(d.id)}" title="Reativar esta escala de revezamento">▶ Ativar Escala</button>`;

        return `
        <div class="segsex-item ${isAtiva ? '' : 'rev-item-inactive'}">
          <div class="escala24h-item-info">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${statusBadge}
              <span><strong>${escapeHtml(nomesTodos)}</strong>${vt}</span>
            </div>
            <div class="escala24h-item-meta">
              <span class="status-badge ${bCls}">${escapeHtml(gTarget)} ${escapeHtml(hn.login)}</span>
              <span>Base: <strong>${escapeHtml(baseBr)}</strong></span>
              ${
                isAtiva
                  ? `<span>• Em ${formatDateBr(selectedDate)}: <strong>${escapeHtml(hojeStr)}</strong> (Folga: ${escapeHtml(folgaStr)})</span>`
                  : `<span>• <em>Escala pausada — não entra na apresentação até ser ativada</em></span>`
              }
            </div>
          </div>
          <div class="escala24h-item-actions">
            ${toggleBtn}
            <button type="button" class="icon-btn" data-edit-rev="${escapeHtml(d.id)}" title="Editar integrantes, data base ou horário">✎</button>
            <button type="button" class="icon-btn del" data-remove-rev="${escapeHtml(d.id)}" title="Excluir este revezamento 3x">✕</button>
          </div>
        </div>`;
      })
      .join('');
  }

  function loadRevezamentoIntoForm(dupla) {
    if (!dupla || !Array.isArray(dupla.membros)) return;
    const cfgMap = dupla.membrosConfig || {};
    const cols = dupla.membros
      .map((m) => db.colaboradores.find((c) => c.matricula === m))
      .filter(Boolean);
    const getSavedOff = (c) => {
      if (cfgMap[c.matricula] && cfgMap[c.matricula].offset != null) return Number(cfgMap[c.matricula].offset);
      return c.escala && c.escala.offset != null ? Number(c.escala.offset) : -1;
    };
    const byOff = (off) => cols.find((c) => getSavedOff(c) === off);
    const m1 = byOff(0) || cols[0] || null;
    const m2 = byOff(2) || cols.find((c) => c !== m1) || null;
    const m3 = byOff(4) || cols.find((c) => c !== m1 && c !== m2) || null;

    const gTarget = dupla.guarda === 'AUTO' ? 'NOITE' : dupla.guarda || 'NOITE';
    const hn = getDuplaHorarios(dupla, gTarget);
    const refBase =
      (m1 && cfgMap[m1.matricula] && cfgMap[m1.matricula].dataBase) ||
      (m1 && m1.escala && m1.escala.dataBase) ||
      selectedDate;

    document.getElementById('revId').value = dupla.id;
    document.getElementById('revDataBase').value = refBase;
    document.getElementById('revGuarda').value = gTarget;
    document.getElementById('revLogin').value = hn.login || '22:30';
    document.getElementById('revRefeicao').value = hn.refeicao || '02:30';
    document.getElementById('revAuto').value = dupla.auto || '';
    document.getElementById('revMembro1').value = m1 ? `${displayColabName(m1)} (${m1.matricula})` : '';
    document.getElementById('revMembro2').value = m2 ? `${displayColabName(m2)} (${m2.matricula})` : '';
    document.getElementById('revMembro3').value = m3 ? `${displayColabName(m3)} (${m3.matricula})` : '';

    const btnSave = document.getElementById('btnSaveRev');
    const btnCancel = document.getElementById('btnCancelEditRev');
    if (btnSave) btnSave.textContent = '💾 Atualizar Revezamento';
    if (btnCancel) btnCancel.style.display = 'inline-flex';
    renderRevezamentoPreview();
    const formEl = document.getElementById('formRevezamento');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function toggleRevezamentoById(revId) {
    const d = db.duplasPadrao.find((x) => x.id === revId);
    if (!d || !Array.isArray(d.membros) || d.membros.length < 3) return false;

    const gTarget = d.guarda === 'AUTO' ? 'NOITE' : d.guarda || 'NOITE';
    const hn = getDuplaHorarios(d, gTarget);
    const currentlyActive = d.ativa !== false;

    if (currentlyActive) {
      // Save current member offsets/dataBase before deactivating so re-activating restores everything
      const cfgMap = { ...(d.membrosConfig || {}) };
      d.membros.forEach((m, idx) => {
        const c = db.colaboradores.find((x) => x.matricula === m);
        if (!c) return;
        cfgMap[m] = {
          guarda: gTarget,
          dataBase: (c.escala && c.escala.dataBase) || selectedDate,
          offset: c.escala && c.escala.offset != null ? Number(c.escala.offset) : idx * 2,
          loginPadrao: (c.escala && c.escala.loginPadrao) || hn.login || '22:30',
        };
        if (c.escala && c.escala.tipo === '4X2_FIXO' && c.guarda === gTarget) {
          c.escalaDefinida = false;
          delete c.escala.loginPadrao;
        }
      });
      d.membrosConfig = cfgMap;
      d.ativa = false;
      schedulePersist();
      renderRevezamentoModalList();
      if (!isDirty) loadCurrentDay();
      else {
        updateGuardaCountsAndBanner();
        renderApresentacaoTable();
        renderAvailableChips();
      }
      renderColaboradoresTable();
      renderDuplasTable();
      showToast('⏸ Escala de Revezamento 3x DESATIVADA! Os 3 colaboradores ficaram livres para outra escala.');
    } else {
      // Re-activate using saved membrosConfig (or default 0, 2, 4 offsets)
      const cfgMap = d.membrosConfig || {};
      const newMats = new Set(d.membros);
      // Remove any regular 2-person duplas conflicting with these 3 members? Keep them untouched unless user saves,
      // just restore the 3 collaborators' 4X2_FIXO rotation schedule:
      d.membros.forEach((m, idx) => {
        const c = db.colaboradores.find((x) => x.matricula === m);
        if (!c) return;
        const savedCfg = cfgMap[m] || {};
        c.guarda = savedCfg.guarda || gTarget;
        c.escalaDefinida = true;
        c.escala = {
          ...(c.escala || {}),
          tipo: '4X2_FIXO',
          dataBase: savedCfg.dataBase || selectedDate,
          offset: savedCfg.offset != null ? Number(savedCfg.offset) : idx * 2,
          loginPadrao: savedCfg.loginPadrao || hn.login || '22:30',
          diasSemana: [1, 2, 3, 4, 5],
          diasTrabalho: 4,
          diasFolga: 2,
        };
      });
      d.ativa = true;

      const curDayKey = getDayKey(selectedDate, selectedGuarda);
      const curDaySaved = Boolean(db.escalasDiarias && db.escalasDiarias[curDayKey]);
      let syncedSavedDay = false;
      if (!isDirty) loadCurrentDay();
      if (curDaySaved && selectedGuarda === gTarget) {
        const matchingNew = getMissingScheduledDuplaRows(selectedDate, selectedGuarda, currentRows).filter(
          (r) => newMats.has(r.matriculaElet1) || newMats.has(r.matriculaElet2)
        );
        if (matchingNew.length > 0 && insertRowsIntoCurrentSheet(matchingNew) > 0) {
          db.escalasDiarias[curDayKey].rows = currentRows.map((r) => ({ ...r, data: selectedDate, guarda: selectedGuarda }));
          db.escalasDiarias[curDayKey].salvoEm = new Date().toISOString();
          syncedSavedDay = true;
        }
      }

      if (syncedSavedDay) persistDb(true, { dayKey: curDayKey });
      else schedulePersist();
      renderRevezamentoModalList();
      updateGuardaCountsAndBanner();
      renderApresentacaoTable();
      renderAvailableChips();
      renderColaboradoresTable();
      renderDuplasTable();
      showToast('▶ Escala de Revezamento 3x ATIVADA!');
    }
    return true;
  }

  function openRevezamentoModal(duplaToEdit = null) {
    resetRevezamentoForm();
    if (duplaToEdit) {
      loadRevezamentoIntoForm(duplaToEdit);
    }
    renderRevezamentoModalList();
    document.getElementById('modalRevezamento').style.display = 'flex';
  }

  function removeRevezamentoById(revId) {
    const idx = db.duplasPadrao.findIndex((d) => d.id === revId);
    if (idx < 0) return false;
    const d = db.duplasPadrao[idx];
    if (!confirm('Encerrar e remover este revezamento 3x? Os 3 colaboradores ficarão livres para você colocar em outra escala.')) {
      return false;
    }
    const mats = Array.isArray(d.membros) ? d.membros : [d.matriculaElet1, d.matriculaElet2];
    if (d.ativa !== false) {
      mats.forEach((m) => {
        const c = db.colaboradores.find((x) => x.matricula === m);
        if (c) {
          c.escalaDefinida = false;
          if (c.escala && c.escala.loginPadrao) delete c.escala.loginPadrao;
        }
      });
    }
    db.duplasPadrao.splice(idx, 1);
    if (document.getElementById('revId') && document.getElementById('revId').value === revId) {
      resetRevezamentoForm();
    }
    schedulePersist();
    renderRevezamentoModalList();
    if (!isDirty) loadCurrentDay();
    else {
      updateGuardaCountsAndBanner();
      renderApresentacaoTable();
      renderAvailableChips();
    }
    renderColaboradoresTable();
    renderDuplasTable();
    showToast('Revezamento 3x encerrado e removido!');
    return true;
  }

  function renderSegSexModalLists() {
    const list07 = document.getElementById('listSegSex07');
    const list14 = document.getElementById('listSegSex14');
    if (!list07 || !list14) return;

    const buildList = (tipo) => {
      const colabsTipo = db.colaboradores.filter((c) => c.escalaDefinida && c.escala && c.escala.tipo === tipo);
      const shownMats = new Set();
      const items = [];

      // First show saved duplas whose members belong to this Seg-Sex shift
      db.duplasPadrao.forEach((d) => {
        const c1 = colabsTipo.find((c) => c.matricula === d.matriculaElet1);
        const c2 = d.matriculaElet2 && d.matriculaElet2 !== 'UMPLA'
          ? colabsTipo.find((c) => c.matricula === d.matriculaElet2)
          : null;
        if (c1 || c2) {
          if (c1) shownMats.add(c1.matricula);
          if (c2) shownMats.add(c2.matricula);
          const lbl1 = c1 ? displayColabName(c1) : d.nomeElet1;
          const lbl2 = d.matriculaElet2 === 'UMPLA' ? 'UMPLA' : c2 ? displayColabName(c2) : d.nomeElet2;
          const vt = d.auto ? ` <small>(Auto ${escapeHtml(d.auto)})</small>` : '';
          items.push(
            `<div class="segsex-item">
              <span><strong>${escapeHtml(lbl1)}</strong>${lbl2 ? ` + ${escapeHtml(lbl2)}` : ''}${vt}</span>
              <button type="button" class="icon-btn del" data-remove-segsex-dupla="${escapeHtml(d.id)}" title="Remover da escala Seg–Sex">✕</button>
            </div>`
          );
        }
      });

      // Then show any solo collaborators in this shift not yet in a dupla
      colabsTipo.forEach((c) => {
        if (shownMats.has(c.matricula)) return;
        items.push(
          `<div class="segsex-item">
            <span><strong>${escapeHtml(displayColabName(c))}</strong> <small>(${escapeHtml(c.matricula)})</small></span>
            <button type="button" class="icon-btn del" data-remove-segsex-mat="${escapeHtml(c.matricula)}" title="Remover da escala Seg–Sex">✕</button>
          </div>`
        );
      });

      return { count: items.length, html: items.length ? items.join('') : '<span class="muted-text">Ninguém cadastrado ainda.</span>' };
    };

    const r07 = buildList('SEG_SEX_07');
    const r14 = buildList('SEG_SEX_14');
    document.getElementById('countSegSex07').textContent = r07.count;
    document.getElementById('countSegSex14').textContent = r14.count;
    list07.innerHTML = r07.html;
    list14.innerHTML = r14.html;
  }

  function initEvents() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
        if (btn.dataset.tab === 'colaboradores') renderColaboradoresTable();
        if (btn.dataset.tab === 'duplas') renderDuplasTable();
        if (btn.dataset.tab === 'viaturas') renderViaturasAndConfig();
      });
    });

    function changeDate(newIso) {
      if (isDirty && !confirm('Existem alterações não salvas nesta escala. Deseja mudar de data sem salvar?')) {
        document.getElementById('inputDate').value = selectedDate;
        return;
      }
      selectedDate = newIso;
      loadCurrentDay();
      renderColaboradoresTable();
      renderDuplasTable();
    }

    document.getElementById('inputDate').addEventListener('change', (e) => {
      if (e.target.value) changeDate(e.target.value);
    });
    document.getElementById('btnPrevDay').addEventListener('click', () => changeDate(addDaysIso(selectedDate, -1)));
    document.getElementById('btnNextDay').addEventListener('click', () => changeDate(addDaysIso(selectedDate, 1)));
    document.getElementById('btnToday').addEventListener('click', () => changeDate(getLocalTodayIso()));

    document.querySelectorAll('.guarda-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.guarda === selectedGuarda) return;
        if (isDirty && !confirm('Existem alterações não salvas nesta guarda. Deseja trocar sem salvar?')) return;
        selectedGuarda = btn.dataset.guarda;
        loadCurrentDay();
      });
    });

    document.getElementById('btnAutoFill').addEventListener('click', runAutoFill);

    const btnModalRevezamento = document.getElementById('btnModalRevezamento');
    if (btnModalRevezamento) {
      btnModalRevezamento.addEventListener('click', () => openRevezamentoModal(null));
    }

    const revGuardaEl = document.getElementById('revGuarda');
    if (revGuardaEl) {
      revGuardaEl.addEventListener('change', (e) => {
        if (!document.getElementById('revId').value) {
          const g = e.target.value;
          if (g === 'NOITE') {
            document.getElementById('revLogin').value = '22:30';
            document.getElementById('revRefeicao').value = '02:30';
          } else {
            const defH = getDefaultHorarios(g);
            document.getElementById('revLogin').value = defH.login;
            document.getElementById('revRefeicao').value = defH.refeicao;
          }
        }
        renderRevezamentoPreview();
      });
    }
    ['revDataBase', 'revMembro1', 'revMembro2', 'revMembro3'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', renderRevezamentoPreview);
    });

    const btnCancelEditRev = document.getElementById('btnCancelEditRev');
    if (btnCancelEditRev) {
      btnCancelEditRev.addEventListener('click', resetRevezamentoForm);
    }

    const formRevezamento = document.getElementById('formRevezamento');
    if (formRevezamento) {
      formRevezamento.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = (document.getElementById('revId').value || '').trim();
        const dataBase = document.getElementById('revDataBase').value || selectedDate;
        const guarda = document.getElementById('revGuarda').value || 'NOITE';
        const login = (document.getElementById('revLogin').value || '').trim() || (guarda === 'NOITE' ? '22:30' : getDefaultHorarios(guarda).login);
        const refeicao = (document.getElementById('revRefeicao').value || '').trim() || (guarda === 'NOITE' ? '02:30' : getDefaultHorarios(guarda).refeicao);

        const c1 = findColaborador(document.getElementById('revMembro1').value);
        const c2 = findColaborador(document.getElementById('revMembro2').value);
        const c3 = findColaborador(document.getElementById('revMembro3').value);
        if (!c1 || !c2 || !c3) {
          showToast('Selecione os 3 integrantes válidos da lista de colaboradores.');
          return;
        }
        if (new Set([c1.matricula, c2.matricula, c3.matricula]).size < 3) {
          showToast('Os 3 integrantes do revezamento precisam ser pessoas diferentes.');
          return;
        }

        const prevIdx = editId ? db.duplasPadrao.findIndex((d) => d.id === editId) : -1;
        const prev = prevIdx >= 0 ? db.duplasPadrao[prevIdx] : null;
        const newMats = new Set([c1.matricula, c2.matricula, c3.matricula]);

        // If editing and a previous member was swapped out, free them
        if (prev && Array.isArray(prev.membros)) {
          prev.membros.forEach((oldMat) => {
            if (!newMats.has(oldMat)) {
              const oldCol = db.colaboradores.find((x) => x.matricula === oldMat);
              if (oldCol) {
                oldCol.escalaDefinida = false;
                if (oldCol.escala && oldCol.escala.loginPadrao) delete oldCol.escala.loginPadrao;
              }
            }
          });
        }

        // Apply 4x2 fixed shift with offsets 0 (1º dia), 2 (3º dia), 4 (1ª folga)
        [
          { col: c1, offset: 0 },
          { col: c2, offset: 2 },
          { col: c3, offset: 4 },
        ].forEach(({ col, offset }) => {
          col.guarda = guarda;
          col.escalaDefinida = true;
          col.escala = {
            ...(col.escala || {}),
            tipo: '4X2_FIXO',
            dataBase,
            offset,
            loginPadrao: login,
            diasSemana: [1, 2, 3, 4, 5],
            diasTrabalho: 4,
            diasFolga: 2,
          };
        });

        const targetId = prev ? prev.id : `trio-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        // Remove these 3 members from any other saved dupla so they don't duplicate
        db.duplasPadrao = db.duplasPadrao.filter((d) => {
          if (d.id === targetId) return true;
          if (Array.isArray(d.membros) && d.membros.some((m) => newMats.has(m))) return false;
          if (newMats.has(d.matriculaElet1) || newMats.has(d.matriculaElet2)) return false;
          return true;
        });

        const autoInput = (document.getElementById('revAuto').value || '').trim().toUpperCase();
        const vt = autoInput ? findViaturaByAuto(autoInput) : null;
        const hMap = { ...(prev && prev.horariosPorGuarda ? prev.horariosPorGuarda : {}) };
        hMap[guarda] = { login, refeicao };

        const record = {
          id: targetId,
          tipoEquipe: 'REVEZAMENTO',
          ativa: true,
          guarda,
          membros: [c1.matricula, c2.matricula, c3.matricula],
          membrosConfig: {
            [c1.matricula]: { guarda, dataBase, offset: 0, loginPadrao: login },
            [c2.matricula]: { guarda, dataBase, offset: 2, loginPadrao: login },
            [c3.matricula]: { guarda, dataBase, offset: 4, loginPadrao: login },
          },
          matriculaElet1: c2.matricula,
          nomeElet1: displayColabName(c2),
          matriculaElet2: c1.matricula,
          nomeElet2: displayColabName(c1),
          auto: autoInput ? (vt ? vt.auto : autoInput) : (prev ? prev.auto || '' : ''),
          tipo: autoInput ? (vt ? vt.tipo : '') : (prev ? prev.tipo || '' : ''),
          viaturaOfs: autoInput ? (vt ? vt.viaturaOfs : '') : (prev ? prev.viaturaOfs || '' : ''),
          telefone: autoInput ? (vt ? vt.telefone : '') : (prev ? prev.telefone || '' : ''),
          kitMd: prev ? prev.kitMd || '' : '',
          infoGuarda: (prev && prev.infoGuarda) || '',
          horariosPorGuarda: hMap,
        };

        const finalIdx = db.duplasPadrao.findIndex((d) => d.id === targetId);
        if (finalIdx >= 0) db.duplasPadrao[finalIdx] = record;
        else db.duplasPadrao.push(record);

        if (Array.isArray(db.config.horariosLogin) && !db.config.horariosLogin.includes(login)) {
          db.config.horariosLogin.push(login);
        }

        const curDayKey = getDayKey(selectedDate, selectedGuarda);
        const curDaySaved = Boolean(db.escalasDiarias && db.escalasDiarias[curDayKey]);
        let syncedSavedDay = false;
        if (!isDirty) loadCurrentDay();
        if (curDaySaved && selectedGuarda === guarda) {
          const matchingNew = getMissingScheduledDuplaRows(selectedDate, selectedGuarda, currentRows).filter(
            (r) => newMats.has(r.matriculaElet1) || newMats.has(r.matriculaElet2)
          );
          if (matchingNew.length > 0 && insertRowsIntoCurrentSheet(matchingNew) > 0) {
            db.escalasDiarias[curDayKey].rows = currentRows.map((r) => ({ ...r, data: selectedDate, guarda: selectedGuarda }));
            db.escalasDiarias[curDayKey].salvoEm = new Date().toISOString();
            syncedSavedDay = true;
          }
        }

        resetRevezamentoForm();
        if (syncedSavedDay) persistDb(true, { dayKey: curDayKey });
        else schedulePersist();
        refreshDatalists();
        renderRevezamentoModalList();
        updateGuardaCountsAndBanner();
        renderApresentacaoTable();
        renderAvailableChips();
        renderColaboradoresTable();
        renderDuplasTable();
        showToast(prev ? 'Revezamento 3x atualizado!' : `Revezamento 3x (${guarda} ${login}) cadastrado!`);
      });
    }

    const modalRev = document.getElementById('modalRevezamento');
    if (modalRev) {
      modalRev.addEventListener('click', (e) => {
        const btnToggle = e.target.closest('[data-toggle-rev]');
        if (btnToggle) {
          const id = btnToggle.getAttribute('data-toggle-rev');
          toggleRevezamentoById(id);
          return;
        }
        const btnEdit = e.target.closest('[data-edit-rev]');
        if (btnEdit) {
          const id = btnEdit.getAttribute('data-edit-rev');
          const d = db.duplasPadrao.find((x) => x.id === id);
          if (d) {
            loadRevezamentoIntoForm(d);
            showToast('Revezamento carregado acima — altere o que precisar e clique em "Atualizar Revezamento".');
          }
          return;
        }
        const btnRem = e.target.closest('[data-remove-rev]');
        if (btnRem) {
          const id = btnRem.getAttribute('data-remove-rev');
          removeRevezamentoById(id);
        }
      });
    }

    const btnModal24h = document.getElementById('btnModal24h');
    if (btnModal24h) {
      btnModal24h.addEventListener('click', () => {
        document.getElementById('form24h').reset();
        document.getElementById('escala24hDataInicio').value = selectedDate;
        const defaultOffset = selectedGuarda === 'NOITE' ? 6 : selectedGuarda === 'TARDE' ? 12 : 0;
        populate24hOffsetSelect(defaultOffset);
        render24hPreview();
        render24hModalList();
        document.getElementById('modal24h').style.display = 'flex';
      });
    }

    const input24hData = document.getElementById('escala24hDataInicio');
    const sel24hOffset = document.getElementById('escala24hOffset');
    if (input24hData) input24hData.addEventListener('change', render24hPreview);
    if (sel24hOffset) sel24hOffset.addEventListener('change', render24hPreview);

    const form24h = document.getElementById('form24h');
    if (form24h) {
      form24h.addEventListener('submit', (e) => {
        e.preventDefault();
        const dataInicio = document.getElementById('escala24hDataInicio').value || selectedDate;
        const offset = Number(document.getElementById('escala24hOffset').value) || 0;

        const col1 = findColaborador(document.getElementById('escala24hElet1').value);
        if (!col1) {
          showToast('Selecione um Elet 1 válido da lista de colaboradores.');
          return;
        }

        const raw2 = document.getElementById('escala24hElet2').value.trim().toUpperCase();
        let mat2 = '';
        let nome2 = '';
        let col2 = null;
        if (raw2 === 'UMPLA') {
          mat2 = 'UMPLA';
        } else if (raw2) {
          col2 = findColaborador(raw2);
          if (!col2) {
            showToast('Elet 2 não encontrado na lista de colaboradores.');
            return;
          }
          mat2 = col2.matricula;
          nome2 = displayColabName(col2);
        }

        [col1, col2].filter(Boolean).forEach((c) => {
          c.guarda = 'MANHÃ';
          c.escalaDefinida = true;
          c.escala = { ...c.escala, tipo: '4X2_24H', dataBase: dataInicio, offset };
        });

        const existingDupla = db.duplasPadrao.find(
          (d) => d.matriculaElet1 === col1.matricula && (d.matriculaElet2 || '') === mat2
        );
        const autoInput = document.getElementById('escala24hAuto').value.trim().toUpperCase();
        const vt = autoInput ? findViaturaByAuto(autoInput) : null;

        upsertDuplaFromRow({
          guarda: 'AUTO',
          matriculaElet1: col1.matricula,
          nomeElet1: displayColabName(col1),
          matriculaElet2: mat2,
          nomeElet2: nome2,
          auto: autoInput ? (vt ? vt.auto : autoInput) : (existingDupla ? existingDupla.auto : ''),
          tipo: autoInput ? (vt ? vt.tipo : '') : (existingDupla ? existingDupla.tipo : ''),
          viaturaOfs: autoInput ? (vt ? vt.viaturaOfs : '') : (existingDupla ? existingDupla.viaturaOfs : ''),
          telefone: autoInput ? (vt ? vt.telefone : '') : (existingDupla ? existingDupla.telefone : ''),
          horarioLogin: '',
          horarioRefeicao: '',
          kitMd: existingDupla ? existingDupla.kitMd || '' : '',
          infoGuarda: existingDupla ? existingDupla.infoGuarda || '' : '',
        });

        // Ensure the saved dupla rotates across all 3 shifts (MANHÃ 07:00–16:00, NOITE 22:30–07:30, TARDE 14:00–23:00)
        const savedDupla = db.duplasPadrao.find(
          (d) => d.matriculaElet1 === col1.matricula && (d.matriculaElet2 || '') === mat2
        );
        if (savedDupla) {
          savedDupla.guarda = 'AUTO';
          const hMap = savedDupla.horariosPorGuarda || {};
          hMap['MANHÃ'] = { login: '07:00', refeicao: (hMap['MANHÃ'] && hMap['MANHÃ'].refeicao) || '12:00' };
          hMap['NOITE'] = {
            login: '22:30',
            refeicao: (hMap['NOITE'] && hMap['NOITE'].refeicao && hMap['NOITE'].refeicao !== '02:00') ? hMap['NOITE'].refeicao : '02:30',
          };
          hMap['TARDE'] = { login: '14:00', refeicao: (hMap['TARDE'] && hMap['TARDE'].refeicao) || '18:30' };
          savedDupla.horariosPorGuarda = hMap;
        }

        document.getElementById('escala24hElet1').value = '';
        document.getElementById('escala24hElet2').value = '';
        document.getElementById('escala24hAuto').value = '';

        const curDayKey = getDayKey(selectedDate, selectedGuarda);
        const curDaySaved = Boolean(db.escalasDiarias && db.escalasDiarias[curDayKey]);
        let syncedSavedDay = false;
        if (!isDirty) {
          loadCurrentDay();
        }
        if (curDaySaved) {
          const matchingNew = getMissingScheduledDuplaRows(selectedDate, selectedGuarda, currentRows).filter(
            (r) => r.matriculaElet1 === col1.matricula || (col2 && r.matriculaElet2 === col2.matricula)
          );
          if (matchingNew.length > 0 && insertRowsIntoCurrentSheet(matchingNew) > 0) {
            db.escalasDiarias[curDayKey].rows = currentRows.map((r) => ({ ...r, data: selectedDate, guarda: selectedGuarda }));
            db.escalasDiarias[curDayKey].salvoEm = new Date().toISOString();
            syncedSavedDay = true;
          }
        }

        if (syncedSavedDay) {
          persistDb(true, { dayKey: curDayKey });
        } else {
          schedulePersist();
        }
        refreshDatalists();
        render24hModalList();
        updateGuardaCountsAndBanner();
        renderApresentacaoTable();
        renderAvailableChips();
        renderColaboradoresTable();
        renderDuplasTable();
        const stepLbl = CYCLE_4X2_24H[offset % CYCLE_4X2_24H.length].short;
        showToast(`${displayColabName(col1)}${nome2 ? ` + ${nome2}` : ''} na Escala 24h a partir de ${formatDateBr(dataInicio)} (${stepLbl})!`);
      });
    }

    const modal24h = document.getElementById('modal24h');
    if (modal24h) {
      modal24h.addEventListener('click', (e) => {
        const btnEditDup = e.target.closest('[data-edit-24h-dupla]');
        if (btnEditDup) {
          const dupId = btnEditDup.getAttribute('data-edit-24h-dupla');
          const d = db.duplasPadrao.find((x) => x.id === dupId);
          if (d) {
            const c1 = db.colaboradores.find((c) => c.matricula === d.matriculaElet1);
            const c2 = d.matriculaElet2 && d.matriculaElet2 !== 'UMPLA'
              ? db.colaboradores.find((c) => c.matricula === d.matriculaElet2)
              : null;
            const ref = c1 || c2;
            const base = (ref && ref.escala && ref.escala.dataBase) || selectedDate;
            const off = (ref && ref.escala && Number(ref.escala.offset)) || 0;
            document.getElementById('escala24hDataInicio').value = base;
            populate24hOffsetSelect(off);
            document.getElementById('escala24hElet1').value = c1 ? `${displayColabName(c1)} (${c1.matricula})` : d.nomeElet1;
            document.getElementById('escala24hElet2').value =
              d.matriculaElet2 === 'UMPLA' ? 'UMPLA' : c2 ? `${displayColabName(c2)} (${c2.matricula})` : d.nomeElet2 || '';
            document.getElementById('escala24hAuto').value = d.auto || '';
            render24hPreview();
            const bodyEl = modal24h.querySelector('.modal-body');
            if (bodyEl) bodyEl.scrollTop = 0;
            document.getElementById('escala24hDataInicio').focus();
            showToast('Equipe carregada acima — altere a data ou turno e clique em "+ Salvar na Escala 24h".');
          }
          return;
        }

        const btnEditMat = e.target.closest('[data-edit-24h-mat]');
        if (btnEditMat) {
          const mat = btnEditMat.getAttribute('data-edit-24h-mat');
          const c = db.colaboradores.find((x) => x.matricula === mat);
          if (c) {
            const base = (c.escala && c.escala.dataBase) || selectedDate;
            const off = (c.escala && Number(c.escala.offset)) || 0;
            document.getElementById('escala24hDataInicio').value = base;
            populate24hOffsetSelect(off);
            document.getElementById('escala24hElet1').value = `${displayColabName(c)} (${c.matricula})`;
            document.getElementById('escala24hElet2').value = '';
            document.getElementById('escala24hAuto').value = '';
            render24hPreview();
            const bodyEl = modal24h.querySelector('.modal-body');
            if (bodyEl) bodyEl.scrollTop = 0;
            document.getElementById('escala24hDataInicio').focus();
            showToast('Colaborador carregado acima — altere a data ou turno e clique em "+ Salvar na Escala 24h".');
          }
          return;
        }

        const btnRemDup = e.target.closest('[data-remove-24h-dupla]');
        if (btnRemDup) {
          const dupId = btnRemDup.getAttribute('data-remove-24h-dupla');
          const idx = db.duplasPadrao.findIndex((d) => d.id === dupId);
          if (idx >= 0) {
            const d = db.duplasPadrao[idx];
            [d.matriculaElet1, d.matriculaElet2].forEach((m) => {
              const c = db.colaboradores.find((x) => x.matricula === m);
              if (c) c.escalaDefinida = false;
            });
            db.duplasPadrao.splice(idx, 1);
            schedulePersist();
            render24hModalList();
            if (!isDirty) loadCurrentDay();
            else {
              updateGuardaCountsAndBanner();
              renderApresentacaoTable();
              renderAvailableChips();
            }
            renderColaboradoresTable();
            renderDuplasTable();
            showToast('Equipe removida da Escala 24h.');
          }
          return;
        }

        const btnRemMat = e.target.closest('[data-remove-24h-mat]');
        if (btnRemMat) {
          const mat = btnRemMat.getAttribute('data-remove-24h-mat');
          const c = db.colaboradores.find((x) => x.matricula === mat);
          if (c) {
            c.escalaDefinida = false;
            schedulePersist();
            render24hModalList();
            if (!isDirty) loadCurrentDay();
            else {
              updateGuardaCountsAndBanner();
              renderApresentacaoTable();
              renderAvailableChips();
            }
            renderColaboradoresTable();
            renderDuplasTable();
            showToast(`${displayColabName(c)} removido da Escala 24h.`);
          }
        }
      });
    }

    const btnModalSegSex = document.getElementById('btnModalSegSex');
    if (btnModalSegSex) {
      btnModalSegSex.addEventListener('click', () => {
        document.getElementById('formSegSex').reset();
        document.getElementById('segSexTipo').value = selectedGuarda === 'TARDE' ? 'SEG_SEX_14' : 'SEG_SEX_07';
        renderSegSexModalLists();
        document.getElementById('modalSegSex').style.display = 'flex';
      });
    }

    const formSegSex = document.getElementById('formSegSex');
    if (formSegSex) {
      formSegSex.addEventListener('submit', (e) => {
        e.preventDefault();
        const tipo = document.getElementById('segSexTipo').value;
        const is14 = tipo === 'SEG_SEX_14';
        const guardaAlvo = is14 ? 'TARDE' : 'MANHÃ';
        const loginAlvo = is14 ? '14:00' : '07:00';
        const refAlvo = is14 ? '18:30' : '12:00';

        const col1 = findColaborador(document.getElementById('segSexElet1').value);
        if (!col1) {
          showToast('Selecione um Elet 1 válido da lista de colaboradores.');
          return;
        }

        const raw2 = document.getElementById('segSexElet2').value.trim().toUpperCase();
        let mat2 = '';
        let nome2 = '';
        let col2 = null;
        if (raw2 === 'UMPLA') {
          mat2 = 'UMPLA';
        } else if (raw2) {
          col2 = findColaborador(raw2);
          if (!col2) {
            showToast('Elet 2 não encontrado na lista de colaboradores.');
            return;
          }
          mat2 = col2.matricula;
          nome2 = displayColabName(col2);
        }

        [col1, col2].filter(Boolean).forEach((c) => {
          c.guarda = guardaAlvo;
          c.escalaDefinida = true;
          c.escala = { ...c.escala, tipo, diasSemana: [1, 2, 3, 4, 5] };
        });

        const autoInput = document.getElementById('segSexAuto').value.trim().toUpperCase();
        const vt = findViaturaByAuto(autoInput);
        upsertDuplaFromRow({
          guarda: guardaAlvo,
          matriculaElet1: col1.matricula,
          nomeElet1: displayColabName(col1),
          matriculaElet2: mat2,
          nomeElet2: nome2,
          auto: vt ? vt.auto : autoInput,
          tipo: vt ? vt.tipo : '',
          viaturaOfs: vt ? vt.viaturaOfs : '',
          telefone: vt ? vt.telefone : '',
          horarioLogin: loginAlvo,
          horarioRefeicao: refAlvo,
          kitMd: '',
          infoGuarda: '',
        });

        document.getElementById('segSexElet1').value = '';
        document.getElementById('segSexElet2').value = '';
        document.getElementById('segSexAuto').value = '';

        const curDayKey = getDayKey(selectedDate, selectedGuarda);
        const curDaySaved = Boolean(db.escalasDiarias && db.escalasDiarias[curDayKey]);
        let syncedSavedDay = false;
        if (!isDirty) {
          loadCurrentDay();
        }
        if (curDaySaved) {
          const matchingNew = getMissingScheduledDuplaRows(selectedDate, selectedGuarda, currentRows).filter(
            (r) => r.matriculaElet1 === col1.matricula || (col2 && r.matriculaElet2 === col2.matricula)
          );
          if (matchingNew.length > 0 && insertRowsIntoCurrentSheet(matchingNew) > 0) {
            db.escalasDiarias[curDayKey].rows = currentRows.map((r) => ({ ...r, data: selectedDate, guarda: selectedGuarda }));
            db.escalasDiarias[curDayKey].salvoEm = new Date().toISOString();
            syncedSavedDay = true;
          }
        }

        if (syncedSavedDay) {
          persistDb(true, { dayKey: curDayKey });
        } else {
          schedulePersist();
        }
        refreshDatalists();
        renderSegSexModalLists();
        updateGuardaCountsAndBanner();
        renderApresentacaoTable();
        renderAvailableChips();
        renderColaboradoresTable();
        renderDuplasTable();
        showToast(`${displayColabName(col1)}${nome2 ? ` + ${nome2}` : ''} cadastrado(s) em Seg a Sex (${is14 ? '14:00–23:00' : '07:00–16:00'})!`);
      });
    }

    const modalSegSex = document.getElementById('modalSegSex');
    if (modalSegSex) {
      modalSegSex.addEventListener('click', (e) => {
        const btnDup = e.target.closest('[data-remove-segsex-dupla]');
        if (btnDup) {
          const idx = db.duplasPadrao.findIndex((d) => d.id === btnDup.dataset.removeSegsexDupla);
          if (idx >= 0) {
            const d = db.duplasPadrao[idx];
            [d.matriculaElet1, d.matriculaElet2].forEach((m) => {
              const c = db.colaboradores.find((x) => x.matricula === m);
              if (c) c.escalaDefinida = false;
            });
            db.duplasPadrao.splice(idx, 1);
            schedulePersist();
            renderSegSexModalLists();
            loadCurrentDay();
            renderColaboradoresTable();
            renderDuplasTable();
            showToast('Removido da escala Seg–Sex.');
          }
          return;
        }
        const btnMat = e.target.closest('[data-remove-segsex-mat]');
        if (btnMat) {
          const c = db.colaboradores.find((x) => x.matricula === btnMat.dataset.removeSegsexMat);
          if (c) {
            c.escalaDefinida = false;
            schedulePersist();
            renderSegSexModalLists();
            loadCurrentDay();
            renderColaboradoresTable();
            renderDuplasTable();
            showToast(`${displayColabName(c)} removido da escala Seg–Sex.`);
          }
        }
      });
    }
    const quickTorEl = document.getElementById('quickGestorTor');
    if (quickTorEl) {
      quickTorEl.addEventListener('change', (e) => {
        const chosen = e.target.value;
        if (!chosen) return;
        currentRows.forEach((r) => {
          r.gestorTor = chosen;
        });
        markDirty();
        renderApresentacaoTable();
        showToast(`Gestor TOR definido como ${chosen} em todas as linhas.`);
      });
    }
    document.getElementById('quickGestorCampo').addEventListener('change', (e) => {
      const chosen = e.target.value;
      if (!chosen) return;
      currentRows.forEach((r) => {
        r.gestorCampo = chosen;
      });
      markDirty();
      renderApresentacaoTable();
      showToast(`Gestor Campo definido como ${chosen} em todas as linhas.`);
    });
    document.getElementById('quickGestorApoio').addEventListener('change', (e) => {
      const chosen = e.target.value;
      if (!chosen) return;
      currentRows.forEach((r) => {
        r.gestorApoio = chosen;
      });
      markDirty();
      renderApresentacaoTable();
      showToast(`Gestor Apoio definido como ${chosen} em todas as linhas.`);
    });
    document.getElementById('btnSaveDay').addEventListener('click', saveCurrentDay);
    document.getElementById('btnExportXlsx').addEventListener('click', exportCurrentDayXlsx);

    let lastWhatsAppCanvas = null;
    const btnPrintWhatsApp = document.getElementById('btnPrintWhatsApp');
    if (btnPrintWhatsApp) {
      btnPrintWhatsApp.addEventListener('click', () => {
        if (!window.TurmasWhatsAppPrint) {
          showToast('Módulo de print ainda carregando. Recarregue a página.');
          return;
        }
        const filledRows = currentRows.filter(isRowFilled);
        const rowsToPrint = filledRows.length > 0 ? filledRows : currentRows.slice(0, 5);
        lastWhatsAppCanvas = window.TurmasWhatsAppPrint.renderScheduleCanvas({
          dateIso: selectedDate,
          guarda: selectedGuarda,
          rows: rowsToPrint,
        });
        const imgEl = document.getElementById('whatsappPreviewImg');
        if (imgEl) imgEl.src = lastWhatsAppCanvas.toDataURL('image/png');
        document.getElementById('modalWhatsAppPrint').style.display = 'flex';
      });
    }

    const btnCopyWhatsAppImg = document.getElementById('btnCopyWhatsAppImg');
    if (btnCopyWhatsAppImg) {
      btnCopyWhatsAppImg.addEventListener('click', async () => {
        if (!lastWhatsAppCanvas) return;
        try {
          if (!navigator.clipboard || !window.ClipboardItem) {
            throw new Error('ClipboardItem indisponível');
          }
          const blob = await new Promise((resolve) => lastWhatsAppCanvas.toBlob(resolve, 'image/png'));
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          showToast('✅ Imagem copiada! Agora abra o WhatsApp e aperte Ctrl + V para enviar.');
        } catch (err) {
          console.error('Erro ao copiar imagem:', err);
          showToast('Seu navegador não permitiu copiar imagem direto — clique em "Baixar Imagem (.png)" e arraste para o WhatsApp.');
        }
      });
    }

    const btnDownloadWhatsAppImg = document.getElementById('btnDownloadWhatsAppImg');
    if (btnDownloadWhatsAppImg) {
      btnDownloadWhatsAppImg.addEventListener('click', () => {
        if (!lastWhatsAppCanvas) return;
        const safeGuarda = selectedGuarda.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const a = document.createElement('a');
        a.href = lastWhatsAppCanvas.toDataURL('image/png');
        a.download = `Apresentacao_${selectedDate}_${safeGuarda}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast('Imagem PNG baixada! Agora é só enviar no grupo do WhatsApp.');
      });
    }

    const btnCopyWhatsAppText = document.getElementById('btnCopyWhatsAppText');
    if (btnCopyWhatsAppText) {
      btnCopyWhatsAppText.addEventListener('click', async () => {
        if (!window.TurmasWhatsAppPrint) return;
        const filledRows = currentRows.filter(isRowFilled);
        const text = window.TurmasWhatsAppPrint.buildWhatsAppText({
          dateIso: selectedDate,
          guarda: selectedGuarda,
          rows: filledRows,
        });
        try {
          await navigator.clipboard.writeText(text);
          showToast('✅ Texto formatado copiado! Cole no WhatsApp com Ctrl + V.');
        } catch (err) {
          console.error(err);
          showToast('Não foi possível copiar o texto automaticamente.');
        }
      });
    }
    document.getElementById('btnAddRow').addEventListener('click', () => {
      currentRows.push(createEmptyRow(selectedDate, selectedGuarda));
      markDirty();
      renderApresentacaoTable();
    });
    document.getElementById('btnClearDay').addEventListener('click', () => {
      if (!confirm('Limpar todas as linhas da tela para esta data e guarda?')) return;
      const emptyCount = (db.config && db.config.linhasVaziasPadrao) || 13;
      currentRows = Array.from({ length: emptyCount }, () => createEmptyRow(selectedDate, selectedGuarda));
      markDirty();
      renderApresentacaoTable();
      renderAvailableChips();
    });

    const sheetBody = document.getElementById('apresentacaoBody');
    sheetBody.addEventListener('input', (e) => {
      const tr = e.target.closest('tr[data-row]');
      if (!tr || !e.target.dataset.field) return;
      handleSheetCellChange(Number(tr.dataset.row), e.target.dataset.field, e.target.value, false);
    });

    sheetBody.addEventListener('change', (e) => {
      const tr = e.target.closest('tr[data-row]');
      if (!tr || !e.target.dataset.field) return;
      handleSheetCellChange(Number(tr.dataset.row), e.target.dataset.field, e.target.value, true);
    });

    sheetBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const tr = btn.closest('tr[data-row]');
      const idx = Number(tr.dataset.row);
      const action = btn.dataset.action;

      if (action === 'deleteRow') {
        currentRows.splice(idx, 1);
        if (currentRows.length === 0) currentRows.push(createEmptyRow(selectedDate, selectedGuarda));
        markDirty();
        renderApresentacaoTable();
        renderAvailableChips();
      } else if (action === 'saveDuplaRow') {
        const row = currentRows[idx];
        if (!row.matriculaElet1) {
          showToast('Preencha ao menos o Elet 1 antes de salvar a dupla.');
          return;
        }
        upsertDuplaFromRow(row);
        schedulePersist();
        refreshDatalists();
        renderApresentacaoTable();
        renderDuplasTable();
        showToast(`Dupla de ${row.nomeElet1} salva no rodízio automático!`);
      }
    });

    document.getElementById('availableChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-assign-mat]');
      if (!chip) return;
      assignAvailableColaborador(chip.dataset.assignMat);
    });
    document.getElementById('availSearch').addEventListener('input', renderAvailableChips);

    // Tab 2 filters & batch
    document.getElementById('colabSearch').addEventListener('input', renderColaboradoresTable);
    document.getElementById('colabFilterEscala').addEventListener('change', renderColaboradoresTable);
    document.getElementById('colabFilterStatus').addEventListener('change', renderColaboradoresTable);
    document.getElementById('batchPreset').addEventListener('change', updateBatchControls);
    document.getElementById('btnApplyBatch').addEventListener('click', applyBatchSchedule);

    document.getElementById('btnSelectFiltered').addEventListener('click', () => {
      getFilteredColaboradores().forEach((c) => selectedColabMats.add(c.matricula));
      renderColaboradoresTable();
    });
    document.getElementById('btnClearSelection').addEventListener('click', () => {
      selectedColabMats.clear();
      document.getElementById('chkAllColab').checked = false;
      renderColaboradoresTable();
    });
    document.getElementById('chkAllColab').addEventListener('change', (e) => {
      const filtered = getFilteredColaboradores();
      if (e.target.checked) filtered.forEach((c) => selectedColabMats.add(c.matricula));
      else filtered.forEach((c) => selectedColabMats.delete(c.matricula));
      renderColaboradoresTable();
    });

    const colabBody = document.getElementById('colabBody');
    colabBody.addEventListener('click', (e) => {
      const dayBtn = e.target.closest('button[data-dow]');
      if (!dayBtn) return;
      const tr = dayBtn.closest('tr[data-mat]');
      const col = db.colaboradores.find((c) => c.matricula === tr.dataset.mat);
      if (!col) return;
      const dow = Number(dayBtn.dataset.dow);
      if (!col.escala) col.escala = { tipo: 'SEMANAL', diasSemana: [] };
      const set = new Set(col.escala.diasSemana || []);
      if (set.has(dow)) set.delete(dow);
      else set.add(dow);
      col.escala.diasSemana = Array.from(set).sort((a, b) => a - b);
      schedulePersist();
      renderColaboradoresTable();
      renderAvailableChips();
      renderApresentacaoTable();
      renderDuplasTable();
    });

    colabBody.addEventListener('change', (e) => {
      if (e.target.classList.contains('chk-colab')) {
        if (e.target.checked) selectedColabMats.add(e.target.value);
        else selectedColabMats.delete(e.target.value);
        document.getElementById('batchSelectedCount').textContent = selectedColabMats.size;
        return;
      }

      const tr = e.target.closest('tr[data-mat]');
      if (!tr || !e.target.dataset.cfield) return;
      const col = db.colaboradores.find((c) => c.matricula === tr.dataset.mat);
      if (!col) return;
      const field = e.target.dataset.cfield;

      if (field === 'apelido') {
        col.apelido = e.target.value.trim().toUpperCase();
        refreshDatalists();
      } else if (field === 'guarda') {
        col.guarda = e.target.value;
      } else if (field === 'status') {
        col.status = e.target.value;
      } else if (field === 'feriasInicio') {
        col.feriasInicio = e.target.value;
      } else if (field === 'feriasFim') {
        col.feriasFim = e.target.value;
      } else if (field === 'escalaTipo') {
        if (!col.escala) col.escala = { tipo: '4X2_MT', dataBase: selectedDate, offset: 0, diasSemana: [1, 2, 3, 4, 5], diasTrabalho: 4, diasFolga: 2 };
        col.escala.tipo = e.target.value;
        col.escala.offset = 0;
        if (!col.escala.dataBase) col.escala.dataBase = selectedDate;
        col.escalaDefinida = true;
      } else if (field === 'offset') {
        col.escala.offset = Number(e.target.value) || 0;
        col.escalaDefinida = true;
      } else if (field === 'diasTrabalho') {
        col.escala.diasTrabalho = Math.max(1, Number(e.target.value) || 4);
        col.escalaDefinida = true;
      } else if (field === 'diasFolga') {
        col.escala.diasFolga = Math.max(0, Number(e.target.value) || 2);
        col.escalaDefinida = true;
      } else if (field === 'dataBase') {
        col.escala.dataBase = e.target.value;
        col.escalaDefinida = true;
      }

      schedulePersist();
      renderColaboradoresTable();
      renderAvailableChips();
      renderApresentacaoTable();
      renderDuplasTable();
    });

    // Modal Novo Colaborador
    document.getElementById('btnNewColab').addEventListener('click', () => {
      document.getElementById('formNewColab').reset();
      document.getElementById('modalColab').style.display = 'flex';
    });

    document.getElementById('formNewColab').addEventListener('submit', (e) => {
      e.preventDefault();
      const mat = document.getElementById('newColabMat').value.trim();
      const nome = document.getElementById('newColabNome').value.trim().toUpperCase();
      const apelido = document.getElementById('newColabApelido').value.trim().toUpperCase();
      const escalaTipo = document.getElementById('newColabEscalaTipo').value;

      if (db.colaboradores.some((c) => c.matricula === mat)) {
        showToast('Já existe um colaborador com essa matrícula.');
        return;
      }

      db.colaboradores.push({
        matricula: mat,
        nome,
        apelido,
        guarda: 'MANHÃ',
        ativo: true,
        status: 'ATIVO',
        feriasInicio: '',
        feriasFim: '',
        escala: { tipo: escalaTipo, dataBase: selectedDate, offset: 0, diasSemana: [1, 2, 3, 4, 5], diasTrabalho: 4, diasFolga: 2 },
      });
      db.colaboradores.sort((a, b) => a.nome.localeCompare(b.nome));
      document.getElementById('modalColab').style.display = 'none';
      schedulePersist();
      refreshDatalists();
      renderColaboradoresTable();
      renderAvailableChips();
      showToast(`Colaborador ${nome} cadastrado!`);
    });

    // Tab 3: Duplas
    document.getElementById('btnNewDupla').addEventListener('click', () => openDuplaModal(null));

    document.getElementById('shiftInfoBanner').addEventListener('click', (e) => {
      const btnInclude = e.target.closest('[data-include-missing]');
      if (btnInclude) {
        const missing = getMissingScheduledDuplaRows(selectedDate, selectedGuarda, currentRows);
        const added = insertRowsIntoCurrentSheet(missing);
        if (added > 0) {
          markDirty();
          updateGuardaCountsAndBanner();
          renderApresentacaoTable();
          renderAvailableChips();
          showToast(`${added} equipe(s) incluída(s) na tabela! Clique em "Salvar Escala" para confirmar.`);
        }
        return;
      }
      const btnGuarda = e.target.closest('[data-jump-guarda]');
      if (btnGuarda) {
        selectedGuarda = btnGuarda.dataset.jumpGuarda;
        loadCurrentDay();
        return;
      }
      const btnTab = e.target.closest('[data-jump-tab]');
      if (btnTab) {
        const target = document.querySelector(`.tab-btn[data-tab="${btnTab.dataset.jumpTab}"]`);
        if (target) target.click();
      }
    });

    document.getElementById('duplasBody').addEventListener('change', (e) => {
      if (!e.target.hasAttribute('data-dupla-shift') || !e.target.value) return;
      const tr = e.target.closest('tr[data-dupla-id]');
      const dupla = db.duplasPadrao.find((d) => d.id === tr.dataset.duplaId);
      if (!dupla) return;
      const [tipo, offStr] = e.target.value.split('|');
      const offset = Number(offStr) || 0;
      const mats = [dupla.matriculaElet1];
      if (dupla.matriculaElet2 && dupla.matriculaElet2 !== 'UMPLA') mats.push(dupla.matriculaElet2);

      mats.forEach((m) => {
        const col = db.colaboradores.find((c) => c.matricula === m);
        if (!col) return;
        col.escalaDefinida = true;
        if (tipo === 'SEG_SEX_07') {
          col.guarda = 'MANHÃ';
          col.escala = { ...col.escala, tipo: 'SEG_SEX_07', diasSemana: [1, 2, 3, 4, 5] };
        } else if (tipo === 'SEG_SEX_14') {
          col.guarda = 'TARDE';
          col.escala = { ...col.escala, tipo: 'SEG_SEX_14', diasSemana: [1, 2, 3, 4, 5] };
        } else {
          col.escala = { ...col.escala, tipo, dataBase: selectedDate, offset };
        }
      });

      schedulePersist();
      updateGuardaCountsAndBanner();
      renderDuplasTable();
      renderColaboradoresTable();
      renderApresentacaoTable();
      renderAvailableChips();
      showToast(`Escala da dupla atualizada a partir de ${formatDateBr(selectedDate)}!`);
    });

    document.getElementById('duplasBody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dupla-action]');
      if (!btn) return;
      const tr = btn.closest('tr[data-dupla-id]');
      const id = tr.dataset.duplaId;
      const idx = db.duplasPadrao.findIndex((d) => d.id === id);
      if (idx < 0) return;

      const targetDupla = db.duplasPadrao[idx];
      const isRev = Array.isArray(targetDupla.membros) && targetDupla.membros.length >= 3;
      if (btn.dataset.duplaAction === 'toggle-rev' && isRev) {
        toggleRevezamentoById(targetDupla.id);
      } else if (btn.dataset.duplaAction === 'edit') {
        if (isRev) openRevezamentoModal(targetDupla);
        else openDuplaModal(targetDupla);
      } else if (btn.dataset.duplaAction === 'delete') {
        if (isRev) {
          removeRevezamentoById(targetDupla.id);
          return;
        }
        if (!confirm('Remover esta dupla padrão?')) return;
        db.duplasPadrao.splice(idx, 1);
        schedulePersist();
        renderDuplasTable();
        renderApresentacaoTable();
        showToast('Dupla removida.');
      }
    });

    document.getElementById('duplaElet1Nome').addEventListener('change', (e) => {
      const col = findColaborador(e.target.value);
      document.getElementById('duplaElet1MatHint').textContent = col ? `Matrícula: ${col.matricula}` : 'Colaborador não encontrado na lista';
    });
    document.getElementById('duplaElet2Nome').addEventListener('change', (e) => {
      const v = e.target.value.trim().toUpperCase();
      if (v === 'UMPLA') {
        document.getElementById('duplaElet2MatHint').textContent = 'Turma individual (UMPLA)';
      } else if (!v) {
        document.getElementById('duplaElet2MatHint').textContent = '';
      } else {
        const col = findColaborador(v);
        document.getElementById('duplaElet2MatHint').textContent = col ? `Matrícula: ${col.matricula}` : 'Colaborador não encontrado na lista';
      }
    });
    document.getElementById('duplaAuto').addEventListener('change', (e) => {
      const vt = findViaturaByAuto(e.target.value);
      if (vt) {
        document.getElementById('duplaTipo').value = vt.tipo;
        document.getElementById('duplaViaturaOfs').value = vt.viaturaOfs;
        document.getElementById('duplaTelefone').value = vt.telefone;
      }
    });

    document.getElementById('formDupla').addEventListener('submit', (e) => {
      e.preventDefault();
      const col1 = findColaborador(document.getElementById('duplaElet1Nome').value);
      if (!col1) {
        showToast('Selecione um Elet 1 válido da lista de colaboradores.');
        return;
      }

      const raw2 = document.getElementById('duplaElet2Nome').value.trim().toUpperCase();
      let mat2 = '';
      let nome2 = '';
      if (raw2 === 'UMPLA') {
        mat2 = 'UMPLA';
        nome2 = '';
      } else if (raw2) {
        const col2 = findColaborador(raw2);
        if (!col2) {
          showToast('Elet 2 não encontrado na lista de colaboradores.');
          return;
        }
        mat2 = col2.matricula;
        nome2 = displayColabName(col2);
      }

      const id = document.getElementById('duplaId').value || `dup-${Date.now()}`;
      const record = {
        id,
        guarda: document.getElementById('duplaGuarda').value || 'AUTO',
        matriculaElet1: col1.matricula,
        nomeElet1: displayColabName(col1),
        matriculaElet2: mat2,
        nomeElet2: nome2,
        auto: document.getElementById('duplaAuto').value.trim().toUpperCase(),
        tipo: document.getElementById('duplaTipo').value.trim().toUpperCase(),
        viaturaOfs: document.getElementById('duplaViaturaOfs').value.trim().toUpperCase(),
        telefone: document.getElementById('duplaTelefone').value.trim(),
        kitMd: document.getElementById('duplaKitMd').value.trim().toUpperCase(),
        infoGuarda: document.getElementById('duplaInfo').value.trim().toUpperCase(),
        horariosPorGuarda: {
          'MANHÃ': {
            login: document.getElementById('duplaLoginM').value.trim() || '06:00',
            refeicao: document.getElementById('duplaRefM').value.trim() || '12:00',
          },
          'TARDE': {
            login: document.getElementById('duplaLoginT').value.trim() || '14:00',
            refeicao: document.getElementById('duplaRefT').value.trim() || '18:30',
          },
          'NOITE': getDefaultHorarios('NOITE'),
        },
      };

      const existingIdx = db.duplasPadrao.findIndex((d) => d.id === id);
      if (existingIdx >= 0) db.duplasPadrao[existingIdx] = record;
      else db.duplasPadrao.push(record);

      document.getElementById('modalDupla').style.display = 'none';
      schedulePersist();
      renderDuplasTable();
      renderApresentacaoTable();
      showToast('Dupla padrão salva!');
    });

    // Tab 4: Viaturas & Config
    const gcBodyEl = document.getElementById('gestoresCampoEscalaBody');
    if (gcBodyEl) {
      gcBodyEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-reset-gcampo]');
        if (!btn) return;
        const nome = btn.dataset.resetGcampo;
        if (db.config.gestoresCampoEscala && db.config.gestoresCampoEscala[nome]) {
          delete db.config.gestoresCampoEscala[nome];
        }
        schedulePersist();
        refreshDatalists();
        renderViaturasAndConfig();
        showToast(`Escala do Gestor Campo ${nome} zerada — pronta para novo 1º dia.`);
      });
    }

    const gaBodyEl = document.getElementById('gestoresApoioEscalaBody');
    if (gaBodyEl) {
      gaBodyEl.addEventListener('change', (e) => {
        const field = e.target.dataset.gafield;
        if (!field) return;
        const tr = e.target.closest('tr[data-gapoio]');
        if (!tr) return;
        const nome = tr.dataset.gapoio;
        if (!db.config.gestoresApoioEscala) db.config.gestoresApoioEscala = {};
        const prev = db.config.gestoresApoioEscala[nome] || {
          definida: true,
          ciclo: '4X2_MT',
          dataBase: selectedDate,
          offset: 0,
        };
        const next = { ...prev, definida: true };
        if (field === 'ciclo') {
          next.ciclo = e.target.value;
          next.offset = 0;
        } else if (field === 'dataBase') {
          next.dataBase = e.target.value || selectedDate;
        } else if (field === 'offset') {
          next.offset = Number(e.target.value) || 0;
        }
        db.config.gestoresApoioEscala[nome] = next;
        schedulePersist();
        refreshDatalists();
        if (!isDirty) loadCurrentDay();
        renderViaturasAndConfig();
        showToast(`Escala 4x2 do Gestor Apoio ${nome} atualizada!`);
      });

      gaBodyEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-reset-gapoio]');
        if (!btn) return;
        const nome = btn.dataset.resetGapoio;
        if (db.config.gestoresApoioEscala && db.config.gestoresApoioEscala[nome]) {
          delete db.config.gestoresApoioEscala[nome];
        }
        schedulePersist();
        refreshDatalists();
        if (!isDirty) loadCurrentDay();
        renderViaturasAndConfig();
        showToast(`Escala do Gestor Apoio ${nome} zerada — pronta para novo 1º dia.`);
      });
    }

    document.getElementById('btnAddViatura').addEventListener('click', () => {
      db.viaturas.push({ id: `vt-${Date.now()}`, auto: '', tipo: 'CESTO', viaturaOfs: '', telefone: '' });
      renderViaturasAndConfig();
      schedulePersist();
    });

    document.getElementById('viaturasBody').addEventListener('change', (e) => {
      const tr = e.target.closest('tr[data-vidx]');
      if (!tr || !e.target.dataset.vfield) return;
      const vt = db.viaturas[Number(tr.dataset.vidx)];
      vt[e.target.dataset.vfield] = e.target.value.trim().toUpperCase();
      schedulePersist();
      refreshDatalists();
      renderViaturasAndConfig();
    });

    document.getElementById('viaturasBody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vaction="delete"]');
      if (!btn) return;
      const idx = Number(btn.closest('tr[data-vidx]').dataset.vidx);
      db.viaturas.splice(idx, 1);
      schedulePersist();
      refreshDatalists();
      renderViaturasAndConfig();
    });

    document.getElementById('btnSaveConfig').addEventListener('click', async () => {
      document.querySelectorAll('.gestor-group[data-cfg-guarda]').forEach((grp) => {
        const gName = grp.dataset.cfgGuarda;
        db.config.gestoresPorGuarda[gName] = {
          gestorTor: grp.querySelector('[data-gfield="gestorTor"]').value.trim().toUpperCase(),
          gestorCampo: grp.querySelector('[data-gfield="gestorCampo"]').value.trim().toUpperCase(),
          gestorApoio: grp.querySelector('[data-gfield="gestorApoio"]').value.trim().toUpperCase(),
        };
        const prevH = getDefaultHorarios(gName);
        db.config.horariosPadraoPorGuarda[gName] = {
          ...prevH,
          login: grp.querySelector('[data-gfield="login"]').value.trim() || prevH.login,
          refeicao: grp.querySelector('[data-gfield="refeicao"]').value.trim() || prevH.refeicao,
        };
      });
      db.config.linhasVaziasPadrao = Math.max(1, Math.min(50, Number(document.getElementById('cfgLinhasVazias').value) || 13));
      const emailEl = document.getElementById('cfgEmailTrocas');
      if (emailEl) db.config.emailTrocas = emailEl.value.trim();
      await persistDb(false);
    });

    const btnTestEmailTrocas = document.getElementById('btnTestEmailTrocas');
    if (btnTestEmailTrocas) {
      btnTestEmailTrocas.addEventListener('click', async () => {
        const emailEl = document.getElementById('cfgEmailTrocas');
        const email = emailEl ? emailEl.value.trim() : '';
        if (!email || !email.includes('@')) {
          showToast('Digite um e-mail válido antes de testar.');
          return;
        }
        db.config.emailTrocas = email;
        await persistDb(true);
        btnTestEmailTrocas.disabled = true;
        btnTestEmailTrocas.textContent = 'Enviando...';
        try {
          const resp = await fetch(`https://formsubmit.co/ajax/${email}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: 'Teste / Ativacao - Controle de Turmas',
              _template: 'table',
              _captcha: 'false',
              Mensagem: 'Teste de recebimento de solicitacoes de troca do Portal do Colaborador.',
              Data: formatDateBr(getLocalTodayIso()),
            }),
          });
          const json = await resp.json().catch(() => ({}));
          if (resp.ok && (json.success === 'true' || json.success === true)) {
            alert(`✅ E-mail de teste enviado para ${email}!\n\nVerifique sua caixa de entrada (ou Spam).`);
          } else {
            alert(
              `📧 Retorno do FormSubmit para ${email}:\n\n${json.message || 'HTTP ' + resp.status}\n\nSe for a 1ª vez, abra seu Gmail (confira também Spam / Promoções) e clique no botão "Activate Form" do e-mail enviado pelo FormSubmit!`
            );
          }
        } catch (err) {
          alert('Erro de conexão ao testar e-mail: ' + (err && err.message ? err.message : err));
        } finally {
          btnTestEmailTrocas.disabled = false;
          btnTestEmailTrocas.textContent = '📧 Ativar / Testar E-mail';
        }
      });
    }

    const btnRefreshTrocas = document.getElementById('btnRefreshTrocas');
    if (btnRefreshTrocas) {
      btnRefreshTrocas.addEventListener('click', loadAndRenderTrocasRecebidas);
    }

    const listTrocasEl = document.getElementById('listTrocasRecebidas');
    if (listTrocasEl) {
      listTrocasEl.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-del-troca]');
        if (!btn) return;
        const id = btn.getAttribute('data-del-troca');
        if (!confirm('Remover esta solicitação de troca?')) return;
        try {
          const fs = window.firebase.apps[0].firestore();
          const docRef = fs.collection('controle_turmas').doc('solicitacoes_troca');
          const snap = await docRef.get();
          const prev = snap.exists && Array.isArray(snap.data().itens) ? snap.data().itens : [];
          await docRef.set({ atualizadoEm: new Date().toISOString(), itens: prev.filter((x) => x.id !== id) });
          loadAndRenderTrocasRecebidas();
          showToast('Solicitação removida.');
        } catch (err) {
          console.error(err);
          showToast('Erro ao remover solicitação.');
        }
      });
    }

    const btnLinkLocalFile = document.getElementById('btnLinkLocalFile');
    if (btnLinkLocalFile) {
      btnLinkLocalFile.addEventListener('click', async () => {
        if (!window.showSaveFilePicker) {
          showToast('Seu navegador não suporta vínculo direto — use Baixar/Restaurar Backup (JSON).');
          return;
        }
        try {
          linkedFileHandle = await window.showSaveFilePicker({
            suggestedName: 'controle_turmas_dados.json',
            types: [{ description: 'Arquivo de Dados JSON', accept: { 'application/json': ['.json'] } }],
          });
          await persistDb(false);
          showToast(`Vinculado a ${linkedFileHandle.name}! Todas as alterações agora salvam nele também.`);
        } catch (err) {
          if (err && err.name !== 'AbortError') {
            showToast('Não foi possível vincular o arquivo.');
          }
        }
      });
    }

    const btnResetInitial = document.getElementById('btnResetInitial');
    if (btnResetInitial) {
      btnResetInitial.addEventListener('click', async () => {
        if (!confirm('Restaurar os dados iniciais padrão? As alterações feitas só neste navegador serão substituídas.')) return;
        db = ensureDbSchema(cloneInitialDb());
        await persistDb(false, { syncAllDays: true });
        refreshDatalists();
        loadCurrentDay();
        renderAllTabs();
      });
    }

    document.getElementById('btnDownloadBackup').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_controle_turmas_${getLocalTodayIso()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Backup baixado!');
    });

    document.getElementById('inputRestoreBackup').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = ensureDbSchema(JSON.parse(text));
        if (!Array.isArray(parsed.colaboradores)) throw new Error('Arquivo inválido');
        if (!confirm('Restaurar este backup substituirá todos os dados atuais. Continuar?')) return;
        db = parsed;
        await persistDb(false, { syncAllDays: true });
        refreshDatalists();
        loadCurrentDay();
        renderAllTabs();
      } catch (err) {
        showToast('Erro: arquivo de backup inválido.');
      } finally {
        e.target.value = '';
      }
    });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).style.display = 'none';
      });
    });
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.style.display = 'none';
      });
    });
  }

  initEvents();
  loadDb();
})();

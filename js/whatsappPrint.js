'use strict';

(function (global) {
  function formatDateBr(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function wrapLines(ctx, text, maxWidth) {
    const str = String(text == null ? '' : text).trim();
    if (!str) return [''];
    if (ctx.measureText(str).width <= maxWidth) return [str];

    const words = str.split(/\s+/);
    const lines = [];
    let current = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        // If a single token is wider than maxWidth, break cleanly
        if (ctx.measureText(word).width > maxWidth) {
          let part = '';
          for (let c = 0; c < word.length; c++) {
            const next = part + word[c];
            if (ctx.measureText(next).width > maxWidth && part) {
              lines.push(part);
              part = word[c];
            } else {
              part = next;
            }
          }
          current = part;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [''];
  }

  function renderScheduleCanvas({ dateIso, guarda, rows }) {
    const columns = [
      { key: 'data', label: ['Data'], align: 'center', minW: 78, maxW: 86 },
      { key: 'guarda', label: ['Guarda'], align: 'center', minW: 62, maxW: 72 },
      { key: 'gestorTor', label: ['Gestor', 'TOR'], align: 'center', minW: 84, maxW: 135 },
      { key: 'gestorCampo', label: ['Gestor', 'Campo'], align: 'center', minW: 105, maxW: 165 },
      { key: 'gestorApoio', label: ['Gestor', 'Apoio'], align: 'center', minW: 66, maxW: 100 },
      { key: 'matriculaElet1', label: ['Matrícula', 'Elet 1'], align: 'center', minW: 72, maxW: 82 },
      { key: 'nomeElet1', label: ['Nome Elet 1'], align: 'left', blue: true, minW: 165, maxW: 250 },
      { key: 'matriculaElet2', label: ['Matrícula', 'Elet 2'], align: 'center', minW: 72, maxW: 82 },
      { key: 'nomeElet2', label: ['Nome Elet 2'], align: 'left', blue: true, minW: 165, maxW: 250 },
      { key: 'telefone', label: ['Telefone'], align: 'center', minW: 86, maxW: 105 },
      { key: 'auto', label: ['Auto'], align: 'center', minW: 60, maxW: 80 },
      { key: 'tipo', label: ['Tipo'], align: 'center', blue: true, minW: 58, maxW: 82 },
      { key: 'horarioLogin', label: ['LOGIN', 'OFS'], align: 'center', minW: 56, maxW: 68 },
      { key: 'viaturaOfs', label: ['VIATURA', 'OFS'], align: 'center', omblc: true, minW: 82, maxW: 105 },
      { key: 'horarioRefeicao', label: ['HORÁRIO', 'REFEIÇÃO'], align: 'center', redHeader: true, minW: 72, maxW: 82 },
      { key: 'kitMd', label: ['KIT', 'MD'], align: 'center', minW: 48, maxW: 76 },
      { key: 'infoGuarda', label: ['Informações', 'de Guarda'], align: 'left', minW: 110, maxW: 220 },
    ];

    const safeRows = (Array.isArray(rows) ? rows : []).map((r) => ({
      data: formatDateBr(r.data || dateIso),
      guarda: r.guarda || guarda || '',
      gestorTor: r.gestorTor || '',
      gestorCampo: r.gestorCampo || '',
      gestorApoio: r.gestorApoio || '',
      matriculaElet1: r.matriculaElet1 || '',
      nomeElet1: r.nomeElet1 || '',
      matriculaElet2: r.matriculaElet2 || '',
      nomeElet2: r.matriculaElet2 === 'UMPLA' ? 'UMPLA' : r.nomeElet2 || '',
      telefone: r.telefone || '',
      auto: r.auto || '',
      tipo: r.tipo || '',
      horarioLogin: r.horarioLogin || '',
      viaturaOfs: r.viaturaOfs || '',
      horarioRefeicao: r.horarioRefeicao || '',
      kitMd: r.kitMd || '',
      infoGuarda: r.infoGuarda || '',
    }));

    const fontRegular = '12px "Segoe UI", Calibri, Arial, sans-serif';
    const fontBold = '700 12px "Segoe UI", Calibri, Arial, sans-serif';
    const fontHeader = '700 11.5px "Segoe UI", Calibri, Arial, sans-serif';

    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');

    const padX = 7;
    const padY = 6;
    const lineHeight = 15;

    // 1. Compute optimal column widths fitting actual content without clipping
    const colWidths = columns.map((col) => {
      mCtx.font = fontHeader;
      let needed = 0;
      col.label.forEach((lbl) => {
        needed = Math.max(needed, mCtx.measureText(lbl).width + padX * 2);
      });
      mCtx.font = col.omblc ? fontBold : fontRegular;
      safeRows.forEach((r) => {
        const val = r[col.key] || '';
        if (val) {
          needed = Math.max(needed, mCtx.measureText(val).width + padX * 2);
        }
      });
      return Math.round(Math.max(col.minW, Math.min(col.maxW, needed)));
    });

    // 2. Wrap cell text and compute dynamic row heights
    const rowLayouts = safeRows.map((r) => {
      let maxLines = 1;
      const cellLines = columns.map((col, cIdx) => {
        const val = r[col.key] || '';
        const isOmblc = col.omblc && String(val).toUpperCase().startsWith('OMBLC');
        mCtx.font = isOmblc ? fontBold : fontRegular;
        const lines = wrapLines(mCtx, val, colWidths[cIdx] - padX * 2);
        if (lines.length > maxLines) maxLines = lines.length;
        return lines;
      });
      return {
        cellLines,
        height: Math.max(28, maxLines * lineHeight + padY * 2),
      };
    });

    const outerPad = 14;
    const titleBandH = 54;
    const tableHeaderH = 38;
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);
    const bodyHeight = rowLayouts.reduce((a, b) => a + b.height, 0) || 34;
    const footerH = 22;

    const totalW = tableWidth + outerPad * 2;
    const totalH = outerPad + titleBandH + tableHeaderH + bodyHeight + footerH + outerPad;

    const scale = 2; // 2x high-DPI for crisp WhatsApp viewing
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(totalW * scale);
    canvas.height = Math.round(totalH * scale);

    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, totalW, totalH);

    // Outer subtle frame
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, totalW - 1, totalH - 1);

    // ===== TOP HEADER BAND =====
    const topY = outerPad;
    // Light logo circle + bolt
    const cx = outerPad + 20;
    const cy = topY + 24;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#009a93';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 10);
    ctx.lineTo(cx - 8, cy + 2);
    ctx.lineTo(cx - 1, cy + 2);
    ctx.lineTo(cx - 3, cy + 10);
    ctx.lineTo(cx + 8, cy - 2);
    ctx.lineTo(cx + 1, cy - 2);
    ctx.closePath();
    ctx.fillStyle = '#009a93';
    ctx.fill();

    ctx.fillStyle = '#008b8b';
    ctx.font = '800 22px "Segoe UI", Calibri, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Light', outerPad + 42, cy + 1);

    // Center title + date/guarda subtitle
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic 700 20px "Segoe UI", Calibri, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Controle de Apresentação das Turmas', totalW / 2, topY + 17);

    ctx.fillStyle = '#334155';
    ctx.font = '700 13px "Segoe UI", Calibri, Arial, sans-serif';
    const subText = `${formatDateBr(dateIso)}  •  GUARDA: ${guarda}  •  ${safeRows.length} turma(s)`;
    ctx.fillText(subText, totalW / 2, topY + 38);

    // Right green APRESENTAÇÃO badge
    const badgeW = 148;
    const badgeH = 30;
    const badgeX = totalW - outerPad - badgeW;
    const badgeY = topY + 10;
    ctx.fillStyle = '#375623';
    ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
    ctx.strokeStyle = '#1f3a12';
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
    ctx.fillStyle = '#ffff99';
    ctx.font = '800 14px "Segoe UI", Calibri, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('APRESENTAÇÃO', badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);

    // ===== TABLE HEADER =====
    let curY = outerPad + titleBandH;
    let curX = outerPad;
    ctx.font = fontHeader;
    ctx.textBaseline = 'middle';
    columns.forEach((col, cIdx) => {
      const w = colWidths[cIdx];
      ctx.fillStyle = col.redHeader ? '#dc2626' : '#1f3864';
      ctx.fillRect(curX, curY, w, tableHeaderH);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(curX + 0.5, curY + 0.5, w - 1, tableHeaderH - 1);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      if (col.label.length === 1) {
        ctx.fillText(col.label[0], curX + w / 2, curY + tableHeaderH / 2);
      } else {
        ctx.fillText(col.label[0], curX + w / 2, curY + tableHeaderH / 2 - 7);
        ctx.fillText(col.label[1], curX + w / 2, curY + tableHeaderH / 2 + 7);
      }
      curX += w;
    });

    // ===== TABLE ROWS =====
    curY += tableHeaderH;
    if (safeRows.length === 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(outerPad, curY, tableWidth, 34);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(outerPad + 0.5, curY + 0.5, tableWidth - 1, 33);
      ctx.fillStyle = '#64748b';
      ctx.font = fontRegular;
      ctx.textAlign = 'center';
      ctx.fillText('Nenhuma turma preenchida para esta data e guarda.', totalW / 2, curY + 17);
      curY += 34;
    } else {
      safeRows.forEach((r, rIdx) => {
        const layout = rowLayouts[rIdx];
        const rowH = layout.height;
        curX = outerPad;

        columns.forEach((col, cIdx) => {
          const w = colWidths[cIdx];
          const val = r[col.key] || '';
          const isOmblc = col.omblc && String(val).toUpperCase().startsWith('OMBLC');

          if (isOmblc) {
            ctx.fillStyle = '#fff200';
          } else if (col.blue) {
            ctx.fillStyle = '#d9e1f2';
          } else {
            ctx.fillStyle = rIdx % 2 === 1 ? '#f8fafc' : '#ffffff';
          }
          ctx.fillRect(curX, curY, w, rowH);

          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 0.75;
          ctx.strokeRect(curX + 0.5, curY + 0.5, w - 1, rowH - 1);

          const lines = layout.cellLines[cIdx];
          ctx.fillStyle = '#0f172a';
          ctx.font = isOmblc ? fontBold : fontRegular;
          ctx.textAlign = col.align === 'left' ? 'left' : 'center';
          ctx.textBaseline = 'middle';

          const textBlockH = lines.length * lineHeight;
          const startTextY = curY + (rowH - textBlockH) / 2 + lineHeight / 2;
          const tx = col.align === 'left' ? curX + padX : curX + w / 2;

          lines.forEach((line, lIdx) => {
            ctx.fillText(line, tx, startTextY + lIdx * lineHeight);
          });

          curX += w;
        });

        curY += rowH;
      });
    }

    // Footer timestamp
    const now = new Date();
    const stamp = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    ctx.fillStyle = '#64748b';
    ctx.font = '10.5px "Segoe UI", Calibri, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Gerado em ${stamp}`, totalW - outerPad, curY + footerH / 2 + 2);

    return canvas;
  }

  function buildWhatsAppText({ dateIso, guarda, rows }) {
    const safeRows = Array.isArray(rows) ? rows : [];
    const lines = [
      `*CONTROLE DE APRESENTAÇÃO DAS TURMAS*`,
      `📅 *Data:* ${formatDateBr(dateIso)} | *Guarda:* ${guarda}`,
      `📋 *Total:* ${safeRows.length} turma(s)`,
      '',
    ];
    safeRows.forEach((r, idx) => {
      const e1 = r.nomeElet1 ? `${r.nomeElet1}${r.matriculaElet1 ? ` (${r.matriculaElet1})` : ''}` : '—';
      const e2 =
        r.matriculaElet2 === 'UMPLA'
          ? 'UMPLA'
          : r.nomeElet2
            ? `${r.nomeElet2}${r.matriculaElet2 ? ` (${r.matriculaElet2})` : ''}`
            : '';
      const gestores = [
        r.gestorTor ? `TOR: ${r.gestorTor}` : '',
        r.gestorCampo ? `Campo: ${r.gestorCampo}` : '',
        r.gestorApoio ? `Apoio: ${r.gestorApoio}` : '',
      ].filter(Boolean).join(' | ');
      const vt = [
        r.auto ? `Auto ${r.auto}` : '',
        r.tipo || '',
        r.viaturaOfs ? `OFS ${r.viaturaOfs}` : '',
        r.telefone ? `Tel ${r.telefone}` : '',
      ].filter(Boolean).join(' • ');
      const hrs = [
        r.horarioLogin ? `Login ${r.horarioLogin}` : '',
        r.horarioRefeicao ? `Ref. ${r.horarioRefeicao}` : '',
        r.kitMd ? `KIT MD: ${r.kitMd}` : '',
      ].filter(Boolean).join(' | ');

      lines.push(`*${idx + 1}.* ${e1}${e2 ? ` + ${e2}` : ''}`);
      if (vt) lines.push(`   🚐 ${vt}`);
      if (hrs) lines.push(`   🕒 ${hrs}`);
      if (gestores) lines.push(`   👤 ${gestores}`);
      if (r.infoGuarda) lines.push(`   ℹ️ ${r.infoGuarda}`);
    });
    return lines.join('\n');
  }

  global.TurmasWhatsAppPrint = {
    renderScheduleCanvas,
    buildWhatsAppText,
  };
})(window);

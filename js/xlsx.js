'use strict';

(function (global) {
  // Pure browser OOXML (.xlsx) generator (ZIP STORE, zero dependencies, works on file:// and https://)

  const encoder = new TextEncoder();

  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function writeU16(arr, off, val) {
    arr[off] = val & 0xff;
    arr[off + 1] = (val >>> 8) & 0xff;
  }

  function writeU32(arr, off, val) {
    arr[off] = val & 0xff;
    arr[off + 1] = (val >>> 8) & 0xff;
    arr[off + 2] = (val >>> 16) & 0xff;
    arr[off + 3] = (val >>> 24) & 0xff;
  }

  function concatUint8(parts) {
    let total = 0;
    for (let i = 0; i < parts.length; i++) total += parts[i].length;
    const out = new Uint8Array(total);
    let pos = 0;
    for (let i = 0; i < parts.length; i++) {
      out.set(parts[i], pos);
      pos += parts[i].length;
    }
    return out;
  }

  function buildZipStore(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (let i = 0; i < entries.length; i++) {
      const nameBytes = encoder.encode(entries[i].name);
      const dataBytes = encoder.encode(entries[i].content);
      const crc = crc32(dataBytes);

      const localHeader = new Uint8Array(30);
      writeU32(localHeader, 0, 0x04034b50);
      writeU16(localHeader, 4, 20);
      writeU16(localHeader, 6, 0x0800); // UTF-8 filename flag
      writeU16(localHeader, 8, 0); // STORE (no compression)
      writeU16(localHeader, 10, 0);
      writeU16(localHeader, 12, 0);
      writeU32(localHeader, 14, crc);
      writeU32(localHeader, 18, dataBytes.length);
      writeU32(localHeader, 22, dataBytes.length);
      writeU16(localHeader, 26, nameBytes.length);
      writeU16(localHeader, 28, 0);

      localParts.push(localHeader, nameBytes, dataBytes);

      const centralHeader = new Uint8Array(46);
      writeU32(centralHeader, 0, 0x02014b50);
      writeU16(centralHeader, 4, 20);
      writeU16(centralHeader, 6, 20);
      writeU16(centralHeader, 8, 0x0800);
      writeU16(centralHeader, 10, 0);
      writeU16(centralHeader, 12, 0);
      writeU16(centralHeader, 14, 0);
      writeU32(centralHeader, 16, crc);
      writeU32(centralHeader, 20, dataBytes.length);
      writeU32(centralHeader, 24, dataBytes.length);
      writeU16(centralHeader, 28, nameBytes.length);
      writeU16(centralHeader, 30, 0);
      writeU16(centralHeader, 32, 0);
      writeU16(centralHeader, 34, 0);
      writeU16(centralHeader, 36, 0);
      writeU32(centralHeader, 38, 0);
      writeU32(centralHeader, 42, offset);

      centralParts.push(centralHeader, nameBytes);
      offset += localHeader.length + nameBytes.length + dataBytes.length;
    }

    const centralDir = concatUint8(centralParts);
    const eocd = new Uint8Array(22);
    writeU32(eocd, 0, 0x06054b50);
    writeU16(eocd, 4, 0);
    writeU16(eocd, 6, 0);
    writeU16(eocd, 8, entries.length);
    writeU16(eocd, 10, entries.length);
    writeU32(eocd, 12, centralDir.length);
    writeU32(eocd, 16, offset);
    writeU16(eocd, 20, 0);

    return concatUint8([...localParts, centralDir, eocd]);
  }

  function xmlEscape(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colLetter(idx) {
    let s = '';
    let n = idx + 1;
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function formatDateBr(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
    const [y, m, d] = isoDate.split('-');
    return `${d}/${m}/${y}`;
  }

  function generateXlsxUint8({ dateIso, guarda, rows }) {
    const headers = [
      'Data',
      'Guarda',
      'Gestor TOR',
      'Gestor Campo',
      'Gestor Apoio',
      'Matricula Elet1',
      'Nome Elet 1',
      'Matricula Elet2',
      'Nome Elet 2',
      'Telefone',
      'Auto',
      'Tipo',
      'Horário LOGIN OFS',
      'VIATURA OFS',
      'HORÁRIO REFEIÇÃO',
      'KIT MD',
      'Informações de Guarda',
    ];

    const colWidths = [13, 11, 16, 32, 13, 15, 28, 15, 28, 15, 11, 11, 13, 15, 13, 10, 38];

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="7">
    <font><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>
    <font><b/><sz val="18"/><color rgb="FF008B8B"/><name val="Calibri"/></font>
    <font><b/><i/><sz val="16"/><color rgb="FF000000"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FFFFFF99"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>
  </fonts>
  <fills count="7">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1F3864"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFF0000"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD9E1F2"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF375623"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF4B5563"/></left>
      <right style="thin"><color rgb="FF4B5563"/></right>
      <top style="thin"><color rgb="FF4B5563"/></top>
      <bottom style="thin"><color rgb="FF4B5563"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="10">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;

    function inlineCell(ref, value, styleIdx) {
      return `<c r="${ref}" t="inlineStr" s="${styleIdx}"><is><t>${xmlEscape(value)}</t></is></c>`;
    }

    const sheetRows = [];
    sheetRows.push(
      `<row r="1" ht="30" customHeight="1">` +
        inlineCell('A1', 'Light', 1) +
        inlineCell('C1', 'Controle de Apresentação das Turmas', 2) +
        inlineCell('M1', 'APRESENTAÇÃO', 3) +
        `</row>`
    );

    const headerCells = headers
      .map((h, i) => inlineCell(`${colLetter(i)}2`, h, i === 14 ? 5 : 4))
      .join('');
    sheetRows.push(`<row r="2" ht="38" customHeight="1">${headerCells}</row>`);

    const safeRows = Array.isArray(rows) ? rows : [];
    safeRows.forEach((row, idx) => {
      const rNum = idx + 3;
      const dataStr = formatDateBr(row.data || dateIso);
      const vals = [
        dataStr,
        row.guarda || guarda || 'MANHÃ',
        row.gestorTor || '',
        row.gestorCampo || '',
        row.gestorApoio || '',
        row.matriculaElet1 || '',
        row.nomeElet1 || '',
        row.matriculaElet2 || '',
        row.nomeElet2 || '',
        row.telefone || '',
        row.auto || '',
        row.tipo || '',
        row.horarioLogin || '',
        row.viaturaOfs || '',
        row.horarioRefeicao || '',
        row.kitMd || '',
        row.infoGuarda || '',
      ];

      const cellsXml = vals
        .map((val, cIdx) => {
          const ref = `${colLetter(cIdx)}${rNum}`;
          let styleIdx = 6;
          if (cIdx === 6 || cIdx === 8 || cIdx === 11) {
            styleIdx = 7;
          } else if (cIdx === 13) {
            styleIdx = String(val || '').toUpperCase().startsWith('OMBLC') ? 8 : 6;
          } else if (cIdx === 16) {
            styleIdx = 9;
          }
          return inlineCell(ref, val, styleIdx);
        })
        .join('');

      sheetRows.push(`<row r="${rNum}" ht="21" customHeight="1">${cellsXml}</row>`);
    });

    const lastRow = Math.max(2, safeRows.length + 2);
    const colsXml = colWidths
      .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
      .join('');

    const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetRows.join('')}</sheetData>
  <autoFilter ref="A2:Q${lastRow}"/>
  <mergeCells count="3">
    <mergeCell ref="A1:B1"/>
    <mergeCell ref="C1:L1"/>
    <mergeCell ref="M1:P1"/>
  </mergeCells>
  <pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

    const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="APRESENTACAO" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

    const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    return buildZipStore([
      { name: '[Content_Types].xml', content: contentTypesXml },
      { name: '_rels/.rels', content: relsXml },
      { name: 'xl/workbook.xml', content: workbookXml },
      { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
      { name: 'xl/styles.xml', content: stylesXml },
      { name: 'xl/worksheets/sheet1.xml', content: sheetXml },
    ]);
  }

  function generateXlsxBlob(opts) {
    const bytes = generateXlsxUint8(opts);
    return new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
  }

  global.TurmasXlsx = { generateXlsxUint8, generateXlsxBlob };
})(typeof window !== 'undefined' ? window : globalThis);

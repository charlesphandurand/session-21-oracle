#!/usr/bin/env node
// Cek otomatis ERD dan data dictionary (Sesi 21). Membaca XML Draw.io di file .drawio.png atau .drawio.
//
// Dijalankan di laptop dengan Node.js (versi yang sama dengan persiapan kelas), dari folder repo group:
//
//     node <folder-cek>/cek-erd.mjs docs/erd.drawio.png docs/data-dictionary.md
//
// Argumen kedua (data dictionary) boleh dikosongkan: kriteria 7 dan 8 bernilai 0.
// Script hanya membaca dua file itu: file tim dan database tidak diubah. Tanpa paket npm, hanya modul bawaan Node.
// Skor otomatis maksimal 80. Sisa 20 poin dinilai manual (lihat rubrik di README).

import { existsSync, readFileSync, statSync } from 'node:fs';
import { inflateRawSync, inflateSync } from 'node:zlib';

const USAGE = `Cek otomatis ERD dan data dictionary (Sesi 21).

Pemakaian (dari folder repo group):
    node <folder-cek>/cek-erd.mjs docs/erd.drawio.png docs/data-dictionary.md

Argumen kedua (data dictionary) boleh dikosongkan: kriteria 7 dan 8 bernilai 0.
Skor otomatis maksimal 80. Sisa 20 poin dinilai manual (lihat rubrik di README).`;

const MIN_TABEL = 4;
const KEYS = new Set(['PK', 'FK', 'UQ', 'UK']);
const ONE = new Set(['ERone', 'ERmandOne', 'ERzeroToOne']);
const MANY = new Set(['ERmany', 'ERoneToMany', 'ERzeroToMany']);
const TIPE = new RegExp('^(NUMBER(\\(\\d+(,\\d+)?\\))?|N?VARCHAR2\\(\\d+(CHAR|BYTE)?\\)|CHAR(\\(\\d+(CHAR|BYTE)?\\))?|DATE|' +
  'TIMESTAMP(\\(\\d\\))?(WITH(LOCAL)?TIMEZONE)?|CLOB|BLOB|BOOLEAN)$');
const UANG = /amount|balance|price|saldo|nominal|harga|biaya/;
const BUKAN_UANG = /(_id|_no|_type|_status|_code|_date|_at)$/;
const WORD = '[\\p{L}\\p{N}_]'; // \w versi Unicode, sama dengan Python

class FileSalah extends Error {}

// ---------- utilitas teks ----------

const PY_WS = ' \t\n\r\x0b\x0c\x1c\x1d\x1e\x1f\x85\xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000';
const WS_RE = new RegExp(`[${PY_WS}]+`, 'g');
const esc = (chars) => chars.replace(/[\]\\^-]/g, '\\$&');

function strip(s, chars = null) {
  const set = chars === null ? PY_WS : esc(chars);
  return s.replace(new RegExp(`^[${set}]+|[${set}]+$`, 'g'), '');
}
const lstrip = (s, chars) => s.replace(new RegExp(`^[${esc(chars)}]+`), '');
const rstrip = (s, chars) => s.replace(new RegExp(`[${esc(chars)}]+$`), '');
const pySplit = (s) => s.split(WS_RE).filter((x) => x !== '');

function unquote(s) {
  // urllib.parse.unquote: deret %XX dibaca sebagai UTF-8, % yang tidak sah dibiarkan.
  return s.replace(/(?:%[0-9A-Fa-f]{2})+/g, (m) =>
    Buffer.from(m.slice(1).split('%').map((h) => parseInt(h, 16))).toString('utf8'));
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\xa0', middot: '·', rarr: '→',
  ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', laquo: '\u00ab', raquo: '\u00bb', copy: '\u00a9', reg: '\u00ae' };

function unescapeHtml(s) {
  return s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[A-Za-z][A-Za-z0-9]*);?/g, (m, ent) => {
    if (ent[0] === '#') {
      const code = ent[1] === 'x' || ent[1] === 'X' ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '\ufffd';
    }
    return Object.hasOwn(NAMED, ent) ? NAMED[ent] : m;
  });
}

function wrap(text, width, indent) {
  // textwrap.fill sederhana: pecah di spasi, kata terlalu panjang dipotong.
  const lines = [];
  let cur = '';
  for (let word of pySplit(text)) {
    for (;;) {
      const prefix = lines.length ? indent : '';
      const room = width - prefix.length - (cur ? cur.length + 1 : 0);
      if (word.length <= room) {
        cur = cur ? `${cur} ${word}` : word;
        break;
      }
      if (cur) {
        lines.push(prefix + cur);
        cur = '';
        continue;
      }
      lines.push(prefix + word.slice(0, room));
      word = word.slice(room);
    }
  }
  if (cur) lines.push((lines.length ? indent : '') + cur);
  return lines.join('\n');
}

// ---------- parser XML kecil (cukup untuk file Draw.io) ----------

function decodeEntities(s) {
  return s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (m, ent) => {
    if (ent[0] === '#') {
      const hex = ent[1] === 'x' || ent[1] === 'X';
      return String.fromCodePoint(parseInt(ent.slice(hex ? 2 : 1), hex ? 16 : 10));
    }
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[ent];
  });
}

function parseXml(text) {
  const root = { tag: null, attrs: {}, children: [], text: '' };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^>]*>|<\/\s*([^\s>]+)\s*>|<([^\s/>!?]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)|(<)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const top = stack[stack.length - 1];
    if (m[7]) throw new Error('XML rusak');
    if (m[1] !== undefined) {
      if (!top.children.length) top.text += m[1];
    } else if (m[2]) {
      if (stack.length < 2 || top.tag !== m[2]) throw new Error('XML rusak');
      stack.pop();
    } else if (m[3]) {
      const attrs = {};
      const ar = /([^\s=/>]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
      let a;
      while ((a = ar.exec(m[4])) !== null) {
        // normalisasi nilai atribut XML: tab/newline literal menjadi spasi
        attrs[a[1]] = decodeEntities((a[3] ?? a[4]).replace(/[\t\n\r]/g, ' '));
      }
      const el = { tag: m[3], attrs, children: [], text: '' };
      if (stack.length === 1 && root.children.length) throw new Error('XML rusak');
      top.children.push(el);
      if (!m[5]) stack.push(el);
    } else if (m[6] !== undefined) {
      if (stack.length === 1) {
        if (m[6].trim()) throw new Error('XML rusak');
      } else if (!top.children.length) {
        top.text += decodeEntities(m[6]);
      }
    }
  }
  if (stack.length !== 1 || root.children.length !== 1) throw new Error('XML rusak');
  return root.children[0];
}

const find = (el, tag) => el.children.find((c) => c.tag === tag) ?? null;

function* iter(el, tag) {
  if (el.tag === tag) yield el;
  for (const c of el.children) yield* iter(c, tag);
}

// ---------- baca file Draw.io ----------

function inflate(data) {
  try {
    return inflateSync(data);
  } catch {
    return inflateRawSync(data);
  }
}

function pngXml(data) {
  // XML diagram dari chunk teks PNG (VS Code: tEXt mxfile; Draw.io desktop: zTXt mxGraphModel).
  let i = 8;
  while (i + 8 <= data.length) {
    const n = data.readUInt32BE(i);
    const kind = data.subarray(i + 4, i + 8).toString('latin1');
    const body = data.subarray(i + 8, i + 8 + n);
    i += 12 + n;
    const z = body.indexOf(0);
    if (!['tEXt', 'zTXt', 'iTXt'].includes(kind) || z < 0) continue;
    const key = body.subarray(0, z).toString('latin1');
    let rest = body.subarray(z + 1);
    if (key !== 'mxfile' && key !== 'mxGraphModel') continue;
    let raw;
    if (kind === 'zTXt') {
      raw = inflate(rest.subarray(1));
    } else if (kind === 'iTXt') {
      const flag = rest[0];
      rest = rest.subarray(2);
      const z1 = rest.indexOf(0);
      const z2 = z1 < 0 ? -1 : rest.indexOf(0, z1 + 1);
      if (z2 < 0) throw new Error('chunk iTXt rusak');
      raw = rest.subarray(z2 + 1);
      raw = flag ? inflate(raw) : raw;
    } else {
      raw = rest;
    }
    const text = strip(raw.toString('utf8'));
    return text.startsWith('%') ? unquote(text) : text;
  }
  throw new FileSalah('PNG ini tidak berisi data diagram. Pakai file .drawio.png yang dibuat dan disimpan di editor ' +
    'Draw.io, bukan screenshot atau hasil export tanpa salinan diagram.');
}

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pages(path) {
  // Daftar elemen mxGraphModel, satu per halaman diagram.
  const data = readFileSync(path);
  if (!data.toString('latin1').replace(/[ \t\n\r\x0b\x0c]/g, '')) {
    throw new FileSalah('File kosong (0 byte). Gambar diagram lalu simpan (Ctrl+S atau Command+S).');
  }
  const text = data.subarray(0, 8).equals(PNG_SIG) ? pngXml(data) : data.toString('utf8');
  let root;
  const out = [];
  try {
    root = parseXml(strip(text));
    if (root.tag === 'mxGraphModel') return [root];
    for (const dia of iter(root, 'diagram')) {
      let model = find(dia, 'mxGraphModel');
      if (model === null && strip(dia.text)) { // halaman terkompresi
        const raw = new TextDecoder('utf-8', { fatal: true })
          .decode(inflate(Buffer.from(strip(dia.text), 'base64')));
        model = parseXml(strip(unquote(raw)));
      }
      if (model !== null) out.push(model);
    }
  } catch (err) {
    if (err instanceof FileSalah) throw err;
    throw new FileSalah('Isi file bukan diagram Draw.io yang bisa dibaca.');
  }
  if (!out.length && root.tag !== 'mxfile') throw new FileSalah('Isi file bukan diagram Draw.io.');
  return out;
}

function plain(value) {
  let s = (value ?? '').replace(/<(br|\/div|\/p)[^>]*>/gi, ' ');
  s = unescapeHtml(s.replace(/<[^>]+>/g, '')).replaceAll('\xa0', ' ');
  return pySplit(s).join(' ');
}

function cells(model) {
  const out = new Map();
  const root = find(model, 'root');
  for (const el of root ? root.children : []) {
    let cell, cid, value;
    if (el.tag === 'mxCell') {
      [cell, cid, value] = [el, el.attrs.id, el.attrs.value];
    } else { // <object>/<UserObject> membungkus mxCell
      cell = find(el, 'mxCell');
      if (cell === null) continue;
      [cid, value] = [el.attrs.id, el.attrs.label];
    }
    const style = new Map();
    for (const p of (cell.attrs.style || '').split(';')) {
      const k = p.indexOf('=');
      if (k >= 0) style.set(p.slice(0, k), p.slice(k + 1));
    }
    const geo = find(cell, 'mxGeometry');
    const num = (v) => (v === undefined ? 0 : Number(v));
    out.set(cid, {
      id: cid, value: plain(value), parent: cell.attrs.parent, edge: cell.attrs.edge === '1',
      vertex: cell.attrs.vertex === '1', source: cell.attrs.source, target: cell.attrs.target, style,
      x: geo ? num(geo.attrs.x) : 0, y: geo ? num(geo.attrs.y) : 0,
    });
  }
  return out;
}

function parseRow(parts) {
  // ['PK', 'branch_id NUMBER'] -> [kunci, nama kolom, tipe]
  const keys = new Set();
  const rest = [];
  for (const part of parts) {
    for (const tok of part.split(new RegExp(`[${PY_WS}]+`))) {
      const bare = !/\(\d/.test(tok) ? strip(tok, ',/·|;:()-').toUpperCase() : tok.toUpperCase();
      const pieces = bare.split(/[,/·|]+/).filter((p) => p);
      if (pieces.length && pieces.every((p) => KEYS.has(p.replace(/\d+$/, '')))) {
        for (const p of pieces) keys.add(p.startsWith('UK') ? 'UQ' : p.replace(/\d+$/, ''));
      } else if (strip(tok, ',·|;:-')) {
        rest.push(tok);
      }
    }
  }
  if (!rest.length) return [keys, '', ''];
  const name = rstrip(rest[0], ':');
  let tail = lstrip(rest.slice(1).join(' '), ':- ').toUpperCase();
  tail = strip((' ' + tail).split(new RegExp(`[${PY_WS}]+(?:NOT[${PY_WS}]+NULL|NULL|DEFAULT|CHECK|UNIQUE)(?!${WORD})`, 'u'))[0]);
  tail = tail.replace(new RegExp(`[${PY_WS}]*\\([${PY_WS}]*`, 'g'), '(');
  tail = tail.replace(new RegExp(`[${PY_WS}]*\\)`, 'g'), ')');
  tail = rstrip(tail.replace(new RegExp(`[${PY_WS}]*,[${PY_WS}]*`, 'g'), ','), ',');
  return [keys, name, tail.replaceAll(' ', '')];
}

function tablesOf(model) {
  const c = cells(model);
  const kids = new Map();
  for (const cell of c.values()) {
    if (!kids.has(cell.parent)) kids.set(cell.parent, []);
    kids.get(cell.parent).push(cell);
  }
  const tables = new Map();
  const drafts = [];
  for (const cell of c.values()) {
    const st = cell.style;
    if (!cell.vertex || !(st.get('shape') === 'table' || st.get('childLayout') === 'stackLayout')) continue;
    const cols = [];
    for (const row of [...(kids.get(cell.id) ?? [])].sort((a, b) => a.y - b.y)) {
      if (!row.vertex) continue;
      const parts = [...(kids.get(row.id) ?? [])].sort((a, b) => a.x - b.x).map((k) => k.value);
      const [keys, name, type] = parseRow([row.value, ...parts]);
      if (name && !/^(Row|UniqueID|Item)$/i.test(name)) cols.push({ id: row.id, name, type, keys });
    }
    const title = cell.value;
    if (['', 'table'].includes(title.toLowerCase()) || cols.length < 2) {
      drafts.push(title || '(tanpa judul)');
    } else {
      tables.set(cell.id, { name: title, cols });
    }
  }
  return [c, tables, drafts];
}

function readErd(path) {
  let best = [new Map(), new Map(), []];
  for (const model of pages(path)) { // halaman dengan tabel terbanyak yang dinilai
    const found = tablesOf(model);
    if (found[1].size > best[1].size || !best[0].size) best = found;
  }
  return best;
}

const hasAny = (set, items) => items.some((x) => set.has(x));

function relations(c, tables) {
  // Garis relasi -> [daftar relasi sah, jumlah garis antar tabel, catatan]
  const rows = new Map();
  for (const [tid, t] of tables) for (const col of t.cols) rows.set(col.id, [tid, col]);

  const locate = (cid) => {
    const seen = new Set();
    while (c.has(cid) && !seen.has(cid)) {
      seen.add(cid);
      if (rows.has(cid)) return rows.get(cid);
      if (tables.has(cid)) return [cid, null];
      cid = c.get(cid).parent;
    }
    return null;
  };

  const valid = [];
  const notes = [];
  const done = new Set();
  let lines = 0;
  for (const e of c.values()) {
    if (!e.edge) continue;
    const a = locate(e.source);
    const b = locate(e.target);
    if (!a || !b) {
      notes.push('Ada garis yang salah satu ujungnya tidak menempel ke tabel (tarik sampai titik hijau).');
      continue;
    }
    const label = `${tables.get(a[0]).name} - ${tables.get(b[0]).name}`;
    const ends = [...new Set([a[1] ? a[1].id : a[0], b[1] ? b[1].id : b[0]])];
    const key = JSON.stringify(ends.map(String).sort());
    if (done.has(key) || (a[0] === b[0] && ends.length === 1)) continue;
    done.add(key);
    lines += 1;
    const s = e.style.get('startArrow');
    const t = e.style.get('endArrow');
    const known = (x) => ONE.has(x) || MANY.has(x);
    if (!known(s) || !known(t)) {
      notes.push(`Garis ${label} belum crow's foot di kedua ujung (Line Start dan Line End).`);
    } else if (MANY.has(s) && MANY.has(t)) {
      notes.push(`Garis ${label} bersisi banyak di dua ujung (N:M): pecah dengan tabel penghubung.`);
    } else {
      let many, one;
      if (MANY.has(s)) [many, one] = [a, b];
      else if (MANY.has(t)) [many, one] = [b, a];
      else [many, one] = a[1] && a[1].keys.has('FK') ? [a, b] : [b, a]; // 1:1, sisi anak = ujung di baris FK
      const ok = Boolean(many[1] && one[1] && many[1].keys.has('FK') && hasAny(one[1].keys, ['PK', 'UQ']));
      if (!ok) notes.push(`Garis ${label}: ujung sisi banyak harus menempel ke baris FK, ujung lain ke baris PK.`);
      valid.push({ many, one, fkOk: ok });
    }
  }
  const used = new Set(valid.filter((r) => r.fkOk).map((r) => r.many[1].id));
  for (const t of tables.values()) {
    for (const col of t.cols) {
      if (col.keys.has('FK') && !used.has(col.id)) {
        notes.push(`${t.name}.${col.name} ditandai FK tetapi belum punya garis relasi yang benar.`);
      }
    }
  }
  return [valid, lines, notes];
}

// ---------- data dictionary ----------

function readKamus(path) {
  // {TABEL: {kolom: {tipe, wajib, constraint, contoh}}} dari bagian '## Tabel: `NAMA`'
  let text = readFileSync(path).toString('utf8');
  if (text.startsWith('\ufeff')) text = text.slice(1);
  const out = new Map();
  let table = null;
  let head = null;
  const tabelRe = new RegExp(`^#{1,4}[${PY_WS}]*Tabel[${PY_WS}]*:[${PY_WS}]*[\`*]*([A-Za-z_]${WORD}*)`, 'u');
  for (const line of text.split(new RegExp('\\r\\n|[\\n\\r\\x0b\\x0c\\x1c\\x1d\\x1e\\x85\\u2028\\u2029]'))) {
    const m = strip(line).match(tabelRe);
    if (m) {
      table = m[1].toUpperCase();
      head = null;
      if (!out.has(table)) out.set(table, new Map());
      continue;
    }
    if (line.startsWith('#')) {
      table = null;
      continue;
    }
    if (table === null || !strip(line).startsWith('|')) continue;
    const row = strip(strip(line), '|').split(/(?<!\\)\|/).map((x) => strip(x).replaceAll('`', ''));
    if (head === null) {
      const low = row.map((x) => x.toLowerCase());
      if (low.length && low[0] === 'kolom') {
        head = {};
        for (const key of ['kolom', 'tipe', 'wajib', 'constraint', 'contoh']) {
          const i = low.findIndex((h) => h.startsWith(key));
          head[key] = i < 0 ? null : i;
        }
      }
      continue;
    }
    const get = {};
    for (const [k, i] of Object.entries(head)) get[k] = i !== null && i < row.length ? row[i] : '';
    const name = get.kolom.toLowerCase();
    if (name && ![...name].every((ch) => '-: '.includes(ch))) out.get(table).set(name, get);
  }
  for (const [t, cols] of out) if (!cols.size || t === 'NAMA_TABEL') out.delete(t);
  return out;
}

// ---------- nilai ----------

function poin(maks, benar, dari, faktor = 1.0) {
  return dari <= 0 ? 0 : Math.trunc((maks * Math.min(benar, dari)) / dari * faktor + 0.5);
}

const minus = (a, b) => [...a].filter((x) => !b.has(x));
const pySorted = (arr) => [...arr].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));

function nilai(erdPath, kamusPath = null) {
  const [c, tables, drafts] = readErd(erdPath);
  const [valid, lines, notes] = relations(c, tables);
  for (const d of drafts) notes.push(`Tabel '${d}' tidak dihitung: ganti judul bawaan dan isi minimal 2 baris kolom.`);

  const tlist = [...tables.values()];
  const n = tlist.length;
  const faktor = Math.min(n, MIN_TABEL) / MIN_TABEL;
  const allcols = tlist.flatMap((t) => t.cols.map((col) => [t.name, col]));
  const ncol = allcols.length;
  const hasPk = (t) => t.cols.some((col) => col.keys.has('PK'));
  const npk = tlist.filter(hasPk).length;
  for (const t of tlist) if (!hasPk(t)) notes.push(`${t.name} belum punya baris PK.`);
  const target = Math.max(n, MIN_TABEL) - 1;
  const fkOk = valid.filter((r) => r.fkOk).length;

  let typed = 0;
  for (const [tname, col] of allcols) {
    const typ = col.type;
    const lname = col.name.toLowerCase();
    const money = UANG.test(lname) && !BUKAN_UANG.test(lname) && !hasAny(col.keys, ['PK', 'FK']);
    if (!TIPE.test(typ)) {
      notes.push(`${tname}.${col.name}: tipe '${typ || '-'}' bukan tipe Oracle yang dipakai di lab.`);
    } else if (money && !/^NUMBER\(\d+,2\)$/.test(typ)) {
      notes.push(`${tname}.${col.name}: kolom uang memakai NUMBER(15,2).`);
    } else {
      typed += 1;
    }
  }

  let named = 0;
  const totalNames = n + ncol;
  const seen = new Set();
  for (const t of tlist) {
    if (/^[A-Z][A-Z0-9_]*$/.test(t.name) && !seen.has(t.name)) named += 1;
    else notes.push(`Nama tabel '${t.name}': pakai HURUF_BESAR, tanpa spasi, dan tidak kembar.`);
    seen.add(t.name);
  }
  for (const [tname, col] of allcols) {
    if (/^[a-z][a-z0-9_]*$/.test(col.name)) named += 1;
    else notes.push(`${tname}.${col.name}: nama kolom memakai snake_case huruf kecil.`);
  }

  let dict = new Map();
  let kamusNote = null;
  if (kamusPath) dict = readKamus(kamusPath);
  else kamusNote = 'Data dictionary belum diberikan: kriteria 7 dan 8 bernilai 0.';
  let match = 0;
  let full = 0;
  let extra = 0;
  const erdNames = new Set(tlist.map((t) => t.name.toUpperCase()));
  const refRe = new RegExp(`FK[${PY_WS}]*(?:->|→|-&GT;)[${PY_WS}]*([A-Z_]${WORD}*)`, 'u');
  for (const t of tlist) {
    const sect = dict.get(t.name.toUpperCase()) ?? new Map();
    const names = new Set(t.cols.map((col) => col.name.toLowerCase()));
    const missing = minus(sect.keys(), names);
    extra += missing.length;
    for (const x of pySorted(missing)) notes.push(`Data dictionary ${t.name}.${x} tidak ada di ERD.`);
    if (kamusPath && !sect.size) {
      notes.push(`Data dictionary belum punya bagian '## Tabel: \`${t.name}\`'.`);
      continue;
    }
    for (const col of t.cols) {
      const k = sect.get(col.name.toLowerCase());
      if (k === undefined) {
        if (kamusPath) notes.push(`${t.name}.${col.name} belum ada di data dictionary.`);
        continue;
      }
      const ktype = k.tipe.replace(new RegExp(`[${PY_WS}]+`, 'g'), '').toUpperCase();
      if (col.type && ktype === col.type) {
        match += 1;
      } else {
        notes.push(`${t.name}.${col.name}: tipe di ERD '${col.type || '-'}', di data dictionary '${k.tipe || '-'}'.`);
      }
      const problem = [];
      if (!['YA', 'TIDAK'].includes(k.wajib.toUpperCase())) problem.push('Wajib diisi (YA/TIDAK)');
      if (['', 'TODO', '...'].includes(strip(k.contoh).toUpperCase())) problem.push('Contoh nilai');
      const cons = k.constraint.toUpperCase();
      if (cons.includes('TODO')) {
        problem.push('Constraint masih TODO');
      } else if (col.keys.has('PK') && !cons.includes('PK')) {
        problem.push('Constraint PK');
      } else if (col.keys.has('FK')) {
        const ref = cons.match(refRe);
        if (!ref || !erdNames.has(ref[1])) problem.push("Constraint 'FK -> TABEL'");
      }
      if (problem.length) notes.push(`Data dictionary ${t.name}.${col.name} belum lengkap: ${problem.join(', ')}.`);
      else full += 1;
    }
  }
  for (const x of pySorted(minus(dict.keys(), erdNames))) notes.push(`Data dictionary punya tabel ${x} yang tidak ada di ERD.`);
  if (kamusNote) notes.push(kamusNote);

  const result = [
    [`1. Jumlah tabel (min. ${MIN_TABEL})`, `${n} tabel`, poin(10, n, MIN_TABEL), 10],
    ['2. Tabel punya PK', `${npk} dari ${n}`, poin(10, npk, n, faktor), 10],
    ["3. Relasi crow's foot", `${valid.length} relasi`, n > 1 ? poin(15, valid.length, target) : 0, 15],
    ['4. FK di sisi banyak', `${fkOk} dari ${lines} garis`, n > 1 ? poin(10, fkOk, Math.max(lines, target)) : 0, 10],
    ['5. Tipe data Oracle', `${typed} dari ${ncol} kolom`, poin(10, typed, ncol, faktor), 10],
    ['6. Penamaan tabel dan kolom', `${named} dari ${totalNames} nama`, poin(5, named, totalNames, faktor), 5],
    ['7. Data dictionary sesuai ERD', `${match} dari ${ncol + extra} kolom`, poin(15, match, ncol + extra, faktor), 15],
    ['8. Data dictionary lengkap', `${full} dari ${ncol} kolom`, poin(5, full, ncol, faktor), 5],
  ];
  return [result, [...new Set(notes)], tlist.map((t) => t.name)];
}

function main() {
  const paths = process.argv.slice(2);
  if (paths.length < 1 || paths.length > 2) {
    console.error(USAGE);
    process.exit(1);
  }
  for (const p of paths) {
    if (!existsSync(p) || !statSync(p).isFile()) {
      console.error(`File tidak ditemukan: ${p} (cek nama file dan folder tempat perintah dijalankan)`);
      process.exit(1);
    }
  }
  const line = '-'.repeat(62);
  console.log('Cek ERD Sesi 21');
  let result, notes, names;
  try {
    [result, notes, names] = nilai(...paths);
  } catch (err) {
    if (err instanceof FileSalah) {
      console.log(line);
      console.log(`ERD tidak bisa dinilai: ${err.message}`);
      console.log('Subtotal otomatis'.padEnd(52) + '0'.padStart(3) + ' / 80');
      process.exit(1);
    }
    if (err.code === 'EACCES' || err.code === 'EPERM') {
      console.error(`File tidak bisa dibaca: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
  console.log(wrap(`Tabel terbaca: ${names.join(', ') || '(tidak ada)'}`, 62, '  '));
  console.log(line);
  console.log('Kriteria'.padEnd(31) + ' ' + 'Hasil'.padEnd(22) + '   Poin');
  console.log(line);
  for (const [name, found, got, maks] of result) {
    console.log(name.padEnd(31) + ' ' + found.padEnd(22) + String(got).padStart(2) + ` / ${maks}`);
  }
  console.log(line);
  console.log('Subtotal otomatis'.padEnd(54) + String(result.reduce((s, r) => s + r[2], 0)).padStart(2) + ' / 80');
  if (notes.length) {
    console.log(`\nCatatan (${notes.length}):`);
    for (const note of notes.slice(0, 12)) console.log('- ' + note);
    if (notes.length > 12) console.log(`- ... ${notes.length - 12} catatan lain, muncul setelah yang di atas diperbaiki.`);
  }
}

main();

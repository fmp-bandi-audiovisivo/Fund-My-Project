import { SAMPLE_BANDI, type RawBandoRow } from '../data/sample-bandi';

export type StatoBando = 'Aperto' | 'In arrivo' | 'Scaduto' | 'Sospeso';
export type StatoFilterMode = 'Attivi' | 'Tutti' | StatoBando;
export type SortMode = 'deadline' | 'ente' | 'title';

export type ProfiloId =
  | 'Tutti i profili'
  | 'Società di produzione'
  | 'Autori e Sceneggiatori'
  | 'Scuole, Enti formativi e Terzo Settore'
  | 'Festival, Rassegne ed Esercenti'
  | 'Distributori e Agenti di vendita';

export type AmbitoId =
  | 'Tutti'
  | 'Nazionale'
  | 'Regionale'
  | 'Sovranazionale'
  | 'Scuole e Formazione';

export interface Bando {
  slug: string;
  titolo: string;
  ente: string;
  ambito: string;
  categoria: string;
  stato: StatoBando;
  scadenza: string;
  finestra_attesa: string;
  affidabilita: string;
  storico_2024: string;
  storico_2025: string;
  storico_2026: string;
  descrizione: string;
  link: string;
  link_secondario: string;
  ultimo_aggiornamento: string;
  portale_pa: string;
  credenziali_richieste: string;
  documenti_base: string;
  massimale: string;
  profili: ProfiloId[];
  _searchIndex: string;
}

export interface PaGuidance {
  portale: string;
  credenziali: string;
  documenti: string;
  isInferred: boolean;
}

export interface CountdownInfo {
  hasDate: boolean;
  formatted: string;
  diffDays: number | null;
  label: string;
  tone: 'expired' | 'urgent' | 'soon' | 'upcoming' | 'open' | 'suspended' | 'neutral';
}

export interface DeadlineGroup {
  order: number;
  key: string;
  label: string;
  tag: string;
  tone: 'urgent' | 'soon' | 'upcoming' | 'open' | 'nodate' | 'suspended' | 'expired';
}

export const PROFILES_CONFIG: Array<{
  id: ProfiloId;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'Tutti i profili',
    label: 'Tutti i profili',
    subtitle: 'Intero catalogo',
  },
  {
    id: 'Società di produzione',
    label: 'Società di produzione',
    subtitle: 'Produzione, sviluppo, tax credit',
  },
  {
    id: 'Autori e Sceneggiatori',
    label: 'Autori e Sceneggiatori',
    subtitle: 'Scrittura, sviluppo, talenti',
  },
  {
    id: 'Scuole, Enti formativi e Terzo Settore',
    label: 'Scuole e Terzo Settore',
    subtitle: 'CIPS, formazione, ETS',
  },
  {
    id: 'Festival, Rassegne ed Esercenti',
    label: 'Festival ed Esercenti',
    subtitle: 'Rassegne, circoli, sale',
  },
  {
    id: 'Distributori e Agenti di vendita',
    label: 'Distributori e Sales',
    subtitle: 'Distribuzione e mercati esteri',
  },
];

export const AMBITI_CONFIG: Array<{
  id: AmbitoId;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'Tutti',
    label: 'Tutti gli ambiti',
    subtitle: 'Catalogo completo',
  },
  {
    id: 'Nazionale',
    label: 'Nazionale',
    subtitle: 'MiC DGCA, SIAE',
  },
  {
    id: 'Regionale',
    label: 'Regionale',
    subtitle: 'Regioni e Film Commission',
  },
  {
    id: 'Sovranazionale',
    label: 'Sovranazionale',
    subtitle: 'MEDIA, Eurimages, estero',
  },
  {
    id: 'Scuole e Formazione',
    label: 'Scuole e Formazione',
    subtitle: 'CIPS e istituti',
  },
];

export const STATO_FILTERS_CONFIG: Array<{
  id: StatoFilterMode;
  label: string;
}> = [
  { id: 'Attivi', label: 'Attivi (Aperti e In arrivo)' },
  { id: 'Aperto', label: 'Solo Aperti' },
  { id: 'In arrivo', label: 'In arrivo' },
  { id: 'Sospeso', label: 'Sospesi' },
  { id: 'Scaduto', label: 'Scaduti (Archivio)' },
  { id: 'Tutti', label: 'Tutti i bandi' },
];

export function matchesStatoFilter(itemStato: StatoBando, mode: StatoFilterMode): boolean {
  if (mode === 'Tutti') return true;
  if (mode === 'Attivi') return itemStato === 'Aperto' || itemStato === 'In arrivo';
  return itemStato === mode;
}

export function getPaGuidance(item: Pick<Bando, 'ente' | 'ambito' | 'titolo' | 'portale_pa' | 'credenziali_richieste' | 'documenti_base'>): PaGuidance {
  const hasExplicit = Boolean(
    item.portale_pa?.trim() || item.credenziali_richieste?.trim() || item.documenti_base?.trim()
  );

  const ente = (item.ente || '').toLowerCase();
  const ambito = (item.ambito || '').toLowerCase();
  const titolo = (item.titolo || '').toLowerCase();
  const combined = `${ente} ${ambito} ${titolo}`;

  let fallback: Omit<PaGuidance, 'isInferred'> = {
    portale: 'Portale ufficiale indicato nell’avviso',
    credenziali: 'SPID/CIE, PEC e firma digitale (verificare avviso)',
    documenti: 'Visura camerale o statuto, DURC regolare, modulistica ufficiale del bando',
  };

  if (/\b(cips|mim|cinemaperlascuola|scuol[ae])\b/.test(combined) || ambito.includes('scuole')) {
    fallback = {
      portale: 'Piattaforma CIPS / SIDI',
      credenziali: 'SPID dirigente scolastico o referente ETS, PEC ente, firma digitale',
      documenti: 'Delibera collegiale o mandato ATS, preventivo voci ammissibili, CV esperti',
    };
  } else if (/\b(europa creativa|media|eacea|funding|commissione europea)\b/.test(combined)) {
    fallback = {
      portale: 'EU Funding & Tenders Portal',
      credenziali: 'EU Login, codice PIC validato e LEAR nominato',
      documenti: 'Bilanci approvati, track record societario, budget per opera/consorzio',
    };
  } else if (/\beurimages\b/.test(combined)) {
    fallback = {
      portale: 'Eurimages Online Application',
      credenziali: 'Account coproduttore delegato',
      documenti: 'Accordi di coproduzione, piano finanziario multilaterale, conferme fondi nazionali',
    };
  } else if (/\b(siae|per chi crea)\b/.test(combined)) {
    fallback = {
      portale: 'Portale SIAE / Per Chi Crea',
      credenziali: 'Account ente registrato, PEC, firma digitale',
      documenti: 'Statuto/atto costitutivo, bilanci ultimi esercizi, calendario attività',
    };
  } else if (/\b(mic|dgca|dgcol|cultura\.gov)\b/.test(combined)) {
    fallback = {
      portale: 'DGCOL (doc.cultura.gov.it)',
      credenziali: 'SPID/CIE legale rappresentante, PEC, firma digitale CAdES',
      documenti: 'Visura camerale (ATECO 59.11/59.12), DURC regolare, piano finanziario e modulistica DGCOL',
    };
  } else if (ambito.includes('regionale') || /\b(film commission|regione|innova)\b/.test(combined)) {
    fallback = {
      portale: 'Portale bandi regionale / Film Commission competente',
      credenziali: 'SPID/CIE, PEC aziendale, firma digitale',
      documenti: 'Visura camerale, piano spese territoriali stimate, dichiarazione de minimis/GBER',
    };
  }

  return {
    portale: item.portale_pa?.trim() || fallback.portale,
    credenziali: item.credenziali_richieste?.trim() || fallback.credenziali,
    documenti: item.documenti_base?.trim() || fallback.documenti,
    isInferred: !hasExplicit,
  };
}

export function slugify(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

export function normalizeSearchText(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`"“”«»]/g, '')
    .replace(/[—–\-_/.,:;()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeExternalUrl(rawUrl?: string): string {
  const cleaned = String(rawUrl || '').trim();
  if (!cleaned) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return cleaned;
    }
    return '';
  } catch {
    return '';
  }
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

export function inferProponentProfiles(record: {
  categoria: string;
  titolo: string;
  descrizione: string;
  ambito: string;
}): ProfiloId[] {
  const cat = record.categoria.toLowerCase();
  const ambito = record.ambito.toLowerCase();
  const combined = `${record.titolo} ${record.descrizione}`.toLowerCase();

  const profiles = new Set<ProfiloId>();

  if (
    cat.includes('produzione') ||
    cat.includes('sviluppo') ||
    cat.includes('tax credit') ||
    /\b(produttor[ei]|imprese di produzione|pmi|società di produzione|coproduttor[ei]|videogiochi)\b/.test(
      combined
    )
  ) {
    profiles.add('Società di produzione');
  }

  if (
    cat.includes('scrittura') ||
    /\b(autori|sceneggiatur[ae]|sceneggiatori|giovani creativi|alumni tfl)\b/.test(combined)
  ) {
    profiles.add('Autori e Sceneggiatori');
  }

  if (
    cat.includes('scuole') ||
    cat.includes('educazione') ||
    ambito.includes('scuole') ||
    /\b(scuol[ae]|istituzioni scolastiche|terzo settore|alfabetizzazione|formazione|ets)\b/.test(
      combined
    )
  ) {
    profiles.add('Scuole, Enti formativi e Terzo Settore');
  }

  if (
    cat.includes('festival') ||
    cat.includes('promozione') ||
    /\b(festival|rassegn[ae]|esercenti|sale cinematografiche|circoli|circuiti)\b/.test(combined)
  ) {
    profiles.add('Festival, Rassegne ed Esercenti');
  }

  if (
    cat.includes('distribuzione') ||
    cat.includes('mercati') ||
    /\b(distributori|distribuzione|agent[ei] di vendita|vod|mercati|sales)\b/.test(combined)
  ) {
    profiles.add('Distributori e Agenti di vendita');
  }

  if (profiles.size === 0) {
    profiles.add('Società di produzione');
  }

  return Array.from(profiles);
}

export function parseIsoDate(str?: string): Date | null {
  if (!str) return null;
  const match = String(str).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

const IT_MONTHS_SHORT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

export function formatDateIT(dateObj: Date | null): string {
  if (!dateObj) return '';
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${dateObj.getFullYear()}`;
}

export function formatDateShortIT(dateObj: Date | null): string {
  if (!dateObj) return '';
  const d = dateObj.getDate();
  const m = IT_MONTHS_SHORT[dateObj.getMonth()] || '';
  return `${d} ${m} ${dateObj.getFullYear()}`;
}

export function normalizeStato(raw: string, scadenza: string, refDate: Date): StatoBando {
  const cleaned = raw.trim().toLowerCase();
  let stato: StatoBando = 'Scaduto';
  if (cleaned === 'aperto') stato = 'Aperto';
  else if (cleaned === 'in arrivo') stato = 'In arrivo';
  else if (cleaned === 'sospeso') stato = 'Sospeso';
  else if (cleaned === 'scaduto') stato = 'Scaduto';

  const parsed = parseIsoDate(scadenza);
  if (parsed && (stato === 'Aperto' || stato === 'In arrivo') && parsed < refDate) {
    stato = 'Scaduto';
  }
  return stato;
}

export function normalizeRecord(
  rawObj: Record<string, string | undefined>,
  fallbackIdx = 0,
  refDate = getReferenceToday(),
  usedSlugs?: Set<string>
): Bando {
  const titolo = (rawObj.titolo || '').trim();
  const ente = (rawObj.ente || '').trim();
  const rawAmbito = (rawObj.ambito || '').trim();
  const ambito = /^europeo\s*\/\s*internazionale$/i.test(rawAmbito)
    ? 'Sovranazionale'
    : rawAmbito || 'Altro';
  const categoria = (rawObj.categoria || '').trim() || 'Generale';
  const scadenza = (rawObj.scadenza || '').trim();
  const stato = normalizeStato(rawObj.stato || '', scadenza, refDate);
  const finestra_attesa = (rawObj.finestra_attesa || '').trim();
  const affidabilita = (rawObj.affidabilita || '').trim();
  const storico_2024 = (rawObj.storico_2024 || '').trim();
  const storico_2025 = (rawObj.storico_2025 || '').trim();
  const storico_2026 = (rawObj.storico_2026 || '').trim();
  const descrizione = (rawObj.descrizione || '').trim();
  const link = sanitizeExternalUrl(rawObj.link);
  const link_secondario = sanitizeExternalUrl(rawObj.link_secondario);
  const ultimo_aggiornamento = (rawObj.ultimo_aggiornamento || rawObj.aggiornato_al || '').trim();
  const portale_pa = (rawObj.portale_pa || '').trim();
  const credenziali_richieste = (rawObj.credenziali_richieste || '').trim();
  const documenti_base = (rawObj.documenti_base || '').trim();
  const massimale = (rawObj.massimale || '').trim();

  const baseSlug = slugify(rawObj.id || titolo || `bando-${fallbackIdx + 1}`) || `bando-${fallbackIdx + 1}`;
  let slug = baseSlug;
  if (usedSlugs) {
    let counter = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    usedSlugs.add(slug);
  }

  const profili = inferProponentProfiles({ categoria, titolo, descrizione, ambito });
  const _searchIndex = normalizeSearchText(
    [
      titolo,
      ente,
      ambito,
      categoria,
      stato,
      finestra_attesa,
      descrizione,
      storico_2024,
      storico_2025,
      storico_2026,
      portale_pa,
      ...profili,
    ].join(' ')
  );

  return {
    slug,
    titolo,
    ente,
    ambito,
    categoria,
    stato,
    scadenza,
    finestra_attesa,
    affidabilita,
    storico_2024,
    storico_2025,
    storico_2026,
    descrizione,
    link,
    link_secondario,
    ultimo_aggiornamento,
    portale_pa,
    credenziali_richieste,
    documenti_base,
    massimale,
    profili,
    _searchIndex,
  };
}

export function getReferenceToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseDatasetFromCSV(csvText: string, refDate = getReferenceToday()): Bando[] {
  const rows = parseCSV(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim().toLowerCase());
  const records: Bando[] = [];
  const seenKeys = new Set<string>();
  const usedSlugs = new Set<string>();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx] !== undefined ? row[idx] : '';
    });

    const titoloNorm = (obj.titolo || '').trim();
    const enteNorm = (obj.ente || '').trim();
    if (!titoloNorm || titoloNorm.toLowerCase() === 'titolo') continue;

    const dedupKey = `${normalizeSearchText(titoloNorm)}||${normalizeSearchText(enteNorm)}`;
    if (seenKeys.has(dedupKey)) continue;
    seenKeys.add(dedupKey);

    records.push(normalizeRecord(obj, i, refDate, usedSlugs));
  }

  return records;
}

export function getCountdownInfo(item: Pick<Bando, 'scadenza' | 'stato'>, refDate = getReferenceToday()): CountdownInfo {
  const dt = parseIsoDate(item.scadenza);
  if (dt) {
    const diffDays = Math.round((dt.getTime() - refDate.getTime()) / (1000 * 60 * 60 * 24));
    const formatted = formatDateShortIT(dt);

    if (diffDays < 0) {
      return { hasDate: true, formatted, diffDays, label: 'Scaduto', tone: 'expired' };
    }
    if (diffDays <= 5) {
      return {
        hasDate: true,
        formatted,
        diffDays,
        label: diffDays === 0 ? 'Oggi' : `Tra ${diffDays} ${diffDays === 1 ? 'giorno' : 'gg'}`,
        tone: 'urgent',
      };
    }
    if (diffDays <= 10) {
      return { hasDate: true, formatted, diffDays, label: `Tra ${diffDays} gg`, tone: 'soon' };
    }
    if (diffDays <= 15) {
      return { hasDate: true, formatted, diffDays, label: `Tra ${diffDays} gg`, tone: 'upcoming' };
    }
    return { hasDate: true, formatted, diffDays, label: `Tra ${diffDays} gg`, tone: 'open' };
  }

  if (item.stato === 'Sospeso') {
    return { hasDate: false, formatted: 'Sospeso', diffDays: null, label: 'Sospeso', tone: 'suspended' };
  }
  if (item.stato === 'Aperto') {
    return { hasDate: false, formatted: 'A sportello', diffDays: null, label: 'A sportello', tone: 'open' };
  }
  return { hasDate: false, formatted: 'Da definire', diffDays: null, label: 'Data non fissa', tone: 'neutral' };
}

export function getDeadlineGroupInfo(item: Pick<Bando, 'scadenza' | 'stato'>, refDate = getReferenceToday()): DeadlineGroup {
  const cd = getCountdownInfo(item, refDate);
  if (item.stato === 'Aperto' || item.stato === 'In arrivo') {
    if (cd.hasDate && cd.diffDays !== null && cd.diffDays >= 0) {
      if (cd.diffDays <= 5) {
        return { order: 0, key: 'within_5', label: 'In scadenza entro 5 giorni', tag: 'Entro 5 gg', tone: 'urgent' };
      }
      if (cd.diffDays <= 10) {
        return { order: 1, key: 'within_10', label: 'In scadenza entro 10 giorni', tag: 'Entro 10 gg', tone: 'soon' };
      }
      if (cd.diffDays <= 15) {
        return { order: 2, key: 'within_15', label: 'In scadenza entro 15 giorni', tag: 'Entro 15 gg', tone: 'upcoming' };
      }
      return { order: 3, key: 'after_15', label: 'Scadenza oltre 15 giorni', tag: 'Pianificabili', tone: 'open' };
    }
    return { order: 4, key: 'open_no_date', label: 'A sportello / Data da definire', tag: 'Continuo', tone: 'nodate' };
  }
  if (item.stato === 'Sospeso') {
    return { order: 5, key: 'suspended', label: 'Bandi sospesi', tag: 'Sospesi', tone: 'suspended' };
  }
  return { order: 6, key: 'expired', label: 'Archivio scaduti (storico e previsioni)', tag: 'Archivio', tone: 'expired' };
}

export function sortBandiByDeadline(list: Bando[], refDate = getReferenceToday()): Bando[] {
  const statusWeight: Record<StatoBando, number> = {
    Aperto: 0,
    'In arrivo': 1,
    Sospeso: 2,
    Scaduto: 3,
  };

  return [...list].sort((a, b) => {
    const grpA = getDeadlineGroupInfo(a, refDate);
    const grpB = getDeadlineGroupInfo(b, refDate);
    if (grpA.order !== grpB.order) return grpA.order - grpB.order;

    const dtA = parseIsoDate(a.scadenza);
    const dtB = parseIsoDate(b.scadenza);

    if (grpA.order <= 3 && dtA && dtB) {
      const diff = dtA.getTime() - dtB.getTime();
      if (diff !== 0) return diff;
    }

    const wA = statusWeight[a.stato] ?? 9;
    const wB = statusWeight[b.stato] ?? 9;
    if (wA !== wB) return wA - wB;

    if (dtA && dtB) {
      const diffPast = dtB.getTime() - dtA.getTime();
      if (diffPast !== 0) return diffPast;
    } else if (dtA) {
      return -1;
    } else if (dtB) {
      return 1;
    }

    return a.titolo.localeCompare(b.titolo, 'it');
  });
}

export function sortBandi(list: Bando[], mode: SortMode = 'deadline', refDate = getReferenceToday()): Bando[] {
  if (mode === 'ente') {
    return [...list].sort((a, b) => {
      const cmp = a.ente.localeCompare(b.ente, 'it');
      return cmp !== 0 ? cmp : a.titolo.localeCompare(b.titolo, 'it');
    });
  }
  if (mode === 'title') {
    return [...list].sort((a, b) => a.titolo.localeCompare(b.titolo, 'it'));
  }
  return sortBandiByDeadline(list, refDate);
}

export function buildWhatsAppShareText(item: Bando, pageUrl?: string): string {
  const cd = getCountdownInfo(item);
  const pa = getPaGuidance(item);
  const lines = [
    `*${item.titolo}*`,
    `${item.ente} — ${item.ambito} (${item.categoria})`,
    `Stato: ${item.stato}${cd.hasDate ? ` | Scadenza: ${cd.formatted} (${cd.label})` : ` | ${cd.label}`}`,
    `Portale invio: ${pa.portale}`,
  ];
  if (item.link) lines.push(`Avviso ufficiale: ${item.link}`);
  if (pageUrl) lines.push(`Scheda completa: ${pageUrl}`);
  return lines.join('\n');
}

export function buildICSContent(item: Bando): string | null {
  if (!parseIsoDate(item.scadenza)) return null;
  const dateCompact = item.scadenza.replace(/-/g, '');
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const pa = getPaGuidance(item);
  const escapeICS = (str: string) =>
    String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fund my project//Rassegna Bandi Audiovisivo//IT',
    'BEGIN:VEVENT',
    `UID:${dateCompact}-${item.slug}@fundmyproject`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dateCompact}`,
    `DTEND;VALUE=DATE:${dateCompact}`,
    `SUMMARY:${escapeICS(`Scadenza bando: ${item.titolo}`)}`,
    `DESCRIPTION:${escapeICS(`Ente: ${item.ente}\nAmbito: ${item.ambito}\nPortale: ${pa.portale}\nLink: ${item.link}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function getSampleBandi(refDate = getReferenceToday()): Bando[] {
  const usedSlugs = new Set<string>();
  return sortBandiByDeadline(
    SAMPLE_BANDI.map((row: RawBandoRow, idx: number) =>
      normalizeRecord(row as unknown as Record<string, string | undefined>, idx, refDate, usedSlugs)
    ),
    refDate
  );
}

export async function loadBandiAtBuildTime(csvUrl?: string): Promise<{
  items: Bando[];
  source: 'live' | 'sample';
  updatedAt: string;
}> {
  const refDate = getReferenceToday();
  const todayLabel = formatDateIT(refDate);
  const url = (csvUrl || '').trim();

  if (url && /^https?:\/\//i.test(url) && !url.includes('example-proxy.workers.dev')) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const csvText = await res.text();
        if (!/^\s*<!doctype html|<html[\s>]/i.test(csvText)) {
          const parsed = parseDatasetFromCSV(csvText, refDate);
          if (parsed.length > 0) {
            const sheetUpdated = parsed.map((r) => r.ultimo_aggiornamento).find(Boolean);
            return {
              items: sortBandiByDeadline(parsed, refDate),
              source: 'live',
              updatedAt: sheetUpdated || todayLabel,
            };
          }
        }
      }
    } catch {
      clearTimeout(timer);
    }
  }

  return {
    items: getSampleBandi(refDate),
    source: 'sample',
    updatedAt: todayLabel,
  };
}

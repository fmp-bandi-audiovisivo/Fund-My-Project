#!/usr/bin/env node
/**
 * Fund my project — Bandi Source Watcher (Deterministic SHA-256 Diff + AI Hook)
 *
 * Strategia low-cost:
 * 1. Controlla gli URL ufficiali e calcola SHA-256 del testo normalizzato (costo €0).
 * 2. Invoca l'LLM e accoda righe nel tab PROPOSTE_AI solo quando l'hash cambia.
 *
 * Uso locale:
 *   node scripts/bandi-watcher/check-sources.mjs --dry-run
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const isDryRun = process.argv.includes('--dry-run');
const statePath = path.resolve(process.cwd(), 'scripts/bandi-watcher/state.example.json');

const SAMPLE_SOURCES = [
  {
    id: 'mic-cinema',
    ente: 'MiC — DG Cinema e Audiovisivo',
    url: 'https://cinema.cultura.gov.it/',
  },
  {
    id: 'cips-scuola',
    ente: 'MiC — MIM CIPS',
    url: 'https://cinemaperlascuola.istruzione.it/',
  },
  {
    id: 'lazio-innova',
    ente: 'Regione Lazio — Lazio Innova',
    url: 'https://www.lazioinnova.it/',
  },
];

function normalizeHtmlToText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

async function loadState() {
  try {
    const raw = await fs.readFile(statePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { lastRun: null, hashes: {} };
  }
}

/**
 * Hook modulare per estrazione AI (da attivare quando LLM_API_KEY è configurata).
 */
async function extractStructuredProposal(source, snippet) {
  if (!process.env.LLM_API_KEY || isDryRun) {
    return {
      rilevato_il: new Date().toISOString().slice(0, 10),
      id_fonte: source.id,
      ente: source.ente,
      url_fonte: source.url,
      stato_proposto: 'DA_VERIFICARE',
      scadenza_proposta: '',
      sintesi_modifica: `Variazione rilevata (${snippet.length} caratteri analizzati). Abilitare LLM_API_KEY per riassunto automatico.`,
      approvato: 'NO',
    };
  }
  throw new Error('Integrazione API LLM non ancora collegata. Configurare provider in extractStructuredProposal().');
}

/**
 * Hook modulare per append sul tab PROPOSTE_AI di Google Sheets.
 */
async function appendToProposteSheet(proposals) {
  if (!process.env.GOOGLE_SHEETS_SPREADSHEET_ID || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON || isDryRun) {
    console.log(`[dry-run] Proposte pronte per PROPOSTE_AI: ${proposals.length}`);
    for (const p of proposals) {
      console.log(`  - ${p.ente} (${p.url_fonte}): ${p.sintesi_modifica}`);
    }
    return;
  }
  throw new Error('Integrazione Google Sheets API non ancora collegata. Configurare service account in appendToProposteSheet().');
}

async function main() {
  const prevState = await loadState();
  const changed = [];

  console.log(`Fund my project watcher — modalità: ${isDryRun ? 'DRY RUN (zero scritture, zero costi AI)' : 'LIVE'}`);
  console.log(`Fonti monitorate: ${SAMPLE_SOURCES.length}`);

  if (isDryRun) {
    const fakeHash = sha256('snapshot-esempio');
    const demoProposals = [];
    for (const src of SAMPLE_SOURCES) {
      const prevHash = prevState.hashes?.[src.id];
      const hasChange = !prevHash || prevHash !== fakeHash;
      console.log(`  [${hasChange ? 'DIFF' : 'OK'}] ${src.id} -> ${src.url}`);
      if (hasChange) {
        demoProposals.push(await extractStructuredProposal(src, 'dry-run'));
      }
    }
    await appendToProposteSheet(demoProposals);
    return;
  }

  for (const src of SAMPLE_SOURCES) {
    try {
      const res = await fetch(src.url, { headers: { 'user-agent': 'FundMyProjectWatcher/1.0' } });
      if (!res.ok) {
        console.warn(`  [WARN] ${src.id} HTTP ${res.status}`);
        continue;
      }
      const text = normalizeHtmlToText(await res.text());
      const hash = sha256(text);
      if (prevState.hashes?.[src.id] !== hash) {
        console.log(`  [DIFF] ${src.id} cambiato`);
        changed.push(await extractStructuredProposal(src, text.slice(0, 6000)));
      } else {
        console.log(`  [OK]   ${src.id} invariato`);
      }
    } catch (err) {
      console.warn(`  [ERR]  ${src.id}: ${err.message}`);
    }
  }

  if (changed.length > 0) {
    await appendToProposteSheet(changed);
  } else {
    console.log('Nessuna variazione rilevata. Zero chiamate AI effettuate.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

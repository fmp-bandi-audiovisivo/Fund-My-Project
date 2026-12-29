# Automazione Aggiornamento Bandi (`PROPOSTE_AI` Human-in-the-Loop)

Questo modulo riduce al minimo il tempo speso da Roberto per monitorare i portali istituzionali, **senza mai pubblicare dati non verificati**.

## Flusso a 2 tab su Google Sheets

1. **Tab `LIVE`** *(solo lettura dal sito)*: contiene i bandi approvati e pubblicati online tramite Cloudflare Worker proxy.
2. **Tab `PROPOSTE_AI`** *(scritto dal watcher)*: contiene solo le righe proposte quando una fonte ufficiale cambia rispetto all'ultimo controllo.

Colonne consigliate per `PROPOSTE_AI`:
`rilevato_il | titolo | ente | url_fonte | stato_proposto | scadenza_proposta | sintesi_modifica | approvato (SI/NO) | note_roberto`

## Architettura Low-Cost (~€1–5/mese)

1. **Step 1 — Diff deterministico (`€0`)**: Node 22 scarica il testo HTML delle pagine monitorate, normalizza gli spazi e calcola `SHA-256`. Se l'hash coincide con lo stato salvato, lo script termina subito (**zero token AI consumati**).
2. **Step 2 — Estrazione strutturata con LLM economico**: solo sulle pagine realmente cambiate, si richiama un modello compatto (es. Gemini Flash o GPT-4o-mini) per estrarre JSON strutturato (stato, nuova scadenza, sintesi variazione, portale PA).
3. **Step 3 — Scrittura in `PROPOSTE_AI`**: le bozze vengono accodate al foglio Google tramite Service Account (`GOOGLE_SERVICE_ACCOUNT_JSON` + `GOOGLE_SHEETS_SPREADSHEET_ID`).
4. **Step 4 — Revisione di Roberto (5 minuti)**: Roberto legge solo le righe nuove in `PROPOSTE_AI`, verifica il link ufficiale e copia/approva verso `LIVE`.

## Test locale (Dry Run)

```bash
npm run watcher:dry-run
```

Lo script esegue una simulazione a costo zero senza chiamare LLM né scrivere su Google Sheets.

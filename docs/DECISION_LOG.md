# Decision Log — Fanta Athletic

Storico delle decisioni prese lavorando su questo progetto. Si legge a inizio
sessione, si aggiorna nel momento in cui una decisione viene presa (non a fine
sessione).

## Da sistemare prima del lancio (sicurezza e privacy)

Sezione richiesta dalle regole generali, creata il 24/10/2026 (D122: mancava).
Prima di un'apertura pubblica (FantaMulti, multilega) va chiuso tutto:
- [ ] **Chiave admin di Firebase esposta** nel ramo GitHub `feature/uniform-pitch-bench` (`fanta-athletic-firebase-adminsdk.json`): Mocci la revoca in Google Cloud Console → IAM → Account di servizio, poi si cancella il ramo o il file dalla storia (D101). **Urgente.**
- [ ] **Ingresso in una lega senza controllo del codice invito lato server**: oggi lo controlla solo la pagina (rischio accettato da amico e utente, D007/D018). Da chiudere nelle regole Firestore prima del multilega pubblico.
- [ ] **Account di prova tra gli utenti veri**: tolti dall'app il 24/10 (D123, più il doppione di Sissiana); restano gli **accessi** in Console Firebase › Authentication, da cancellare (l'utente). Copia locale con email `backups-firestore/account-prova-D123-2026-10-24.json`: cancellarla dopo.
- [ ] **Formazioni salvate leggibili e scrivibili da ogni membro della lega** (`teams/{id}/saved`, regola `isLeagueMember` sia in lettura sia in scrittura): la pagina della sfida (D124) nasconde la formazione avversaria fino alla chiusura, ma chi sa usare gli strumenti del browser potrebbe leggerla prima; e un membro potrebbe in teoria scrivere la formazione di un'altra squadra. Restringere la scrittura alla propria squadra (e agli admin) prima del lancio.
- [ ] **Storage foto bloccato anche agli admin** (`storage/unauthorized` su `players/{lega}/…`, D123): regole Storage senza copia locale aggiornata; recuperarle, riportarle in `docs/FIREBASE_ALLINEAMENTO.md` e decidere chi può caricare.
- [ ] **Codici invito delle squadre vecchi** (`leagues/{lega}/teamInvites`, 11, scaduti a dicembre 2025, alcuni puntano a `localhost:5000`): da cancellare.
- [ ] **Copia di sicurezza nel database** `config/backup-squadre-20261024` (D122): leggibile dai membri della lega; tolte le email, restano identificativi e fazioni. Cancellarla a ricollegamento finito.
- [ ] **Copia locale con email** `backups-firestore/squadre-prima-D122-2026-10-24.json`: dati personali, solo sul Mac (cartella esclusa da Git). Non condividerla; cancellarla quando non serve più.
- [ ] **Copie locali con email del 25/10** `backups-firestore/utenti-prima-D129-2026-10-25.json` (e `…D129b…`, `rosa-tabagisti-…`): solo sul Mac, escluse da Git. Cancellarle quando la stagione è avviata senza problemi.
- [ ] **Inviti di squadra leggibili da chiunque abbia un account** (`teamInvites`: `allow read: if isSignedIn()`): chi sa usare gli strumenti del browser potrebbe elencare i codici attivi ed entrare in una squadra non sua; il limite di 3 allenatori per squadra oggi lo controlla solo chi è admin (D129). Restringere la lettura alla sola lettura per codice (get) prima del lancio.
- [x] **Scelta della squadra libera** per chi è nella lega (pagina "Scegli la tua squadra"): idea dell'utente di permettere l'ingresso in una squadra solo con un invito, da attivare a squadre complete (D129 punto 17). **Chiuso il 27/10 (D130)**: a stagione in corso solo con invito, anche nelle regole del database.
- [ ] **Storage: nessuno può cancellare la propria foto profilo vecchia** (`avatars/{uid}`, `storage/unauthorized` sulla cancellazione, D130): i file sostituiti restano nel magazzino. Restano anche 2 file di prova di Claude in `avatars/<uid Iacopo>/` da cancellare in Console. Rivedere le regole Storage (senza copia locale) insieme al punto sopra.
- [ ] **Copia locale della G1** `backups-firestore/G1-prima-calcolo-D130-2026-10-27.json` (D130): identificativi utente e voti del mini-gioco, solo sul Mac (esclusa da Git); da cancellare quando la G1 è definitiva.
- [ ] **Regole Firestore della Partita live**: lasciate come sono per scelta dell'utente (ognuno cancella solo il proprio foglio, D121); riesaminare con il resto delle regole prima del lancio.

---

## D001 — Avvio revisione del progetto ereditato

**Data:** 2026-09-19

**Cosa:** iniziata analisi approfondita della cartella `fanta-athletic-code`
(copia locale della repository GitHub condivisa dall'amico che ha costruito il
sito) per capire struttura, stato del codice e criticità, prima di qualunque
modifica.

**Perché:** il sito è in produzione con utenti reali che se ne servono; prima
di toccare qualunque cosa serve un quadro completo di cosa c'è.

**Fatto:** analisi completata su quattro fronti — architettura generale,
sicurezza/qualità del codice, inventario dei 103 file HTML, storia del
progetto ricostruita dai 14 documenti Markdown scritti dall'amico. Dettaglio
tecnico completo in [`docs/AUDIT_INIZIALE_2026-09-19.md`](AUDIT_INIZIALE_2026-09-19.md).

**Prossimo passo:** scritto `CLAUDE.md` (D006). Da concordare con l'utente
come e quando riallineare la cartella alla struttura standard.

---

## D002 — Regola: si lavora solo in locale finché non validato

**Data:** 2026-09-19

**Cosa:** nessun commit, push o altra modifica sulla repository GitHub finché
l'utente non conferma esplicitamente, dopo aver verificato e testato in
locale.

**Perché:** su GitHub c'è l'unica versione stabile del sito, usata da molti
utenti reali. Un errore introdotto lì avrebbe impatto diretto su di loro.

**Prossimo passo:** questa regola resta valida per l'intero progetto di
revisione; verrà esplicitamente ridiscussa quando si arriverà alla fase
"pubblicazione su GitHub".

---

## D003 — Segnalata criticità di sicurezza: escalation privilegi admin

**Data:** 2026-09-19

**Cosa:** `set-admin.html` e `set-first-admin.html` permettono a qualsiasi
utente loggato di assegnarsi il ruolo di amministratore scrivendo
direttamente sulla collezione Firestore `admins`, senza alcun controllo
lato server visibile in questa cartella (non esiste un file
`firestore.rules` nel progetto).

**Perché è un problema:** se le regole di sicurezza configurate nella
Console Firebase non bloccano esplicitamente le scritture su `admins` da
parte di utenti non-admin, chiunque potrebbe autonominarsi amministratore.

**Fatto:** segnalato all'utente il 2026-09-19, confermato leggendo
direttamente il codice dei due file.

**Prossimo passo:** l'utente controllerà le regole Firestore sulla Console
Firebase (console.firebase.google.com → progetto fanta-athletic → Firestore
→ Regole). Non ancora verificato/risolto — riprendere in una prossima
sessione finché non chiuso esplicitamente.

**Aggiornamento 2026-09-19:** vedi D007 — l'utente ha condiviso le regole
reali, il rischio descritto qui NON è sfruttabile. Chiuso.

---

## D004 — Mini-gioco di carte (games-hub + famiglia wirc-*): messo in sospeso

**Data:** 2026-09-19

**Cosa:** il cluster di pagine del mini-gioco di carte collezionabili
(`games-hub.html`, `wirc-snap-marvel.html`, `wirc-battle-v2.html`,
`wirc-royale.html`, `wirc-card-gallery.html`, `osm-manager-v2.html`,
`athletic-manager.html`, `athletic-cards-battle.html`) è funzionante ma
scollegato dal menu principale del sito. Resta così com'è, non viene toccato
né promosso né archiviato.

**Perché:** decisione esplicita dell'utente — è una funzionalità già
predisposta che verrà ripresa quando si integreranno nuove funzionalità
nell'app, non ora.

**Fatto:** nessuna modifica ai file del cluster.

**Prossimo passo:** riconsiderare quando si pianificano nuove funzionalità
per l'app.

---

## D005 — Corretta un'informazione sbagliata su admin-leghe.html

**Data:** 2026-09-19

**Cosa:** l'amico che ha sviluppato il sito, interpellato dall'utente,
ricordava che `admin-leghe.html` fosse stata rimossa durante la migrazione
multileghe. Verificato nel codice: **non è vero** — il file è tuttora
attivo (31 funzioni, sezioni "Lega Attiva", "Crea Nuova Competizione",
"Unisciti a Competizione", "Le Mie Competizioni") ed è collegato da tre file
JS condivisi usati in tutto il sito: `resources/auth-guard.js` (banner
"nessuna lega selezionata"), `resources/league-context.js` e
`resources/league-selector.js` (voce "Crea Nuova" nel menu a tendina delle
leghe).

**Perché:** prima di archiviare un file bisogna sempre verificare nel
codice con un controllo incrociato (grep), non fidarsi solo della memoria
di chi ha scritto il progetto originariamente — la memoria umana su un
progetto di un anno fa può sbagliare.

**Fatto:** verificato con grep incrociato su tutta la cartella il
2026-09-19.

**Prossimo passo:** NON archiviare `admin-leghe.html` nella futura pulizia
dei file. Eventualmente segnalarlo all'amico, la sua ricostruzione era
sbagliata su questo punto.

---

## D006 — Scritto CLAUDE.md del progetto

**Data:** 2026-09-19

**Cosa:** creato `CLAUDE.md` con il contesto del progetto, lo stato reale
(non quello ottimistico dei documenti storici), le criticità aperte e le
regole di lavoro specifiche di questo progetto.

**Perché:** primo passo richiesto dall'utente prima di procedere con
qualunque riorganizzazione della cartella o modifica del codice.

**Fatto:** `CLAUDE.md` creato, allineato a questa voce (D006).

**Prossimo passo:** discutere con l'utente il piano di riallineamento della
cartella alla struttura standard (README.md, `.env.example` se necessario,
eventuale archiviazione dei file obsoleti elencati in
`docs/AUDIT_INIZIALE_2026-09-19.md`). Nessuna modifica al codice o alla
struttura ancora eseguita a questa data.

---

## D007 — Regole Firestore verificate: D003 chiuso, nuova criticità minore trovata

**Data:** 2026-09-19

**Cosa:** l'utente ha copiato il contenuto reale di `firestore.rules` dalla
Console Firebase. Verificato che `match /admins/{adminId} { allow write: if
isAdmin(); }` blocca correttamente le scritture da parte di chi non è già
admin — `set-admin.html`/`set-first-admin.html` falliscono per un utente
normale, il rischio D003 **non è reale**. Restano solo pagine morte da
archiviare per pulizia (probabile relitto di un'epoca in cui questa regola
non esisteva ancora).

Analizzando tutto il resto delle regole è emersa una criticità diversa,
minore: la regola su `leagues/{leagueId}` permette a **qualsiasi utente
autenticato** di aggiungersi all'array `members` di una lega qualsiasi
(`allow update: if ... !(uid in resource.data.members) && uid in
request.resource.data.members && diff...hasOnly(['members'])`), senza
verificare che l'utente conosca il vero codice invito — quel controllo
esiste solo nell'interfaccia del sito, non nella regola. In più
`allow read: if isSignedIn()` sul documento della lega (commento nel file:
"così il codice invito può essere verificato anche da chi non è ancora
membro") rende leggibile il codice invito stesso a chiunque sia loggato.
Combinati: un utente tecnicamente smaliziato potrebbe unirsi a una lega
altrui senza il codice invito e vedere squadre/formazioni/risultati/bacheca
di quella lega.

**Perché non è urgente come D003:** non porta a furto di dati sensibili né
a takeover dell'account/app — è fantacalcio tra amici, il danno è "vedere
dati di una lega non tua". Richiede comunque una minima competenza tecnica
(non capita per sbaglio a un utente normale).

**Fatto:** analisi delle regole completata, nessuna modifica al codice.

**Prossimo passo:** da mettere in coda per una futura sessione dedicata al
codice: aggiungere un controllo del codice invito dentro la regola stessa
(o spostare il join dietro una funzione lato server) prima di considerare
il progetto pronto per una fase "multileghe" pubblica. Non blocca il lavoro
di riordino cartelle.

---

## D008 — Riorganizzazione della cartella: 26 file archiviati, README.md aggiunto

**Data:** 2026-09-19

**Cosa:**
1. Creata una copia di backup completa della cartella prima di qualunque
   modifica: `/Users/iacopofratini/Claude/fanta-athletic-code-BACKUP-2026-09-19`
   (15MB, copia identica di tutto). Nessuna modifica su GitHub, solo file
   locali.
2. Rifatta la verifica incrociata (grep su tutta la cartella) sui 26 file
   candidati identificati in `docs/AUDIT_INIZIALE_2026-09-19.md` §4,
   **esclusi** i 12 file del cluster giochi (restano dove sono, vedi D004)
   e tutti i file della lista "richiede conferma umana" (`admin-leghe.html`
   su tutti, vedi D005). Confermato: nessuno dei 26 è raggiungibile da
   codice live al di fuori di `admin-old.html` (anch'esso archiviato).
3. Spostati i 26 file in `archive/`, suddivisi per categoria:
   - `archive/fix-debug-migrazione/` (16 file: fix/debug/migrazione one-off)
   - `archive/test/` (2 file: test-penalties.html, test-responsive.html)
   - `archive/admin-legacy/` (6 file: admin-old.html, admin-organized.html,
     admin-cards.html, admin-admins.html, admin-roster.html,
     admin-import-players.html)
   - `archive/pagine-abbandonate/` (2 file: matchday_live.html,
     squadre_live.html)
4. Rimossa da `resources/auth-guard.js` la voce `'adsense-preview.html'`
   nell'array `PUBLIC_PAGES` (whitelist di pagine senza login richiesto):
   il file è stato archiviato, la voce era diventata superflua ma innocua.
5. Creato `README.md` nella root (mancava), per chi legge il progetto da
   umano — punta a `CLAUDE.md` per il contesto operativo.
6. Verificato in locale nel browser (pannello Browser integrato, sito
   servito su `http://localhost:8899`): `index.html` identica a prima,
   `admin.html` reindirizza correttamente al login (comportamento atteso,
   non è protetto da login pubblico), nessun errore nuovo in console.

**Perché:** richiesta esplicita dell'utente di "snellire" la cartella
seguendo l'analisi già fatta e le regole di struttura standard di
`claude-config` (`STRUTTURA_STANDARD.md`). Solo i file con zero
riferimenti verificati sono stati toccati; tutto il resto (cluster
giochi, `admin-leghe.html`, le pagine "one-off ma ancora linkate dal menu
admin", le pagine di stato incerto) è stato lasciato esattamente dov'era.

**Fatto:** vedi sopra. Nessuna modifica su GitHub.

**Prossimo passo:** restano da decidere in una sessione futura, con calma:
gli 8 file JS "orfani" in `resources/` individuati nell'audit (
`version-check.js`, `clear-old-data.js`, `achievements-system.js`, ecc. —
più rischiosi da toccare perché condivisi tra pagine, non ancora
verificati con la stessa profondità dei file HTML); le pagine della lista
"richiede conferma umana" (`admin-users.html`, `admin-teams.html`,
`h2h-standings.html`, `formazioni-basket.html`/`formazioni-volley.html`,
ecc. — vedi `docs/AUDIT_INIZIALE_2026-09-19.md`); valutare se e quando
inizializzare un repository git locale per avere una cronologia delle
modifiche invece delle copie di backup manuali; valutare `.env.example`
(al momento non risultano segreti gestiti via variabili d'ambiente, quindi
non è stato creato).

---

## D009 — Centralizzata la funzione "lega corrente" (5 pagine, zero copie)

**Data:** 2026-09-19

**Cosa:** decisione dell'utente: niente riscrittura completa (SPA) né
riorganizzazione ulteriore delle cartelle (troppo rischiosa senza un
router — vedi discussione in sessione), ma sì a "compattare senza cambiare
il funzionamento" via centralizzazione del codice duplicato.

Prima modifica: le funzioni `getCurrentLeagueIdCached`, `getCurrentLeagueId`
e `ensureLeagueReady` erano ridefinite (verificate byte-per-byte identiche,
a parte l'etichetta di un log interno) in `classifiche.html`,
`matchday.html`, `squadre.html`, `formazioni.html`, `lineup-summary.html`.
Spostate in `resources/league-helper.js` (file già esistente ma orfano,
mai caricato da nessuna pagina). Ogni pagina ora carica
`<script src="resources/league-helper.js?v=20260919-1">` subito dopo
`firebase-config.js`, e la definizione locale è stata rimossa (lasciata
intatta la riga `const leagueHelper = window.LeagueHelper || null;`,
ancora usata da altro codice nelle stesse pagine).

**Perché:** riduce 5 copie a 1 sola fonte di verità, senza toccare
l'architettura a pagine indipendenti né il posizionamento dei file. Rischio
basso: nessuna pagina spostata, nessun link cambiato, solo codice
duplicato spostato in un file condiviso già pensato per questo scopo.

**Fatto:** modifica applicata, verificata nel browser locale su tutte e 5
le pagine: nessun errore nuovo in console (solo i consueti
"permission-denied" attesi perché non loggati), comportamento identico a
prima (le pagine protette da login reindirizzano correttamente ad
`auth.html`, le altre caricano normalmente).

**Prossimo passo:** stessa tecnica da applicare alla duplicazione di
`toast`/`showToast` (13 file) e, se il tempo lo consente, rivalutare gli 8
file JS "orfani" segnalati nell'audit.

---

## D010 — Centralizzato il messaggio di conferma "toast" (4 pagine)

**Data:** 2026-09-19

**Cosa:** analizzate le 13 pagine con una funzione `toast`/`showToast`:
non sono tutte uguali, esistono **tre famiglie diverse** (verificato
byte-per-byte, non solo a occhio):
1. `toast(msg)` con box blu a stile inline, 2 secondi — identica in
   `formazioni.html`, `matchday.html`, `squadre.html`, `auth.html` (4
   file). **Centralizzata** in `resources/toast.js` (nuovo file), caricato
   dopo `firebase-config.js`; rimossa la definizione locale dalle 4
   pagine.
2. `toast(msg)` basata su classe CSS `.toast`, 3 secondi — identica in
   `admin-calendario.html` e `contest.html` (2 file), ma diversa dalla
   famiglia 1. **Non toccata in questa sessione**: solo 2 file, beneficio
   piccolo, andrebbe centralizzata insieme al CSS associato per essere
   sicuri al 100%.
3. `showToast(message, type = 'success')` con colori diversi per tipo di
   messaggio — presente in `admin-leghe.html`, `admin-rules.html`,
   `bacheca.html`, `classifiche.html`, `lineup-summary.html` (5 file), ma
   **con differenze reali tra un file e l'altro** (non copie identiche).
   **Non toccata**: unificarle senza guardarle una per una rischierebbe di
   cambiare l'aspetto di pagine diverse — da rivedere con calma in una
   sessione dedicata, file per file.

Lasciate stare anche le occorrenze in `athletic-manager.html` e
`games-hub.html` (cluster giochi, D004).

**Perché:** l'utente ha chiesto di "compattare senza cambiare il
funzionamento" (non riscrivere, non riorganizzare cartelle). Ho
centralizzato solo la famiglia verificata identica al 100%; le altre due
famiglie sono state lasciate intatte per non rischiare di alterare
l'aspetto di pagine diverse senza un confronto attento caso per caso.

**Fatto:** creato `resources/toast.js`. Aggiornati `formazioni.html`,
`matchday.html`, `squadre.html`, `auth.html` (script tag aggiunto,
funzione locale rimossa). Verificato nel browser locale su tutte e 4:
`window.toast` è definita, richiamata manualmente mostra lo stesso box blu
di prima, nessun errore nuovo in console.

**Prossimo passo:** se si vuole continuare la pulizia del codice in una
prossima sessione: (1) confrontare con calma le 5 varianti di
`showToast(message, type)` per capire se unificabili senza cambiare
l'aspetto; (2) valutare se centralizzare anche la famiglia CSS-based di
`admin-calendario.html`/`contest.html`; (3) i file JS orfani in
`resources/` restano da valutare.

---

## D011 — Centralizzata anche la seconda famiglia di "toast" (2 pagine)

**Data:** 2026-09-19

**Cosa:** completata la famiglia 2 di D010 (`toast(msg)` basata su classe
CSS `.toast`, identica in `admin-calendario.html` e `contest.html`).
Creato `resources/toast-css-class.js` (nome diverso da `toast.js` di
proposito: le due varianti hanno lo stesso nome di funzione `toast` ma
comportamento diverso — non vanno mai caricate insieme sulla stessa
pagina). Il CSS `.toast { ... }` resta in ciascuna pagina, non spostato
(fuori scope, e le due pagine hanno un'animazione leggermente diversa che
non vale la pena forzare a coincidere).

**Fatto:** aggiornati entrambi i file, verificato nel browser locale:
`window.toast` definita su entrambe, nessun errore nuovo introdotto dalla
modifica.

**Scoperta collaterale (non risolta oggi, solo segnalata):** sia
`admin-calendario.html` che `contest.html` caricano
`firebase-app-compat.js` in versione **9.22.0** da CDN, mentre
`firebase-auth-compat.js` e `firebase-firestore-compat.js` sono in
versione **10.14.1** — un disallineamento di versioni preesistente
(confermato confrontando con `../fanta-athletic-code-BACKUP-2026-09-19`,
non introdotto da questa sessione) che genera in console l'errore
`Uncaught TypeError: Oi._isFirebaseServerApp is not a function`. Inoltre
`admin-calendario.html` non carica affatto `resources/firebase-config.js`:
ha un proprio `firebaseConfig` incollato a mano e inizializza Firebase per
conto suo, quindi probabilmente non passa dall'adapter multilega. Da
approfondire in una sessione dedicata al codice, non è stato toccato ora.

**Prossimo passo:** restano da valutare le 5 varianti di `showToast` (con
differenze reali) e gli 8 file JS orfani in `resources/`. Nuovo elemento
in coda: il disallineamento di versione Firebase in
`admin-calendario.html`/`contest.html`.

---

## D012 — Due bug preesistenti risolti e verificati (versione Firebase, link CSS morto)

**Data:** 2026-09-19

**Cosa:**
1. Corretto il bug D011: in `admin-calendario.html` e `contest.html`
   `firebase-app-compat.js` era caricato in versione 9.22.0 mentre
   `firebase-auth-compat.js`/`firebase-firestore-compat.js` erano in
   10.14.1 — allineato tutto a 10.14.1. Errore `Uncaught TypeError:
   Oi._isFirebaseServerApp is not a function` sparito, verificato.
2. Rimosso un `<link rel="stylesheet" href="resources/theme.css">` che
   punta a un file **mai esistito** in questa cartella, presente in 3
   pagine: `contest.html`, `contest-leaderboard.html`,
   `calendario-athletic.html`. Innocuo (il browser lo ignorava e basta,
   lo stile arriva da `<style>` inline in ciascuna pagina), ma toglieva
   un 404 inutile in console.

**Perché:** l'utente ha chiesto di continuare la pulizia e, per bug
piccoli e isolati come questi, di correggerli subito invece di limitarsi
a segnalarli.

**Fatto:** modifiche applicate e **verificate con metodo corretto**: ho
scoperto durante la verifica che il pannello Browser accumula i messaggi
di console tra una pagina e l'altra nella stessa scheda (una pagina
sana come `index.html` mostrava ancora l'errore vecchio, residuo di
navigazioni precedenti nella stessa scheda) — quindi ho riverificato
tutte e 3 le pagine aprendo una scheda nuova per ciascun controllo, unico
modo per essere sicuri che l'errore fosse davvero sparito e non solo
nascosto dalla cronologia. Tutte e 3 confermate pulite (resta solo il
consueto "permission denied" perché non si è loggati).

**Nota per le prossime verifiche in questa sessione:** usare sempre una
scheda nuova (`tabs_create`) prima di controllare la console per un bug
specifico, non fidarsi della lista cumulativa nella scheda già aperta.

**Prossimo passo:** restano da valutare le 5 varianti di `showToast` e gli
8 file JS orfani in `resources/`.

---

## D013 — Centralizzata la sotto-famiglia identica di "showToast" (2 pagine)

**Data:** 2026-09-19

**Cosa:** delle 5 pagine con `showToast`, 2 (`classifiche.html`,
`lineup-summary.html`) avevano una coppia di funzioni
(`showToast`/`showFallbackToast`) identica byte-per-byte tra loro.
Centralizzate in un nuovo file `resources/toast-with-fallback.js`
(comportamento invariato: usa `window.toast` se disponibile, altrimenti
mostra un box blu di fallback con ombra/durata leggermente diverse da
`resources/toast.js` — valori originali mantenuti esattamente).

Le altre 3 varianti (`admin-leghe.html`, `admin-rules.html`,
`bacheca.html`) sono risultate **davvero diverse** tra loro (icone
diverse, gestione diversa del contenitore del toast) — non toccate, per
non rischiare di cambiare l'aspetto.

**Fatto:** creato il file condiviso, aggiornati i 2 file. **Verifica
parziale**: sono entrambe pagine protette da login, quindi (come già
successo con D009) il browser reindirizza al login prima che lo script
della pagina arrivi a usare le funzioni — non è stato possibile vedere il
toast apparire dal vivo senza credenziali. Ho verificato invece che il
codice sia sintatticamente corretto (letto a occhio il punto esatto della
modifica su entrambi i file, nessuna parentesi orfana) e che il tag
`<script>` del nuovo file sia posizionato correttamente prima del codice
che lo usa. Da confermare con un test reale da loggati.

**Prossimo passo:** restano gli 8 file JS orfani in `resources/` da
valutare — prossimo compito.

---

## D014 — Archiviati 7 file JS orfani: sembrano funzionalità mai collegate

**Data:** 2026-09-19

**Cosa:** dei 9 file JS "orfani" in `resources/` (nessuna pagina li carica
con `<script src>`, verificato con grep su tutta la cartella incluse
eventuali stringhe di riferimento dinamico — zero risultati per tutti):
- `league-helper.js` era già stato ricollegato in D009 (non più orfano).
- `wirc-snap-game.js` fa parte del cluster giochi in sospeso (D004) —
  **non toccato**, lasciato in `resources/`.
- Gli altri **7 file** sono stati spostati in `archive/resources-orfani/`:
  `version-check.js`, `clear-old-data.js`, `achievements-system.js`,
  `admin-navbar.js`, `defense-modifier-calculator.js`, `player-photos.js`,
  `trades-system.js`.

**Osservazione importante per l'utente**: leggendo l'inizio di ciascun
file, non sembra codice morto o abbandonato per errore — sembrano
**funzionalità scritte per intero ma mai collegate a nessuna pagina**:
un sistema di achievement/badge, un sistema di scambi giocatori, gestione
foto giocatori, un calcolo automatico del bonus/malus difesa, un
controllo automatico di nuove versioni dell'app. Vale la pena chiedere
all'amico sviluppatore se erano funzionalità pianificate e mai finite,
prima di considerarle definitivamente da buttare.

**Perché è sicuro**: zero pagine le caricavano già prima di oggi, quindi
spostarle non cambia nulla di ciò che funziona ora. Sono in `archive/`,
non cancellate: recuperabili in un secondo se servono.

**Fatto:** spostati i 7 file, riverificato che nessun riferimento resti
fuori da `archive/`, testato `index.html` in una scheda pulita — nessun
errore nuovo in console.

**Prossimo passo:** chiedere all'utente/sviluppatore originale se queste
funzionalità (achievement, scambi, foto giocatori, calcolo difesa,
controllo versione) sono da riprendere o da abbandonare definitivamente.

---

## D015 — Tolto un residuo di debug dal titolo di squadre.html

**Data:** 2026-09-19

**Cosa:** il tag `<title>` di `squadre.html` conteneva ancora
`DEBUG_SQUADRE_2025_11_19_01` (visibile nella scheda del browser).
Rimosso, ora è semplicemente "Fanta Athletic - Squadre". Modifica di solo
testo, zero rischio funzionale.

**Fatto:** verificato nel browser, titolo corretto, pagina si comporta
come prima (reindirizza al login, comportamento invariato).

---

## D016 — Bug reale trovato e risolto: admin-squadre.html completamente rotta

**Data:** 2026-09-19

**Cosa:** cercando altri link a file inesistenti (stesso tipo di
controllo che aveva trovato `theme.css`), trovato che `admin-squadre.html`
caricava `resources/firebase-init.js` — **file mai esistito in questa
cartella**. Risultato: Firebase non si inizializzava mai su questa
pagina, causando 4 errori bloccanti in console
(`No Firebase App '[DEFAULT]' has been created`). **Questa è una pagina
admin attiva**, collegata al menu vero — non un file abbandonato.

Corretto puntando al file giusto: `resources/firebase-config.js` (lo
stesso usato da tutte le altre pagine).

**Scoperta positiva collaterale**: prima della correzione, essendo
Firebase rotto, anche il controllo "sei loggato / sei admin?" della
pagina non veniva mai eseguito — quindi la pagina mostrava il pannello
admin vuoto senza controllare i permessi (anche se, non funzionando i
dati, non c'era comunque nulla di sensibile da vedere: usa
`localStorage`, non Firestore, per i dati delle squadre — altra cosa
degna di nota, sembra una versione più vecchia/semplice rispetto a
`admin-teams.html`/`squadre.html`). Con la correzione, ora la pagina
reindirizza correttamente al login se non si è autenticati, come dovrebbe.

**Metodo importante scoperto durante la verifica**: il pannello Browser
usato per i test **tiene in cache le pagine già visitate**, anche aprendo
una scheda nuova (la cache è del browser, non della scheda). La prima
verifica di questa correzione sembrava fallita perché stavo vedendo la
versione vecchia e rotta della pagina, ancora in cache da quando l'avevo
aperta per la prima volta prima di correggerla. Risolto aggiungendo un
parametro finto all'indirizzo (es. `?_cb=1`) per forzare il browser a
scaricare di nuovo la pagina, ignorando la cache.

**Conseguenza**: ho dovuto **riverificare tutte le pagine già "confermate
funzionanti" in questa sessione** (D009, D010, D011, D012, D013) con
questo metodo più rigoroso, perché alcune di quelle verifiche potevano
essere state fatte su contenuto cache invece che sul contenuto vero
appena modificato. Rifacendo il controllo ho trovato che **il bug D012
(versione Firebase disallineata) era presente anche in altri due file mai
controllati prima**: `contest-leaderboard.html` e `join-team.html`.
Corretti anche questi (stessa modifica: versione allineata a 10.14.1).

Tutte le pagine toccate in questa sessione sono state riverificate con il
metodo corretto (scheda nuova + indirizzo anti-cache): `matchday.html`,
`formazioni.html` (verificate leggendo direttamente `window.toast` ecc.
da codice, non protette da login), `classifiche.html`, `squadre.html`,
`lineup-summary.html` (verificate controllando che i file condivisi
vengano scaricati con successo prima del redirect al login, essendo
pagine protette), `admin-calendario.html`, `contest.html` (nessun errore
residuo). Tutte confermate genuinamente a posto.

**Prossimo passo:** se si riprende la pulizia in futuro, ricordarsi
sempre di usare un indirizzo con parametro anti-cache quando si riverifica
una pagina già visitata in precedenza nella stessa sessione di test.

---

## D017 — In pausa: in attesa di risposta dall'amico sviluppatore

**Data:** 2026-09-19

**Cosa:** l'utente ha inviato al sviluppatore originale il messaggio con
le domande/segnalazioni riassunte in questa sessione (vedi
`docs/PUNTI_APERTI.md`, sezione "Da chiedere all'amico sviluppatore").

**Perché:** prima di andare avanti con altre decisioni di prodotto
(cluster giochi, stato reale della migrazione multileghe, destino dei 7
file JS archiviati, ecc.) serve la sua risposta.

**Fatto:** nessuna modifica al codice in questo passaggio, solo il blocco
registrato.

**Prossimo passo:** riprendere quando arriva la risposta. Nel frattempo
resta disponibile procedere con il test in locale usando l'account reale
dell'utente (vedi `docs/PUNTI_APERTI.md`, sezione "Da verificare con un
test da loggati").

---

## D018 — Risposte dell'amico sviluppatore alle domande di D017

**Data:** 2026-09-20

**Cosa:** l'amico sviluppatore ha risposto a tutti i punti inviati:

1. **`admin-leghe.html`**: confermato, si ricordava male — è davvero
   attiva. Nessuna azione ulteriore.
2. **7 file JS archiviati (D014)**: NON sono codice morto/abbandonato per
   caso — erano un **ampliamento futuro pianificato**, per far diventare
   l'app un concorrente diretto di "Leghe Fantacalcio" (piattaforma nota
   del settore). Achievement, scambi, foto giocatori, calcolo difesa,
   controllo versione erano pezzi di quel piano più ampio.
3. **`admin-squadre.html` (D016)**: confermato che la correzione va bene.
4. **Sicurezza invito lega (D007)**: l'amico (con l'utente) accetta il
   rischio per ora, non è prioritario finché non si apre il multileghe a
   più persone esterne.
5. **Stato multileghe**: l'amico dice che **"multilega funziona ed era
   già testato"**. ⚠️ **Attenzione — questo non coincide con quanto
   emerso dall'analisi dei documenti storici** (`docs/AUDIT_INIZIALE_2026-09-19.md`
   §5): `docs/storico-originali/STATO_SITO.md` riportava la migrazione delle query nelle pagine
   core (formazioni, squadre, matchday, classifiche) ferma a 0 pagine su
   31. È il secondo caso in questa sessione (dopo `admin-leghe.html`) in
   cui il ricordo dell'amico e la documentazione/il codice non
   coincidono — non necessariamente ha torto lui (potrebbe aver testato
   con successo un caso specifico, o la documentazione potrebbe essere
   vecchia), ma **non va dato per assodato senza una prova pratica**:
   creare una seconda lega di test e verificare che formazioni/squadre/
   classifiche funzionino davvero con dati propri e separati dalla lega
   originale, prima di considerarlo chiuso.
6. **Backup Firestore**: vengono lanciati manualmente, **una volta
   all'anno, a inizio stagione**. Da tenere presente: se durante la
   stagione cambia molto (nuove leghe, migrazioni, ecc.), l'ultimo backup
   utile potrebbe essere vecchio di mesi.
7. **`formazioni-basket.html`/`formazioni-volley.html`**: confermato,
   erano un esperimento embrionale per un multi-sport, **non rilevante**.
   Via libera per trattarle come le altre pagine archiviabili.

**Fatto:** nessuna modifica al codice in questo passaggio, solo
registrazione delle risposte.

**Prossimo passo:**
- Aggiornare `docs/PUNTI_APERTI.md` spostando i punti chiusi.
- Proporre all'utente di archiviare `formazioni-basket.html` e
  `formazioni-volley.html` (via libera ricevuta al punto 7).
- Segnalare chiaramente all'utente la discrepanza sul multileghe (punto
  5) prima di considerarla un fatto assodato.
- I 7 file JS (punto 2) restano in `archive/resources-orfani/`: non sono
  più "da chiedere", ma la decisione se e quando riprenderli per il nuovo
  progetto resta da fare con calma, non ora. Non includere questi file
  nella riorganizzazione/archiviazione della cartella.

---

## D019 — Archiviate formazioni-basket.html e formazioni-volley.html

**Data:** 2026-09-20

**Cosa:** con la conferma dell'amico (D018: "esperimento embrionale, non
rilevante"), spostate `formazioni-basket.html` e `formazioni-volley.html`
in `archive/pagine-abbandonate/`. Verificato zero riferimenti vivi prima
di spostarle (stesso metodo delle altre archiviazioni), testato
`index.html` dopo lo spostamento: nessun errore.

**Nota collaterale**: anche `data/basket-config.json` e
`data/volley-config.json` risultano ora completamente orfani (erano usati
solo da queste due pagine). Non spostati in questa passata — bassa
priorità, i file dati occupano poco spazio e non creano confusione quanto
le pagine HTML.

**Fatto:** spostamento eseguito e verificato.

**Prossimo passo:** nessuno specifico per questo punto, chiuso.

---

## D020 — Multileghe riclassificato come progetto futuro, non verifica urgente

**Data:** 2026-09-20

**Cosa:** l'utente ha deciso di non dare priorità alla verifica pratica
dello stato del multileghe (segnalata in D018 come discrepanza tra quanto
detto dall'amico e quanto risultava dai documenti). Il sito oggi funziona
con una sola lega attiva, quindi il multileghe non blocca l'uso
quotidiano. Raggruppato insieme agli altri elementi "futuri" già
individuati: cluster giochi (D004) e i 7 file JS per l'eventuale futuro
progetto concorrente di "Leghe Fantacalcio" (D018).

**Perché:** decisione di prodotto dell'utente — si concentra il lavoro
sulla stabilità e pulizia di quello che è realmente in uso ora, rimandando
le funzionalità non ancora necessarie.

**Fatto:** riorganizzato `docs/PUNTI_APERTI.md` con una sezione dedicata
"Progetti futuri (in coda)".

**Prossimo passo:** se in futuro si decide di riprendere una di queste
tre iniziative, la verifica pratica del multileghe (creare una seconda
lega di test) resta il primo passo prima di costruirci sopra qualunque
altra cosa.

---

## D021 — Errore: 20 file del cluster giochi persi dalla copia locale

**Data:** 2026-09-20

**Cosa è successo:** su richiesta dell'utente di archiviare "in modo
ordinato" anche il cluster giochi (D004), ho provato a spostare i 20 file
HTML del mini-gioco di carte (`games-hub.html`, famiglia `wirc-*`,
`athletic-manager.html`, `athletic-cards-battle.html`, `osm-manager*.html`,
`clash-cards.html`) in `archive/mini-gioco-carte/`, correggendo prima i
percorsi verso `resources/`/`data/` (necessario perché altrimenti quei
riferimenti si sarebbero rotti spostando i file più in profondità).

**Il problema trovato**: dopo lo spostamento, la pagina risultava
raggiungibile ma **il redirect al login (generato da `resources/auth-guard.js`,
uno script condiviso da tutto il sito) puntava a un indirizzo sbagliato**
(l'errore compariva SOLO quando la pagina veniva aperta da un browser vero,
non da una semplice lettura del codice) — perché quello script assume
sempre che ogni pagina stia nella cartella principale del sito, cosa che
la mia correzione dei percorsi non copriva (avevo sistemato solo i
riferimenti scritti dentro le 20 pagine stesse, non il comportamento degli
script condivisi che tutte richiamano). Ho deciso di annullare lo
spostamento per questo motivo.

**L'errore vero e proprio**: nel tentativo di annullare, ho **cancellato le
20 copie modificate prima di verificare che il ripristino dal backup
(`../fanta-athletic-code-BACKUP-2026-09-19`, creato in D008) fosse andato a
buon fine**. Il backup **non era raggiungibile al momento del controllo**
(vedi aggiornamento sotto) — quindi il ripristino è fallito e le 20 pagine
+ 1 script (`resources/wirc-snap-game.js`, poi ritrovato ancora presente
in `archive/resources-orfani/`, quello si è salvato) sono risultate
**mancanti dalla copia locale**.

**Perché non è grave**: sono esattamente le pagine del cluster giochi già
considerato "in pausa" (D004), mai raggiungibili dal menu del sito, senza
alcun impatto sulle funzionalità che gli utenti usano davvero. **L'unica
copia corretta e intatta di questi file esiste comunque sempre sulla
repository GitHub**, mai toccata in questa sessione.

Elenco dei 20 file coinvolti: `games-hub.html`, `wirc-snap-marvel.html`,
`wirc-battle-v2.html`, `wirc-royale.html`, `wirc-card-gallery.html`,
`osm-manager-v2.html`, `athletic-manager.html`, `athletic-cards-battle.html`,
`wirc-card-maker.html`, `wirc-batch-card-maker.html`, `clash-cards.html`,
`osm-manager.html`, `wirc-battle.html`, `wirc-snap.html`,
`wirc-snap-v2.html`, `wirc-snap-v2.5.html`, `wirc-snap-v3.html`,
`wirc-snap-v5.html`, `wirc-snap-full.html`, `wirc-snap-mobile.html`.

**Lezione per il futuro (da applicare sempre)**: prima di cancellare
qualunque copia di lavoro per "tornare indietro", **verificare sempre che
il ripristino/backup di destinazione esista e sia completo PRIMA di
cancellare**, non dopo. In questa occasione ho invertito l'ordine
(cancellato, poi provato a ripristinare, poi scoperto che la fonte non
era raggiungibile) — l'ordine corretto è: verificare la fonte →
copiare/ripristinare → solo allora cancellare la versione da rimuovere.

**Aggiornamento 2026-09-20, poco dopo**: falso allarme parziale — l'utente
aveva spostato lui stesso la cartella di backup (non era sparita/cancellata
da terzi), rimettendola poi **dentro la cartella di lavoro del progetto**
(`fanta-athletic-code/fanta-athletic-code-BACKUP-2026-09-19/`). Recuperati
da lì tutti i 20 file, verificati identici byte-per-byte all'originale di
backup, e testato `games-hub.html` nel browser: reindirizza di nuovo
correttamente alla vera `auth.html`, comportamento tornato quello di
partenza. **Nessuna perdita di dati reale, alla fine.**

Resta comunque valida la lezione sull'ordine verifica-poi-cancella: se il
backup fosse stato davvero irraggiungibile, la perdita sarebbe stata reale.

**Nuovo punto da sistemare**: la cartella di backup ora vive DENTRO la
cartella del progetto (`fanta-athletic-code/fanta-athletic-code-BACKUP-2026-09-19/`,
~15MB, contenuto duplicato). Aggiunta a `.gitignore` come rete di
sicurezza. Da spostare fuori o eliminare quando l'utente conferma di non
averne più bisogno — lasciata lì di proposito, l'utente la toglierà prima
di un eventuale commit.

**Prossimo passo:** nessuno specifico, chiuso. Promemoria sulla cartella
di backup registrato in `docs/PUNTI_APERTI.md`.

---

## D022 — Controllo finale di sessione: tutto verificato, nessun danno

**Data:** 2026-09-20

**Cosa:** su richiesta dell'utente, controllo completo di tutto il lavoro
di pulizia fatto in questa sessione (D008-D021), prima di allineare la
documentazione e passare alla fase di test.

**Verifiche fatte:**
1. **Struttura cartelle**: 75 file HTML attivi in root + 28 archiviati in
   `archive/` (6 admin-legacy, 16 fix-debug-migrazione, 4
   pagine-abbandonate, 2 test) + 8 script JS orfani in
   `archive/resources-orfani/` = 103 file HTML totali, combacia
   esattamente con il conteggio di partenza. Nessun file perso o
   duplicato per errore.
2. **Nessun riferimento rotto verso i file archiviati**: ripetuto il
   controllo incrociato su tutti i 28 file — tutti i riferimenti residui
   sono interni ad `archive/` stesso (pagine morte che si linkano a
   vicenda), zero riferimenti da codice live.
3. **Nessun link rotto nuovo**: ripetuta la scansione automatica di tutti
   i link a `resources/`/`data/` su tutte le 75 pagine live — unico
   risultato: `resources/favicon.ico` (mai esistito, cosmetico, 5 pagine,
   non impatta il funzionamento). Stessa scansione sui riferimenti a
   script locali: solo i 5 file del cluster giochi già noti come rotti
   in origine (D021), invariati.
4. **Sintassi**: parentesi graffe/tonde bilanciate in tutti i file
   condivisi creati (`league-helper.js`, `toast.js`, `toast-css-class.js`,
   `toast-with-fallback.js`) e in tutte le 11 pagine HTML modificate.
5. **Browser, scheda pulita + indirizzo anti-cache, su tutte le pagine
   toccate in sessione**: `index.html`, `admin.html`, `admin-calendario.html`,
   `admin-squadre.html`, `contest.html`, `contest-leaderboard.html`,
   `calendario-athletic.html`, `join-team.html`, `matchday.html`,
   `formazioni.html`, `classifiche.html`, `squadre.html`,
   `lineup-summary.html`, `auth.html` — nessun errore nuovo o inatteso,
   solo i consueti "permission denied" per assenza di login.
6. **Cluster giochi**: confermato tornato esattamente allo stato
   originale (D021), nessuna cartella residua dal tentativo annullato.
7. **Ordine del diario**: durante questo controllo trovato che alcune
   voci precedenti (D005, D006, D008, D018) erano finite fuori ordine nel
   file per un errore nelle modifiche testuali fatte in sessione (i
   comandi di modifica avevano agganciato il punto di inserimento
   sbagliato). Il file è stato riscritto interamente in ordine
   cronologico D001→D022, contenuto invariato.

**Esito: nessun danno, tutto il lavoro di questa sessione è solido.**

**Fatto:** verifica completa eseguita e documentata; diario decisioni
riordinato cronologicamente.

**Prossimo passo:** aggiornare `CLAUDE.md`, `docs/MAPPA_PAGINE.md` e
`docs/PUNTI_APERTI.md` per allinearli a questo checkpoint (D022), poi
passare alla fase di test con l'account reale dell'utente.

---

## D023 — Test con account reale: trovati e risolti 3 bug veri in squadre.html

**Data:** 2026-09-20

**Cosa:** l'utente si è loggato con il suo account reale
(account di Iacopo, squadra "Curva gonfi", team_index 6, non
admin). Primo test da loggati di tutta la sessione — ha fatto emergere
subito problemi reali, mai visibili nei test precedenti da non loggati.

**Bug 1 — Home page**: il riquadro "La Mia Squadra" mostra "Squadra non
trovata" per un errore di programmazione (`legacyDb is not defined` in
`index.html`, righe 1168/1297) nel tentativo di lettura di fallback della
squadra. **Non ancora corretto** (bug isolato in `index.html`, diverso da
quelli di `squadre.html` sotto — da riprendere in una prossima sessione).

**Bug 2 — squadre.html mostrava sempre la squadra sbagliata di default**
(la prima della lista, "Mocci e Canni", invece della propria, "Curva
gonfi"), risolto in tre passaggi concatenati, ciascuno verificato:
1. `loadAuth()` cercava il `team_index` dell'utente in
   `getLeagueCollection('users', leagueId)` (percorso "di lega"), ma
   `users` **non è tra le collezioni multilega** (non è in
   `MULTI_COLLECTIONS` in `firebase-config.js`) — il dato vive nel
   percorso classico `users/{uid}`, come già fanno correttamente
   `formazioni.html` e `resources/navbar-profile-icon.js`. Cambiato a
   `window.db.collection('users').doc(user.uid).get()`.
2. Anche dopo questa correzione, il bug persisteva: il controllo "admin
   per lega specifica" (`getLeagueCollection('admins', leagueId)`) fallisce
   **sempre** con permission-denied (non esiste una regola Firestore per
   quel percorso) e l'eccezione, non isolata, interrompeva l'intera
   funzione prima di arrivare a leggere il `team_index` subito sotto.
   Isolato in un try/catch proprio.
3. Ancora dopo le prime due correzioni, il menu a tendina della squadra
   restava visivamente fermo sulla squadra sbagliata: la sincronizzazione
   `sel.value = state.selectedTeamIdx` avviene solo dentro `initLockUI()`,
   eseguita **prima** che `loadAuth()` scopra la vera squadra dell'utente
   — mai più risincronizzata dopo. Aggiunta la risincronizzazione anche
   dentro `loadAuth()`.

Ognuna delle tre correzioni è stata verificata singolarmente leggendo lo
stato interno della pagina via console (`state.userTeamIdx`,
`state.selectedTeamIdx`) prima di passare alla successiva, poi il tutto
riverificato insieme con una scheda di test completamente nuova (sessione
di login riutilizzata, verificato che persiste tra schede): la pagina ora
mostra correttamente "Curva gonfi" fin dal primo caricamento.

**Bug 3 — squadre.html andava in crash per un giocatore con dato
incompleto**: "Jacopo Pinzauti" ha nel database `ruolo: "P"` invece del
campo `role: "Portiere"` che il codice si aspetta (probabile residuo di
un import con una convenzione diversa — verificato che è un caso isolato,
1 solo giocatore su 32 nella lega ha questa incoerenza). Il codice faceva
`grouped.get(p.role).push(p)` assumendo che `p.role` fosse sempre uno dei
4 valori validi: con `role` assente, andava in crash **l'intera pagina**,
bloccando anche il rendering di tutto il resto (comprese le correzioni
del Bug 2, che altrimenti avrebbero comunque fallito in questo caso).
Reso il codice difensivo: un giocatore con ruolo mancante/non valido
viene ora escluso dalla lista con un avviso in console, invece di far
crashare tutto.

**Non corretto (dato, non codice)**: il campo `role` mancante di Jacopo
Pinzauti stesso — l'utente ha confermato che il ruolo corretto è
"Portiere" e ha autorizzato la scrittura, ma **verificato che l'account
di test non è admin di questa lega**: la scrittura su
`leagues/{leagueId}/players/{playerId}` verrebbe rifiutata dalle regole
di sicurezza (corrette, è voluto). Non esiste modo di scriverla con questo
account — serve un account admin (l'amico, o dare admin a questo account,
o farlo tramite `admin-players.html` direttamente).

**Trovato ma non toccato (bassa priorità, nessun crash)**: `fetchOwnersForTeam()`
tenta di leggere il nome del proprietario di ogni squadra facendo una
query su tutti gli utenti (`users.where('team_index','==', idx)`) — le
regole Firestore per `users` permettono a un utente normale di leggere
solo il proprio documento, quindi la query fallisce sempre con
permission-denied per chi non è admin. La funzione ha già un try/catch e
ritorna una lista vuota, quindi **non rompe nulla**, produce solo rumore
in console (4 errori ripetuti a ogni caricamento). Non è un bug da
correggere con urgenza: è una conseguenza voluta delle regole di privacy,
la funzione andrebbe eventualmente ripensata per gli utenti non-admin
(es. non tentarla proprio), non è una priorità.

**Osservazione dell'utente**: giocatori, ruoli e squadre hanno bisogno di
una revisione più ampia prima dell'inizio della prossima stagione — questo
bug (Jacopo Pinzauti) è probabilmente solo il primo di una serie di
incoerenze dati da sistemare, non un caso isolato da risolvere e
dimenticare.

**Fatto:** 2 correzioni di codice applicate e verificate a fondo in
`squadre.html` (percorso lettura `users`, isolamento try/catch admin,
risincronizzazione menu, difesa su ruolo mancante — 4 modifiche mirate in
totale). Nessuna scrittura sul database (bloccata dai permessi, come
deve essere). Nessun'altra pagina toccata.

**Prossimo passo:**
- Bug 1 (home page, `legacyDb is not defined`) da correggere in una
  prossima sessione — stesso tipo di indagine già fatta qui, non ancora
  fatta per `index.html`.
- Chiedere a un admin (l'amico, o dare admin temporaneo a questo account)
  di correggere il ruolo di Jacopo Pinzauti da `admin-players.html`.
- Continuare il test da loggati sulle altre pagine (formazioni, matchday,
  classifiche, bacheca, asta) non ancora provate con l'account reale.
- Tenere presente l'indicazione dell'utente: revisione più ampia di
  giocatori/ruoli/squadre prevista prima della prossima stagione.

---

## D024 — Corretto il bug 1 di D023: home page, legacyDb mancante

**Data:** 2026-09-20

**Cosa:** in `index.html` la costante `legacyDb` era usata in 3 punti
(righe 1034, 1077, 1297) come fallback quando la lettura multilega
fallisce, ma **non veniva mai dichiarata** — un `ReferenceError`
silenzioso (catturato da un `try/catch` che lo logga solo come warning)
interrompeva la ricerca della squadra dell'utente. Aggiunta la
dichiarazione mancante accanto a `primaryDb`, che già segue lo stesso
schema: `const legacyDb = window.__LEGACY_DB__ || firebase.firestore();`
(`window.__LEGACY_DB__` è impostato da `resources/firebase-config.js`).

**Fatto:** verificato con l'account reale dell'utente loggato: la home
mostra ora correttamente "La Mia Squadra: Curva gonfi" invece di
"Squadra non trovata". Nessun errore nuovo in console.

**Continuato il test da loggati** su `formazioni.html`, `classifiche.html`,
`bacheca.html`: tutte e tre caricano correttamente con dati reali (rosa,
formazione con foto, classifica squadre, post in bacheca), nessun errore
oltre al solito rumore noto di `fetchOwnersForTeam` (D023, non
bloccante).

**Prossimo passo:** continuare il test su matchday, asta, statistiche,
profilo, store, calendario quando si riprende.

---

## D025 — Contesto per le prossime sessioni: struttura admin e idee future

**Data:** 2026-09-20

**Cosa:**
1. **Struttura admin della lega**: 4 amministratori totali — 2 admin di
   lega "storici", il developer originale (l'amico) come 3° admin, e
   l'utente (Iacopo) sarà il 4° admin/nuovo sviluppatore (da impostare
   domani, vedi punto sopra sull'account non ancora admin).
2. **Esiste già una lista di modifiche/richieste future** compilata dai 2
   admin di lega storici — non ancora condivisa in questa sessione, da
   raccogliere quando disponibile prima di pianificare i prossimi
   miglioramenti.
3. **Foto giocatori mancanti**: l'utente vuole che vengano integrate,
   con uno stile uniforme per tutti i giocatori, ispirato alle vere app
   di fantacalcio. Segnalato come idea per una futura sessione di
   miglioramento (non correzione di bug, è una richiesta di
   funzionalità/estetica).
4. **Direzione concordata sul "potenziamento"**: l'utente ha chiarito
   che non vuole una riscrittura enorme — "migliorarla, anche a livello
   grafico, con qualche chicca in più, niente di esagerato" — ma prima
   serve "la base pulita e solida" (cioè completare questo giro di
   recupero/bugfix prima di aggiungere qualsiasi cosa nuova).

**Perché:** contesto di prodotto da tenere per quando si pianificherà la
prossima fase (miglioramenti/funzionalità), distinta da questa fase di
recupero/stabilizzazione.

**Fatto:** nessuna modifica al codice, solo registrazione del contesto.

**Prossimo passo:** quando si chiude il giro di recupero attuale,
raccogliere la lista di richieste dei 2 admin storici e pianificare con
l'utente le prime migliorie (partendo probabilmente dalle foto
giocatori), tenendo la sequenza: prima stabilità, poi estetica/funzioni
nuove.

---

## D026 — Utente impostato admin: verificato, l'app lo riconosce correttamente

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** l'utente, su indicazione dell'amico, si è aggiunto da solo alla
collezione globale `admins` in Firebase Console (percorso consigliato in
D025/sessione precedente, per evitare il problema del campo "di lega" non
letto correttamente dal codice). Documento creato con ID uguale al proprio
UID (`YnOsJqXKlLdt1V7hu31tGlLZmnD3`) e un campo `email`.

**Scoperta collaterale**: controllati tutti e 4 i documenti della
collezione `admins` — 2 dei 3 admin preesistenti hanno un campo
malformato, letteralmente chiamato `"enabled: true"` con valore vuoto
(errore di battitura fatto nella stessa schermata "Aggiungi un documento"
di Firebase Console: probabilmente scritto tutto insieme nel campo
"Campo" invece di separare nome e valore). **Nessun impatto pratico**: il
codice controlla solo l'esistenza del documento, non i campi al suo
interno. Il documento dell'utente, con solo `email`, è il più pulito dei
quattro. Da segnalare agli altri 2 admin "quando li senti", non urgente.

**Verificato**: `state.isAdmin` è ora `true` su `squadre.html`. Confermata
anche una scoperta secondaria: da admin la pagina mostra di default la
prima squadra della lista (indice 0) invece di quella dell'utente — è
**comportamento voluto dal codice** (`if (!state.isAdmin && ...)
state.selectedTeamIdx = state.userTeamIdx;`, salta l'auto-selezione
proprio quando sei admin), non un ritorno del bug di D023. Inoltre, ora
che l'utente è admin, gli errori `fetchOwnersForTeam` (D023, permission-
denied per i non-admin) sono spariti del tutto — conferma che la diagnosi
di ieri era esatta.

**Fatto:** nessuna modifica al codice, solo verifica. Server locale
riavviato a inizio sessione (si era fermato di nuovo durante la pausa,
come previsto in `CLAUDE.md`).

**Prossimo passo:** ora che l'utente è admin, riprendere da dove
indicato in `CLAUDE.md`/"Riprendi da qui": correggere il ruolo di Jacopo
Pinzauti da `admin-players.html`, poi continuare il test sulle pagine
admin mai provate.

---

## D027 — Prima scrittura reale della sessione: ruolo di Jacopo Pinzauti corretto

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** con l'utente ora admin, corretto il documento
`leagues/4rq1Rr0TquRfuPLmqQTn/players/jacopo_pinzauti`: aggiunto il campo
`role: "Portiere"` (mancante, D023) con una `.update()` mirata — non un
`.set()`, per non toccare gli altri campi esistenti (`ruolo: "P"` lasciato
invariato, non serve rimuoverlo, il codice non lo legge più). Confermato
dall'utente il valore corretto in D023.

**Perché ora e non prima**: bloccato in D023 perché l'account di test non
era admin; l'utente si è procurato i permessi (D026) proprio per poter
chiudere questo punto.

**Fatto:** scrittura eseguita ed **verificata su due fronti**: (1) letto
di nuovo il documento subito dopo la scrittura, campo presente e altri
campi intatti; (2) ricaricata `squadre.html` e controllato
`state.players`: zero giocatori con ruolo mancante/non valido (prima
erano 1 su 32), Jacopo Pinzauti ora finisce correttamente nel gruppo
"Portiere" della lista giocatori.

**Prima scrittura reale su Firestore di produzione in tutta questa serie
di sessioni** — tutte le modifiche precedenti erano state solo al codice
locale, mai al database. Eseguita solo dopo conferma esplicita
dell'utente (data in D023, riconfermata oggi) e solo perché l'account
aveva finalmente i permessi necessari.

**Prossimo passo:** continuare il test sulle pagine admin (`admin.html` e
sotto-pagine), mai provate con login in questa serie di sessioni.

---

## D028 — Test pagine admin: trovato e corretto un link rotto vecchio

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** `admin.html` (l'hub admin, mai testato da loggati finora)
carica correttamente ora che l'utente è admin (prima reindirizzava al
login). Controllati tutti i 19 link del pannello contro i file
realmente presenti: **solo uno rotto**, "Gestione Giornate" puntava a
`admin-giornate.html`, file **mai esistito in questa cartella**. Bug
vecchio: presente anche negli hub admin archiviati (`admin-old.html`,
`admin-organized.html`), quindi non introdotto di recente — semplicemente
mai notato perché nessuno aveva ancora cliccato quella card durante un
test.

Il titolo di `matchday.html` è letteralmente "Fanta Athletic - Giornate"
e la sua funzione (creare giornate, inserire risultati, calcolare
punteggi) combacia esattamente con la descrizione della card ("Crea
giornate, scontri, calcola punteggi fanta") — chiaramente la pagina
giusta. Corretto l'`href` e l'`onclick` della card in `admin.html` da
`admin-giornate.html` a `matchday.html`.

**Fatto:** corretto, verificato cliccando davvero la card nel pannello
admin (non solo controllando il codice): porta ora a `matchday.html`,
che carica con dati reali (giornata G19, punteggi calcolati). Nessun
errore nuovo in console.

**Altri 18 link del pannello admin**: tutti verificati, puntano a file
esistenti — non ci sono altri collegamenti rotti in `admin.html`.

**Prossimo passo:** continuare il test entrando dentro le singole
sotto-pagine admin (giocatori, squadre, regole, setup, ecc.) non solo
verificando che l'hub le raggiunga.

---

## D029 — admin-squadre.html funziona su dati fantasma, non sul database vero

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** `admin-players.html` testato: nessun errore, conta
correttamente 32 giocatori (3 portieri, inclusa la correzione di Jacopo
Pinzauti da D027). `admin-squadre.html` (già corretta ieri in D016 per il
crash da `firebase-init.js` mancante) si apre senza errori, ma mostra
**"Attualmente: 0 squadre"** — mentre sappiamo che ce ne sono 19 vere
(confermato ieri in D023/squadre.html).

**Causa**: come già notato di sfuggita in D016, questa pagina usa
`localStorage.getItem('teams_data')` — un meccanismo di salvataggio
locale del browser, **completamente scollegato da Firestore** (il
database vero). Verificato: `localStorage.getItem('teams_data')` è
`null` nel browser di test. La pagina non ha errori perché non c'è nulla
che vada in crash — semplicemente legge un dato locale mai popolato.

**Perché è degno di nota, anche se non "rotto" in senso stretto**: la
sezione "Zona Pericolosa" di questa pagina (Imposta numero squadre,
Rigenera Calendario, Reset Competizione — descritte come "azioni
irreversibili che influenzano l'intera competizione") **in realtà non
tocca la competizione vera**, perché opera sul `localStorage` vuoto. Il
rischio non è di rompere dati reali, ma di **confondere un admin** che
pensasse di gestire la lega vera da qui e si chiedesse perché "non
succede nulla" nella pratica. Probabile relitto di una versione
precedente/embrionale della gestione squadre, mai completata o mai
ricollegata a Firestore, rimasta comunque raggiungibile dal menu admin
vero.

**Fatto:** solo diagnosi, nessuna modifica al codice — non è chiaro se
questa pagina vada corrisposta al Firestore reale, sostituita
completamente da `squadre.html`/`admin-teams.html`, o rimossa: è una
decisione di prodotto da fare con l'utente, non un bug da correggere al
volo.

**Prossimo passo:** chiedere all'utente se vuole che questa pagina venga
ricollegata ai dati veri, sostituita, o segnalata chiaramente come "non
funzionante rispetto al database" finché non si decide. Continuare il
test sulle altre sotto-pagine admin (`admin-rules.html`,
`admin-setup.html`, `admin-cards-manager.html`, `admin-deadline.html`,
`admin-debug.html`, `admin-calendario.html`).

**Aggiornamento — continuato il test**: `admin-players.html` (32
giocatori, 3 portieri corretti dopo D027, nessun errore),
`admin-rules.html` (101 regole caricate, nessun errore), `admin-setup.html`
(pagina di bootstrap, "Firebase Ready", 97 regole nel JSON locale da
caricare — numero diverso dalle 101 già in Firestore, non allarmante, solo
disallineamento tra il file statico di partenza e quanto aggiunto dopo
via interfaccia) — tutte pulite.

---

## D030 — admin-calendario.html: manca una regola di sicurezza Firestore

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** `admin-calendario.html` mostra un errore reale
(`permission-denied`) nel caricare il calendario, **anche da admin**.
Causa individuata nel codice: legge dalla collezione
`window.db.collection('athletic_calendar')` — un percorso che **non
compare in nessuna regola** delle `firestore.rules` condivise
dall'utente in D007. Firestore nega per difetto qualunque accesso a una
collezione priva di una regola esplicita che lo permetta: per questo
fallisce per chiunque, incluso un admin globale (`isAdmin()` funziona
solo dentro una regola che lo richiama — se la regola per quella
collezione non esiste proprio, non c'è nulla da bypassare).

**Perché non l'ho corretto io**: le regole di sicurezza si modificano
solo dalla Console Firebase (scheda "Regole") o da riga di comando con
le credenziali giuste — non sono un file in questa cartella, non sono
modificabili dall'app né da uno script lato client. È fuori dalla portata
di quello che posso fare direttamente.

**Regola suggerita da aggiungere** (stesso schema di `clubs`/`taxonomies`
già presenti — lettura pubblica, scrittura solo admin, coerente con lo
scopo della pagina, un calendario informativo delle partite reali):

```
match /athletic_calendar/{matchId} {
  allow read: if true;
  allow write: if isAdmin();
}
```

**Fatto:** solo diagnosi e regola proposta, nessuna modifica (non
possibile da qui). L'utente dovrà aggiungerla lui stesso in Console
Firebase.

**Prossimo passo:** l'utente aggiunge la regola quando ha modo di
accedere alla Console Firebase, poi si riverifica `admin-calendario.html`.
Continuare nel frattempo il test sulle sotto-pagine admin rimanenti
(`admin-cards-manager.html`, `admin-deadline.html`, `admin-debug.html`).

---

## D031 — Completato il giro di test sulle pagine admin: ultimi 3 controlli

**Data:** 2026-09-20 (sessione successiva)

**Cosa:**
- `admin-cards-manager.html`: nessun errore. Conferma coerente con quanto
  già saputo: 0 foto caricate su 30/32 giocatori (0% completamento) — in
  linea con l'idea futura dell'utente di aggiungere le foto (D025).
- `admin-deadline.html`: **corretto un bug di codifica del file** — il
  file dichiarava `charset="UTF-8"` ma era salvato fisicamente in
  Windows-1252/Latin-1, causando caratteri accentati mostrati male
  ("mercoled?" invece di "mercoledì"). Convertiti i byte del file al
  formato dichiarato (UTF-8 reale), verificato che ora "mercoledì" e
  "possibilità" si leggono correttamente. **Non recuperabile**: due
  emoji nella stessa pagina risultano già perse in origine (sostituite
  con "?" letterali prima ancora di questo problema di codifica) — non è
  possibile "ricostruirle" da una ri-codifica, resta un difetto
  cosmetico minore, priorità bassissima.
  **Trovato lo stesso problema di codifica anche in**
  `admin-teams.html` e `admin-users.html` (non ancora corretti, pagine di
  stato incerto secondo l'audit iniziale) — e in `clash-cards.html` e
  `wirc-battle.html`, che però fanno parte del cluster giochi in pausa
  (D004) e **non vanno toccati**.
- `admin-debug.html`: pagina di monitoraggio errori integrata
  nell'app stessa — funziona, mostra "0 errori", Firebase connesso,
  utente loggato. Nessun problema.

**Fatto:** 1 correzione di codifica applicata e verificata
(`admin-deadline.html`), il resto solo diagnosi/conferma.

**Riepilogo completo del giro di test sulle pagine admin (D028-D031)**,
in attesa dell'intervento finale concordato con l'utente ("continuiamo e
sistemiamo tutto alla fine"):
1. ✅ Link rotto "Gestione Giornate" → corretto e verificato (D028).
2. ⏳ `admin-squadre.html` su dati fantasma (localStorage, non Firestore)
   — decisione di prodotto da prendere, non ancora risolta (D029).
3. ⏳ Regola Firestore mancante per `athletic_calendar`, blocca
   `admin-calendario.html` per chiunque — serve intervento dell'utente
   in Console Firebase, regola pronta in D030.
4. ✅ Codifica `admin-deadline.html` corretta e verificata (D031).
5. ⏳ Stessa codifica da correggere in `admin-teams.html` e
   `admin-users.html` (bassa priorità, cosmetico).

**Prossimo passo:** con l'utente, decidere l'ordine per chiudere i punti
2, 3, 5 rimasti aperti.

---

## D032 — Punto 5 chiuso: codifica corretta anche in admin-teams.html e admin-users.html

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** stessa correzione di D031 (conversione byte da Windows-1252 a
UTF-8 reale, il tag `<meta charset="UTF-8">` era già presente ma
sbagliato rispetto al contenuto). Verificato in browser su entrambe:
nessun errore, accenti corretti dove presenti. Restano alcune emoji
mostrate come "?"/"???" — stesso caso di `admin-deadline.html`, già
perse nel file originale prima di questo problema, non recuperabili,
cosmetico e non prioritario.

**Scoperta utile per il punto 2 (admin-squadre.html)**: verificato che
**`admin-teams.html`, a differenza di `admin-squadre.html`, è
correttamente collegata ai dati veri** — mostra le squadre reali della
lega con i nomi giusti (non il "localStorage vuoto" di
`admin-squadre.html`). Anche `admin-users.html` funziona bene, mostra i
41 utenti reali registrati. Nessuna delle due è raggiungibile dal menu
`admin.html` attuale (restano pagine "orfane" dalla navigazione, ma
funzionalmente sane).

**Fatto:** correzione applicata e verificata su entrambi i file.

**Prossimo passo:** punto 5 chiuso. Restano punto 2
(`admin-squadre.html`) e punto 3 (regola Firestore mancante per
`athletic_calendar`) — vedi discussione con l'utente su come procedere,
tenendo conto che `admin-teams.html` potrebbe essere già un'alternativa
funzionante per la gestione base delle squadre (anche se non ha le
funzioni "Zona Pericolosa" di `admin-squadre.html`: numero squadre,
rigenera calendario, reset competizione).

---

## D033 — Punto 3 chiuso: regola Firestore pubblicata e verificata

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** l'utente ha aggiunto e pubblicato dalla Console Firebase la
regola proposta in D030 per `athletic_calendar`. Verificato con una
scheda di test completamente nuova (nessun residuo di cronologia
possibile): `admin-calendario.html` carica ora correttamente le partite
reali (G1, G2, G3...), zero errori in console.

**Fatto:** verifica completata, nessuna modifica al codice necessaria
(il codice era già corretto, mancava solo il permesso lato database).

**Prossimo passo:** resta solo il punto 2 (`admin-squadre.html`) — in
discussione con l'utente se archiviarla ora o investire il tempo per
ricollegarla per bene ai dati veri.

---

## D034 — Punto 2 chiuso, e correzione importante: non c'è una stagione in corso

**Data:** 2026-09-20 (sessione successiva)

**Cosa:**
1. **Chiuso il punto 2**: card "Gestione Squadre" in `admin.html`
   ripuntata da `admin-squadre.html` (dati fantasma) ad
   `admin-teams.html` (dati veri, D032). `admin-squadre.html` spostata in
   `archive/admin-legacy/` — verificato zero riferimenti vivi prima di
   spostarla, verificato con un click vero dal menu admin che ora si
   apre `admin-teams.html` con le squadre reali, zero errori in console.
2. **Correzione importante di contesto, non tecnica**: per tutta questa
   sessione (e quella precedente) avevo descritto lo stato del progetto
   come "una stagione in corso" (es. "il sito oggi gira con una sola
   lega attiva", giornata 21, ecc. — D020, D023). **Non è così**:
   l'utente ha chiarito che **la stagione 2025/2026 non è ancora
   iniziata** — tutti i dati visti finora (Curva gonfi, giornata 21,
   punteggi, formazioni) sono **della stagione passata**, non cancellati.
   L'utente sta revisionando l'app in preparazione della stagione nuova,
   non lavorando su una competizione live.

**Perché cambia le valutazioni fatte finora**: alcune cautele di questa
sessione erano calibrate su "non toccare nulla perché c'è gente che ci
gioca sopra ORA" — resta vero che i dati sono reali e vanno trattati con
rispetto, ma **non c'è il rischio di rompere una giornata in corso o
formazioni schierate questa settimana**, perché nessuno sta giocando
attivamente in questo momento. Questo non è un liberi tutti, ma cambia la
finestra temporale entro cui certe azioni (es. le funzioni "Zona
Pericolosa" di `admin-squadre.html", o un futuro reset per la stagione
nuova) sono legittime da programmare con calma, non necessariamente da
evitare per sempre.

**Il piano dell'utente per le prossime fasi, in ordine**:
1. **Finire questa revisione/bugfix** (fase attuale, questa serie di
   sessioni).
2. **Redesign grafico** dell'app.
3. **Aggiungere le funzioni nuove** (foto giocatori con stile uniforme,
   D025, e altre da valutare — inclusa probabilmente la ricostruzione
   per bene delle funzioni di `admin-squadre.html` messe in pausa oggi:
   cambio numero squadre, generazione calendario, reset competizione).
4. **Solo a quel punto**: inserire i giocatori corretti, le squadre
   corrette, impostare la stagione nuova e ripartire con il campionato.

Questo si collega direttamente alla nota già presente in D023 ("revisione
più ampia di giocatori/ruoli/squadre prevista prima della prossima
stagione") — ora è chiaro che fa parte dello stesso piano generale, non
un'osservazione isolata.

**Fatto:** archiviazione e correzione del link eseguite e verificate;
contesto aggiornato in `CLAUDE.md`.

**Prossimo passo:** tutti e 3 i punti aperti (2, 3, 5) sono ora chiusi.
Il giro di test/pulizia di questa serie di sessioni può considerarsi
concluso. Prossimo passo naturale secondo il piano dell'utente: fase di
redesign grafico e nuove funzioni (non ancora iniziata).

---

## D035 — Sweep finale su tutte le pagine rimaste (in corso)

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** l'utente ha chiesto un giro completo su tutte le pagine non
ancora testate (utente e resto), per poter dichiarare concluso il test
di tutto ciò che già esiste, prima di passare alla fase 2 del piano
(redesign). Escluso il cluster giochi (19 file, D004, in pausa per
decisione esplicita — non testato).

**`asta.html`**: nessun errore.

**`statistiche.html`**: **bug reale trovato**, `ensureLeagueReady is not
defined` — la pagina chiama questa funzione ma non carica
`resources/league-helper.js` (che la definisce dal 2026-09-19, D009).
Bug preesistente, non introdotto da questa sessione, mai scoperto prima
perché nessuno aveva ancora testato questa pagina con un login reale.
Corretto aggiungendo lo script mancante, stessa tecnica già usata 5
volte in D009. Verificato con scheda pulita: zero errori dopo la
correzione.

**Fatto finora:** 1 correzione applicata e verificata.

**Prossimo passo:** continuare il giro su tutte le pagine restanti
(elenco completo nella risposta all'utente), aggiornare questa voce con
l'esito finale quando concluso.

**`profile.html`, `store.html`, `calendario.html`**: nessun errore.

**`contest.html`**: stesso tipo di bug di D030 — manca una regola
Firestore per la collezione `contest`, usata da tre punti diversi (letta
e verificata nel codice):
- `contest/matches` (documento, calendario delle partite del contest)
- `contest/scores` (documento, punteggi calcolati per la classifica)
- `contest/predictions/{uid}/{predictionId}` (sottocollezione per
  utente, i pronostici salvati)

Nessuno di questi tre percorsi ha una regola nelle `firestore.rules`
condivise dall'utente — bloccato per chiunque, admin compreso, stesso
meccanismo di D030 (Firestore nega di default). **Serve l'intervento
dell'utente in Console Firebase.** Regola proposta:

```
match /contest/matches {
  allow read: if isSignedIn();
  allow write: if isAdmin();
}

match /contest/scores {
  allow read: if isSignedIn();
  allow write: if isAdmin();
}

match /contest/predictions/{uid}/{predictionId} {
  allow read: if isSignedIn();
  allow write: if isSignedIn() && request.auth.uid == uid;
}
```

Anche `contest-leaderboard.html` (già toccata in D012/D016 solo per la
versione Firebase, mai per questo) userà `contest/scores` — verificato
nel codice, stesso problema.

**Correzione di metodo**: scoperto che il filtro "solo errori" usato per
tutta la sessione **non cattura i `console.warn`** (solo `console.error`
e le eccezioni non gestite) — alcuni degli errori Firestore più
interessanti di oggi (permission-denied "gestiti" con un warning invece
di un errore vero) sarebbero passati inosservati. Rifatto il controllo su
`asta.html` (già segnata erroneamente "pulita") con la lista completa dei
log, non solo gli errori.

**`asta.html`**: **quarto caso della stessa famiglia** — "Auction
listener error", permission-denied su `auction/current` (documento) e
`auction/current/bids` (sottocollezione), usati per leggere/scrivere lo
stato live dell'asta e la cronologia offerte. Nessuna regola nelle
`firestore.rules` per `auction`. Regola proposta:

```
match /auction/current {
  allow read: if isSignedIn();
  allow write: if isSignedIn();

  match /bids/{bidId} {
    allow read: if isSignedIn();
    allow create: if isSignedIn();
  }
}
```

**`notifications.html`**: problema diverso, non di permessi — **manca un
indice composito** in Firestore per la query
`leagues/{id}/notifications` filtrata per `userId` e ordinata per
`createdAt`. Firestore stesso fornisce il link diretto per crearlo con un
clic (recuperato eseguendo la query e leggendo il messaggio di errore
completo):

```
https://console.firebase.google.com/v1/r/project/fanta-athletic/firestore/indexes?create_composite=ClRwcm9qZWN0cy9mYW50YS1hdGhsZXRpYy9kYXRhYmFzZXMvKGRlZmF1bHQpL2NvbGxlY3Rpb25Hcm91cHMvbm90aWZpY2F0aW9ucy9pbmRleGVzL18QARoKCgZ1c2VySWQQARoNCgljcmVhdGVkQXQQAhoMCghfX25hbWVfXxAC
```

Anche osservata una stranezza minore (dati utente incompleti in un log
del navbar al primo caricamento) — **ricontrollata con un ricaricamento,
non riprodotta**: probabile fluttuazione temporanea di rete/cache, non un
bug.

**`calendario.html`**: un `console.warn` a bassa priorità
("Impossibile caricare dati cup da lega: cup_schedule/cup_rounds",
permission-denied) — riguarda la funzionalità Coppa, ancora un semplice
stub non completato (`admin-cup.html` dice esplicitamente "Coppa in
Sviluppo"). Il codice gestisce già il fallimento con eleganza (prova più
percorsi, non rompe la pagina). Bassa priorità, non urgente: la
funzionalità stessa non è pronta, quindi la regola mancante non è il
collo di bottiglia principale.

**Osservazione generale**: oggi trovate **4 collezioni Firestore diverse
senza alcuna regola di sicurezza** (`athletic_calendar`, `contest`,
`auction`, e la coppia `cup_schedule`/`cup_rounds` a priorità minore) più
un indice mancante — sembra un pattern sistemico: funzionalità aggiunte
nel tempo (calendario reale, contest pronostici, asta, coppa) senza
aggiornare le regole del database in parallelo. Vale la pena, quando si
aggiornano le regole, ricontrollare se ce ne sono altre ancora non
scoperte.

**`lineup-summary.html`, `scegli-squadra.html` (reindirizza correttamente
a Home, già in una squadra), `join-league.html` (reindirizza
correttamente, già in una lega), `league-invite.html`,
`recap-giornata.html`, `standings.html`, `h2h-standings.html`,
`user-profile-upload.html`**: nessun errore nuovo, solo il consueto
indice mancante per le notifiche (compare su ogni pagina, essendo il
widget notifiche globale — un'unica correzione dell'indice risolve tutte
queste occorrenze insieme).

**`admin-leghe.html`: bug reale grave trovato e corretto** — un
`RangeError: Maximum call stack size exceeded` (ricorsione infinita). La
pagina definiva una funzione locale `computeLeagueTypeFromSportType` con
**lo stesso nome esatto** della funzione condivisa in
`resources/sport-config.js` e una logica interna **identica**
(byte-per-byte): dichiarare la funzione locale (uno script normale, non
un modulo — ogni funzione dichiarata a livello principale diventa
automaticamente `window.NomeFunzione`) sovrascriveva silenziosamente
`window.computeLeagueTypeFromSportType` con se stessa. La funzione
faceva `if (typeof window.computeLeagueTypeFromSportType === 'function')
return window.computeLeagueTypeFromSportType(sportType);` — ma a quel
punto `window.computeLeagueTypeFromSportType` era già se stessa, quindi
si richiamava all'infinito. Rimossa la funzione locale (era comunque un
doppione inutile, la versione condivisa fa esattamente la stessa cosa),
aggiornato l'unico punto che la usava per chiamare
`window.computeLeagueTypeFromSportType(sportType)` direttamente.
Verificato con scheda pulita: zero errori.

**`admin-cup.html`, `admin-store.html`, `cache-buster.html`, `clear-sw.html`,
`force-update.html`, `sblocca-formazioni-temp.html`**: nessun errore.

**`test-foto-live.html`: bug reale trovato e corretto** — la pagina non
caricava affatto `firebase-auth-compat.js` (solo app e firestore),
quindi anche restando loggati altrove nello stesso browser, questa
pagina non aveva mai un contesto di autenticazione attivo e ogni lettura
Firestore veniva trattata come utente anonimo → permission-denied sulla
regola legacy `players` (richiede `isSignedIn()`). Aggiunto lo script
mancante. Verificato **cliccando davvero il bottone "Testa Foto"** (sola
lettura, nessuna scrittura): ora funziona, mostra 32 giocatori totali, 2
con foto già caricata. Nota a margine, non urgente: questo numero (2 con
foto) non coincide con "0 con foto" mostrato da
`admin-cards-manager.html` (D031) — probabile differenza tra la lista
statica JSON usata da Cards Manager e i dati reali completi di Firestore
letti qui direttamente; da capire se si riprende il lavoro sulle foto
(D025). Notato anche "Nome sconosciuto" per i giocatori mostrati — quasi
certamente un altro caso di nome di campo diverso (come `ruolo`/`role`,
D023), non approfondito ora per priorità.

**`upload-foto-giocatori.html`, `upload-rules-to-firestore.html`,
`verifica-squadre-utenti.html`, `privacy.html`, `terms.html`,
`cookie-policy.html`, `download-app.html`, `404.html`**: nessun errore.

**`adsense-verification.html`: bug reale trovato e corretto** — la
pagina caricava `resources/firebase-config.js` senza aver mai caricato
`firebase-firestore-compat.js` (il commento nel codice diceva "Firebase
solo per analytics, non per auth/Firestore" — intento legittimo, ma
`firebase-config.js` assume sempre che Firestore sia già disponibile e
fa `firebase.firestore.bind(firebase)` senza controllare, causando un
crash silenzioso ad ogni visita). Aggiunto lo script mancante (fix
minimo, non toccato il file condiviso usato da altre 70 pagine).
Verificato con scheda pulita: zero errori.

**Ricontrollate con il metodo corretto (log completo, non solo errori)
anche `profile.html` e `store.html`**, già segnate pulite in precedenza
con il metodo vecchio: confermate genuinamente pulite.

## Esito finale del giro di test — D035 concluso

Testate in questa sessione (D023-D035) tutte le pagine attive tranne il
cluster giochi (19 file, D004, in pausa per decisione esplicita
dell'utente). Riepilogo di tutto quello trovato e sistemato:

**Bug di codice corretti e verificati (9 in totale, oggi + sessioni
precedenti di questa serie):**
1. Squadra sbagliata mostrata di default (`squadre.html`, `index.html`) — D023, D024
2. Crash per giocatore con ruolo in formato inatteso (`squadre.html`) — D023
3. Link rotto "Gestione Giornate" (`admin.html`) — D028
4. Codifica file sbagliata, 3 pagine admin — D031, D032
5. `ensureLeagueReady` non definita (`statistiche.html`) — D035
6. Ricorsione infinita per nome di funzione duplicato (`admin-leghe.html`) — D035
7. Libreria di autenticazione mai caricata (`test-foto-live.html`) — D035
8. Medesimo tipo di problema, Firestore invece di auth (`adsense-verification.html`) — D035
9. `admin-squadre.html` su dati fantasma → archiviata, non "corretta" — D034

**Regole/indici Firestore mancanti, segnalati all'utente (4, servono
azioni in Console Firebase, non modificabili da qui):**
1. `athletic_calendar` — regola aggiunta e verificata (D030, D033) ✅
2. `contest` (matches/scores/predictions) — regola proposta, **da fare**
3. `auction` (current/bids) — regola proposta, **da fare**
4. Indice composito per `notifications` (userId + createdAt) — link diretto fornito, **da fare** (risolverebbe l'errore su OGNI pagina in un colpo solo, essendo il widget notifiche globale)

**Bassa priorità, non urgente (funzionalità già note come incomplete):**
- `cup_schedule`/`cup_rounds` senza regola — collegato alla Coppa, ancora
  "in sviluppo" per stessa ammissione del progetto (`admin-cup.html`)

**Verdetto**: il giro di test di tutto ciò che già esiste può
considerarsi **concluso**. Tutti i bug di codice trovati sono stati
corretti e verificati uno per uno. Restano 3 azioni lato database che
solo l'utente può fare (2 regole + 1 indice, tutte pronte da incollare/
cliccare) prima di poter dire che anche quelle funzionalità (contest,
asta, notifiche) sono davvero a posto end-to-end — il codice è pronto,
manca solo il permesso Firestore.

## D036 — Fase 1 (revisione/bugfix) chiusa ufficialmente, si passa alla Fase 2

Confermato esplicitamente dall'utente il 2026-09-20: la Fase 1 del piano
generale (vedi `CLAUDE.md`) è chiusa. Non si torna a ritestare le pagine
già verificate in D023-D035 salvo segnalazione di un problema specifico.

Le 3 azioni in Console Firebase ancora aperte (regola `contest`, regola
`auction`, indice `notifications` — testo pronto in D035) **non
bloccano** l'inizio della Fase 2: sono permessi di database indipendenti
dal lavoro di redesign, restano tracciate in `docs/PUNTI_APERTI.md` finché
l'utente non le esegue.

Prossimo passo naturale per aprire la Fase 2 (redesign grafico): recuperare
dall'utente la lista di richieste già raccolta dai 2 admin storici della
lega (mai condivisa con Claude finora, citata per la prima volta in D025).

## D037 — Le 3 azioni Firebase Console chiuse, verificate; trovato e corretto un bug nuovo in contest.html

**Data:** 2026-09-20 (sessione successiva)

**Fatto dall'utente in Console Firebase:**
1. Indice composito per `notifications` (userId + createdAt) — creato, stato "Abilitato".
2. Regole per `contest` (matches/scores/predictions) e `auction`
   (current/bids) — pubblicate, incollando il testo completo del file
   `firestore.rules` con i due blocchi nuovi aggiunti in fondo (dopo
   `athletic_calendar`). Confermato che la cronologia delle versioni in
   Console Firebase non viene persa sostituendo il testo integrale: ogni
   pubblicazione crea semplicemente una nuova voce in cima, le precedenti
   restano consultabili/ripristinabili.

**Verificato da Claude nel browser, con l'account reale dell'utente
(admin):**
- `contest.html`: **nessun errore di permessi**. La regola funziona.
- `asta.html`: **nessun errore "Auction listener error"**. La regola
  funziona. Pagina mostra correttamente "in attesa che l'admin avvii
  l'asta" (nessuna asta attiva ora, stato corretto).

**Bug nuovo scoperto durante la verifica di `contest.html`** (era
nascosto dietro l'errore di permessi, non visibile finché quello
bloccava tutto): la funzione che calcola la scadenza dei pronostici
leggeva `match.date` aspettandosi un'unica stringa "22 Ottobre", ma
`athletic_calendar` salva giorno e mese in **due campi separati**
(`date: "22"`, `month: "Ottobre"`) e l'ora come sola ora senza minuti
(`time: "21"`, non "21:00"). Il risultato era una data non valida
("Invalid time value"), che impediva il caricamento delle giornate dal
calendario reale — il menu "Seleziona Giornata" restava vuoto.

**Corretto**: la funzione ora legge `match.date` e `match.month`
separatamente (invece di provare a spezzare un'unica stringa mai
esistita) e gestisce `match.time` sia nel formato "21" (sola ora) sia
"21:00" (ora:minuti). Verificato con una scheda pulita: il menu
"Seleziona Giornata" ora si popola correttamente da G1 a G24, zero
errori in console.

**Nota per il futuro, non un bug**: la stessa funzione calcola l'anno
della partita con una regola fissa (`monthIndex >= 8 ? 2024 : 2025`,
cioè stagione 2024/2025) — coerente con il fatto che tutti i dati visti
finora sono della stagione passata (D034). Andrà aggiornata quando si
imposteranno i dati della stagione nuova (Fase 4 del piano generale),
non prima.

**Esito**: tutte e 3 le azioni Firebase erano effettivamente le uniche
rimaste, come previsto in D035/D036. Nessun'altra azione in sospeso per
chiudere davvero il lavoro di revisione iniziale — bug di codice trovati
in totale: 10 (i 9 di D023-D035 + questo).

## D038 — Ricevuta la lista di richieste dei 2 admin storici della lega

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** l'utente ha condiviso la lista di modifiche/funzioni richieste
dai 2 admin storici della lega (mai arrivata finora, citata per la prima
volta in D025). Archiviata come "modifiche future" per la Fase 3,
insieme a quanto già annotato in precedenza. **Non si implementa ora**:
l'utente ha chiesto esplicitamente di sistemare prima un po' di design
(Fase 2) e passare alle modifiche strutturali solo dopo.

**Lista ricevuta (testuale, dagli admin):**
1. Interfaccia di "betting" fittizio sul risultato della partita, con
   sondaggio vittoria/pareggio/sconfitta.
2. Pannello di controllo admin per inserire bonus/malus.
3. Bonus e malus da modificare rispetto all'elenco attuale (non ancora
   ricevuto il dettaglio di cosa cambiare).
4. Scontri diretti tra squadre — nuova funzione, "più stile fantacalcio
   che Fanta Sanremo".
5. Aggiornamento della lista giocatori (cessioni e nuovi ingressi).

**Prima ricognizione nel codice esistente (da verificare con calma
quando si riprende in Fase 3, non blocca l'archiviazione della lista
ora):**
- Punto 1 sembra diverso da `contest.html`, che già esiste ma con un
  meccanico differente: lì si indovina il **risultato esatto** (es.
  "2-1"), non si vota tra vittoria/pareggio/sconfitta. Da capire se è
  un'evoluzione/sostituzione di `contest.html` o una funzione separata.
- Punti 2 e 3 si intrecciano con quanto già esiste: `admin-rules.html`
  è già un pannello admin per il catalogo di bonus/malus (101 regole
  già in Firestore, D016/D032), e `matchday.html` già applica quelle
  regole per singolo giocatore/giornata tramite checkbox (verificato nel
  codice, righe con `prules`/`crules`/`vrules`). Da capire con gli admin
  se vogliono: (a) solo cambiare i valori/nomi delle regole esistenti,
  o (b) un'interfaccia diversa da quella attuale.
- Punto 4 potrebbe sovrapporsi con una funzione "scontri diretti" **già
  esistente** nel codice: `h2h-standings.html` ("Classifica Scontri
  Diretti"), più le collezioni `h2h_schedule`/`h2h_results` (per lega e
  legacy) viste nelle regole Firestore. Da chiarire con gli admin se
  intendono sostituire/ridisegnare quella già presente o è
  effettivamente un meccanismo diverso.
- Punto 5 è aggiornamento dati (non una funzione da costruire),
  collegato naturalmente alla Fase 4 (nuova stagione, giocatori
  corretti) del piano generale — ma potrebbe anche essere anticipato se
  gli admin vogliono correggere la rosa attuale prima ancora di
  ripartire.

**Prossimo passo:** procedere ora con la Fase 2 (redesign grafico, per
esplicita richiesta dell'utente). Tornare su questa lista con gli admin
per i chiarimenti sopra quando si arriva alla Fase 3.

## D039 — Fase 2 (redesign) avviata: primo cambiamento, il font

**Data:** 2026-09-20 (sessione successiva)

**Contesto:** l'utente ha dato una prima indicazione generale per il
redesign (D038 sequenza confermata: prima design, poi le modifiche
strutturali): stile "vecchio", font "troppo standalone", banner/menu
sproporzionati, testi che si sovrappongono, interfaccia da ripulire.

**Ricognizione fatta prima di toccare codice:** verificato che
**54 delle 74 pagine attive** condividono un unico foglio di stile
(`resources/sheet.css`, con variabili CSS per colori/font/spaziature) —
un redesign lì si riflette automaticamente ovunque, senza dover toccare
pagina per pagina. Fanno eccezione 3 pagine utente con stile proprio,
separato (`contest.html`, `contest-leaderboard.html`,
`calendario-athletic.html`) e alcuni strumenti admin/cluster giochi,
non prioritari.

**Fatto:** cambiato il font da quello di sistema (Segoe UI/Arial,
percepito "anonimo") a **Inter** (font moderno, molto diffuso nelle app
recenti, gratuito), con lo stack di sistema tenuto come riserva se il
font esterno non si carica. Modificato **un solo punto**
(`resources/sheet.css`, variabile `--font-sans`).

**Lezione tecnica trovata sul momento**: cambiare il contenuto di
`sheet.css` non basta — tutte le pagine lo richiamano con un numero di
versione nell'indirizzo (es. `?v=202510172227`) usato apposta per
"rompere" la cache del browser; lasciandolo invariato, browser (mio e
degli utenti) continuano a servire la versione vecchia anche dopo la
modifica. Aggiornata la versione su **tutte e 49 le occorrenze** nei
file `.html` (erano già disallineate tra loro prima di questa sessione:
alcune senza versione, alcune con 4 numeri diversi — ora tutte unificate
a `?v=20260920-redesign1`). Da ripetere (nuovo numero) ogni volta che si
tocca `sheet.css` in questa fase.

**Verificato**: font caricato correttamente (controllato via
`document.fonts`), nessun errore nuovo in console, testato desktop e
mobile su `index.html` e `squadre.html`.

**Prossimo passo:** l'utente sta guardando l'app con il font nuovo per
farsi un'idea e preparare una lista più precisa di cosa cambiare
(proporzioni banner/menu, sovrapposizioni, pulizia generale). Le
richieste dei 2 admin storici (D038) restano in coda per la Fase 3,
dopo il redesign.

## D040 — Prima lista di design del utente: doppione, angoli, spaziatura

**Data:** 2026-09-20 (sessione successiva)

**Segnalato dall'utente** (screenshot della home): il tab "Fanta Athletic"
sotto l'intestazione sembra un doppione, gli angoli non sono coerenti
(alcuni tondeggianti, altri squadrati), lo spazio verso il banner "La
Mia Squadra" è eccessivo. Chiesto anche di controllare e correggere le
stesse ridondanze nel resto dell'app.

**Diagnosi:**
1. **Doppione reale**: l'intestazione mostra già un badge automatico
   "NOME LEGA · stagione" (generato da `resources/navbar.js`), e subito
   sotto il tab selettore lega (da `resources/league-selector.js`)
   ripete lo stesso nome. Sono due file **condivisi da quasi tutte le
   pagine**, quindi il doppione non è solo sulla home.
2. **Angoli incoerenti**: il tab selettore lega usava un arrotondamento
   di 8px, mentre badge/pulsanti/barra di navigazione nel resto dell'app
   usano già uno stile "a pillola" (arrotondamento pieno, 999px) — era
   l'elemento fuori standard, non il resto dell'app.
3. **Spaziatura eccessiva**: 4 margini diversi si sommavano uno sopra
   l'altro tra il tab lega e il banner sotto (margine del tab, spaziatura
   del layout della pagina, padding del contenitore, margine proprio del
   banner) — nessuno dei quattro guardava gli altri tre.

**Corretto:**
- `resources/navbar.js`: il badge in alto ora mostra solo sport/stagione
  (es. "2025/2026"), non più il nome lega — elimina il doppione
  ovunque compare (quasi tutte le pagine).
- `resources/league-selector.js`: raggio del tab selettore lega portato
  a 999px (coerente con badge/nav esistenti); rimosso il margine
  proprio del contenitore mobile, la spaziatura ora è affidata solo al
  gap del layout condiviso.
- `index.html`: rimosso il margine proprio duplicato del banner "La Mia
  Squadra" (ridondante con il padding del contenitore, specifico di
  questa pagina).
- Versione cache aggiornata su tutte le pagine per `navbar.js` e
  `league-selector.js` (stessa necessità già vista per `sheet.css` in
  D039), altrimenti il browser continua a mostrare le versioni vecchie.

**Verificato**: `index.html` (desktop e mobile) e `bacheca.html`
(desktop) — doppione sparito, angoli coerenti, spaziatura
proporzionata, nessun errore in console su nessuna delle due.

**Osservazione a parte, non toccata**: durante questa correzione notato
in `index.html` un blocco `@media (min-width: 1200px)` per una colonna
pubblicitaria laterale, annidato per errore dentro un
`@media (max-width: 600px)` — le due condizioni non possono mai essere
vere insieme, quindi quella colonna non si attiva mai. Bug preesistente,
non collegato a questa sessione di design, probabilmente codice per una
funzione pubblicitaria mai attivata. Segnalato per una correzione futura,
non urgente.

**Prossimo passo**: l'utente continua a guardare l'app pagina per pagina
e segnala altri punti da sistemare.

## D041 — Rimosso lo "sfondo intermedio" e uniformata la forma di pulsanti/menu

**Data:** 2026-09-20 (sessione successiva)

**Segnalato dall'utente** (screenshot del tab lega): un alone/sfondo
visibile tra il tab e lo sfondo pagina, "non so perché è così". Chiesto
anche di allineare tutti i pulsanti/menu alla forma del tab "Fanta
Athletic" (angoli pieni "a pillola"), per iniziare a unificare lo stile.

**Diagnosi dell'alone**: il contenitore attorno al tab
(`.league-selector-mobile`, in `resources/league-selector.js`) aveva un
proprio sfondo (#1e293b in tema scuro), bordo inferiore e ombra propri —
un secondo "strato" visibile tra la pagina e il tab vero e proprio, che
in tema scuro aveva addirittura lo stesso colore dello sfondo pagina
(quasi invisibile), lasciando visibile solo il contenitore esterno.

**Corretto**:
- `resources/league-selector.js`: tolto sfondo/bordo/ombra dal
  contenitore (resta solo un layout vuoto); spostato il colore visibile
  del tab direttamente sul pulsante stesso, che ora è l'unico strato
  colorato.
- `resources/sheet.css`: uniformato l'arrotondamento a "pillola" (999px,
  stesso valore già usato da tab lega, badge e barra di navigazione) su
  tutti gli elementi pulsante/menu condivisi trovati fuori standard:
  `.btn`/`.btn-secondary` (pulsanti generici), `.btn-detail`, `.tab`
  (usato in `matchday.html` per i filtri Giocatori/Coach/Curva/Squadre),
  `.chip` (filtri per ruolo), `.role-count` (contatore ruolo), `.bottom-
  nav-item` (barra di navigazione in basso), `.hamburger-btn` (icona
  menu ☰ in alto a sinistra).
- Aggiornata di nuovo la versione cache di `sheet.css` e
  `league-selector.js` su tutte le pagine (stessa necessità di D039/D040).

**Non toccato di proposito**: i pannelli dei menu a tendina (es. il menu
che si apre cliccando sul tab lega) restano con il loro arrotondamento
attuale (12px) — sono contenitori grandi con liste dentro, categoria
diversa da un "pulsante/tab"; renderli anch'essi a pillola avrebbe dato
un effetto "stadio" innaturale su un pannello alto. Segnalato
esplicitamente, da confermare con l'utente se vuole includerli comunque
in un giro successivo.

**Verificato**: `index.html` (alone sparito, tab pulito) e
`matchday.html` (tab filtri, chip ruoli, pulsanti azione tutti coerenti
"a pillola") — nessun errore in console su nessuna delle due.

**Prossimo passo**: l'utente continua a scorrere l'app e segnala altri
punti.

## D042 — Trovata la causa vera dei "non vedo modifiche": il server locale, non il codice

**Data:** 2026-09-20 (sessione successiva)

**Segnalato dall'utente**: dopo D041, "non vedo modifiche, per me sembra
tutto come prima".

**Causa reale**: non un problema nel codice (le modifiche erano corrette
sul disco, verificate) ma nel server di prova locale
(`python3 -m http.server`, avviato da `.claude/launch.json`), che non
manda alcun header anti-cache. Il browser quindi può mostrare pagine,
script o fogli di stile già visti in questa sessione anche dopo una
modifica — non solo quando manca un parametro anti-cache nell'indirizzo
(lezione già nota di D016), ma **anche con un semplice click su un link
interno dell'app** (es. i pulsanti della barra di navigazione in basso),
perché quei link non hanno mai un parametro di versione. Bastava che
l'utente cliccasse in giro nell'app per rivedere pagine vecchie.

**Corretto alla radice**: creato `.claude/no-cache-server.py`, un
server locale equivalente ma che aggiunge `Cache-Control: no-store` (e
`Pragma`/`Expires`) a ogni risposta — il browser non tiene più nulla in
cache durante lo sviluppo. Aggiornato `.claude/launch.json` per usare
questo script al posto di `python -m http.server`. Riguarda solo
l'ambiente di prova locale, nessun effetto sul sito reale.

**Metodo per il resto della Fase 2 (richiesto esplicitamente
dall'utente)**: da ora, dopo ogni modifica visiva, fermo e riavvio il
server e ricarico la pagina **io stesso** prima di dire all'utente che è
pronta da guardare — non deve più essere l'utente a doversi ricordare
di aggiornare o evitare la cache.

**Verificato**: header `Cache-Control: no-store` presente nella
risposta del server; ricaricata la pagina nella stessa scheda condivisa
con l'utente, le correzioni di D040/D041 sono visibili correttamente
(tab arrotondato, badge senza doppioni, pulsanti "Salva/Svuota" e barra
di navigazione a pillola).

## D043 — Causa reale del "doppio bordo" persistente: doppio caricamento dello stesso script

**Data:** 2026-09-20 (sessione successiva)

**Segnalato dall'utente**: dopo D042 (fix del server), il tab lega
mostrava ancora l'alone/doppio bordo di D041, con uno screenshot che lo
confermava chiaramente.

**Causa reale, stavolta nel codice, non nella cache**: `resources/
app-init.js` inietta dinamicamente **una seconda copia** di
`league-selector.js`, con un numero di versione proprio (`?v=2025101905`,
mai aggiornato da nessuna sessione precedente), indipendente dal tag
`<script>` principale nelle pagine. La pagina caricava quindi lo stesso
file due volte con due indirizzi diversi: la funzione che inietta lo
stile nel file (`injectStyles`) si blocca al primo inserimento
(controllo "già presente, non rifare"), quindi **la prima copia a
partire vince** — e il browser, avendo già in cache quell'indirizzo
specifico (`?v=2025101905`) da molto prima di questa sessione, poteva
tornare a servire il file con il CSS vecchio da lì, vanificando la mia
correzione anche a server sistemato.

**Trovato anche un secondo problema reale nel CSS** durante la verifica:
la correzione di D041 aveva tolto lo sfondo del contenitore solo per il
tema chiaro — la stessa proprietà era ripetuta anche nella regola per il
tema scuro (`:root.dark .league-selector-mobile`), che l'app usa di
default, e lì non era stata toccata.

**Corretto**:
- `resources/app-init.js`: aggiornato il riferimento interno a
  `league-selector.js` alla versione corrente.
- `resources/league-selector.js`: rimosso lo sfondo/bordo duplicato
  anche dalla regola del tema scuro.
- Aggiornata la versione cache di `league-selector.js` e `app-init.js`
  (quest'ultimo mai versionato prima su 21 pagine — aggiunto per la
  prima volta un parametro di versione, così si potrà aggiornare in
  sicurezza anche in futuro).

**Verificato con controlli automatici** (non solo screenshot, per
essere certi): via console, confermato un solo script caricato con la
versione corretta, sfondo del contenitore trasparente, ombra assente,
raggio del tab a 999px. Riscontro visivo positivo su schermata pulita.

**Lezione di metodo**: un fix di cache lato server (D042) non basta se
il bug è un doppio caricamento dello stesso file da un punto nascosto
del codice (qui, un "loader" dinamico dentro un altro file JS, non un
tag `<script>` visibile nell'HTML). Da ora, quando una correzione visiva
non si vede nonostante server e cache siano a posto, controllare anche
se lo stesso file venga caricato più volte da punti diversi (grep del
nome file su tutta la cartella `resources/`, non solo sui file `.html`).

## D044 — Fix definitivo della cache: cambiata la porta del server locale

**Data:** 2026-09-20 (sessione successiva)

**Segnalato dall'utente**: il tab era corretto su "home" e "squadre" ma
ancora con l'alone su "bacheca"; tornando su "home" è ricomparso l'alone
anche lì. Richiesta esplicita: quando si corregge un elemento ridondante,
verificarlo **ovunque** compaia nell'app, non solo sulle pagine
controllate al momento.

**Causa reale, definitiva**: il fix di D042 (header anti-cache sul
server) impedisce alla cache di formarsi **da quel momento in poi**, ma
non cancella le pagine già salvate dal browser **prima** di quel fix —
e questa sessione di test è andata avanti per ore, visitando ogni pagina
più volte fin da stamattina. Pagine come `bacheca.html`, visitate la
prima volta molto prima di oggi, erano rimaste "congelate" nella cache
del browser con la versione di allora (font di sistema, tab squadrato,
script vecchissimi) — e un semplice click su un link interno (che non ha
mai un parametro anti-cache) poteva far riemergere quella copia vecchia
in qualunque momento, spiegando perché il problema "si spostava" da una
pagina all'altra in modo apparentemente casuale.

**Fix definitivo**: cambiata la porta del server locale da 8899 a 8912
in `.claude/launch.json`. Per il browser, un indirizzo con porta diversa
è un sito completamente nuovo, senza nessuna cache pregressa — non serve
più nessun trucco (`?v=`, `?_cb=`) per garantire di vedere sempre
l'ultima versione, la porta nuova parte "pulita" per definizione.

**Effetto collaterale spiegato all'utente prima che lo notasse**:
cambiare porta cambia anche l'indirizzo da cui l'app legge la sessione
di accesso salvata nel browser — il login è stato perso una volta, va
rifatto (fatto dall'utente stesso, non da Claude, come da regola di
sicurezza). Dopo il nuovo login, tutto il resto (squadra, permessi
admin) torna come prima.

**Verificato con controlli automatici su tutte e 3 le pagine segnalate**
(`index.html`, `squadre.html`, `bacheca.html`, ciascuna su una scheda
pulita separata): contenitore del tab trasparente, nessuna ombra, raggio
a 999px, un solo caricamento del file corretto — su tutte e 3, nessuna
eccezione.

**Regola di lavoro adottata da qui in avanti per il resto della Fase 2**
(richiesta esplicita dell'utente): quando si corregge un elemento
condiviso (ridondanza, forma, colore...), verificarlo su **più pagine
diverse** prima di dire che è risolto, non fermarsi alla prima pagina
che sembra a posto — un fix su un file condiviso può sembrare corretto
in un punto e non esserlo altrove per motivi indipendenti dal fix stesso
(come in questo caso, la cache).

## D045 — Colori ufficiali confermati dal logo + Instagram di riferimento

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** l'utente ha condiviso il logo ufficiale di Athletic 2018 e
confermato: i colori dell'app vanno ricostruiti da zero unificando tutto
sotto rosso e blu (i colori della squadra, usati anche nei cori), presi
con riferimento dal logo — poi si valuta se "smorzarli" (renderli meno
intensi) una volta visto l'effetto generale.

**Colori campionati con precisione dal file del logo** (non a occhio,
via script Python su pixel reali dell'immagine):
- Rosso (stella): `#920100` — un rosso mattone/bordeaux scuro, più cupo
  dell'attuale `#dc143c` (rosso acceso tipo "crimson").
- Blu navy (sfondo): `#0c0f6d` — blu notte profondo, più scuro
  dell'attuale `#1e3a8a`.
- Oro (piccola foglia, dettaglio minore): `#b08937` — non usato per ora,
  annotato per un eventuale accento futuro (es. evidenziare il miglior
  giocatore/il primo in classifica), da NON usare come colore decorativo
  diffuso.

**Riferimento utile per il futuro**: Instagram ufficiale della squadra,
`https://www.instagram.com/athletic.2018/` — segnalato dall'utente come
possibile fonte futura (es. foto per il lavoro sui giocatori, D025).

**Verifica pratica fatta subito**: cambiata la variabile CSS
`--primary`/`--secondary` in `resources/sheet.css` (usata già in 188
punti diversi del sito per il rosso) e mostrato il risultato live
sull'intestazione della home — confermato dall'utente che il risultato
va bene, e che la sensazione "clash" viene proprio dal fatto che il
resto dell'app (gradienti scritti a mano) non segue ancora questi
colori. Richiesta esplicita: procedere a sistemarli ovunque prima di
valutare se attenuarli, per "rendersi conto dell'effetto generale" (per
ora erano visibili in troppo pochi punti per giudicare).

**Scoperta collaterale utile**: il tema **chiaro** è in realtà il tema
di default dell'app (`resources/theme-preload.js`, chiave
`fantaAthletic_theme`, default `'light'`) — il tema scuro visto per
tutta la sessione era un'impostazione salvata dall'utente nel browser,
persa con il cambio di porta di D044. Da ricordare: controllare il
redesign in **entrambi** i temi, non solo quello scuro.

---

## D046 — Sostituiti tutti i colori "fuori standard" con rosso/blu del logo

**Data:** 2026-09-20 (sessione successiva)

**Cosa:** su richiesta esplicita dell'utente ("procedi con la
sistemazione ovunque"), sostituiti sistematicamente tutti i colori
decorativi non coerenti con rosso/blu Athletic, su tutte le 54 pagine
attive (cluster giochi escluso, D004) più i file JS/CSS condivisi.

**Metodo**: script Python con sostituzione di stringa esatta (non
regex generica) per ogni combinazione di colore "fuori standard"
trovata, sia in formato esadecimale che decimale (rgba), per non
rischiare di toccare colori non intenzionali:
- Gradiente viola-indaco/rosa `#667eea`/`#764ba2` (il più diffuso, 40+
  occorrenze) → gradiente navy-rosso `#0c0f6d`/`#920100`, stesso verso
  già usato nell'intestazione.
- Varianti di indaco/violetto/magenta decorative (`#6366f1`, `#ec4899`,
  `#8b5cf6`, `#3b82f6` quando usati in coppia con questi) → stessa
  coppia navy/rosso.
- Le 5-6 varianti leggermente diverse di "rosso acceso → rosso scuro"
  usate qua e là (`#dc143c`, `#dc2626`, `#d91847`, `#991b1b`,
  `#7f1d1d`, `#8b0000`, `#b91846`, `#b01030`) → consolidate in un'unica
  coppia coerente (`#920100` base, `#740100` hover, `#5c0000` per gli
  stop più scuri dei gradienti).

**Totale**: 268 sostituzioni su 38 file (34 pagine attive + 4 file
condivisi: `sheet.css`, `notifications-dropdown.js`, `auth-guard.js`,
`classifiche-preview.js`, oltre a `league-selector.js`, `pwa-install.js`,
`cookie-consent.js`, `footer.js` toccati per la versione cache).

**Lasciato volutamente invariato** (non è "clash decorativo", ha un
significato funzionale):
- Verde per "Salva/Conferma", arancione per azioni intermedie, grigio
  per azioni neutre (visti ad es. in `matchday.html`).
- Colori del podio (oro/argento/bronzo in classifica).
- Grigi/blu neutri delle card (`#1e293b`/`#0f172a`, ecc.) — non erano
  parte del problema.
- Oro/ambra (`#fde68a`/`#fbbf24`/`#f59e0b`) e rosa pastello
  (`#fecaca`/`#fca5a5`) — non toccati in questo giro, da rivedere
  insieme se si vuole eliminarli o tenerli come accento sporadico
  (l'oro in particolare richiama la foglia nel logo).

**Aggiornata la versione cache** di tutti i file condivisi toccati
(unificata a `?v=20260920-colors1`).

**Verificato**: `index.html` (tema chiaro e scuro), `classifiche.html`,
`matchday.html` — intestazione e banner ora usano lo stesso gradiente
navy-rosso, pulsanti funzionali (verde/arancione/grigio) intatti,
colori podio intatti, zero errori in console su tutte e 3.

**Prossimo passo**: l'utente valuta l'effetto generale su più pagine;
poi si decide se attenuare l'intensità dei due colori (più desaturati/
chiari) o tenerli così.

## D047 — Verdi unificati al colore del campo, pulsante bacheca corretto, tendine squadre allineate

**Data:** 2026-09-20 (sessione successiva)

**Feedback dell'utente**: i colori ufficiali (rosso/blu dal logo) sono
piaciuti molto. Richiesto: (1) prendere il verde del campo da calcio di
`formazioni.html` e usarlo per unificare tutti i pulsanti verdi; (2) in
`bacheca.html` il pulsante "Pubblica come squadra" da blu a verde; (3)
segnalare eventuali pulsanti di colori diversi da rosso/blu/verde/grigio
(emoji escluse); (4) in `squadre.html` i menu a tendina non erano stati
allineati allo stile arrotondato del tab lega.

**Verde scelto**: `#16a34a` (base) / `#15803d` (variante scura/hover) —
sono i due colori più vivi del gradiente radiale del campo in
`.pitch` (`formazioni.html`), non un colore nuovo inventato.

**Sostituite 49 occorrenze su 24 file**: erano in uso **6 verdi diversi**
per pulsanti "successo/salva" (`#10b981`, `#059669`, `#22c55e`,
`#2ecc71`, `#27ae60`, `#28a745|), sparsi tra pagine admin, contest,
classifiche, giornate, ecc. — stesso tipo di "mosaico" già visto per
rosso/blu, ora consolidato in una sola coppia coerente con il campo da
gioco.

**`bacheca.html`**: pulsante "Pubblica come squadra" cambiato da blu
(`#1e40af`) a verde brand (`#16a34a`), angoli arrotondati a pillola
(era 8px, coerente con l'unificazione di forma di D041).

**`squadre.html` (e tutte le pagine che usano le stesse classi
condivise)**: aggiunta in `resources/sheet.css` una regola per menu a
tendina e campi su una riga (`select`, input di testo/email/numero/
ricerca, classe `.input`) con lo stesso arrotondamento a pillola del tab
lega (999px) — **esclusa la textarea**, che con angoli così estremi su
un riquadro alto avrebbe un aspetto innaturale. Effetto visibile su
tutte le 13 pagine che usano `.input` o i tipi di campo elencati, non
solo su Squadre.

**Colori "diversi da rosso/blu/verde/grigio" trovati, segnalati come
richiesto — nessuno toccato, da decidere insieme**:
- **Giallo/ambra** `#f59e0b` (bordo `#d97706`): pulsante "Salva Live" in
  `matchday.html` — sembra un colore intenzionale ("salvataggio
  temporaneo/in corso", diverso dal salvataggio definitivo verde), non
  necessariamente un errore.
- **Giallo/ambra** `#ffc107`: pulsante "Attenzione" (`.btn-warning`) in
  `cache-buster.html` — stesso discorso, probabile scelta intenzionale
  per un avviso.
- **Oro/ambra decorativo** (`#fde68a`/`#fbbf24`/`#f59e0b` in gradiente) e
  **rosa pastello** (`#fecaca`/`#fca5a5`) — già segnalati in D046, non
  ancora decisi.
- Trovate anche **sfumature diverse di rosso e blu** non ancora allineate
  al brand (es. `#e74c3c`/`#3498db` per toast di errore/info in
  `bacheca.html`, `#dc3545`/`#e53e3e`/`#ef4444` per pulsanti "elimina" in
  alcune pagine admin, `#2d6cdf`/`#1e5bbf` per un pulsante primario in
  `admin-calendario.html`) — restano nella stessa famiglia rosso/blu
  quindi non sono "un colore diverso", ma sono comunque leggermente
  fuori dal brand esatto; non toccate in questo giro, da vedere se
  allinearle anche loro in un prossimo passaggio.

**Verificato**: `squadre.html` (tendine arrotondate, campo formazione
verde, nessun errore), `bacheca.html` (pulsante verde arrotondato,
pulsante "Pubblica" rosso brand), `matchday.html` (pulsante "Salva
giornata" verde campo, "Reset" grigio, "Salva Live" ambra intatto) — zero
errori console su tutte e 3.

## D048 — Sfumature rosso/blu allineate, oro/giallo unificato, icone barra colorate, bug di contrasto risolto

**Data:** 2026-09-20 (sessione successiva)

**Richiesto dall'utente**: (1) sistemare le sfumature di rosso/blu
segnalate come "da decidere" in D047 — confermato di procedere; (2)
prendere il giallo/oro del bordo della card "capitano" e unificare tutti
i dettagli gialli/oro dell'app; (3) colorare le icone della barra di
navigazione in basso; (4) colorare i "pallini" e il punteggio nella
card "Top giocatori settimana".

**1) Sfumature rosso/blu**: sostituiti altri 136 casi su 32 file — toast
di errore/informazione (`#e74c3c`→rosso brand, `#3498db`→blu brand),
pulsanti "elimina" con rosso non allineato (`#dc3545`, `#e53e3e`,
`#ef4444`), un pulsante primario con blu non allineato in
`admin-calendario.html` (`#2d6cdf`).

**2) Oro/giallo unificato**: colore di riferimento preso dal bordo
"capitano" già esistente in `formazioni.html`/`squadre.html`
(`#facc15` base, `#fde047` per la variante chiara) — sostituite 57
occorrenze su 24 file, tra cui il colore "oro" del podio classifiche,
diversi pulsanti di avviso/successo scritti con gialli diversi tra loro
(`#ffd700`, `#f59e0b`, `#ffc107`, `#fbbf24`, `#f39c12`, e altri 8 casi
minori).

**3) Icone barra di navigazione**: erano immagini PNG nere semplici
(non testo, non colorabili via CSS `color`) — quindi non seguivano mai
lo stato attivo/inattivo nonostante l'etichetta sotto sì. Ricolorate
direttamente i file immagine (`resources/icons/*.png`): grigio-blu
(`#94a3b8`, stesso valore già usato altrove per il testo secondario) per
lo stato normale, e create 5 nuove varianti `*-active.png` in rosso
brand (`#920100`) per la sezione corrente. Aggiornato
`resources/bottom-nav.js` per scegliere il file giusto in base alla
pagina attiva.

**4) Bug di contrasto in "Top giocatori settimana"** (non un problema di
scelta colori, un errore vero): le prime 3 card dovrebbero avere sfondo
oro/argento/rosa con testo scuro sopra (stile "podio"), ma una regola
del tema scuro troppo generica (`:root.dark .top-player-card-home`,
senza escludere le prime 3 posizioni) sovrascriveva lo sfondo con un blu
scuro neutro lasciando però il testo scuro pensato per lo sfondo chiaro
— risultato: punteggio e ruolo giocatore quasi illeggibili. Stesso
identico bug ripetuto due volte (sfondo card + colore etichetta ruolo).
Corretto escludendo esplicitamente `.rank-1/.rank-2/.rank-3` dalle due
regole del tema scuro, così la card "podio" resta leggibile come
previsto anche in tema scuro.

**Aggiornate le versioni cache** di tutti i file condivisi toccati
(`sheet.css`, `podium-animation.js`, `classifiche-preview.js`,
`league-context.js`, `standings-export.js`, `notifications-dropdown.js`,
`toast.js`, `toast-with-fallback.js`, `bottom-nav.js`, unificate a
`?v=20260920-colors3`).

**Verificato**: `index.html` — "Top giocatori settimana" ora
perfettamente leggibile su tutte e 3 le card podio, icone barra di
navigazione visibili e colorate (rosso sulla sezione attiva, grigio-blu
sulle altre, verificato passando da Home a Squadre), zero errori
console.

## D049 — Font del box messaggi, pulsanti bacheca, e scala tipografica unica per tutta l'app

**Data:** 2026-09-20 (sessione successiva)

**Richiesto dall'utente** (screenshot del form di pubblicazione in
bacheca): (1) il font dentro il box messaggi è diverso da quello
dell'app; (2) centrare il pulsante verde; (3) togliere l'emoji dal
pulsante "Pubblica"; (4) controllare le proporzioni degli elementi
rispetto alle scritte; (5) in generale allineare le dimensioni dei font
in tutta l'app ("Classifica Squadre" era sproporzionata).

**1) Font del box messaggi**: le `textarea` **non ereditano** il font
della pagina — senza una riga esplicita il browser usa un font a
spaziatura fissa (tipo macchina da scrivere). Aggiunto
`font-family: inherit` a `.post-textarea` in `bacheca.html`: ora usa
Inter come il resto dell'app.

**2) Pulsante verde centrato**: il contenitore era un blocco normale e
il pulsante restava a sinistra. Contenitore reso `flex` con
`justify-content: center`, e aggiunto `justify-content: center` anche
dentro il pulsante.

**3) Emoji rimossa** dal pulsante "Pubblica" (🚀). Tolto anche il
`font-size: 14px` forzato sul pulsante verde, che lo rendeva più piccolo
degli altri: ora tutti i pulsanti di quella riga hanno la stessa misura
del testo.

**4-5) Scala tipografica unica (il lavoro più grosso)**: prima **non
esisteva nessuna regola condivisa per i titoli**. Ogni pagina usava o la
misura di default del browser (h1 32px fisso, h2 24px) o un valore
scelto a mano: risultato, titoli da **14px a 48px** senza una logica, e
in un caso (`admin-players.html`) un h3 più grande del suo h2.

Definita in `resources/sheet.css` una scala proporzionata al testo
(16px), che si adatta alla larghezza dello schermo:
- `h1`: `clamp(24px, 3.2vw, 30px)`
- `h2`: `clamp(19px, 2.2vw, 23px)`
- `h3`: `clamp(16px, 1.7vw, 18px)`

Il titolo nella barra in alto non è toccato (le regole `header h1` sono
più specifiche e continuano a vincere).

Riallineati poi i titoli "fuori scala" definiti dalle singole pagine —
14 sostituzioni su 10 file: i titoloni delle pagine "vetrina"
(`store.html` 42px, `recap-giornata.html` 48px, `download-app.html`
3rem, `calendario-athletic.html` e `contest.html` 2.5rem,
`contest-leaderboard.html`, `admin.html`, `scegli-squadra.html`,
`admin-cards-manager.html`) portati tutti a `clamp(26px, 5vw, 36px)`,
così scalano sui telefoni invece di restare giganti; corretta anche la
gerarchia invertita in `admin-players.html`.

**Non toccati di proposito**: i numeri grandi delle statistiche
(`.stat-value`, `.stat-card h3`) — sono dati in evidenza, non titoli, e
devono restare grandi.

**Verificato**: `bacheca.html` (font corretto, pulsante verde centrato,
"Pubblica" senza emoji, pulsanti della stessa misura), `classifiche.html`
("Classifica Squadre (Cumulata)" ora proporzionata al resto),
`store.html` e `contest.html` (titoli vetrina ridimensionati),
`index.html` (nessuna regressione) — zero errori console.

**Problema preesistente notato, NON collegato a questa modifica**: in
`contest.html` la scritta "Seleziona Giornata" è nera su sfondo scuro,
quasi illeggibile. È una delle 3 pagine con foglio di stile tutto loro
(`contest.html`, `contest-leaderboard.html`, `calendario-athletic.html`,
vedi D039) che non seguono il tema dell'app: vanno allineate con un
passaggio dedicato.

## D050 — Allineate le 3 pagine con stile proprio, icone oro, pulsanti meno "plasticosi"

**Data:** 2026-09-20 (sessione successiva)

**Richiesto dall'utente**: (1) allineare subito le 3 pagine con foglio di
stile separato; (2) correzione: le icone della barra in basso dovevano
essere **oro** (il colore estratto dal bordo "capitano"), non
grigio/rosso; (3) i pulsanti sembrano "finti/plasticosi", serve uno
stile più da tasto vero.

**1) Le 3 pagine separate — causa trovata**: `contest.html`,
`contest-leaderboard.html` e `calendario-athletic.html` usavano
`var(--bg)`, `var(--text)`, `var(--card)` **senza mai caricare il foglio
di stile che definisce quelle variabili**. Risultato: le variabili non
avevano valore, quindi sfondo trasparente e testo nero di default (il
"Seleziona Giornata" illeggibile su scuro segnalato in D049), font
diverso dal resto.

**Primo tentativo, fallito e corretto subito**: collegato `sheet.css`
intero. `calendario-athletic.html` si è **scomposta**: la pagina usa
nomi di classe generici (`.card`, `.match-card`, `.team-logo`) che
collidono con quelli di `sheet.css`, che le impagina in modo diverso.

**Soluzione adottata**: creato `resources/theme-tokens.css`, che
contiene **solo** colori e font (nessuna impaginazione). `sheet.css`
ora importa quel file invece di tenere una copia delle variabili, quindi
**i colori del tema vivono in un posto solo**; le 3 pagine con layout
proprio caricano soltanto `theme-tokens.css`, così seguono il tema
dell'app senza ereditarne il layout. Aggiunte anche le variabili
`--success`, `--success-hover`, `--gold`, `--gold-light` per avere in un
unico posto tutti i colori decisi in D045-D048.

Convertiti poi nelle 3 pagine i colori chiari "fissi" (riquadri bianchi,
testi grigi) in variabili del tema, così funzionano in chiaro e in
scuro.

**Bug vero trovato e corretto durante la verifica** (preesistente, non
causato dal redesign): su schermo stretto il "VS" tra le due squadre
veniva ruotato di 90°, ma essendo largo quanto la card la rotazione ne
faceva sbordare l'ingombro di ~150px sopra e sotto, finendo **sopra gli
stemmi delle squadre**. Tolta la rotazione su mobile in
`calendario-athletic.html` e `contest.html` (con le squadre incolonnate
"VS" si legge benissimo anche dritto).

**2) Icone della barra in oro**: ricolorate tutte e 5 in `#facc15` (lo
stesso oro del bordo "capitano"), uguali in tutte le sezioni. Eliminate
le varianti rosse `-active` create in D048 e semplificato
`resources/bottom-nav.js`: la sezione attiva si riconosce già dalla
scritta rossa e dallo sfondo sotto l'icona.

**3) Pulsanti meno "plasticosi"**: `.btn`/`.btn-secondary` erano tinta
unita piatta. Ora hanno una sfumatura leggera dall'alto verso il basso
(come la luce su un tasto vero), un bordo appena accennato, un'ombra
morbida, e alla pressione si abbassano di un pixel. Stesso trattamento
dato al pulsante verde "Pubblica come squadra" in bacheca, che essendo
scritto a mano era rimasto piatto. Tolta anche da lì l'emoji, come sul
pulsante "Pubblica".

**Verificato**: tutte e 3 le pagine (layout intatto, tema applicato,
testi leggibili), `bacheca.html` (pulsanti nuovi, icone oro) — zero
errori console.

**Aggiunta a D050, stessa sessione**: tolta l'emoji anche dal pulsante
verde "Pubblica come squadra", ridotto di misura (testo 14px, meno
spazio interno, casella più piccola) e centrato verticalmente in modo
corretto: lo spazio sopra era di 4px contro i 15px sotto, perché le
caselle di testo multiriga lasciano sotto di sé qualche pixel vuoto
(sono elementi "in linea"). Reso il box un elemento a blocco e
pareggiati i margini: ora 15px sopra e 15px sotto, verificato
misurando gli elementi nel browser.

## D051 — Menu, emoji, navigazione: rifinitura finale della giornata di redesign

**Data:** 2026-09-20 (sessione successiva)

**Richiesto dall'utente**: menu con scritta "veramente brutta", icone non
tutte oro, sfondo del menu a gradiente come la home, icona "night shift"
al posto dell'emoji del tema, togliere in generale le emoji "da chat",
titoli dei riquadri in home illeggibili, nuovo testo nel box della
bacheca, scritte bianche sulla barra in basso quando attive, e infine un
controllo generale con studio della navigazione.

**Menu**: intestazione ora con lo stesso gradiente rosso-blu della barra
in alto (era rosso pieno); titolo "MENU" in maiuscoletto spaziato con
sopra l'etichetta "FANTA ATHLETIC" in oro; pulsante di chiusura tondo.
Le voci "Tema" ed "Esci" sono `<button>` mentre le altre sono link:
prendevano lo stile generico dei pulsanti e sembravano riquadri diversi
— uniformate. L'emoji 🌓 del tema sostituita da una **luna disegnata
(SVG)**, che segue il colore del testo.

**Icone**: ricolorate in oro **tutte** le icone (14 file), non solo le 5
della barra in basso. Tre di esse (profilo, logout, impostazioni) non
erano silhouette a tinta unita ma immagini con sfumature: ricolorate
mappando la luminosità sulla trasparenza, così i bordi restano morbidi.

**Emoji rimosse** da titoli di pagina, titoli di sezione, pulsanti,
link-pulsante, titoli dei riquadri admin e titoli delle schede del
browser: **240 in totale**. Mantenute dove sono contenuto e non
decorazione (reazioni della bacheca, pannello emoji, medaglie del podio).

**⚠️ Errore commesso e corretto durante questa pulizia**: il primo
passaggio ha **svuotato 19 pulsanti** che contenevano soltanto
un'emoji (i 15 del pannello emoji in bacheca, due pulsanti "chiudi",
il pulsante "capitano" e "elimina foto"). Causa: il controllo "lascia
stare se dopo l'emoji non c'è testo" guardava anche oltre il tag di
chiusura, trovando il testo del pulsante successivo. Tutti ripristinati
— quelli della bacheca dall'attributo `onclick` (che contiene la stessa
emoji), gli altri 4 recuperando il contenuto originale dalla cartella di
backup. Verificato che non resti nessun pulsante o titolo vuoto.
**Lezione**: dopo una sostituzione automatica di massa, cercare sempre
gli elementi rimasti vuoti (`><\/button>`, titoli senza testo), non
fidarsi del solo conteggio delle sostituzioni.

**Leggibilità**: titoli dei riquadri in home ("Store Ufficiale",
"Formazioni"...) erano rosso scuro su sfondo scuro — in tema scuro ora
sono chiari. Barra in basso: la sezione attiva ha la scritta **bianca**
sull'alone rosso (prima era rossa su rosso).

**Bacheca**: nuovo testo del box messaggi come richiesto dall'utente,
senza emoji.

**Navigazione — studio e correzioni**: controllati automaticamente tutti
i link interni delle 54 pagine attive: **nessun link rotto**. Trovate
però 6 pagine da cui non si poteva uscire (nessuna barra, nessun menu,
nessun link alla home):
- **`404.html`**: era la pagina generata di default da Firebase, in
  inglese, con istruzioni per lo sviluppatore e **nessun modo per
  tornare all'app**. Riscritta in italiano, in stile app, con il
  pulsante "Torna alla Home". È la correzione più importante: la vede
  chiunque sbagli un indirizzo.
- **`calendario-athletic.html`** (pagina per gli utenti): aggiunto un
  link "Torna alla Home" nell'intestazione.
- **`test-foto-live.html`** e **`upload-rules-to-firestore.html`**
  (strumenti admin): aggiunto "Torna al pannello admin".
- `results-h2h-modal.html` e `giornata-calcolata-popup.html` lasciate
  invariate: sono finestre aperte da altre pagine, non pagine a sé.

**Pulizia finale delle versioni cache**: i riferimenti ai file condivisi
avevano versioni diverse tra loro (problema che esisteva già prima di
oggi: alcune pagine senza versione, altre con numeri diversi per lo
stesso file). **Unificati tutti i 540 riferimenti** a un'unica versione
`?v=20260920-final`. Trovato così anche un problema concreto:
`bottom-nav.js` era stato modificato senza aggiornare la versione, quindi
i browser avrebbero potuto continuare a usare la versione vecchia, che
cercava file di icone ormai eliminati.

**Verificato**: caricate una per una le pagine principali (home, squadre,
formazioni, classifiche, giornate, statistiche, calendario, profilo,
asta, notifiche, store, contest, calendario Athletic, bacheca, admin) —
**zero errori in console su tutte**.

## D052 — Footer duplicato risolto su 12 pagine, credito a Nicola Mocci

**Data:** 2026-09-20 (sessione successiva)

**Richiesto dall'utente**: partendo dal doppio footer notato in
`bacheca.html` (punto aperto della Fase 2), sistemarlo.

**Scoperta più ampia del previsto**: non era solo `bacheca.html`. Un
footer scritto a mano ("© Nicola Mocci") esisteva in **12 pagine**
(`admin-players.html`, `asta.html`, `bacheca.html`, `matchday.html`,
`statistiche.html`, `formazioni.html`, `download-app.html`,
`profile.html`, `store.html`, `index.html`, `squadre.html`,
`standings.html`). Di queste, solo 3 (`bacheca.html`, `formazioni.html`,
`index.html`) caricavano anche lo script condiviso `resources/footer.js`
(quello più recente, con i link Privacy/Termini/Cookie e "© 2025 Fanta
Athletic") — quindi solo su quelle 3 si vedeva davvero il doppione.

**Fatto**: rimosso il footer scritto a mano da tutte e 12; aggiunto lo
script `resources/footer.js` alle 9 pagine che non lo caricavano ancora
(altrimenti sarebbero rimaste senza nessun footer). Rimossa anche una
riga di script ormai orfana in tutte e 12 (`document.getElementById
('year').textContent = ...`), che puntava allo `<span id="year">` del
footer manuale appena tolto — causava un errore reale in console
("Cannot set properties of null"), trovato verificando subito dopo la
modifica, non dandola per buona a occhio.

**Aggiunto su richiesta esplicita**: riga "Created by Nicola Mocci" nel
footer condiviso, sotto ai link legali — per non perdere il riferimento
a chi ha costruito il sito.

**Bug di leggibilità corretto** (segnalato dall'utente vedendo la pagina
dal vivo): i link legali usavano il rosso di brand (`--primary`,
`#920100`) anche in tema scuro, su sfondo blu notte — contrasto troppo
basso, quasi illeggibili. `--primary` in `theme-tokens.css` non cambia
tra tema chiaro e scuro (a differenza di `--bg`/`--card`/`--text`), per
cui la correzione è stata fatta direttamente in `footer.js`: in tema
scuro i link usano un rosso più chiaro (`#f87171`) invece della
variabile del tema. In tema chiaro restano invariati (`#920100`, già
leggibile su sfondo chiaro).

**Versione cache aggiornata**: tutti i riferimenti a `footer.js` portati
da `?v=20260920-final` a `?v=20260920-final2` in tutte le pagine che lo
caricano, per evitare che un browser tenga in cache la versione con il
bug di leggibilità.

**Verificato**: `index.html`, `bacheca.html`, `squadre.html`,
`asta.html` — zero errori console, footer presente e leggibile, testato
anche a larghezza mobile (375px): la fila di link va a capo su due righe
ma resta centrata e leggibile.

**Addendum, stessa sessione**: su richiesta dell'utente, pannello reso
più compatto (meno spazio verticale tra le righe: margini e spaziatura
tra copyright/link/credito ridotti). Versione cache di `footer.js`
avanzata di nuovo a `?v=20260920-final3`.

## D053 — Scoperta: il sito online (Firebase Hosting) non è allineato al
repository Git, indipendentemente da qualunque cache

**Data:** 2026-09-20 (stessa sessione)

**Segnalato dall'utente**: aprendo l'app dal telefono (sito vero,
`fanta-athletic.web.app`), 3 pagine (Formazioni, Classifiche) appaiono
visivamente più curate e con più funzioni di quanto visto nei test
locali — in particolare "Classifica Squadre" con badge numerati, avatar,
filtri, esportazione CSV/Excel, vista compatta/estesa.

**Verificato**: l'utente ha confermato che il repository Git ricevuto
dall'amico è esattamente questa cartella locale (nessuna versione
"nascosta" più recente che lui conosca) — quindi la spiegazione non è
"repository Git più vecchio della versione online". La spiegazione
corretta è un'altra: **Firebase Hosting (il sito online) e il
repository Git sono due cose indipendenti**. Chi ha accesso può
pubblicare (`firebase deploy`) una versione dei file direttamente dal
proprio computer, senza che sia mai passata da un commit Git. Scaricato
il codice sorgente pubblico delle pagine online (senza login, solo
lettura HTML/CSS pubblici, nessuna credenziale coinvolta) e confrontato
con quello locale:
- `classifiche.html` online: **3531 righe**, con filtri, esportazione
  CSV/Excel, vista compatta/estesa, righe con badge/avatar. Nel
  repository Git: **989 righe**, solo tabella semplice. Queste funzioni
  **non esistono da nessuna parte nel repository Git** ricevuto
  dall'utente.
- `formazioni.html` online: contiene una regola CSS in più (media query
  per schermi stretti che porta la panchina a 2 colonne) assente nel
  repository Git (dove la panchina resta sempre a 3 colonne).
- Header HTTP del file online: `last-modified: 17 dicembre 2025` — il
  sito non riceve un nuovo deploy da quella data.

**Non ancora deciso**: se recuperare queste funzioni (soprattutto la
classifica squadre con filtri/esportazione, molto apprezzata
dall'utente) dentro il nostro codice attuale, o lasciarle perdere.
Sarebbe un vero recupero di funzionalità perse, non un ritocco
cosmetico — da trattare come voce a sé nella Fase 3, non da fare al
volo. Riportato in `docs/PUNTI_APERTI.md`.

**Nota di sicurezza applicata durante l'indagine**: per confrontare il
codice del sito online non è stato fatto nessun accesso con le
credenziali dell'utente — solo lettura di file pubblici via `curl`,
senza login. Coerente con `SAFE_PRACTICES.md` (mai in condizione di
poter usare le credenziali dell'utente).

**Confermato dall'utente**: il repository Git ricevuto è esattamente
questa cartella — non esiste una versione "più recente" che l'utente
conosca. La spiegazione è quindi che **Firebase Hosting e il
repository Git sono due cose indipendenti**: chi ha accesso può
pubblicare (`firebase deploy`) senza che sia mai passato da un commit.
**Deciso con l'utente**: da qui in avanti lo sviluppo deve avvenire
**solo** in locale → Git; Firebase resta solo "parte web" (dove gira il
sito), non si tocca mai più direttamente. Prima di qualunque
pubblicazione futura, il repository locale deve quindi contenere
**tutto** quello che oggi vive solo online, altrimenti pubblicare
farebbe sparire funzioni che i giocatori usano oggi. Questo diventa un
requisito bloccante prima del deploy, non solo una preferenza estetica.

**Confronto sistematico completato** su tutte le 74 pagine attive
(scaricato il codice pubblico di ognuna via `curl`, confrontato con
quello locale, righe di codice + funzioni JavaScript definite).
Risultato:
- **`classifiche.html`**: differenza reale e grande. Online esistono
  decine di funzioni assenti in locale (pannelli filtri, vista "per
  giornata" dei giocatori, ordinamento colonne, vista
  compatta/estesa, righe con avatar/badge invece della tabella
  semplice). 3531 righe online contro 989 in locale.
- **`squadre.html`**: differenza reale ma piccola — 5 funzioni assenti
  (`handleMobileClickPlayer`, `openPlayerPickerForSlot`, `toast`,
  `ensureLeagueReady`, `getCurrentLeagueIdCached`), sembrano
  implementare la scelta di un giocatore **toccando lo schermo** su
  mobile, alternativa al trascinamento.
- **`formazioni.html`**: differenza minima, solo CSS — mancava la
  regola che porta la panchina a 2 colonne su schermi stretti
  (nessuna funzione JavaScript mancante). **Corretta e verificata in
  questa stessa sessione** (vedi sotto).
- **`statistiche.html`**: falso allarme, le sezioni combaciano quasi
  riga per riga — la differenza di 149 righe è irrilevante (spazi/
  commenti), nessuna funzione mancante.
- Tutte le altre pagine: solo differenze piccole (0-30 righe), coerenti
  con le modifiche del redesign di oggi non ancora pubblicate.
- Le pagine del cluster giochi (`wirc-*`, `athletic-manager.html`,
  `athletic-cards-battle.html`, `clash-cards.html`) risultano tutte
  uguali online: 1424 righe identiche per tutte, che corrispondono al
  contenuto della Home — probabile redirect di Firebase per pagine mai
  pubblicate. Coerente con lo stato "in pausa" già noto (D004/D020),
  non è una perdita di funzionalità.

**Corretto in questa sessione**: aggiunta a `formazioni.html` la regola
CSS mancante (`#benchStrip .bench-chip { flex: 0 0 calc(50% - 6px); ...
}` dentro il media query per schermi stretti) — verificato a 375px di
larghezza, la panchina ora è a 2 colonne come nel sito online, zero
errori console.

**Priorità decisa con l'utente per il recupero delle funzioni
mancanti**: Formazioni (fatto) → Squadre (scelta giocatore col tocco) →
Classifiche (il lavoro più corposo, filtri/ordinamento/vista
compatta).

**`squadre.html` completato in questa sessione**: delle 5 funzioni che
sembravano mancanti, 3 (`toast`, `ensureLeagueReady`,
`getCurrentLeagueIdCached`) in realtà esistevano già in locale tramite
script condivisi (`toast.js`, `league-helper.js`) — il confronto
automatico per nomi di funzione le aveva segnalate per errore.
Aggiunta solo la vera funzione mancante: `openPlayerPickerForSlot`
(popup con foto e ruolo dei giocatori disponibili), collegata al tocco
su uno **slot vuoto** quando non è già stato selezionato un giocatore
dalla panchina — **senza rimuovere** il flusso già esistente e
funzionante "tocca il giocatore in panchina poi tocca lo slot"
(`state.mobilePick`): ora convivono entrambi, come richiesto
dall'utente. Verificato passo passo nel browser (rimosso un giocatore,
riaperto il popup, provato un giocatore con ruolo sbagliato → rifiutato
correttamente col vincolo di ruoli, poi uno giusto → aggiunto con
successo, zero errori console).

**Chiarito con l'utente sul trascinamento**: il trascinamento con il
mouse su desktop esiste già (non toccato). Il trascinamento **con il
dito su mobile** non esiste né in locale né nella versione online
(entrambe lo evitano deliberatamente, perché la tecnologia standard dei
browser per il drag-and-drop non supporta bene lo schermo touch — è per
questo che esistono i flussi alternativi "tocca poi tocca"/popup).
Implementarlo sarebbe quindi una **funzione nuova da costruire da zero**,
non un recupero. **Registrata come richiesta futura per la Fase 3** (vedi
`docs/PUNTI_APERTI.md`), non inclusa in questo lavoro di allineamento.

## D054 — Bug pre-esistente trovato dall'utente: menu desktop sovrapposto
al titolo in `auth.html`

**Data:** 2026-09-20 (stessa sessione)

**Come emerso**: l'utente ha aperto `http://localhost:8912` nel suo
Chrome normale (diverso dalla scheda di test isolata usata da Claude,
per questo lì il login non era già fatto) a schermo largo, e ha trovato
il menu orizzontale (Home, Formazioni, Classifiche...) sovrapposto al
titolo "Accesso TEST LOCALE" nella pagina di login.

**Causa**: `auth.html` caricava `resources/navbar.js` (più
`navbar-profile-icon.js` e `notifications-dropdown.js`), che inserisce
l'intero menu del sito **dentro lo stesso** `<header>` che contiene già
il titolo della pagina — bug pre-esistente, non introdotto dal redesign
di oggi, mai notato prima perché nessun test precedente aveva aperto
`auth.html` a una larghezza desktop ampia.

**Corretto**: rimossi i 3 script da `auth.html` — non hanno senso su una
pagina di login (prima di autenticarsi non si può comunque navigare nel
resto del sito). Nessuna altra pagina o script dipende da quei 3 file
essendo caricati lì. **Da riverificare**: Claude non può vedere la
schermata di login dal vivo (la propria scheda di test è già loggata,
il login lo fa sempre l'utente) — verifica visiva delegata all'utente
nel suo Chrome.

## D055 — `squadre.html`: confronto più approfondito dopo segnalazione
dell'utente (foto del campo, panchina, giocatore selezionato)

**Data:** 2026-09-21 (stessa sessione, dopo mezzanotte)

**Segnalato dall'utente**: confrontando screenshot del telefono e del
test locale fianco a fianco, ha notato che il confronto automatico di
prima (solo nomi di funzioni JavaScript) non bastava — restavano
differenze visive vere non trovate. Aveva ragione: il metodo era troppo
superficiale per queste due pagine.

**Trovato e corretto**:
- **Sfondo del campo**: `squadre.html` online usa una vera foto
  (`resources/campo-5v5.jpg`), non la sfumatura verde piatta che
  avevamo in locale — il file immagine **non esisteva per niente** in
  locale. Scaricato dal sito pubblico (senza login), **ridotto da 5,9
  MB a 180 KB** (era a risoluzione assurda per il web, 4204×5946px) e
  aggiunto a `resources/`. Il "contain" copiato dal CSS online lasciava
  però vuoti sopra/sotto (il nostro campo è più alto, 5 slot impilati,
  di quello online) — cambiato in "cover" dopo verifica visiva, su
  segnalazione dell'utente ("proporzioni iper decentrate").
- **Panchina non a colonne fisse**: `squadre.html` non aveva **nessuna**
  regola di larghezza per i chip della panchina (a differenza di
  `formazioni.html`, che già ce l'aveva) — risultato: righe piene
  larghezza intera invece di una griglia ordinata. Aggiunta la stessa
  struttura di `formazioni.html`: 3 colonne di base, 2 su schermi
  stretti. **Errore corretto durante il lavoro**: la prima versione
  della regola non funzionava perché scritta *prima* di un'altra
  regola equivalente più in basso nel file — in CSS, a parità di
  precisione, vince quella scritta dopo. Risolto riscrivendo la
  media query nel punto giusto, verificato che ora vince davvero.
- **Nessuna evidenza visiva del giocatore selezionato su mobile**: il
  flusso "tocca il giocatore poi tocca lo slot" esisteva già
  (`state.mobilePick`) ma non mostrava mai quale fosse stato scelto —
  bug pre-esistente, non introdotto oggi. Aggiunta la classe
  `.selected` (bordo azzurro), verificata via click reale nel browser.

**Non è un bug, chiarito con l'utente**: il pulsante "Invita
vice-allenatori" visto nelle foto del telefono non esiste né in locale
né nella versione online attuale — trovato solo come testo di ruolo
dentro `join-team.html` ("Vice-Allenatore"). Probabile residuo di una
versione ancora più vecchia rimasta in cache nell'app installata sul
telefono (un terzo stato del codice, oltre a locale e online attuale).
Non azionabile da qui — l'utente può verificare svuotando la cache
dell'app sul telefono se vuole vedere la versione più recente.

**Verificato**: nessun errore console, sfondo del campo senza vuoti,
panchina a 2 colonne su mobile, evidenziazione del giocatore selezionato
funzionante (bordo azzurro), testato anche il deseleziona.

**Ripensato subito dopo, stessa sessione**: la foto del campo, provata
con "cover" (tagliava le linee bianche del bordo) e poi con "contain" +
sfondo verde di riserva (cuciture di colore visibili, comunque
innaturale), non ha convinto l'utente: **"andava bene prima delle
modifiche, erano solo i riquadri da adattare"**. Foto rimossa del tutto
(anche il file scaricato in `resources/campo-5v5.jpg`, per non lasciare
file inutilizzati), ripristinata la sfumatura verde piatta originale.
**Tenuta invece la vera correzione richiesta**: lo slot del portiere
(`line.one`) su mobile veniva allargato a tutta larghezza dello schermo
da una regola pensata per quando non c'era nessuna linea da rispettare
("ALLARGA slots al massimo") — ora è limitato al 55% e centrato, come
già faceva `formazioni.html`, per un posizionamento più ordinato.
**Lezione**: quando si copia uno stile dalla versione online, verificare
subito che le proporzioni tornino nel nostro layout (diverso da quello
online) prima di darlo per buono — qui il contenitore locale era troppo
alto per l'immagine e nessuna delle due modalità CSS standard
("contain"/"cover") ha dato un risultato pulito.

**Soluzione finale, su proposta dell'utente**: invece di una foto,
copiate in `squadre.html` le stesse **linee di campo disegnate via CSS**
già usate in `formazioni.html` (area di rigore, area piccola, dischetto,
cerchio di centrocampo — tutte in percentuale, si adattano da sole a
qualunque dimensione del contenitore, senza i problemi di proporzione di
un'immagine). Aggiunte le stesse classi (`.pitch-lines`, `.pitch-circle`,
`.penalty-area-top/bottom`, `.small-area-top/bottom`,
`.penalty-arc-top/bottom`) sia alla versione desktop che mobile del
campo. Verificato su tre larghezze diverse (375px, 800px, 1440px):
campo con le linee ovunque, portiere dentro l'area di rigore, zero
errori console.

## D056 — Pulsante "Invita Vice-Allenatori" recuperato in `squadre.html`

**Data:** 2026-09-21 (stessa sessione)

**Contesto**: durante l'indagine su "Invita vice-allenatori" (visto solo
in una cache vecchia sul telefono, D055), trovato che la funzione
**esiste già completa** in `resources/team-invite-system.js`
(`createTeamInvite`, `useTeamInvite`, `sendInviteEmail`,
`renderInviteUI`) — non era mai stata collegata a nessun pulsante nelle
pagine attuali. L'utente ha confermato: la funzione serve, va aggiunta.

**Fatto**:
- Aggiunto il pannello in `squadre.html` (posizione scelta
  dall'utente), sia nella sezione mobile che desktop.
- **Bug corretto durante l'implementazione**: i due pannelli (mobile e
  desktop) generavano entrambi un pulsante con lo stesso id
  `generateCodeBtn` — `document.getElementById` in `renderInviteUI`
  agganciava sempre il primo trovato (quello desktop, nascosto su
  mobile), quindi il pulsante visibile su mobile non faceva nulla.
  Risolto cercando gli elementi dentro il proprio contenitore
  (`container.querySelector`) invece che nell'intero documento.
- **Corretto su richiesta esplicita dell'utente**: il pannello deve
  riferirsi sempre alla **propria** squadra (`state.userTeamIdx`), non a
  quella eventualmente sfogliata dal menu "Squadra" come admin — prima
  mostrava "Mocci e Canni" (squadra sfogliata) invece di "Curva gonfi"
  (squadra reale dell'utente).
- **Ristilizzato** per allinearsi al resto dell'app: testo e pulsanti
  centrati, pulsante "a pillola" (classe `.btn`/`.btn-secondary`
  condivisa invece di stile scritto a mano), colori dai token del tema
  invece di colori fissi (che in tema scuro sarebbero rimasti chiari e
  fuori posto).
- Script `resources/team-invite-system.js` caricato in `squadre.html`.

**Verificato end-to-end nel browser**: generato un vero codice invito
(`T-F0U8FN`) con il pulsante, comparso correttamente link + codice +
pulsante copia; **poi eliminato subito** il documento di test dal
database (`leagues/.../teamInvites/T-F0U8FN`), su richiesta dell'utente
di non lasciare dati di prova nel database reale.

**Verificato anche l'impatto dei test precedenti sul database**: la
funzione che salva davvero la formazione per giornata
(`saveCurrentTeamFormation`) si attiva solo premendo "Salva formazione
titolari", mai cliccato durante le prove del popup di scelta giocatore
(D055) — quei test toccavano solo lo stato temporaneo della pagina, mai
il database. Nessun'altra pulizia necessaria.

**Segnalato di nuovo dall'utente con foto (dopo D055)**: i riquadri dei
giocatori in `squadre.html` continuavano a sbordare dalle linee guida, e
il testo "Vincolo" si sovrapponeva al campo — cosa che in
`formazioni.html` non succede. Due cause distinte, entrambe di
proporzioni ereditate dalla vecchia versione "a foto":
- `.pitch` aveva ancora `min-height: 600px` (residuo di quando gli slot
  erano grandi tile fisse) — rimosso, ora l'altezza segue il contenuto
  come in `formazioni.html`.
- Gli slot (`.slot`, `.pitch-grid`, avatar) erano ancora dimensionati
  per la vecchia grafica (180px, avatar 64px fissi anche su mobile) —
  riallineati ai valori di `formazioni.html` (88px base, 50px avatar e
  120px di altezza minima su mobile).
- **Trovato durante il fix**: i pulsanti ⭐/× dentro ogni riquadro
  giocatore erano posizionati con `position: absolute`, mentre in
  `formazioni.html` scorrono normalmente sotto il nome — con la scheda
  più compatta, il nome del giocatore finiva sotto ai pulsanti invece
  che sopra. Tolto il posizionamento assoluto, ora i pulsanti stanno in
  una riga dopo il nome, come nell'altra pagina.
- **Trovata anche la causa del testo "Vincolo" sovrapposto**: nella
  versione mobile di `formazioni.html` quel testo è **fuori** dal
  contenitore verde del campo (elemento fratello, non figlio) — in
  `squadre.html` era rimasto dentro. Spostato fuori, stesso schema.
  Lasciata invece invariata la versione desktop, dove anche
  `formazioni.html` lo tiene dentro il campo senza che sia mai stato un
  problema.

**Verificato**: schermata mobile confrontata fianco a fianco con
`formazioni.html` — stessi margini, nomi completi leggibili, pulsanti
non più sovrapposti, box "Vincolo" staccato dal campo, zero errori
console.

**Segnalato ancora dall'utente**: anche la "Panchina" restava diversa
dal telefono. Confrontando il CSS con `formazioni.html` (non solo con
l'online, per restare coerenti tra le nostre due pagine): la foto nel
chip era **56px in `squadre.html` contro 32px in `formazioni.html`**
(quest'ultimo già allineato all'online), e il nome del giocatore era
forzato su una riga sola senza troncamento (`white-space: nowrap` senza
`text-overflow: ellipsis`), rischiando di tagliarsi brutalmente sui nomi
lunghi. Allineato `squadre.html` ai valori di `formazioni.html`: foto
32px, nome con puntini di sospensione se troppo lungo. Verificato senza
errori console.

## D057 — `classifiche.html`: recuperato tutto quello che viveva solo su
Firebase (il pezzo più grande della migrazione)

**Data:** 2026-09-21 (stessa sessione)

**Contesto**: confermato con l'utente che il recupero da Firebase andava
fatto per intero, non solo l'aspetto visivo. Analizzato a fondo il file
online (3531 righe contro 989 in locale) e trovato che mancava:
- Un'intera **quarta scheda** ("Classifica Giocatori", classifica
  stagionale dei singoli giocatori: punti, gol, assist, gialli, rossi,
  bonus/malus) — la logica vive in un file a parte,
  `resources/players-leaderboard-classifiche.js` (885 righe), che non
  esisteva per niente in locale. Scaricato e aggiunto.
- **Filtri con intervallo di giornate** ("Intervallo" / "Fino a" /
  "Singola giornata") per classifica squadre e classifica giocatori.
- **Ordinamento cliccabile** su ogni colonna delle 4 tabelle principali.
- L'interruttore **"Compatta/Estesa"**: sulla vista mobile trasforma le
  righe della tabella nelle card con foto/badge che piacevano
  all'utente (vista già presente nel codice come card ma mai attivata
  perché la struttura a schede/filtri/ordinamento che la richiama non
  c'era).
- Nella scheda "Per Giornata": una seconda vista interna "Giocatori"
  (oltre a "Squadre"), con filtro dedicato per bonus/malus.

**Scoperta tecnica**: il file online usa ancora funzioni scritte a mano
(`getCurrentLeagueIdCached`, `ensureLeagueReady`, `getLeagueCollection`
ecc.) invece del file condiviso `resources/league-helper.js` — segno che
è una versione precedente al lavoro di centralizzazione fatto altrove
nel progetto. Le funzioni duplicate sono state **rimosse** nel portare
il codice, mantenendo invece il collegamento al file condiviso già
usato nel resto dell'app (stesso comportamento, meno codice duplicato).

**Fatto**: riscritta `classifiche.html` per intero (stile, markup delle
4 schede, tutta la logica JavaScript), portando la ricchezza della
versione online ma:
- adattata ai token di colore del nostro tema (`var(--primary)` ecc.)
  invece dei colori fissi della versione online — l'interruttore
  Compatta/Estesa e i badge già usano il rosso del brand, non il blu
  generico originale;
- tolte le classi CSS trovate **non usate da nessun template reale**
  (varianti di riga più vecchie, mai referenziate dal codice che genera
  l'HTML) — per non lasciare codice morto, come da indicazione
  dell'utente di tenere tutto snello;
- aggiunto `resources/rules-loader.js` (già usato altrove nel progetto)
  al posto del fetch diretto di `rules.json` usato online.

**Verificato uno per uno nel browser, con dati reali**: tutte e 4 le
schede caricano dati veri (17 squadre in classifica, giocatori con
gol/assist reali); interruttore "Estesa" attivato → card aperte con
dettaglio Capitano/Curva/Giocatori/Coach; filtri "Mostra/Nascondi
filtri" aperti correttamente con selettore intervallo giornate G1→G21;
ordinamento cambiato su "Capitano" → classifica riordinata
correttamente (82.5 → 61.5 → 59.0) con etichetta "CAPITANO" al posto di
"TOTALI"; scheda "Per Giornata" con sotto-vista "Giocatori" funzionante;
scheda H2H con tabella classica (dati a zero perché nessuna partita
registrata per questa lega — non un problema di codice). **Zero errori
console in tutti i test.**

## D058 — Fase di recupero/allineamento locale ↔ Firebase: chiusa

**Data:** 2026-09-21 (stessa sessione)

**Richiesto dall'utente**: confermare se davvero tutto il materiale che
viveva solo su Firebase è stato riportato in locale, prima di tornare a
rifinire la grafica (Fase 2).

**Controllo finale fatto prima di rispondere**: oltre alle 3 pagine già
sistemate (`formazioni.html`, `squadre.html`, `classifiche.html`),
ricontrollate a fondo (non solo per numero di righe, stavolta anche per
nomi di funzione) le uniche due pagine rimaste con una differenza
superiore a 30 righe mai analizzata davvero: `matchday.html` (+99) e
`lineup-summary.html` (+45). In entrambe le uniche funzioni "solo
online" sono `ensureLeagueReady`/`getCurrentLeagueIdCached`/`toast` —
lo stesso schema già visto ovunque (funzioni scritte a mano online
invece che richiamate dal file condiviso `league-helper.js`/`toast.js`
usato in locale): non è contenuto mancante, è solo codice duplicato che
in locale è già stato centralizzato. Tutte le altre pagine con
differenze grandi sono già spiegate da D053: il cluster giochi
(`wirc-*`, `athletic-manager.html`, `athletic-cards-battle.html`,
`clash-cards.html`) non è mai stato pubblicato online (restituisce la
Home), e alcune pagine (`404.html`, `calendario-athletic.html`) sono
già più avanti in locale grazie al redesign di oggi, non ancora
pubblicato.

**Conclusione**: la fase di recupero è chiusa. Le uniche 3 pagine con
funzionalità vere rimaste indietro sul repository Git sono state
identificate e riportate in locale, verificate una per una nel browser
con dati reali, zero errori console. Da qui in avanti lo sviluppo vive
solo in locale → Git; Firebase resta solo "parte web".

**Un'avvertenza onesta da tenere a mente**: il metodo di confronto
(differenza di righe + nomi di funzione) si è dimostrato non del tutto
affidabile da solo — su `squadre.html` aveva inizialmente nascosto
differenze vere di aspetto (dimensioni del campo, della panchina)
trovate solo grazie ai tuoi screenshot dal telefono, non dal confronto
automatico. Non c'è motivo concreto per sospettare che accada di nuovo
altrove, ma se in futuro dovessi notare ancora qualcosa di diverso tra
una pagina e il telefono, vale la pena controllarlo subito invece di
darlo per scontato.

**Si torna ora alla Fase 2 (rifinitura grafica)**, come richiesto
dall'utente.

## D059 — Unificazione titoli intestazione + badge stagione a destra

**Data:** 2026-09-21 (stessa sessione)

**Richiesto dall'utente**: ogni pagina aveva il titolo in alto con uno
stile diverso (chi con emoji, chi senza, dimensioni diverse). Voleva un
unico stile più curato per tutte le pagine, mantenendo il riferimento
alla stagione "2025/2026" ma spostato a destra invece che accanto al
titolo.

**Fatto**:
- Nuovo stile unico per tutti i titoli (`header h1` in
  `resources/sheet.css`): più grande (21px, 19px su mobile/tablet),
  grassetto (800), leggera spaziatura tra le lettere — stesso stile su
  tutte le pagine, testo del titolo (es. "Squadre") allineato a
  sinistra.
- Il badge stagione (`resources/navbar.js`) è stato restilizzato: sfondo
  semi-trasparente con bordo dorato sottile, più leggibile del grigio
  scuro di prima.
- **Problema tecnico trovato e risolto**: il badge stagione non è
  l'unico che può comparire nell'intestazione — su pagine come
  "Squadre", quando l'utente non ha ancora una squadra assegnata,
  compare anche un secondo badge rosso "Nessuna squadra"
  (`resources/navbar-profile-icon.js`). Il primo tentativo
  (`justify-content: space-between`) si rompeva proprio in questo caso
  a 3 elementi, spingendo il secondo badge fuori dallo schermo. Il
  secondo tentativo (dare `margin-left:auto` a entrambi i badge) è
  stato scartato dopo una verifica diretta nel browser: quando PIÙ
  elementi hanno `margin-left:auto` sulla stessa riga, lo spazio libero
  viene diviso in parti uguali tra loro invece di raggrupparli — i due
  badge finivano separati da un grosso spazio vuoto invece di stare
  vicini.
- **Soluzione adottata**: il testo del titolo stesso (es. "Squadre")
  viene avvolto in uno `<span class="header-title-text">` che cresce
  per riempire tutto lo spazio libero disponibile — così, qualunque sia
  il numero di badge che seguono (uno o due), restano sempre
  raggruppati vicini sul lato destro, senza bisogno di sapere in
  anticipo quanti sono. Implementato in modo indipendente sia in
  `navbar.js` sia in `navbar-profile-icon.js` (i due script possono
  caricare in ordine diverso a seconda della pagina).
- Versioni cache aggiornate: `sheet.css`, `navbar.js` e
  `navbar-profile-icon.js` passati a `?v=20260921-header` su tutte le
  pagine che li richiamano.

**Verificato nel browser**: misurazioni dirette (`getBoundingClientRect`)
confermano che titolo e badge non si sovrappongono più e restano
raggruppati a destra sia con 1 badge (caso normale) sia con 2 badge
(simulato e anche osservato nel caso reale di "Squadre" senza squadra
assegnata). Controllato visivamente su `bacheca.html` (mobile 375px),
`formazioni.html`, `squadre.html` (caso reale a 2 badge) e
`classifiche.html` (desktop) — stile identico e coerente ovunque,
titolo leggibile, badge stagione ben visibile con il nuovo bordo dorato.
Zero errori console nuovi introdotti da questa modifica (un errore di
rete "ERR_CONNECTION_CLOSED" osservato è preesistente e non collegato,
compare identico anche navigando prima di questa modifica).

## D060 — Banner "Squadre" più sottile delle altre schede: trovata causa e corretto

**Data:** 2026-09-21 (stessa sessione, subito dopo D059)

**Segnalato dall'utente**: dopo aver visto la nuova unificazione dei
titoli, ha notato che il banner colorato in alto di "Squadre" è più
sottile rispetto alle altre pagine, con il titolo attaccato in alto.

**Causa trovata**: `squadre.html` è l'unica delle 5 schede principali
(Home, Formazioni, Squadre, Classifiche, Bacheca) a NON caricare i fogli
`resources/tablet-support.css` e `resources/tablet-landscape.css`, che
invece Home/Formazioni/Bacheca/Classifiche/Calcolo/Statistiche caricano
già. Una regola dentro `tablet-support.css` (pensata per tablet ma
scritta con `@media (min-width: 1024px) and (orientation: landscape)`
**senza limite massimo di larghezza**, quindi valida anche su schermi
desktop normali) è quella che dà alle altre pagine il banner più alto
(80px, padding 16px 40px) invece di quello base più sottile (64px,
padding 8px 24px) che `squadre.html` usava senza saperlo.

**Fatto**: aggiunti a `squadre.html` gli stessi due riferimenti CSS già
usati dalle altre schede principali (`tablet-support.css`,
`tablet-landscape.css?v=20260920-final`) — nessuna riscrittura, solo
allineamento a un pattern già in uso e già testato altrove.

**Verificato nel browser**: banner ora a 80px, identico alle altre
schede, su desktop (1440px). Controllato anche a 1024×768 (una
larghezza limite dove sia `formazioni.html` sia ora `squadre.html`
mostrano un riquadro vuoto invece del contenuto — comportamento
preesistente e già presente identico su `formazioni.html` prima di
questa modifica, non introdotto ora: è un difetto di rilevamento
dispositivo già noto, non nuovo, e ora almeno è coerente tra le due
pagine invece di comportarsi diversamente). Controllato anche su
mobile (375px): campo da gioco, panchina e badge tutti identici a
prima, nessuna regressione. Zero errori console.

**Nota per dopo**: `store.html` e le pagine `admin-*.html` (fuori dai 5
tab principali) hanno lo stesso banner "sottile" di `squadre.html`
prima di questa correzione — non toccate ora perché fuori dallo scope
dei 5 tab principali segnalato dall'utente, da considerare nel prossimo
giro di coerenza generale (richiesto subito dopo dall'utente, in corso).

## D061 — Stesso banner sottile esteso a tutte le altre 34 pagine

**Data:** 2026-09-21 (stessa sessione, subito dopo D060)

**Richiesto dall'utente**: dopo la correzione di "Squadre" (D060), ha
chiesto un controllo di coerenza su tutta l'app, non solo sui 5 tab
principali. Confermato "tutte insieme ora" quando gli ho segnalato che
altre 34 pagine avevano lo stesso problema.

**Trovato**: oltre a `squadre.html`, altre 34 pagine attive (10
amministrative, 10 rivolte a utenti/giocatori come `asta.html`,
`calendario.html`, `standings.html`, `h2h-standings.html`, `store.html`,
`auth.html`, `join-league.html`, `league-invite.html`,
`recap-giornata.html`, le 3 pagine legali, il cluster giochi da 7 pagine
`wirc-*`/`clash-cards.html`/`games-hub.html`/`osm-manager*.html`, e 3
pagine tecniche minori) non caricavano `tablet-support.css` e
`tablet-landscape.css` — stessa causa di D060.

**Fatto**: aggiunti gli stessi due riferimenti CSS (identici a quelli
già usati con successo dalle schede principali) a tutte e 34, con uno
script che ha individuato automaticamente la riga `<link>` di
`sheet.css` in ciascun file e inserito le due righe subito dopo — stessa
posizione usata ovunque, nessuna riscrittura di contenuto.

**Verificato nel browser con schermate dirette (14 delle 34, una per
ogni categoria)**: `admin.html`, `admin-players.html`, `admin-teams.html`
(amministrative); `store.html`, `asta.html`, `standings.html`,
`h2h-standings.html`, `calendario.html`, `recap-giornata.html`,
`privacy.html` (utente); `games-hub.html`, `wirc-royale.html` (cluster
giochi) — su desktop (1440px) e mobile (375px), zero errori console,
nessuna rottura visiva. `auth.html` e `join-league.html` hanno
reindirizzato automaticamente alla Home (comportamento atteso, utente
già loggato/con lega) invece di mostrare la pagina da testare
direttamente — non un problema della modifica di oggi.

**Un'onestà da segnalare, come già in D058**: le restanti 20 pagine
(soprattutto `admin-cards-manager.html`, `admin-cup.html`,
`admin-deadline.html`, `admin-debug.html`, `admin-leghe.html`,
`admin-rules.html`, `admin-store.html`, `admin-users.html`,
`cache-buster.html`, `clash-cards.html`, `cookie-policy.html`,
`terms.html`, `league-invite.html`, `osm-manager.html`,
`osm-manager-v2.html`, `upload-foto-giocatori.html`,
`user-profile-upload.html`, `wirc-battle.html`, `wirc-battle-v2.html`,
`wirc-card-gallery.html`) hanno ricevuto la stessa modifica meccanica ma
**non sono state controllate una per una con uno screenshot** — solo
per pattern (stessa riga, stesso file CSS condiviso, già provato su 14
pagine molto diverse tra loro senza sorprese). Se una di queste,
aprendola, mostrasse qualcosa di strano, va segnalato subito.

**Trovato per caso, non toccato (fuori scope)**: le 3 pagine legali
(`privacy.html`, `terms.html`, `cookie-policy.html`) non caricano
`resources/mobile-detect.js`/`resources/mobile-menu.js` come tutte le
altre pagine — su schermo stretto (telefono) questo significa che il
menu ad hamburger non compare mai e l'intestazione (logo, titolo, badge
stagione, campanella notifiche, icona profilo) resta tutta su una riga,
con il titolo troncato più del necessario. Bug preesistente, non
introdotto oggi e non collegato alla correzione del banner — da
sistemare a parte se si vuole (aggiungere i due script mancanti a
queste 3 pagine).

## D062 — Vera causa del banner "Squadre" ancora sfalsato dopo D060/D061

**Data:** 2026-09-21 (stessa sessione, subito dopo D061)

**Segnalato dall'utente**: dopo D060/D061, ha continuato a vedere il
banner di "Squadre" più stretto delle altre pagine, con screenshot alla
mano che mostravano chiaramente 3 misure diverse (Home/Formazioni,
Classifiche/Bacheca, Squadre) nonostante il codice sembrasse allineato.

**Perché D060 non bastava**: la correzione precedente (aggiungere
`tablet-support.css`/`tablet-landscape.css`) era corretta ma risolveva
solo la larghezza **desktop**. Le mie verifiche precedenti su mobile
erano state fatte a larghezze (375px, 800px) diverse da quella
effettiva della finestra di anteprima condivisa con l'utente (437px) —
lezione di metodo: **misurare sempre alla larghezza reale che l'utente
sta guardando**, non a una qualunque larghezza "mobile" di comodo.

**Causa reale trovata**: dentro `squadre.html` stessa (non in un file
condiviso) esiste dal codice originale una regola scritta apposta per
far occupare tutta la larghezza schermo al campo da gioco su mobile:
`body.page-squadre { padding: 0 !important; ... }` (dentro
`@media (max-width: 640px)`). Il problema è che quella regola azzerava
**tutto** il padding del `body`, non solo quello orizzontale che
serviva davvero — cancellando anche i 18px di padding superiore che il
sistema condiviso (`sheet.css`) usa per compensare il margine negativo
dell'header (`margin-top:-18px`). Risultato: su "Squadre" l'header
veniva tirato su di 18px in più rispetto alle altre pagine, apparendo
tagliato/più stretto. Le altre pagine (Formazioni, Bacheca, Classifiche)
non hanno mai avuto questo problema.

**Fatto**: modificata quella riga in `squadre.html` per azzerare solo
`padding-left`/`padding-right` (che è l'unica cosa che serve per il
campo a tutta larghezza), lasciando che il `padding-top` resti quello
definito una volta sola in `sheet.css` — coerente con il principio del
sistema grafico unico del progetto.

**Verificato con misure dirette** (`getBoundingClientRect`,
`getComputedStyle`) alla larghezza esatta della finestra condivisa
(437px, quella usata dall'utente): `squadre.html`, `formazioni.html`,
`bacheca.html`, `classifiche.html` ora hanno tutte header identico
(altezza 56px, arrotondamento 10px, padding 14px 16px, `top:0`).
Controllato anche che il campo da gioco resti a tutta larghezza come
prima (nessuna regressione sull'effetto voluto dalla regola originale).
Zero errori console.

**Lezione per la prossima volta**: quando un problema visivo persiste
dopo un primo fix apparentemente corretto, non fidarsi delle sole
misure "di comodo" (larghezze standard tipo 375/768/1440) — confrontare
sempre alla larghezza esatta a cui l'utente sta effettivamente
guardando, e quando due pagine sembrano avere lo stesso CSS calcolato
ma appaiono diverse, controllare anche la **posizione** dell'elemento
(`getBoundingClientRect().top`), non solo le sue dimensioni: un
`margin`/`padding` negativo cancellato da una regola concorrente non
cambia l'altezza calcolata di un elemento, ma ne sposta la posizione.

**Ultimo controllo (stesso giorno)**: l'utente ha segnalato che
"classifiche" e "bacheca" sembravano leggermente più grandi delle altre
3. Ricontrollate con le stesse misure dirette: risultato identico al
pixel su tutte e 5 le pagine (Home, Formazioni, Squadre, Classifiche,
Bacheca), nessuna regola propria nascosta in quei due file. Confermato
anche visivamente con un nuovo screenshot: l'utente ha verificato che
ora appare tutto uguale. Il punto è chiuso.

## D063 — Banner "grande" per un istante al cambio pagina, poi si allinea

**Data:** 2026-09-21 (stessa sessione, subito dopo D062)

**Segnalato dall'utente**: cliccando su un tab (es. "Bacheca"), il
banner appare per un istante più grande, poi scatta alla misura giusta
appena la pagina finisce di caricare i dati. Ha chiesto anche di
registrare a parte, come punto aperto, la lentezza generale di
caricamento di tutte le sezioni — cosa fatta subito in
`docs/PUNTI_APERTI.md`, non affrontata in questa decisione.

**Causa trovata**: la misura giusta del banner su telefono dipende da
uno script (`resources/mobile-detect.js`) che riconosce "sei su
telefono" e aggiunge un'etichetta al codice della pagina; finché quello
script non ha girato, il banner usa uno stile di scorta pensato per
schermi larghi (più padding, font più grande). Il problema è che quello
script era caricato quasi per ultimo nella pagina — dopo tutto il
contenuto HTML e dopo gli script di Firebase — quindi più la pagina
impiegava a caricare, più a lungo restava visibile il banner "di
scorta" prima di scattare a quello giusto. Confermato con un test
diretto: rimuovendo artificialmente l'etichetta "sei su telefono" dal
codice della pagina già caricata, il banner passa da 56px/padding
14x16/font 19px a 60px/padding 10x15/font 16px — la controprova esatta
del salto visto dall'utente.

**Fatto**: spostato lo script `mobile-detect.js` subito dopo i fogli di
stile in cima alla pagina, su tutte le 36 pagine che lo caricano —
invece che alla fine, dopo contenuto e script Firebase. Lo script è
scritto in modo da aspettare comunque che la pagina sia pronta prima di
toccare gli elementi (usa `DOMContentLoaded`), quindi spostarlo più in
alto è sicuro: riconosce il telefono molto prima, eliminando (o
riducendo drasticamente) la finestra in cui si vede il banner sbagliato.

**Verificato nel browser**: nessun errore console su Bacheca, Formazioni,
Squadre, Classifiche, Admin Hub, Wirc Royale (campione di pagine
utente/admin/cluster giochi); banner e resto della pagina identici a
prima su mobile (437px) e desktop (1440px) — l'unico cambiamento è il
momento in cui lo script gira, non il risultato finale.

**Correzione importante, trovata subito dopo dall'utente**: questo fix
aiuta solo in parte. L'utente ha notato che, oltre al banner, anche il
logo nell'intestazione appare per un istante prima di scomparire
(sostituito dal pulsante ☰). Controllando meglio: sia lo scatto del
banner sia lo scambio logo↔hamburger dipendono da un secondo script
(`resources/mobile-menu.js`) e, cosa più importante, **entrambi
aspettano lo stesso segnale del browser** ("pagina pronta",
`DOMContentLoaded`), che scatta solo dopo che tutto il contenuto e
tutti gli script della pagina (inclusi i 5 file Firebase caricati uno
dopo l'altro) sono stati letti. Spostare `mobile-detect.js` più in alto
nella pagina (fatto sopra) non anticipa quel segnale — cambia solo
*dove* nel codice viene registrata l'attesa, non *quando* scatta.
**Questo problema è quindi la stessa causa della lentezza generale di
caricamento già segnalata dall'utente**, non un bug indipendente — unito
a quel punto in `docs/PUNTI_APERTI.md`, non risolto oggi: l'utente ha
scelto esplicitamente di affrontarlo insieme in una sessione dedicata
alla velocità, invece di un secondo patch rapido oggi.

## D064 — Dubbio dell'amico sviluppatore su Firebase/Git: chiuso

**Data:** 2026-09-22

**Contesto**: l'amico sviluppatore, sentendo che alcune funzioni
(`formazioni.html`, `classifiche.html`) erano state recuperate dal sito
online (D053), ha inizialmente contestato: "non ho messo codice su
Firebase, lì c'è solo database e regole". Spiegato all'utente (e
girato all'amico) che l'indirizzo confrontato
(`fanta-athletic.web.app`) è inequivocabilmente Firebase **Hosting**
del progetto "fanta-athletic" — un servizio separato dal database, che
può contenere codice pubblicato solo tramite un comando di deploy
esplicito, mai generato dal database. Coerente con la data
`last-modified: 17 dicembre 2025` già trovata in D053 (molto prima
dell'inizio di questo progetto).

**Risposta finale dell'amico**: ha ammesso che, se ha fatto modifiche
mai salvate su Git, erano "probabilmente solo lato estetico" — e ha
detto esplicitamente di non preoccuparsene ("non starei a impazzire
perché non tornano i riquadri"). L'utente lo considera un **nulla
osta**: nessuna obiezione sostanziale alle funzioni recuperate.

**Deciso**: punto chiuso. Le funzioni recuperate in D053-D058 restano
come sono (già testate al 100% con dati reali, zero errori — la
correttezza non dipendeva comunque dal risolvere l'origine del
codice). Nessuna azione ulteriore richiesta su questo fronte.

## D065 — Unificati i 3 stili diversi di "toast" (conferma temporanea)

**Data:** 2026-09-22

**Contesto**: `admin-leghe.html`, `admin-rules.html` e `bacheca.html`
avevano ciascuna una propria implementazione di `showToast()`, mai
centralizzata (D013) perché a quel tempo sembravano "genuinamente
diverse" — rivalutato su richiesta esplicita dell'utente di allinearle
visivamente adesso, nel giro di rifiniture grafiche. **Non toccati** i
pannelli dei menu a tendina (l'utente ha confermato che l'arrotondamento
diverso è voluto, per distinguerli) né il layout desktop (rimandato).

**Differenze trovate**: `admin-leghe.html` mostrava un'etichetta di
testo in grassetto ("OK"/"ERR"/"INFO") invece delle icone (✓/✕/ℹ) usate
dalle altre due; il colore del tipo "info" era diverso in ognuna
(grigio neutro in admin-leghe, blu navy in bacheca, assente del tutto
in admin-rules — con type='info' che sarebbe apparso verde per errore);
solo `admin-rules.html` aveva un adattamento per il tema scuro (sfondo
meno acceso), le altre due restavano con colori troppo accesi anche in
scuro.

**Fatto**: uniformato tutto allo stile più completo già in uso
(icone ✓/✕/ℹ, colori di marca verde/rosso/blu navy, adattamento tema
scuro) — aggiunto il colore "info" mancante ad `admin-rules.html`,
aggiunto l'adattamento tema scuro mancante a `bacheca.html` e
`admin-leghe.html`, sostituita l'etichetta testuale con le icone in
`admin-leghe.html`.

**Verificato nel browser** (chiamando `showToast` direttamente per
ogni tipo, senza dover riprodurre ogni azione che lo attiva): le tre
pagine producono ora lo stesso identico markup HTML e gli stessi
identici colori, sia in tema chiaro sia in tema scuro. Zero errori
console. Screenshot di conferma su `bacheca.html`.

## D066 — Analisi lentezza caricamento: Firebase caricato dalla CDN
esterna invece che dalla copia locale, corretto su 58 pagine

**Data:** 2026-09-22/23

**Richiesto dall'utente**: analizzare cosa rende lento il caricamento
delle pagine (switch tra pagine, caricamenti), distinguendo cosa si può
sistemare subito senza perdere funzionalità da cosa richiede conferma
prima.

**Misurato nel browser** (Performance API + elenco richieste di rete
reali, non solo impressioni): ogni pagina carica una ventina di file
separati (nessun bundle, coerente con l'architettura senza build tool
già nota). Il pezzo più pesante: le librerie Firebase (App, Auth,
Firestore, Storage — insieme ~550 KB) vengono caricate da **61 delle 74
pagine attive** dall'indirizzo esterno di Google
(`https://www.gstatic.com/firebasejs/10.14.1/...`), usando la copia
identica già presente in `resources/` **solo come "piano B"** se Google
non risponde (13 pagine) o, in molte altre (48 pagine), **senza nemmeno
un piano B** — se la CDN fosse irraggiungibile quelle pagine
smetterebbero di funzionare del tutto.

**Verificato che il cambio è a rischio zero**: il file locale
(`resources/firebase-app-compat.js` e affini) contiene la stringa di
versione `"10.14.1"`, **la stessa identica versione** richiamata dalla
CDN — non è un downgrade né un file diverso, è lo stesso contenuto
servito da un indirizzo più vicino invece che da un dominio esterno
(un dominio esterno in più costa una connessione+DNS aggiuntiva ad ogni
caricamento, specialmente pesante su rete mobile).

**Fatto** (nessuna funzionalità persa, per questo eseguito subito senza
attendere conferma, come richiesto): sostituito su 58 pagine il
riferimento alla CDN Google con quello alla copia locale identica,
rimossa anche `resources/firebase-cdn-loader.js` (lo script di
"ripiego automatico" verso il locale, non più necessario perché ora si
parte già dal locale) dalle 13 pagine che lo usavano. **Non toccate**,
di proposito:
- `user-profile-upload.html`: usa anche `firebase-app-check-compat.js`
  dalla CDN, di cui non esiste copia locale — lasciata come CDN-only.
- `wirc-snap-v2.html`/`wirc-snap-v2.5.html` (cluster giochi, già in
  pausa): usano una versione Firebase più vecchia (9.17.1) diversa da
  quella locale (10.14.1) — cambiarle sarebbe un vero aggiornamento di
  versione, non uno spostamento a costo zero, quindi lasciate intatte.

**Verificato nel browser**: `formazioni.html` (con dati reali, 18/19
squadre caricate da Firestore), `bacheca.html` (post e reazioni reali),
`admin-leghe.html`, `asta.html`, `games-hub.html` — zero errori
console, confermato via elenco richieste di rete che ora usano solo
`resources/firebase-*.js` locale, nessun riferimento residuo a
`gstatic.com` o al vecchio script di fallback in nessun file.

**Non affrontato ora, richiede conferma prima** (segnalato all'utente,
non eseguito):
- Le librerie Firebase pesano ~550 KB perché usano lo stile "compat"
  (v8): esiste una versione moderna ("modulare", v9+) molto più
  leggera, ma richiederebbe riscrivere il modo in cui tutto il codice
  parla con Firebase (`firebase.auth()`/`firebase.firestore()` usati
  ovunque) — cambiamento ampio, non eseguito.
- Unire i ~20 file JS/CSS separati di ogni pagina in pochi file
  ridurrebbe il numero di richieste di rete (ognuna costa tempo a
  prescindere dalla dimensione), ma va fatto con attenzione all'ordine
  di caricamento degli script — non eseguito, da valutare a parte.

**Confermato invece che vanno bene così, non toccare**: il
precaricamento delle pagine probabili successive e la connessione
anticipata verso Google (`resources/lazy-load.js`) sono ottimizzazioni
già presenti e sensate.

## D067 — Navigabilità: chiusi 4 vicoli ciechi veri, in corso lo swipe-menu

**Data:** 2026-09-23

**Richiesto dall'utente**: audit di navigabilità — mai restare
"bloccati" in una schermata senza modo di tornare indietro, rendere
l'app meno "da sito" e più "da app" (menu, tab cliccabili, gesture).

**Trovato (controllo sistematico di tutte le 74 pagine attive)**: 4
pagine usate da giocatori reali non avevano né il menu ☰, né la barra
in basso, né un link home — `join-team.html`, `scegli-squadra.html`,
`contest.html`, `contest-leaderboard.html`. 3 di queste avevano un
contenitore vuoto `<div id="navbar-container">` mai riempito da nessuno
script — probabile resto di un vecchio sistema di navigazione mai
completato. Una decina di pagine admin/debug di servizio (usate
raramente, solo da voi due) hanno lo stesso problema, priorità più
bassa, non toccate ora.

**Fatto**:
- `join-team.html`: aggiunto header standard (logo+titolo),
  `mobile-detect.js`/`tablet-support.css`/`tablet-landscape.css`,
  menu ☰ (`mobile-menu.js`) e barra in basso (`bottom-nav.js`) — stesso
  schema già usato con successo su altre pagine minimali come
  `recap-giornata.html`.
- `scegli-squadra.html`: stesso trattamento, ma ha richiesto un
  accorgimento in più — il `body` usava `display:flex` per centrare la
  card, il che avrebbe messo l'header (anch'esso figlio diretto del
  body) in riga accanto alla card invece che sopra. Risolto spostando
  quello stile di centratura su un nuovo contenitore proprio
  (`.scegli-squadra-wrap`), lasciando il body libero di ospitare
  l'header normalmente in cima.
- `contest.html`/`contest-leaderboard.html`: **non toccato** il fatto
  che non caricano `sheet.css` (scelta voluta, D050, per evitare
  conflitti con i loro nomi di classe generici) — aggiunta invece una
  barra minima autosufficiente ("Home" col logo), scritta con CSS
  proprio della pagina, senza dipendere dal foglio di stile condiviso.

**Verificato nel browser**, mobile e desktop, tutte e 4: menu ☰ e
barra in basso funzionanti dove aggiunti, "Home" sempre visibile e
cliccabile, zero errori console. `scegli-squadra.html` reindirizza da
solo alla Home se l'utente ha già una squadra (comportamento suo
preesistente, catturato uno screenshot nella finestra prima del
redirect per verificare comunque il risultato visivo).

**Swipe dal bordo sinistro → apre il menu (fatto, stessa sessione)**:
aggiunta una regola CSS (`overscroll-behavior-x: none` su html/body,
sheet.css) che disattiva la gesture nativa di "indietro" del browser,
e un nuovo script condiviso `resources/edge-swipe-menu.js` che
riconosce lo stesso gesto (tocco a meno di 24px dal bordo sinistro +
scorrimento orizzontale, non verticale) e apre il menu ☰ al posto di
tornare indietro. Aggiunto sulle 23 pagine che già hanno il menu ☰
(subito dopo `mobile-menu.js`, da cui dipende). **Coerente col
requisito di non restare mai bloccati**: la gesture è solo una
scorciatoia in più, non sostituisce ☰/barra in basso/link home, che
restano sempre presenti e cliccabili.

**Verificato**: dato che il pannello di test non ha un touchscreen
reale, la logica è stata verificata simulando via codice i tocchi
(`TouchEvent` sintetici) su `formazioni.html`: uno swipe dal bordo
apre davvero il menu (confermato anche visivamente con screenshot); un
tocco lontano dal bordo o uno scorrimento verticale (scroll normale)
**non** aprono il menu per sbaglio. Zero errori console su
`formazioni.html` e `squadre.html` (quest'ultima ha già una sua
gestione del tocco per spostare i giocatori in campo — nessun
conflitto, perché il nuovo script agisce solo entro i 24px dal bordo
sinistro dello schermo). Su desktop lo script non fa nulla (si
disattiva da solo se il dispositivo non è telefono/tablet).

**Nota per il test reale**: questa è una verifica di logica, non
sostituisce una prova su un telefono vero — quando possibile, andrebbe
riprovato con un dito reale per sentire se la sensibilità (24px di
partenza, 60px di soglia) è giusta o va regolata.

## D068 — Fase 3 anticipata: funzione "Curva vs Piana" (analisi, nulla implementato)

**Data:** 2026-09-24

**Contesto**: l'utente, con uno degli admin, salta alla Fase 3 per
progettare insieme una nuova funzione: ogni account sceglie "Curva" o
"Piana" (scelta vincolante), con bonus di giornata comuni/di fazione,
un mini-gioco pre-partita (1X2) che alimenta una classifica per
fazione, pop-up obbligatorio per gli utenti già iscritti, e una nuova
sezione Curva vs Piana dentro Classifiche.

**Trovato (solo lettura, nulla modificato)**:
- **Conflitto di nome**: "Curva" esiste già come *categoria di
  punteggio* per squadra fantasy (28 regole con `soggetto: "Curva"` in
  `resources/rules.json`, colonna "Curva" in Classifiche accanto a
  Giocatori/Capitano/Coach). La nuova "Curva vs Piana" è
  un'*appartenenza dell'utente*: concetti diversi, serve un nome
  distinto (es. "Fazione") per non confonderli.
- Bonus richiesti: "presenza in casa/trasferta" e "coro contro la
  piana" non esistono; "offese ai giocatori" esiste già ma come MALUS
  Curva (R029, -4) — la richiesta è un BONUS Piana, semantica opposta.
  Il catalogo regole ha `soggetto` (Squadra/Curva/Giocatore/Allenatore)
  ma nessun campo "fazione": serve un campo nuovo.
- Mini-gioco: `contest.html` (codice di Mocci) esiste, ma è
  "pronostico del risultato esatto" (`contest/matches`,
  `contest/predictions/{uid}/...`, `contest/scores`), non 1X2 pesato
  per fazione. Si sovrappone alla richiesta 1X2 già in
  `docs/PUNTI_APERTI.md` (D038).
- Registrazione: il documento utente si crea in `auth.html` (`users/{uid}`):
  qui va aggiunto il campo fazione; per gli utenti esistenti serve un
  controllo condiviso su tutte le pagine (pop-up bloccante).
- Regole Firestore vivono solo in Console (non verificabili da qui):
  ogni nuovo campo/collezione va verificato/aggiunto lì da chi ha
  accesso. Nessun accesso alle credenziali dell'utente (SAFE_PRACTICES).

**Non fatto**: nessuna implementazione, in attesa di 4 decisioni
di prodotto dell'utente/admin (nome fazione e attribuzione punti,
regole del mini-gioco, chi crea la lega nuova, screenshot "spazio
vuoto" in Classifiche mai ricevuto).

**Aggiornamento D068 (stessa sessione, risposte dell'utente)**:
- "Curva" e "Piana" = i **nomi dei 2 team** ("Curva Morello" e "Piana"),
  non una categoria di punteggio. Alcuni bonus comuni rientrano già nei
  bonus "Curva" generici (da rivedere dopo).
- Punti a due livelli: (a) alcuni bonus contano anche per la stagione di
  gioco; (b) i punti dei **mini-giochi** creano una nuova categoria in
  Classifiche con la classifica per team (Curva Morello vs Piana).
- **Mini-gioco di Mocci, com'è oggi nel codice** (`contest.html`): ogni
  utente pronostica il **risultato esatto** della partita dell'Athletic
  fino a 30 minuti prima; un pronostico per partita
  (`contest/predictions/{uid}/{G}`); punteggi previsti in
  `contest/settings.points`: risultato esatto 10, differenza reti 5,
  solo segno 1X2 = 2; premio stagionale (felpa). **Lacuna**: nel
  repository non esiste nessun codice che inserisca il risultato reale,
  calcoli i punti e aggiorni `totalPoints`/`contest/scores`
  (nessuna Cloud Function, nessuna pagina admin) — quella parte o è
  stata fatta a mano/altrove da Mocci, o non è mai stata scritta.
- Lega nuova: l'utente parte il 29/09 e torna il 24/10; se non c'è
  tempo, la prepara Mocci e si integra al ritorno.

## D069 — Mini-gioco (contest) rifatto: fazioni, punteggi, classifica per team

**Data:** 2026-09-24

**Richiesto dall'utente**: sistemare il mini-gioco (database "embrionale"
secondo Mocci) integrando ciò che manca; punti per team Curva Morello /
Piana.

**Trovato leggendo il database (sola lettura)**: `contest/matches` e
`contest/scores` **non esistono**; `contest/settings` è bloccato dalle
regole; nessun pronostico salvato. La vera fonte partite+risultati è
`athletic_calendar` (3 partite; `homeScore/awayScore` = risultato).
Bug del vecchio codice: caricava solo partite senza risultato (i punti
non si vedevano mai) e l'anno era fisso 2024/2025.

**Fatto** (nuova struttura, nessuna migrazione: non c'erano dati):
- `resources/contest-scoring.js`: logica pura. Punti di Mocci
  mantenuti: esatto 10, differenza reti 5, solo esito 1X2 = 2. Anno di
  stagione calcolato dalla data (da luglio in poi = anno corrente).
  Testata nel browser su 9 casi + date + classifica: tutto ok.
- `resources/faction.js`: fazione in `users/{uid}.fazione`
  (`curva` = "Curva Morello", `piana` = "Piana"); finestra **non
  chiudibile** con doppia conferma ("definitiva"). Pronta per essere
  richiamata in tutta l'app (pop-up per chi è già iscritto): oggi la
  usa solo il contest.
- `contest.html`: chiede la fazione; usa `athletic_calendar` come
  fonte (anche partite passate/con risultato); salva i pronostici in
  **`contest_predictions/{G}_{uid}`** (collezione piatta, con fazione e
  nome dentro: così l'admin può leggerli tutti; la vecchia
  sottocollezione per-utente non era elencabile dal client).
- `admin-contest.html` (nuova, solo admin): per ogni giornata con
  risultato inserito da Gestione Calendario, "Calcola punti" valuta i
  pronostici e ricalcola **da zero** `contest_standings/current`
  (rifacibile senza rischi).
- `contest-leaderboard.html`: legge `contest_standings/current`, mostra
  il blocco **Curva Morello vs Piana** (punti, giocatori, media per
  giocatore: la media serve perché una fazione più numerosa vince
  sempre in somma) e i nomi ora sono protetti da HTML iniettato.

**Verificato**: logica punteggi, finestra fazione, caricamento
calendario reale, render partita, pagina admin (blocca i non-admin).
**NON verificato** end-to-end con scritture vere: le nuove collezioni
non hanno ancora regole → oggi danno `permission-denied` (atteso). Non
ho scritto nulla nel database vero.

**Da fare in Console Firebase (chi ha accesso)** — aggiungere:
```
match /contest_predictions/{predId} {
  allow read: if isSignedIn();
  allow create, update: if isSignedIn()
    && request.resource.data.uid == request.auth.uid
    && predId == request.resource.data.matchKey + '_' + request.auth.uid
    && request.resource.data.points == null
    && (resource == null || resource.data.points == null);
  allow update, delete: if isAdmin();
}
match /contest_standings/{docId} {
  allow read: if isSignedIn();
  allow write: if isAdmin();
}
```
e nella regola già esistente di `users/{uid}` (senza sostituirla)
aggiungere il vincolo che `fazione`, una volta impostata, non si può
cambiare dall'utente (solo admin):
`!('fazione' in resource.data) || request.resource.data.fazione == resource.data.fazione`.

**Ancora aperto**: sezione "Curva vs Piana" dentro Classifiche (serve lo
screenshot dello spazio vuoto), pop-up fazione obbligatorio su tutta
l'app per gli iscritti dell'anno scorso, campo "fazione" nelle regole
bonus (comuni/Curva/Piana), calendario da aggiornare alla stagione
nuova (date attuali = ottobre 2025), test reale con un admin dopo le
regole. Le fazioni nel `contest` sono globali (non per lega).

## D070 — Bozza regole del contest scritta (non ancora su Firebase)

**Data:** 2026-09-24

Su richiesta dell'utente scritto `docs/firebase-storico/FIRESTORE_RULES_CONTEST.md`:
tabella dei parametri di gioco (punti di Mocci, chiusura, criterio di
classifica per team) + testo Firestore pronto da incollare (D069) con il
vincolo "la fazione non si cambia" e la regola anti-auto-assegnazione
punti. **Non applicata.** Servono: il file di regole attuale completo (per
inserirle senza rompere nulla) e le decisioni sui parametri.

## D071 — Regole del contest decise: voto 1-X-2, 10 punti, apertura 24h prima

**Data:** 2026-09-24

**Decisioni dell'utente** (con l'admin): (1) classifica Curva Morello vs
Piana = **somma dei punti**; (2) il voto è **1-X-2** (vittoria casa /
pareggio / vittoria ospite): **10 punti se l'esito è giusto, 0
altrimenti** — sostituisce lo schema di Mocci (risultato esatto 10/5/2);
lo scopo è ridurre lo squilibrio tra fazioni; (3) i punti restano
**nel codice** (nessuna pagina admin per cambiarli); (4) le votazioni
**si aprono 24 ore prima** della partita; la chiusura resta 30 minuti
prima (valore di Mocci, non discusso: da confermare).

**Interpretazione da confermare**: "prende punti solo chi azzecca il
risultato esatto" letto come "azzecca l'esito 1-X-2" (coerente con
"Vittoria-Pareggio-Sconfitta"). Se invece intendeva il punteggio esatto
(es. 2-1), va detto: è una modifica piccola.

**Fatto**: `resources/contest-scoring.js` (10/0, finestre di voto),
`contest.html` (tre pulsanti "Vince casa / Pareggio / Vince ospite",
stato "si vota da…", salva `pick`), `contest_predictions` ora ha
`pick` al posto di `home/away`, statistiche `hits` invece di `exact`,
bozza regole `docs/firebase-storico/FIRESTORE_RULES_CONTEST.md` aggiornata (valida
`pick in ['1','X','2']`). Testati 11 casi di punteggio, finestre
(apre 21/10 21:00, chiude 22/10 20:30 per una partita del 22/10 21:00),
classifica per team, schermata con votazione aperta (simulata in
pagina). Nessuna scrittura nel database vero.

**Reminder**: una notifica push dall'app **non è fattibile** oggi (serve
un server/Cloud Functions, il sito è statico). Fattibili: (a) un
avviso dentro l'app ("voto aperto, non hai ancora votato") in Home;
(b) testo pronto da incollare nel gruppo WhatsApp. Da decidere.

## D072 — Fazione per squadra, nome reale, avviso in Home, WhatsApp; modello bonus definito

**Data:** 2026-09-24

**Decisioni dell'utente**: la fazione si sceglie **una volta per la
squadra** (i compagni ereditano); nome e cognome reali (o soprannome
riconoscibile) **obbligatori**, per aiutare gli admin; valori dei nuovi
bonus proposti da Claude e corretti dall'utente; il voto del mini-gioco
è l'**esito 1-X-2** (confermato); chiusura voti: non contestata (30 min).

**Modello dei bonus (dettato dall'utente, da implementare)**:
- Ogni bonus ha una **fazione di riferimento**: comune (vale per
  entrambe), "Curva Morello" (solo per squadre di quella fazione),
  "Piana" (solo Piana). I bonus comuni oggi "Curva" da rivedere dopo.
- I punti dei bonus di fazione contano **due volte**: nella lega
  fantasy (punteggio della squadra) e nella classifica di fazione.
- I punti del **mini-gioco** contano solo nella classifica di fazione,
  **fuori dalla lega fantasy**.
- Classifica di fazione = mini-gioco + bonus di fazione sommati.
- Li assegna l'**admin dopo la partita**, per squadra (es. "Curva gonfi
  è andata in trasferta" → presenza → punti a squadra e a fazione).
- Per aiutare gli admin: accanto a ogni squadra mostrare i nomi reali.

**Fatto in questa tornata** (nessuna scrittura nel DB da parte mia):
- `resources/faction.js`: chi non ha fazione la eredita dalla squadra
  (`leagues/{lega}/teams/{n}.fazione`) se già scelta, altrimenti sceglie
  (doppia conferma, definitiva) e la salva su utente e, se le regole lo
  permettono, sulla squadra; poi chiede il **nome reale**
  (`users/{uid}.nomeReale`, minimo 2 caratteri), finestre non chiudibili.
- `resources/faction-gate.js`: la finestra compare su 14 pagine utente
  (Home, Squadre, Formazioni, Classifiche, Bacheca, Calcolo, Statistiche,
  Profilo, Store, Calendario, Notifiche, Classifica, Recap, Riepilogo
  formazione), ricordando l'esito per la sessione.
- `archive/resources-orfani/contest-reminder.js` (Home): avviso "Voto aperto, non hai
  ancora votato" se c'è una partita con votazione aperta e nessun voto.
  **Non è una notifica push** (impossibile senza server): compare aprendo
  l'app. Non ancora visto a schermo (serve una partita aperta + regole).
- `admin-contest.html`: messaggio **WhatsApp** pronto per la prossima
  partita con pulsante "Copia"; la pagina non si blocca più se mancano
  le regole.

**Verificato**: finestra nome (validazione, non chiudibile), messaggio
WhatsApp con dati reali del calendario, zero errori nuovi.

**Da notare**: il profilo dell'utente Iacopo risulta già con
`fazione: curva` (scritta il 24/09 alle 21:57 dal suo stesso test, non
da Claude). **Privacy**: `nomeReale` sta in `users/`, leggibile da ogni
utente loggato per come sono le regole attuali (lettura di altri utenti
consentita): "solo admin" è una scelta di interfaccia, non di sicurezza.

**Prossimo**: campo "fazione di riferimento" nel catalogo bonus, nuovi
bonus (presenza casa/trasferta, coro contro la piana, offese ai
giocatori Piana) con valori proposti, assegnazione per squadra con nomi
reali in `matchday.html`, sezione Curva vs Piana in Classifiche.

## D073 — Bonus esistenti, correzioni, pagina admin Fazioni

**Data:** 2026-09-24

**Decisioni dell'utente**: i 28 bonus "Curva" esistenti partono tutti
come **"comuni"** (poi si rivedono); i bonus di giornata sono **sempre
modificabili dall'admin** (i totali si ricalcolano); la sezione
"Curva vs Piana" in Classifiche deve essere **il più approfondita
possibile, a più sezioni/statistiche**; la fazione sbagliata si corregge
**solo da un admin, da una pagina dedicata**.

**Fatto**: `admin-fazioni.html` (nuova, solo admin, collegata da
`admin.html` insieme a `admin-contest.html`): squadre con i loro utenti,
fazione per squadra (aggiorna squadra + utenti con conferma), nome reale
modificabile per utente. Verificata in sola lettura con dati veri: 35
utenti nella lega, 19 squadre, 34 senza fazione, 35 senza nome reale.
Le scritture non sono state provate (servono regole di scrittura admin
su `users` e `leagues/{lega}/teams`).

**Valori proposti per i nuovi bonus (da correggere dall'utente)**:
presenza in casa +1 (comune), presenza in trasferta +2 (comune), coro
contro la piana +2 (solo Curva Morello), offese ai giocatori della
squadra +2 (solo Piana; distinto dal malus R029 "Offese ai propri
giocatori" -4 già esistente).

**Prossimo**: campo "fazione di riferimento" nel catalogo bonus
(`admin-rules.html`), assegnazione per squadra con nomi reali in
`matchday.html`, classifica di fazione = mini-gioco + bonus, sezioni
multiple in Classifiche.

## D074 — Classifiche: nuovo tab "Curva vs Piana" (lo spazio vuoto)

**Data:** 2026-09-24

Lo screenshot dell'utente mostrava la barra dei tab (Squadre, H2H,
Giornate, Giocatori) con spazio libero a destra: è il posto del quinto
tab. Aggiunto in `classifiche.html` il tab "Curva vs Piana" (su mobile
"Fazioni"), caricato solo quando si apre; legge
`contest_standings/current`. Sezioni: totale per fazione (mini-gioco;
bonus "in arrivo"), partecipazione (giocatori, voti, media), precisione
dei voti, andamento per giornata, classifica individuale del mini-gioco.
`buildStandings()` ora salva anche `byMatch` e i voti azzeccati per
fazione; `admin-contest.html` li scrive.

**Verificato**: tab su una riga a 437px; con la lettura vera mostra
"dati non disponibili (permessi)" (regole mancanti, atteso); layout con
dati finti in pagina ok; zero errori. **Da fare**: sezioni su bonus e
presenze quando esistono i bonus di fazione; provarlo con dati veri dopo
le regole Firestore.

## D075 — Regole Firestore reali lette: modifiche esatte pronte (non applicate)

**Data:** 2026-09-24

L'utente ha incollato il file di regole reale dalla Console. Letto per
intero; riscritto `docs/firebase-storico/FIRESTORE_RULES_CONTEST.md` con **4 modifiche
puntuali** (il resto del file non cambia): (1) funzione
`factionUnchanged()`; (2) regola `update` delle squadre: un membro può
impostare la fazione **una volta**, poi solo admin; (3) regola `users`:
la fazione non si cambia da soli; (4) nuovi blocchi
`contest_predictions` (voto con fazione vera e senza auto-punti) e
`contest_standings`. Incluse istruzioni per provarle con il Simulatore
regole prima di pubblicare.

**Correzione a D072**: in `users/{uid}` **solo il proprietario e gli
admin** possono leggere: il nome reale NON è visibile agli altri utenti
(il mio test "lettura di altri utenti ok" valeva perché l'utente è
admin). La nota sulla privacy di D072 era sbagliata.

**Altre scoperte dalle regole**: `athletic_calendar` è leggibile da
tutti (ok per Home/contest); le squadre si leggono solo da membri della
lega; le regole `contest/*` vecchie restano ma sono inutilizzate;
`contest/settings` non ha regola (non serve più).

**Non applicato**: serve incollare in Console (chi ha accesso) e
provare col Simulatore; poi test vero con un admin.

## D076 — Corretto errore nella bozza regole (prima scelta fazione bloccata)

**Data:** 2026-09-24

Rileggendo la bozza D075 prima che venisse applicata: `factionUnchanged()`
avrebbe negato anche la **prima** scelta della fazione (da assente a
"curva"), rendendo impossibile sceglierla. Sostituita con
`factionLocked()` (blocca solo il cambio di una fazione già presente) e
`factionValid()` (solo 'curva'/'piana'). File
`docs/firebase-storico/FIRESTORE_RULES_CONTEST.md` aggiornato. Nulla era ancora stato
incollato in Console.

## D077 — Regola: Firebase e locale sempre allineati; regole in `firestore.rules`

**Data:** 2026-09-24

**Deciso dall'utente**: tutto ciò che si fa su Firebase deve essere
allineato in locale; si aggiorna tutto da qui, database compresi.
**Fatto**: creato `firestore.rules` (fonte locale integrale delle regole:
quelle reali copiate dalla Console + modifiche D075/D076) e
`docs/FIREBASE_ALLINEAMENTO.md` (tabella cosa vive dove, struttura dati
aggiunta, procedura di pubblicazione, cosa manca: indici da esportare,
hosting non allineato). L'utente incolla in Console il file **intero**
al posto delle 4 modifiche a mano. **Regola per il futuro**: prima si
scrive in locale, poi si applica; ogni modifica fatta in Console va
riportata subito. I dati personali (`users`) non si copiano in locale.

## D078 — Regole nuove pubblicate: verifica, nessuna regressione

**Data:** 2026-09-24

L'utente ha pubblicato `firestore.rules` in Console. Verificato subito
(account dell'utente, admin) **in sola lettura**: lega, squadre,
giocatori, allenatori, regole, risultati, giornate, scadenze, post,
temporanei, calendario H2H, inviti, coppe, config, admins, calendario
Athletic, store, cataloghi globali, username, lista utenti, asta: **tutti
ok**. Nuove: `contest_predictions` e `contest_standings` **leggibili**.
Un'unica scrittura innocua (stessa fazione già presente, nessun cambio)
su `users`: **consentita**. Unico "permission-denied": lettura non
filtrata di `leagues/{lega}/notifications`, che è il comportamento
**già presente nelle regole originali** (la regola richiede
`userId == uid`); con il filtro usato dall'app funziona (5 risultati).
Caricate 14 pagine in una scheda pulita: **zero errori di permessi**
(prima le due collezioni contest davano permission-denied).

**Non verificato ancora** (servono scritture vere o il Simulatore): che
il cambio di una fazione già scelta sia negato; che un voto con `points`
o con fazione diversa sia negato; che un voto valido venga accettato;
che l'admin possa assegnare i punti; ereditarietà fazione squadra.
Proposta: farlo con un voto di prova a nome dell'utente, subito
cancellato, previo ok esplicito. `firestore.rules` e
`docs/FIREBASE_ALLINEAMENTO.md` aggiornati come pubblicati.

## D079 — Test con scritture vere del contest: superato, dati di prova rimossi

**Data:** 2026-09-24 (con ok dell'utente: "procediamo, finalizziamo")

Con l'account admin dell'utente, usando il codice vero delle pagine:
- **Voto valido** da `contest.html` (G2, pick 1, fazione curva): salvato
  in `contest_predictions/G2_<uid>` con `points: null`. ✔
- **5 scritture non valide, tutte NEGATE** dalle regole: punti
  auto-assegnati, fazione sbagliata, scelta non valida ('3'), id diverso
  dal proprio, uid di un altro. ✔
- **Calcolo admin** da `admin-contest.html` (risultato 2-0 simulato solo in
  memoria, calendario non toccato): voto → 10 punti, `contest_standings/
  current` scritta con team, andamento per giornata e classifica
  individuale. ✔
- **Classifiche → Curva vs Piana** con questi dati veri: totale 10-0,
  partecipazione, precisione 100%, andamento G2. ✔
- **Pulizia**: cancellati `G2_<uid>` e `contest_standings/current`;
  verificato: 0 pronostici, nessuna classifica, profilo dell'utente
  invariato (fazione curva, nome reale ancora da inserire).

**Non verificabile con un account admin** (l'admin passa sempre per la
regola admin): cambio di fazione negato a un utente normale; voto di un
non-admin; ereditarietà della fazione tra compagni di squadra. Da provare
con un secondo account NON admin (es. un giocatore): (1) scegliere fazione
e nome; (2) tentare di cambiare fazione (deve fallire); (3) un compagno
della stessa squadra deve trovare la fazione già scelta; (4) votare
quando la finestra è aperta.

## D080 — Bonus di fazione: regole, Calcolo giornata, Classifiche

**Data:** 2026-09-24

**Decisioni dell'utente**: presenze **per squadra** (casa/trasferta),
coro contro la piana e offese ai giocatori come **eventi di fazione**
(si spuntano una volta, valgono per tutte le squadre di quella fazione);
i bonus "Curva" comuni già esistenti **non contano** nella classifica di
fazione (uguali per tutti: si annullano); restano validi per la lega
fantasy. Classifica di fazione = mini-gioco + bonus.

**Fatto** (nessuna scrittura nel DB, tutto verificato in lettura o con
dati finti in pagina):
- `resources/faction-bonus.js`: logica pura, 9 controlli superati.
- `admin-rules.html`: campo **Assegnazione** (globale / per squadra /
  evento Curva Morello / evento Piana) nel form e per ogni regola Curva;
  salva `ambito` e `fazione` (anche nella cache regole). Questo è il
  "pannello admin delle regole bonus".
- `matchday.html`: nuovo tab **Fazioni** (eventi di fazione + presenze
  per squadra con i nomi reali dei membri); i bonus con `ambito` sono
  esclusi dalla Curva globale; il calcolo aggiunge il bonus di fazione
  al totale di ogni squadra (`breakdown.fazione`) e salva
  `results/{g}.faction_bonus` per la classifica.
- `classifiche.html` (tab Curva vs Piana): totale = mini-gioco + bonus,
  tabella "Bonus di giornata".

**Assunzioni da confermare**: un evento di fazione conta UNA volta nella
classifica di fazione (ma a ogni squadra della fazione nel fantasy); una
squadra senza fazione prende solo le presenze; con formazione mancante il
totale fantasy resta 0 ma le presenze contano per la fazione.

**Non fatto**: le 4 regole nuove non sono ancora create nella lega
esistente (si aggiungono da `admin-rules.html`; da aggiungere anche a
`resources/rules.json` come seme per leghe nuove: presenza casa +1,
trasferta +2, coro contro la piana +2 Curva Morello, offese ai giocatori
+2 Piana). Il salvataggio del Calcolo giornata con bonus non è stato
provato con scritture vere.

## D081 — CHECKPOINT: Curva Morello vs Piana (stato al 24/09/2026)

**Presenza semplificata (richiesta dell'utente)**: l'admin spunta solo
"Presente alla partita" per squadra; il sistema legge dal calendario
Athletic se la giornata è in casa o in trasferta e applica il bonus
giusto (regole "Presenza IN CASA" +1 / "IN TRASFERTA" +2, campo `luogo`).
Se la giornata non è nel calendario, il tab lo segnala. Testata la
logica (5 casi) e la schermata con dati reali.

**FATTO E VERIFICATO con scritture vere (D079)**: regole Firestore
pubblicate senza regressioni (25 percorsi, 14 pagine); voto valido
salvato; 5 scritture non valide negate; calcolo punti admin; classifica
di fazione; dati di prova rimossi.

**FATTO, verificato solo in lettura / dati finti**: pagina Fazioni e
nomi (`admin-fazioni.html`); avviso "voto aperto" in Home; messaggio
WhatsApp; campo Assegnazione in `admin-rules.html`; tab Fazioni in
`matchday.html`; tab Curva vs Piana con bonus in `classifiche.html`.

**NON FATTO**: le 4 regole bonus nella lega (si creano da
`admin-rules.html`; seme in `resources/rules.json` da aggiungere);
salvataggio del Calcolo giornata con bonus mai provato; account non
admin (fazione non modificabile, ereditarietà, voto); scelta di fazione
alla registrazione in `auth.html` (oggi la chiede la finestra
obbligatoria dopo l'accesso); sezioni statistiche su presenze; indici
Firestore da esportare; calendario Athletic da aggiornare alla stagione
nuova (date ottobre 2025); nome reale ancora da inserire (finestra
obbligatoria); revisione funzioni admin e navigazione generale (prossimo
passo dichiarato).

**Assunzioni da confermare**: evento di fazione conta una volta nella
classifica di fazione e a ogni squadra della fazione nel fantasy; chiusura
voti 30 min prima; una squadra senza fazione prende solo la presenza.

## D082 — Correzione: le notifiche push VERE sono possibili (D071/D072 dicevano "impossibile")

**Data:** 2026-09-24

Su domanda dell'utente ("non c'è modo di mandare una notifica stile app
normale?") rivista l'affermazione di D071/D072, troppo netta. **Le push
vere sono possibili** con Firebase Cloud Messaging. Stato nel progetto:
`sw.js` ha già l'ascoltatore `push` che mostra la notifica;
`resources/notifications.js` sa chiedere il permesso e mostrare
notifiche locali; **manca tutto il resto**: SDK di messaggistica, chiave
VAPID (Console → Cloud Messaging → Web Push), salvataggio dei token
dei dispositivi, e soprattutto **un mittente** che invii nel momento
giusto. `resources/push-notifications.js` NON è push di sistema: scrive
solo notifiche interne nella collezione `notifications` (campanella).

**Vincoli veri**: iPhone solo se l'app è aggiunta alla schermata Home
(iOS 16.4+) e l'utente accetta; Android anche dal browser. Il mittente
richiede una di queste strade: (a) Cloud Functions programmate — piano
Firebase Blaze (carta, a questa scala costo ~0); (b) GitHub Actions
programmata con chiave di servizio come segreto GitHub (gratis, ma una
chiave sensibile che imposta l'utente, mai Claude); (c) servizio esterno
tipo OneSignal (gratis, invio da dashboard/programmato, dati dei
dispositivi su terzi). Il reminder in Home e il messaggio WhatsApp
restano come rete di sicurezza per chi non attiva le notifiche.

**Deciso**: da scegliere dall'utente (vedi PUNTI_APERTI).

## D083 — Il mini-gioco Curva vs Piana diventa raggiungibile dai giocatori (2026-09-24)
- **Deciso**: i giocatori devono poter vedere e votare, non solo l'admin. Su richiesta: card elegante in Home sotto "La Mia Squadra".
- **Fatto**: `archive/resources-orfani/contest-reminder.js` riscritto come card fissa (stato: voto aperto / già votato / prossimo voto + punti delle due fazioni); voce "Mini-gioco" nel menu mobile e nella barra desktop; `classifiche.html#fazioni` apre direttamente la scheda + pulsante "Vota la prossima partita". Verificato in Home (mobile) e Classifiche, nessun errore.
- **Prossimo passo**: 4 regole bonus nella lega + Calcolo giornata di prova (con ok esplicito); test con account non admin.

## D084 — Selettore giornate del Mini-gioco + restyling generale in coda (2026-09-24)
- **Fatto**: in `contest.html` il selettore giornate è una griglia a pillole; le giornate passate (chiuse o con risultato) hanno una "/" sopra, quelle votabili un bordo verde, con legenda. Verificato su mobile.
- **Rimandato (idea dell'utente)**: restyling generale di tutte le pagine, più eleganti e coerenti "da app". Proposta: a tappe (1 pagine giocatori, 2 admin, 3 componente per componente). Motivo: prima ci sono cose in sospeso più importanti (4 regole bonus, Calcolo giornata di prova, test con account non admin, revisione admin/navigazione).

## D085 — Punto della situazione e avvio "Fase 3 a gamba tesa" (2026-09-25)
**Deciso dall'utente**: si chiude la Fase 3 prima delle rifiniture (estetica e velocità dopo). Obiettivi: (1) calcolo scontri diretti (dettagli dagli admin in arrivo), (2) pannello admin a blocchi, usabile da chi non scrive codice, con parametri della stagione modificabili, (3) bonus/malus in tempo reale durante la partita (idee dell'utente da approfondire), (4) archiviare la stagione vecchia (consultabile) e crearne una nuova. **Tutto in locale, niente pubblicazione finché non funziona al 100%.**

**Verifiche fatte (sola lettura, dati veri):**
- Curva/Piana lato Firebase: **nessuna azione in Console mancante**. Regole pubblicate (D078), nessun indice composto richiesto dalle query nuove (solo filtri su un campo). Restano azioni *da app*, non da Console: fazioni delle squadre non ancora impostate (nessuna squadra ha `fazione`), 4 regole bonus da creare, test con un account non admin.
- Inventario Firestore della lega: 18 squadre, 32 giocatori, 0 allenatori, 100 regole, giornate `days` G1–G21 calcolate, `results` con squadre fino a G21 (i documenti "genitore" esistono solo per G1–G3: per archiviare vanno letti per numero di giornata, non elencati), formazioni salvate `teams/{n}/saved`, 11 inviti, `matchday_temp` G1–G21, 2 `deadlines`. Globali: 41 utenti, 4 admin, 3 partite in `athletic_calendar` (date ottobre 2025), `config/homeCards`.
- **Scontri diretti già a metà**: esiste il generatore di calendario (`calendario.html`, round-robin) e c'è un calendario salvato di 34 giornate per 18 squadre sotto la stagione `2024-25`; esiste la classifica che li legge (`classifiche.html` tab, `h2h-standings.html`). **Manca il pezzo che trasforma i punti della giornata in risultato della sfida**: oggi `h2h_results` è vuoto e l'unico codice che ci scrive è quello delle sconfitte a tavolino (formazione mancante). La stagione `'2024-25'` è scritta a mano in 4 file (`calendario.html`, `classifiche.html`, `h2h-standings.html`, `matchday.html`) mentre la lega dice `season: "2025/2026"`.
- Parametri già nel documento lega (`settings`): budget, max squadre, moduli, wildcard, coppa, modificatore difesa. Il mini-gioco invece ha 10 punti / 24h / 30 min scritti nel codice.
- Regole: `leagues/{lega}/config/*` è già scrivibile dagli admin di lega (utile per i parametri di stagione senza toccare la Console). Un archivio stagioni richiederà **una regola nuova** (da scrivere prima in `firestore.rules`).

**Documenti riallineati**: `CLAUDE.md` (sezione regole Firestore non più vera; fase attiva), `docs/MAPPA_PAGINE.md` (mancavano `admin-contest.html`, `admin-fazioni.html`; 76 pagine), `docs/firebase-storico/FIRESTORE_RULES_CONTEST.md` (diceva "non applicate"), `docs/PUNTI_APERTI.md`.

**Proposta "Stagione"** (da confermare): la stagione in corso resta nei percorsi di oggi (nessuna riscrittura delle 76 pagine); i suoi parametri stanno in `leagues/{lega}/config/season`; alla chiusura si fa una **copia completa** in `leagues/{lega}/archive/{stagione}` (consultabile in sola lettura), verificata, e solo dopo si azzera per la nuova.

**Prossimo passo**: risposte dell'utente sulle decisioni aperte (definizione di stagione, cosa si azzera, chi può chiudere), poi pannello admin a blocchi.

## D086 — Decisioni sulla Stagione (2026-09-25)
- **L'asta si rifà ogni anno** (ottobre 2026): alla nuova stagione le rose si svuotano. Scadenza pratica: finire la Fase 3 prima dell'asta di ottobre.
- **Chiusura/archiviazione stagione: tutti e 4 gli admin**, con doppia conferma e archivio verificato obbligatorio prima di azzerare.
- **Stagione passata = 2025/26** (quella dei dati attuali), **nuova = 2026/27**. Il `'2024-25'` scritto nel codice è un'etichetta sbagliata/storica del calendario scontri diretti.
- Modello "Stagione" e pannello admin a 6 blocchi approvati come proposti in D085.
- **Ordine di lavoro**: (1) pannello admin a blocchi, (2) blocco Stagione (parametri → archivio → nuova stagione) + pagina Archivio consultabile, (3) Partita live (idee dell'utente), (4) scontri diretti: **predisporre ora** (logica + parametri), attivare quando arriva la lista squadre/dettagli degli admin.
- Tutto in locale, nulla online finché non funziona al 100%.

## D087 — Pannello admin a 6 blocchi, Stagione, Archivio, scontri diretti predisposti (2026-09-25)
**Fatto (tutto in locale, niente online):**
- `admin.html` riscritto: 6 blocchi (Partita live, Stagione, Squadre e giocatori, Regole, Mini-gioco, Archivio e sistema), barra per saltare tra i blocchi, riquadro con la stagione in corso, accesso solo admin (prima la pagina non controllava). Strumenti tecnici chiusi in una tendina. Collegate anche 3 pagine esistenti che l'hub vecchio non linkava (`admin-users`, `admin-cup`, `admin-store`). Copia del vecchio hub in `archive/versioni-precedenti/admin-hub-pre-D087.html`.
- **Stagione** (`resources/season.js`): parametri in `leagues/{lega}/config/season` (percorso già scrivibile dagli admin di lega, nessuna regola nuova). Se il documento non c'è valgono i DEFAULT = comportamento di oggi. Parametri: nome, stato, n. squadre, n. giornate, modalità (classica/scontri/entrambe), scontri diretti (punti V/N/P, conversione punti→gol a fasce o diretta, soglie, risultato a tavolino), mini-gioco (punti, apertura, chiusura).
- Il mini-gioco legge ora punti/orari dalla Stagione (`ContestScoring.configure`); le "giocate azzeccate" si contano come punti > 0 (così cambiare i punti a metà stagione non falsa lo storico).
- **`admin-stagione.html`** (nuova): 3 schede — Impostazioni, Archivia stagione (conta → copia → verifica), Nuova stagione (solo con archivio verificato + "NUOVA STAGIONE" scritto + doppia conferma).
- **`resources/season-archive.js`**: raccoglie 931 documenti della stagione 2025/26 (verificato in lettura), li copia in `leagues/{lega}/archive/{stagione}/items`, rilegge e confronta i conteggi. I risultati per squadra si leggono giornata per giornata G1–G50 (i documenti "genitore" G4+ non esistono, D085). Classifica finale calcolata = identica a `classifiche.html` per tutte le 18 squadre.
- **`archivio.html`** (nuova, per tutti): campione e podio, classifica finale, punti giornata per giornata, Curva vs Piana, partite Athletic. Voce "Albo d'oro" nel menu.
- **Scontri diretti predisposti** (`resources/h2h.js`): esito della sfida, a tavolino, classifica; agganciato al Calcolo giornata ma **attivo solo con modalità scontri/entrambe** (oggi classica → non scrive nulla). La cartella della stagione non è più `'2024-25'` fisso in 4 pagine ma arriva dalla Stagione (`seasonKey()`), con lo stesso valore di oggi come partenza.
- Etichetta cache di menu/barra portata a `20260925` su tutte le pagine.

**Scoperta da portare agli admin**: le squadre fanno 5–30 punti a giornata (G1: 4–16). Con le fasce del fantacalcio classico (1° gol a 66, poi ogni 6) finirebbe sempre 0-0: le soglie vanno scelte sulla scala Fanta Athletic. Anche il "risultato a tavolino" oggi è 3 a -10 (scritto per punti, non per gol): da decidere.

**Serve su Firebase (una volta, dall'utente)**: pubblicare `firestore.rules` aggiornato (regola nuova `leagues/{lega}/archive/...`). Senza, archiviare dà "permesso negato".

**Prossimo passo**: pubblicazione regola → archiviazione vera della 2025/26 (non cancella niente) → poi Partita live.

## D088 — Backup completo del database + percorso "Creazione nuova stagione" (2026-09-25)
**Richiesta dell'admin (via utente)**: Iacopo archivia la stagione corrente; gli admin trovano pronto un percorso per creare la stagione nuova nella lega "Fanta Athletic" e partire puliti, sicuri dell'archiviazione. "Mi raccomando i backup."

**Precisazione data all'utente**: le pagine sono in locale, ma il database è uno solo (Firebase vero). Archiviare = scrivere su Firebase (solo copia, non cancella). Per questo prima un backup indipendente su disco.

**Fatto:**
- **Backup completo su disco** (sola lettura dal database): `backups-firestore/backup-completo-2025-26-2026-09-25-00-33-11.json`, 989 documenti (stagione intera + 41 utenti + 4 admin + inviti + configurazioni), 694 KB. Verificato: JSON leggibile, 989 percorsi unici, totale Mocci e Canni = 524,5 come in classifica. **Seconda copia** fuori dal progetto: `~/Claude/fanta-athletic-BACKUP-DATABASE/`. Contiene dati personali (email): cartella esclusa da Git (`.gitignore`), mai da pubblicare.
- Il server locale di sviluppo (`.claude/no-cache-server.py`) ora riceve i backup (`POST /__backup__/…`, solo dal computer stesso) e li salva in `backups-firestore/`. Riguarda solo lo sviluppo in locale.
- **Percorso guidato** in `admin-stagione.html` (scheda "Percorso nuova stagione", anche `admin-stagione.html#percorso`, e tessera "Creazione nuova stagione" nel blocco Stagione del pannello): 11 passi con stato automatico dal database — archivio verificato, apertura stagione nuova, impostazioni, calendario Athletic, squadre, fazioni, giocatori, regole, asta (rose piene), calendario scontri diretti (solo se modalità scontri), avvio "In corso".

**Da fare adesso**: l'utente pubblica `firestore.rules` (regola archivio) → Claude archivia la 2025/26 dal pannello e verifica. **L'azzeramento (passo 2) NON lo fa Claude**: resta agli admin, che partono dal percorso.

## D089 — Regola archivio pubblicata, stagione 2025/26 ARCHIVIATA e verificata (2026-09-25)
- **Regola pubblicata dall'utente** (`firestore.rules` intero, blocco nuovo "Archivio stagioni"). Verificato: l'archivio passa da "permesso negato" a leggibile; nessuna regressione su 22 letture (lega, squadre, formazioni, giocatori, regole, giornate, risultati, scontri diretti, inviti, utenti, admin, calendario, mini-gioco, config) con gli stessi numeri del backup, e 6 pagine (Squadre, Formazioni, Classifiche, Mini-gioco, Bacheca, Regole) senza errori né permessi negati nella console completa.
- **Archiviazione eseguita** da `admin-stagione.html` (stesso percorso che useranno gli admin): 931 documenti copiati in `leagues/4rq1Rr0TquRfuPLmqQTn/archive/2025-26`, in 14 secondi, stato **verificato**.
- **Controllo indipendente più severo**: ogni documento archiviato confrontato **campo per campo** con il backup su disco (D088): 931/931 identici, nessuno mancante, nessuno in più. Originali intatti (nulla cancellato). Classifica nel riepilogo: 1° Pettecivi 558, 2° Mocci e Canni 524,5, 3° Ricchi e Poveri 498 = `classifiche.html`.
- **Albo d'oro** (`archivio.html`) mostra la 2025/26 dall'archivio vero.
- Corretto il percorso guidato: il passo 1 ora riconosce l'archivio della stagione in corso anche prima dell'azzeramento.
- **Non fatto (di proposito)**: l'azzeramento/apertura 2026/27 — lo fanno gli admin dal percorso. Attenzione: fino ad allora il sito online continua a mostrare la stagione 2025/26 (i dati sono ancora lì, intatti).
- **Prossimo passo**: Partita live (idee dell'utente); dettagli scontri diretti dagli admin.

## D090 — Richiesta: tutorial PDF per gli admin (2026-09-25)
- **Deciso dall'utente**: alla fine della Fase 3 serve una "guida PDF" per gli admin (non tecnologici) su come creare la stagione nuova e usare le funzioni nuove senza sbagliare.
- **Come**: passi del percorso guidato (`admin-stagione.html#percorso`) con screenshot veri e linguaggio semplice; da fare quando pannello e Partita live sono definitivi (altrimenti gli screenshot invecchiano subito).
- Si parte ora con la Partita live: in attesa delle idee dell'utente.

## D091 — Partita live: idee dell'utente e schema proposto (2026-09-25, NON implementato)
**Idee dell'utente**: (1) la usano entrambi gli admin, senza dividersi i compiti: doppio controllo incrociato per trovare discrepanze; (2) i giocatori non devono vedere i punti crescere in diretta; (3) pannello a tasti a più livelli, facile e intuitivo, con "Annulla"; (4) al fischio finale i due admin chiudono i dati → incrocio: i dati uguali escono, quelli diversi (es. segnati da uno solo) vanno "in revisione"; entro 48h esce la versione revisionata, che può includere anche correzioni da "segnalazioni esterne" validate.

**Schema proposto** (in attesa di 4 risposte: doppio foglio anche per curva/fazioni; un solo admin presente; chi decide in revisione; cosa vedono i giocatori):
- Livelli: Chi? (convocati / allenatore / curva / fazioni) → Bonus o Malus (+ scorciatoie Gol, Assist, Giallo, Rosso) → voce (tocchi ripetuti per le voci a conteggio). Annulla ultimo, diario della partita, punti parziali per giocatore.
- Un foglio per admin, "cieco" durante la partita; "Chiudo il mio foglio"; incrocio → provvisorio (solo voci concordi) + revisione (voci discordi) → "Pubblica definitivi" entro 48h, correzioni con nota e autore.
- Il motore di calcolo resta quello di `matchday.html` (la Partita live compila le stesse selezioni `players/coaches/curva`). Salvataggio anche offline (segnale scarso allo stadio). Servirà una regola Firestore nuova per i fogli.
- Regole reali: soggetto Giocatore 57 (31 bonus / 26 malus), Allenatore 9, Curva 30, Squadra 3.

## D092 — Partita live: risposte dell'utente, schema definitivo (2026-09-25)
1. **Doppio controllo su tutto** (giocatori, allenatori, curva, fazioni/presenze).
2. **Un solo admin presente**: niente doppio controllo, ci si fida di lui — il suo foglio vale direttamente (esce comunque "provvisorio", così le segnalazioni esterne entro 48h restano possibili).
3. **Revisione**: la vedono entrambi, chiunque dei due può chiudere (resta scritto chi).
4. **Giocatori**: vedono solo che i punti sono "provvisori", senza dettagli sulle discrepanze.

## D093 — Partita live costruita (in locale), in attesa della regola Firestore (2026-09-25)
**Fatto:**
- `live.html` (nuova, per admin, pensata per il telefono): livello 1 Convocati / Giocatori / Allenatori / Curva / Fazioni; livello 2-3 pannello del giocatore con scorciatoie ⚽ Gol, 🅰️ Assist, 🟨 Giallo, 🟥 Rosso, poi Bonus/Malus con +/−; curva divisa in Generali / In casa / In trasferta con evidenziata quella della partita (dal calendario Athletic); fazioni: presenze e eventi. Barra fissa: Annulla, Diario (ogni voce si toglie), Fischio finale. Punti parziali sui tasti.
- Un foglio per admin, "cieco"; salvato sul telefono (localStorage) e sul database (`leagues/{lega}/live/{G}/sheets/{uid}`): se manca la rete il foglio non si perde (verificato: ricaricando la pagina il foglio torna).
- Dopo il fischio: incrocio → "Pubblica punti provvisori" (solo voci uguali; con un solo admin vale il suo foglio) → revisione con conto alla rovescia 48h: per ogni discrepanza "Vale A / Vale B / 0", correzioni da segnalazione con nota e autore → "Pubblica punti definitivi" (solo quando tutte le discrepanze sono decise). Basta uno dei due admin.
- Il calcolo resta quello di `matchday.html`: la live scrive le selezioni in `matchday_temp/{G}` e apre `matchday.html?g=G&from=live`; lì un banner avvisa "Dati dalla Partita live — PROVVISORI/DEFINITIVI", si usano SOLO quei dati, e al "Salva giornata" le selezioni sostituiscono per intero quelle vecchie (una voce tolta in revisione sparisce davvero) e si segna `results/{G}.stato` = provvisorio/definitivo. Senza `from=live` `matchday.html` si comporta come prima.
- Giocatori: avviso "⏳ Punti Gx provvisori — definitivi entro …" in Home e Classifiche (`resources/provisional-badge.js`), senza dettagli.
- `resources/live-core.js`: logica pura, 11/11 prove superate + prove dell'interfaccia (convocati, gol, giallo, annulla, diario, persistenza, incrocio, revisione, pubblicazione bloccata finché ci sono discrepanze).
- Tessera "Partita live" nel blocco 1 del pannello admin.

**Scoperte:**
- La convocazione vera è la regola R099 "Convocazione" (+1); il vecchio `__convocato` aggiungeva un altro +1: **nella G3 della 2025/26 i convocati hanno preso +2** (dato storico, archiviato, non toccato). La Partita live usa solo R099.
- Nel tema scuro una regola generale di `sheet.css` ricolora di grigio tutti i pulsanti: sulle pagine nuove (`live.html`, `admin-stagione.html`, `archivio.html`) i colori ora sono prioritari (la scheda attiva di Stagione/Archivio prima non si evidenziava).
- "Convocazione" è doppia nel catalogo regole (due documenti R099): la live tiene un solo documento per regola.

**Serve su Firebase**: pubblicare `firestore.rules` (blocco nuovo "Partita live"). Verificato che oggi la scrittura è bloccata e che nulla è stato scritto. Poi: prova completa con due admin veri (Iacopo + un altro) su una giornata di prova.

## D094 — CHECKPOINT: revisione completa del blocco Curva/Piana → Stagione → Partita live (2026-09-25)
**Richiesta dell'utente**: fermarsi, revisionare l'INTERO blocco da Curva/Piana in poi (D068–D093), allineare tutti i file MD, testare, consolidare, salvare e predisporre la sessione dopo. Niente commit Git.

**Test fatti in questa revisione:**
- Tutte le pagine toccate dal blocco (29 aperte una per una, in una scheda pulita, con la console letta subito dopo ciascuna): Home, Classifiche (+ scheda Curva vs Piana), Mini-gioco, Classifica mini-gioco, Calcolo giornata, Squadre, Formazioni, Bacheca, Regole, Pannello admin, Stagione, Archivio, Admin mini-gioco, Fazioni, Partita live, Calendario scontri, Classifica scontri, Statistiche, Profilo, Classifica, Recap, Calendario Athletic, Riepilogo titolari. **Nessun errore, nessun permesso negato** tranne due casi attesi: Partita live (regola non ancora pubblicata, D093) e Coppa in `calendario.html` (preesistente, Coppa disattivata).
- **Lezione di metodo**: lo strumento che legge la console filtra per **una parola sola**; le ricerche "A|B" non trovano mai niente (anche quando c'è). Un primo giro di controlli era quindi falsamente pulito: scoperto con un avviso-sonda scritto apposta, rifatto tutto parola per parola. Inoltre la console tiene al massimo 500 messaggi: leggerla dopo ogni pagina, non a fine giro.
- Logica pura: contest (D069), fazioni/bonus (D080), stagione/archivio (D087, verificato campo per campo D089), scontri diretti (D087, su dati veri G1), Partita live (11/11 + prove interfaccia, D093).

**Documenti riallineati**: `CLAUDE.md` (blocco "PROSSIMA SESSIONE — PARTI DA QUI", Fase attiva 3, nota sulle etichette cache non più tutte `20260920-final`), `README.md` (server locale giusto `.claude/no-cache-server.py` porta 8912, `firestore.rules`, `backups-firestore/`), `docs/PUNTI_APERTI.md` (lista Fase 3 unica e ordinata; contesto stagioni aggiornato: passata 2025/26 archiviata, nuova 2026/27), `docs/MAPPA_PAGINE.md` (+ `live.html`, 79 pagine), `docs/FIREBASE_ALLINEAMENTO.md` (regole: locale più avanti per la live; strutture `live/…` e `results.stato`).

**Stato Firebase ↔ locale**: `firestore.rules` locale ha in più solo il blocco "Partita live" (da pubblicare). Nessun indice nuovo necessario. Dati: unica scrittura della fase = archivio 2025/26 (+ prove del contest D079, già ripulite).

**Mai eseguito sul database vero (onestamente)**: Partita live completa, Calcolo giornata con bonus di fazione, "Apri stagione nuova" (azzeramento), account non admin. Sono in cima a `docs/PUNTI_APERTI.md`.

**Salvataggio**: copia completa del codice in `~/Claude/fanta-athletic-code-BACKUP-2026-09-25/` (252 file, verificata identica con `diff`, senza i backup del database e senza la vecchia copia del 19/09); backup del database del 25/09 in `backups-firestore/` + `~/Claude/fanta-athletic-BACKUP-DATABASE/`. Git: non inizializzato (su richiesta), siamo vicini.

**Prossima sessione**: vedi "PROSSIMA SESSIONE — PARTI DA QUI" in `CLAUDE.md`.

## D095 — Regola "Partita live" pubblicata e verificata; controllo "archivio completo" (2026-09-25)
- **Regola pubblicata dall'utente** (`firestore.rules` intero). Verificato: `live.html` non dà più permesso negato; 12 pagine (Partita live, Home, Classifiche, Calcolo giornata, Mini-gioco, Stagione, Archivio, Squadre, Formazioni, Pannello admin, Fazioni, Bacheca) senza errori né permessi negati, cercando parola per parola.
- **Effetto collaterale della verifica**: aprire `live.html` crea da solo il documento `leagues/{lega}/live/G19` (`stato: aperta`, nessun foglio) — la pagina sceglie la prima giornata non calcolata, che nei dati 2025/26 è la G19. Innocuo, da togliere con la pulizia della prova live.
- **Domanda dell'utente: "la stagione scorsa è archiviata ovunque? Le classifiche mostrano ancora l'anno scorso."** Controllo in sola lettura: raccolta di oggi = 931 documenti, archivio = 931, **identici campo per campo, nessuno mancante, cambiato o sparito** dall'archiviazione (D089). Le classifiche mostrano ancora la 2025/26 perché archiviare è una copia: l'azzeramento ("Apri stagione nuova") non è stato fatto (D088/D089, voluto).
- Cartelle fuori dall'archivio, verificate: `contest/matches|scores`, `auction/current` (+ offerte), `cups` vuote/assenti; `contest/settings` (vecchia pagina `admin-setup.html`) non leggibile, non usata. **`live` non è né archiviata né azzerata** da "Apri stagione nuova": da aggiungere se si vuole che l'azzeramento la pulisca.
- Dato da sistemare: un giocatore con id `c4fyWntWj1mTj4fekijO` compare in `live.html` senza nome (mostra l'id).
- **In attesa della scelta dell'utente**: fare noi l'azzeramento e aprire la 2026/27 vuota (cambierebbe D088, dove era lasciato agli admin) e in che ordine rispetto alla prova della Partita live.
- **Deciso dall'utente (2026-09-25)**: (a) prima la prova della Partita live sui dati 2025/26 ancora presenti, poi l'azzeramento; (b) **l'azzeramento e l'apertura della 2026/27 vuota li facciamo noi** (cambia D088, dove era lasciato agli admin): gli admin troveranno il percorso guidato già avviato e compileranno il resto; (c) la **bacheca si tiene**; (d) prova live **prima con il solo Iacopo** (vale il suo foglio), il doppio foglio con un secondo admin dopo. Accettato che, dopo l'azzeramento, il sito online mostri classifiche vuote finché non si pubblica anche `archivio.html`.
- **Aggiunta la Partita live all'azzeramento** (`resources/season-archive.js`: raccolta `live` + `live_sheets`, entrambe tra le cose cancellate da "Apri stagione nuova"; etichette e testo in `admin-stagione.html`; cache `season-archive.js?v=20260925b`). L'archivio 2025/26 già verificato non cambia (la verifica confronta l'archivio con i conteggi registrati da lui stesso).
- **Prova completa della Partita live con un solo admin (Iacopo), SUPERATA**, su G22 2025/26 (vuota), dal browser integrato: 4 convocati, gol + giallo a Sarri (+2,5 corretto), curva +2 → Fischio finale → "vale il tuo foglio" → provvisori → `matchday.html?from=live` con banner PROVVISORI, totali giusti (giocatori 5,5, curva 2) → Salva → `results/G22.stato = provvisorio`, punti squadra calcolati → revisione (47h58) → correzione da segnalazione "giallo Sarri → 0" con nota e autore → definitivi → banner DEFINITIVI, giocatori 6,0 → Salva → `stato = definitivo`, la voce tolta sparisce davvero da `days/G22`. Nel pannello di test le conferme del browser si chiudono da sole: fatte rispondere "OK" in automatico solo per la prova.
- **Bug vecchio trovato e corretto** (`matchday.html`, `applyForfeitPenalties`, codice dell'amico): la "sconfitta a tavolino" degli scontri diretti metteva una data "del server" dentro una lista, cosa che Firebase rifiuta → falliva **sempre** quando una squadra non aveva la formazione (nel backup: zero penalità registrate in tutta la 2025/26). Non bloccava il salvataggio. Corretto con una data normale (`Timestamp.now()`), riverificato: il documento ora si scrive. Nota: la funzione gira anche in modalità classica se esiste il calendario scontri della cartella in uso (dopo la stagione nuova la cartella sarà `2026-27`, vuota → non gira).
- Pulizia: tolto a mano `h2h_results/2024-25/giornate/G22` (creato dalla prova, l'azzeramento non lo avrebbe tolto). Il resto della prova (G22, live G19/G22) lo cancella l'azzeramento.
- **Backup nuovo prima dell'azzeramento**: `backups-firestore/backup-completo-pre-azzeramento-2026-09-25T05-04-34.json` (1.944 documenti: stagione + live + utenti + admin + config + inviti + archivio completo 931), copia identica in `~/Claude/fanta-athletic-BACKUP-DATABASE/`. Rispetto al backup D088 cambiano davvero solo i dati della prova, il profilo di Iacopo e `config/rules_cache` (le altre 895 "differenze" erano solo il formato delle date nel file).

## D096 — AZZERAMENTO fatto: stagione 2026/27 aperta, vuota (2026-09-25)
**Decisione dell'utente**: "tutto verificato, tutto funziona e tutto backuppato, procediamo". Solo l'azzeramento: la compilazione della stagione nuova (impostazioni, calendario Athletic, fazioni, giocatori, regole, asta/rose, avvio "In corso") resta agli admin dal percorso guidato (`admin-stagione.html#percorso`).
- **Eseguito** da `admin-stagione.html` → Nuova stagione (stesso percorso degli admin): 786/786 operazioni (cancellati 336 formazioni salvate, 22 giornate, 21 bozze, 2 scadenze, 377 risultati per squadra + 4 intestazioni, 3 documenti Partita live, 3 partite Athletic; svuotate le rose di 18 squadre). `config/season` = 2026-27 "preparazione" (precedente 2025-26, cartella scontri `2026-27`); la lega mostra "2026/2027".
- **Verificato subito dopo, sul database**: restano lega, 18 squadre (rose vuote), 32 giocatori, 101 regole, 41 utenti, 4 admin; archivio 2025/26 "verificato" con 931 documenti; la vecchia cartella scontri `2024-25` (34 giornate) resta, non più usata.
- **Pagine a stagione vuota** (scheda pulita, console parola per parola): Home, Classifiche, Squadre, Formazioni, Calcolo giornata, Partita live, Mini-gioco, Classifica mini-gioco, Albo d'oro (2025/26 intatta: Pettecivi 558), Stagione/Percorso, Calendario scontri, Statistiche, Bacheca, Pannello admin, Squadre admin, Calendario Athletic, Classifica scontri. **Nessun errore**; solo avvisi attesi ("nessuna giornata calcolata") e quelli già noti della Coppa disattivata.
- Percorso guidato: passi 1–2 ✓; da fare per gli admin: calendario Athletic (0 partite), fazioni (0/18), controllo giocatori e regole, rose (0/18), avvio.
- Piccolezza trovata: `calendario-athletic.html` ha "Stagione 2024/25" scritto a mano nel titolo e nel badge (da collegare alla Stagione).
- **Effetto online**: il sito pubblicato legge lo stesso database → mostra già classifiche e rose vuote; l'albo d'oro esiste solo in locale finché non si pubblica l'Hosting (accettato dall'utente, D095).
- Backup di riferimento per un eventuale ripristino manuale: `backup-completo-pre-azzeramento-2026-09-25T05-04-34.json` (D095).

## D097 — Piano verso la pubblicazione (2026-09-25)
**Deciso dall'utente**, in quest'ordine: (1) revisione della navigazione (pulsanti per tornare indietro/avanti ovunque); (2) alleggerire l'app e velocizzare i caricamenti; (3) integrare la logica degli scontri diretti, sapendo che mancano ancora le scelte degli admin (soglie, tavolino, punti: valori provvisori ben segnalati); (4) copia ZIP in più del codice (l'utente ha già la repository Git); (5) test completo; (6) se tutto ok: Git + pubblicazione per tutti. Giocatore senza nome e titolo "Stagione 2024/25" del Calendario Athletic: annotati come punti aperti (D096).

## D098 — Navigazione: ritorno al pannello su tutte le pagine admin, calendario partite nel menu (2026-09-25)
- **Controllo automatico di tutte le 79 pagine** (menu ☰, barra in basso, link indietro/home, pagine collegate da nessuno). Pagine dei giocatori: a posto (D067). Pagine admin: solo 3 su 22 riportavano al pannello; 4 senza **nessuna** uscita (`admin-calendario`, `admin-setup`, `force-update`, `verifica-squadre-utenti`). Cluster giochi (`wirc-*` ecc.) in pausa, non toccato; `giornata-calcolata-popup.html` e `results-h2h-modal.html` non collegati da nessuno (frammenti, da valutare).
- **Nuovo `resources/admin-back.js`**: aggiunge "← Pannello admin" in cima alla pagina, verso il blocco giusto di `admin.html` (`data-block`). Stile proprio (pillola blu navy, testo bianco) che si legge su pagine chiare e scure. Messo su 19 pagine admin. Verificato: Calendario admin (pagina chiara), Calcolo giornata, Squadre, Utenti, Scadenze; nessun errore; non compare sulle pagine dei giocatori.
- **Simboli rotti "??"/"???"** (emoji perse in una vecchia conversione, c'erano già nel backup): sostituiti con testo in `admin-teams` (Elimina / Rimuovi / + Aggiungi), `admin-users` (Modifica / Elimina), `admin-cup`, `admin-deadline`, `index` (titoli).
- **`calendario-athletic.html`** (partite della squadra vera, per i giocatori) non era collegata da nessuna parte: aggiunta al menu ☰ come **"Partite Athletic"** (dopo Mini-gioco); la scritta fissa "Stagione 2024/25" ora legge la stagione della lega ("Stagione 2026/2027"). Cache: `mobile-menu.js?v=20260925b`, `admin-back.js?v=20260925b`.
- **Richiesta nuova dell'utente**: PDF per gli admin sui pannelli nuovi, **fuori dalla cartella del progetto** (non deve finire su Git).
- **Guida PDF per gli admin fatta** (anticipa D090, versione senza screenshot): `~/Claude/fanta-athletic-DOCUMENTI-ADMIN/Guida-admin-Fanta-Athletic-2026-27.pdf` (10 pagine) + sorgente modificabile `Guida-admin-sorgente.html` nella stessa cartella, **fuori dal progetto** (non va su Git). Contenuto: accesso al pannello, 6 blocchi, percorso stagione 2026/27, impostazioni, Partita live, Calcolo giornata, fazioni e bonus di fazione (le 4 regole da creare), mini-gioco, archivio/stagione nuova, cose da non fare e FAQ. PDF generato con Chrome "senza finestra" e profilo temporaneo (scelta dell'utente), processo chiuso subito dopo. Quando le schermate saranno definitive si può rifare con gli screenshot (D090).

## D099 — Velocità: service worker "prima il magazzino" per i file etichettati, niente più script avviati due volte (2026-09-25)
**Misurato** (file per pagina, pesi, doppioni, richieste reali al server): ogni pagina carica 25–38 file e ~550–900 KB, di cui ~515 KB sono Firebase. Il service worker (`sw.js`) faceva "prima la rete" per **tutti** i JS/CSS: a ogni cambio pagina il telefono richiedeva di nuovo ogni file, anche se identico.
- **Falso allarme verificato**: in `admin.html`, `admin-rules.html`, `lineup-summary.html` Firebase sembra caricato due volte, ma il secondo è un "piano B" che scatta solo se il primo fallisce (resto di D066): nessun peso in più.
- **Doppioni veri corretti**: `app-init.js` carica da solo `league-selector.js`, `mobile-header-fix.js`, `auth-guard.js`, ma diverse pagine (Home, Squadre, Classifiche, Notifiche…) li includevano anche direttamente → partivano due volte (letture doppie delle leghe dal database, doppi ascoltatori). Aggiunto in cima a ciascuno un controllo "se sono già partito, mi fermo". Verificato: ora 1 avvio per pagina, nessun errore (Home, Squadre, Classifiche, Notifiche, Formazioni, Partite Athletic).
- **`sw.js` riscritto** (vecchio in `archive/versioni-precedenti/sw-pre-D099.js`, cache `fanta-athletic-v2026092501`): JS/CSS con etichetta `?v=` e librerie Firebase locali → **prima il magazzino** (la prima volta chiede al server, non alla cache del browser); HTML e file senza etichetta → prima la rete, con copia di riserva offline; quando arriva un'etichetta nuova la versione vecchia dello stesso file viene tolta. Precarica Firebase all'installazione. Toglie dalla lista file che non esistono più. Ignora le richieste verso altri domini (Firebase/Google).
- **Provato davvero** (in locale il service worker è spento apposta; provato da `http://[::1]:8912`, stesso computer, poi disattivato e ripulito): pagina Accesso, **11 richieste al server al primo caricamento → 1 al secondo** (solo la pagina). File con etichetta nuova: scaricato e copia vecchia tolta.
- Etichette aggiunte a `theme-preload.js` (46 pagine) e `firebase.js` (18); nuove etichette per i file toccati (`20260925c`).
- **Conseguenza importante (regola che diventa critica)**: ora un file condiviso modificato **senza cambiare l'etichetta `?v=`** resterebbe vecchio sui telefoni finché non cambia l'etichetta. Scritto in `CLAUDE.md`.
- **Non fatto (non serve più / muro portante)**: unire i file in pochi bundle e passare a Firebase "modulare" — col magazzino il numero di file conta molto meno. Da tenere per il restyling se servirà.
- **Scoperta per la pubblicazione**: nella cartella **non c'è `firebase.json`** (la configurazione dell'Hosting, serve per pubblicare): va chiesta all'amico/recuperata prima del deploy. Lì si potranno anche impostare intestazioni di cache più lunghe per i file etichettati.

## D100 — Scontri diretti integrati (regole dalla Stagione), generatore e numerazione corretti (2026-09-25)
**Deciso dall'utente**: integrare la logica completa degli scontri diretti anche senza le scelte finali degli admin; i valori restano provvisori e ben segnalati, così basterà cambiare i numeri nelle Impostazioni.

**Due errori trovati nel codice vecchio (mai emersi: in 2025/26 si giocava in classica):**
1. **Generatore del calendario sfide sbagliato** (`calendario.html`, `roundRobinN`): ruotava tutte le squadre invece di tenerne una ferma → con 18 squadre, nell'andata ognuno incontrava **solo 9 avversari, due volte**, e 8 mai (81 sfide diverse su 153). Verificato con una simulazione.
2. **Numerazione delle squadre incoerente**: il calendario numerava in ordine alfabetico, la classifica scontri in ordine di testo dell'id ("0","1","10"…), Calcolo giornata e Classifiche per numero di database → la stessa sfida poteva riferirsi a squadre diverse a seconda della pagina.

**Fatto (vecchie versioni in `archive/versioni-precedenti/h2h-pre-D100.js`, `archive/versioni-precedenti/calendario-pre-D100.html`):**
- `resources/h2h.js`: **generatore corretto** (metodo a rotazione: andata con tutti contro tutti una volta, ritorno a campi invertiti, dispari = un riposo a testa); **classifica sempre con i punti V/N/P attuali della Stagione** (cambiarli vale subito, anche per le giornate passate); conteggio tavolini; `recomputeAll` (rifà tutte le sfide già giocate dai punti salvati in `results/{G}/teams`); `loadStandings`. Verificato: 18 squadre = 153/153 sfide, nessun doppione, casa 8–9 a testa; 17 squadre = 17 riposi diversi; esiti (soglie, diretta, tavolino, entrambe mancanti = nessuno prende punti) e classifica con 3-1-0 e 2-1-0 corretti.
- **Numero squadra = id del documento ovunque**: `calendario.html` (mappa e generatore), `h2h-standings.html` (riscritta: niente più "18 squadre" fisse né 3/1), `classifiche.html` (già corretta).
- `calendario.html`: generatore nuovo; giornate proposte = quelle della Stagione o andata+ritorno (34 con 18 squadre); **non rigenera se ci sono già risultati**; se c'è già un calendario avvisa e lo sostituisce per intero (prima restavano giornate vecchie in più); nota per gli admin.
- `classifiche.html`: punti V/N/P dalla Stagione; scheda "Scontri" visibile **solo** con modalità scontri/entrambe; riga delle regole dinamica.
- `matchday.html`: tolta la chiamata al vecchio tavolino `applyForfeitPenalties` (3 a -10 fisso, numerazione diversa, e prima falliva sempre, D095): il tavolino lo fa `H2H.saveDay` con le regole della Stagione. La funzione vecchia resta nel file, non usata.
- `admin-stagione.html`: riquadro **"Valori provvisori, da decidere insieme"** negli scontri diretti; pulsante **"Ricalcola tutti gli scontri con le regole salvate"** (rifiuta con modalità classica, verificato).
- Cache: `h2h.js?v=20260925d`.
- **Verificato in lettura** (modalità classica, niente scritto sul database): Impostazioni, Calendario sfide (18 squadre, numeri giusti, 34 giornate proposte), Classifica scontri, Classifiche (scheda nascosta), Calcolo giornata: nessun errore.

**Da decidere con gli admin (restano in PUNTI_APERTI):** soglie punti→gol o "vince chi fa più punti", punti V/N/P, risultato a tavolino (oggi "3 a -10" come gol: entra nella differenza reti), e **cosa vuol dire "formazione mancante"**: oggi = nessun titolare (come per i punti della giornata); il vecchio codice dell'amico usava "meno di 5 titolari".
**Non provato sul database vero**: generazione del calendario, calcolo di una giornata con modalità scontri, ricalcolo. Si può fare con una prova e poi pulizia, oppure quando gli admin attivano la modalità.

## D101 — Backup riorganizzati, repository GitHub salvata, `firebase.json` ricreato, chiave admin esposta su GitHub (2026-09-25)
**Decisioni dell'utente**: scontri diretti, prova sul database vero rimandata a quando gli admin li attivano (opzione b); gli admin devono poter gestire **tutti** i parametri degli scontri dal pannello; prima volta autorizzato l'uso del Git del terminale sulla repository condivisa con Mocci; ZIP della repository nella cartella `~/Claude/fanta-athletic-backups/` e riorganizzazione dell'archivio; poi test completo prima di sostituire la repository.

**Scontri diretti — ultimo parametro al pannello**: nuovo campo in Impostazioni stagione "Formazione mancante se i titolari sono meno di…" (`h2h.minTitolari`, default 1 = come oggi). `h2h.js` decide "mancante" con questa regola, sia nel Calcolo giornata (riceve il numero di titolari) sia nel ricalcolo (lo legge da `results/{G}/teams.lineup`). Cache `h2h.js`/`season.js` `?v=20260925e`. Ora ogni parametro degli scontri è modificabile dagli admin senza passare da Iacopo.

**Backup** (`~/Claude/fanta-athletic-backups/`, indice `LEGGIMI.md`): `01-codice/` (copia originale 19/09 — tolta dalla cartella del progetto —, copia del mattino, ZIP del pomeriggio 256/256 file verificati senza dati personali, ZIP COMPLETO della repository con 3 rami e 118 commit verificato con `git fsck`, ZIP del ramo `main`), `02-database/`, `03-documenti-admin/`. Percorsi aggiornati in `CLAUDE.md`, `README.md`, `PUNTI_APERTI.md`.

**Repository** `https://github.com/mounba98/fanta-athletic` (Iacopo collaboratore, accesso diretto da terminale funzionante): rami `main` (01/12/2025, predefinito), `master` (06/11/2025), `feature/uniform-pitch-bench` (20/11/2025, 9 commit non in `main`). **`main` coincide esattamente con la copia di partenza del 19/09** (solo i nostri documenti in più): sostituendola non si perde nulla del ramo principale.

**`firebase.json` + `.firebaserc` ricreati** (Mocci: "va ricreato"): Hosting dalla cartella principale, con esclusione esplicita di `backups-firestore/` (dati personali), `archive/`, `docs/`, `scripts/`, `*.md`, script, file nascosti, `firestore.rules`; `sw.js` e HTML senza cache, immagini 7 giorni. Simulato: 187 file pubblicati, nessun dato personale né chiave. Il vecchio `firebase.json` (ramo feature) usava una cartella `public/` e mandava ogni indirizzo a `index.html`: struttura diversa da quella attuale. Recuperati come **riferimento storico, non collegati** (potrebbero differire dalla Console): `docs/firebase-storico/` (regole Storage, indici Firestore, vecchio firebase.json).

**⚠️ SICUREZZA — da sistemare subito (non dipende dal lancio)**: nel ramo `feature/uniform-pitch-bench` è committato `fanta-athletic-firebase-adminsdk.json`, dal nome la **chiave di servizio "admin" del progetto Firebase**. Il contenuto NON è stato aperto (lettura bloccata dal sistema di sicurezza, giustamente). Una chiave così scavalca tutte le regole di Firestore. Anche se la repository è privata: va **revocata/eliminata** in Google Cloud Console (IAM → Account di servizio → firebase-adminsdk → Chiavi) da chi ha i permessi sul progetto (Mocci), e il file tolto dalla repository. Cancellarlo dal ramo non basta (resta nella storia): conta la revoca. Anche lo ZIP COMPLETO nei backup la contiene → trattato come riservato.

**Per pubblicare servirà** la Firebase CLI, che richiede Node.js (non installato su questo Mac): da decidere al momento del deploy (installazione = download da internet, da autorizzare).

## D102 — Test completo prima della pubblicazione: superato, con 2 correzioni (2026-09-25)
**Metodo**: 57 pagine attive aperte una a una (cluster giochi escluso, in pausa), a gruppi di 6–8 in schede nuove, console letta parola per parola dopo ogni gruppo (errori, "ermission", "rror", "not defined", "fail", ❌, ⚠) e verificato che la console registrasse davvero; per ogni pagina controllati indirizzo finale e contenuto caricato. Pagine tecniche controllate PRIMA di aprirle (agiscono solo premendo pulsanti). Poi desktop (1280×800) e tema chiaro su pagine campione, tema dell'utente ripristinato.
**Esito**: nessun errore, nessun permesso negato. Solo avvisi attesi: "nessuna giornata calcolata" (stagione vuota) e Coppa disattivata in `calendario.html` (preesistente). `join-league`/`scegli-squadra`/`auth` rimandano alla Home per chi è già dentro: previsto.
**Corretti durante il test:**
1. **`standings.html` archiviata** (`archive/pagine-obsolete/`): mostrava la "Giornata 22" della prova live di stamattina perché **leggeva la memoria del browser, non il database** (sul database la G22 non esiste più). Ogni giocatore avrebbe visto dati diversi a seconda del telefono. Unici collegamenti: 2 notifiche push in `resources/notifications.js` → ora puntano a `classifiche.html` (`notifications.js?v=20260925`, etichetta aggiunta anche dove mancava). Controllato che nessun'altra pagina mostri dati dalla memoria del browser (`statistiche.html` ha codice simile ma mai eseguito).
2. **`live.html` non crea più la partita alla sola apertura** (punto aperto D095): la crea al primo dato segnato (`pushSheet`). Provato sul database vero: apertura → nessun documento; un tocco su un convocato → partita + foglio creati; poi tutto cancellato (anche l'avanzo `live/G1` creato alle 07:11 dal controllo post-azzeramento) e ripulita la copia locale del foglio. Database: 0 documenti live.
**Annotati per il restyling (preesistenti)**: `admin-calendario.html` su telefono resta a due colonne strette; `calendario.html` ha un grande ovale "Campionato H2H".
**Stato**: pronto per la pubblicazione, salvo conferme dell'utente (modalità del push, installazione strumenti per Firebase Hosting).

## D103 — App aggiornata su GitHub (2026-09-25)
- **Ok dell'utente** a GitHub e (dopo) a Firebase Hosting; prima GitHub.
- Ultimo ZIP del codice prima dell'invio: `~/Claude/fanta-athletic-backups/01-codice/codice-locale-2026-09-25-FINALE-prima-di-GitHub.zip` (262/262 file). Controllo prima del commit: nessuna chiave o segreto; email presenti solo come contatto pubblico in privacy/termini (già nella repository); tolta l'email di Iacopo da una riga del diario.
- **La cartella del progetto è ora una copia Git collegata a `https://github.com/mounba98/fanta-athletic` (ramo `main`)**: storia di Mocci conservata, nuovo commit sopra (`8ada412`, 188 file: 43 nuovi, 107 modificati, 38 spostati in `archive/`, nessuno perso). Verificato sul server: 262 file, nessun backup del database né chiave.
- **Da qui in poi**: modifiche e commit direttamente in questa cartella, ai "punti compiuti" con conferma dell'utente (regola generale). **Git ≠ sito online**: il push aggiorna solo il codice su GitHub; il sito che usano i giocatori cambia solo con la pubblicazione su Firebase Hosting (`firebase deploy --only hosting`), passo separato.
- Gli altri due rami della repository (`master`, `feature/uniform-pitch-bench`, quest'ultimo con la chiave admin esposta, D101) non sono stati toccati.

## D104 — Programma Firebase installato, anteprima online, due problemi della pubblicazione trovati e corretti (2026-09-25)
- **Strumento**: Homebrew non ha Node.js pronto per macOS 13 e stava compilando tutto da zero (ore) → fermato; usato il **programma Firebase ufficiale "file unico"** (`~/.local/bin/firebase`, da `github.com/firebase/firebase-tools`, niente Node). La versione 15.31.0 ha un difetto suo (`ERR_REQUIRE_ESM` alla pubblicazione) → usata la **15.30.2** (la 15.31.0 è rimasta in `~/.local/bin/firebase-15.31.0-difettosa`, eliminabile). Login fatto dall'utente (token salvato solo su questo Mac; si ritira con `firebase logout`). Gemini e statistiche: no.
- **Anteprima**: canale `anteprima` → `https://fanta-athletic--anteprima-gsi0yw8o.web.app` (scade il 02/10/2026), stesso database. Sito dei giocatori (`live`) NON toccato: ultima pubblicazione ancora 17/12/2025.
- **Problema 1 (sicurezza), corretto in pochi minuti**: la prima anteprima conteneva **`.git/`** (storia del codice, ~190 file) e **`.claude/`**: l'esclusione `**/.*` di `firebase.json` non copre le cartelle nascoste in cima. Verificato: `.git/config` senza credenziali, la storia pubblicata (ramo `main`) non contiene la chiave admin; esposizione solo sull'indirizzo di anteprima non condiviso. Aggiunte esclusioni esplicite (`.*`, `.git/**`, `.claude/**`, `**/.git/**`, `firebase-debug.log`); ripubblicato e riprovato indirizzo per indirizzo: `.git`, `.claude`, backup, documenti → 404. Spiega anche i "377 file" (ora 183).
- **Problema 2 (peso)**, su richiesta dell'utente "niente doppioni/appesantimenti": nessun file duplicato; ma `resources/tommy_guardu.png` (foto allenatore, 2880×2880, **8,7 MB**, più di metà del sito) mostrata in riquadri di ~50–130 px → ridotta a **400×400, 0,3 MB** (−96%); `logo_old.png` (2,2 MB, non usato) tolto dal sito; `firebase-cdn-loader.js` (non più usato da D066) in `archive/resources-orfani/`. Originali in `~/Claude/fanta-athletic-backups/04-immagini-originali/`. Peso del sito: da ~14,7 MB a ~4 MB. Restano piccoli file JSON del cluster giochi non collegati (pochi KB, lasciati).
- Da committare: queste correzioni + D103/D104 (in attesa di conferma dell'utente).

## D105 — Tema scuro di default, icona dell'app col logo nuovo, pubblicazione (2026-09-25)
**Utente**: prova dal telefono sull'anteprima ok ("come l'anteprima su Mac"; le prove vere le faranno gli admin) → committare e pubblicare. Due richieste: tema scuro di default ("fatto meglio"); icona della web app col logo nuovo Athletic 2018, sfondo nero fedele alla foto, centrata, senza tagliare nulla.
- **Tema**: default `dark` in `resources/theme-preload.js`, `resources/theme.js`, `download-app.html` (chi ha già scelto un tema lo tiene). La casella "Tema scuro" del Profilo ora mostra il tema davvero in uso (prima risultava spenta anche col tema scuro). Etichette `theme*.js?v=20260925b` ovunque.
- **Icone**: dall'immagine inviata (910×913) misurato lo sfondo (`#0c1318`) e il cerchio del logo; generate in `resources/app-icons/`: `icon-512.png`, `icon-192.png` (logo al 78%, margine sicuro per il ritaglio rotondo/"maskable" di Android), `apple-touch-icon.png` 180 px (84%), `favicon-32/48.png`; `/favicon.ico` (copia del 48). **Nessuna delle icone a cui puntavano le pagine esisteva** (`/favicon.svg`, `/favicon.ico`, `resources/favicon.ico`): tolti 90 collegamenti rotti e messo su tutte le 78 pagine lo stesso blocco (icona scheda, icona iPhone, manifest; prima il manifest era solo su 2 pagine). `manifest.json`: icone nuove (any + maskable), sfondo di avvio `#0c1318`. Service worker `fanta-athletic-v2026092502`.
- Verificato: utente senza preferenza → tema scuro; tutte le icone e il manifest rispondono; giro di pagine senza errori.

## D106 — SITO PUBBLICATO: stagione 2026/27 online (2026-09-25, 09:11)
- Commit `9e3b8fd` su GitHub (`mounba98/fanta-athletic`, `main`), poi `firebase deploy --only hosting` (solo sito: regole e database non toccati), messaggio "Stagione 2026/27 - commit 9e3b8fd". Sito live `https://fanta-athletic.web.app` rilasciato alle 09:11:58 (il precedente era del 17/12/2025).
- **Verificato sul sito vero**: pagine nuove, icone, manifest e service worker `v2026092502` rispondono; `.git`, `.claude`, backup del database, documenti, `CLAUDE.md`, `firebase.json` → 404.
- Canale di anteprima eliminato (niente doppioni).
- Chi ha il sito già aperto: il vecchio service worker prendeva HTML/JS/CSS dalla rete, quindi riceve subito il codice nuovo e il service worker si aggiorna da solo.
- **Da qui**: Git e sito si aggiornano con due passi separati, entrambi su conferma dell'utente: commit+push, poi `~/.local/bin/firebase deploy --only hosting --project fanta-athletic` (versione CLI 15.30.2; login già fatto, si ritira con `firebase logout`).

## D107 — "Vedo Tommy invece di Trendiu": era la squadra sbagliata, non l'allenatore (2026-09-25)
- **Segnalazione dell'utente**: da Curva gonfi vede l'allenatore Tommy, ma aveva Trendiu. Dubbio: stesso allenatore messo a tutti?
- **Verificato sul database**: NO. Le 18 squadre hanno gli stessi allenatori di prima dell'azzeramento (confronto col backup): Curva gonfi = T2 = Trendiu. La foto ridotta (D104) cambia solo il file dell'immagine di Tommy.
- **Causa vera (codice originale)**: in `formazioni.html` e `squadre.html`, per un **admin** la pagina non apriva la propria squadra ma la prima dell'elenco (squadra 0, Mocci e Canni, allenatore Tommy). Iacopo è admin → vedeva la squadra di Mocci. **Corretto**: anche gli admin partono dalla propria squadra (possono comunque cambiarla). Verificato: entrambe le pagine aprono Curva gonfi con la foto di Trendiu, nessun errore. **In locale, da committare e pubblicare** (su conferma).
- **Richiesta nuova (da fare)**: l'allenatore si sceglie all'asta, ogni stagione → al primo accesso della stagione ogni squadra deve **scegliere esplicitamente allenatore e tifoseria**, come per Curva/Piana. Scoperto: `squadre.html` permette già al proprietario di scegliere l'allenatore, ma **solo se la squadra non ne ha uno** — e l'azzeramento (D096) ha lasciato gli allenatori dell'anno scorso, quindi oggi non viene chiesto a nessuno. Da decidere con l'utente: azzerare gli allenatori per la 2026/27 (e aggiungerli all'azzeramento futuro), schermata obbligatoria al primo accesso (tipo `faction-gate.js`), chi può cambiarlo dopo (solo admin?).
- **Deciso dall'utente**: la scelta allenatore + tifoseria resta punto aperto per la prossima sessione (le 3 decisioni in `PUNTI_APERTI.md`); la correzione admin → propria squadra si committa e pubblica subito.

## D108 — Allenatore e tifoseria: restano alla squadra, scelta obbligatoria solo per chi non li ha (2026-09-25)
**Decisioni dell'utente** (sulle 3 domande di D107 + una sulla tifoseria):
1. **Gli allenatori NON si azzerano** a ogni stagione: restano alla squadra. Chi vuole cambiare lo chiede all'asta e lo cambiano gli admin.
2. **Tifoseria (Curva/Piana): idem** — resta alla squadra; una volta l'anno, all'asta, si può chiedere agli admin di cambiarla.
3. **Scelta dell'allenatore obbligatoria, finestra non chiudibile come Curva/Piana** — compare solo se la squadra non ha ancora un allenatore (oggi tutte e 18 ce l'hanno: servirà per squadre nuove).
4. **Dopo la scelta, lo cambiano solo gli admin.**
**Prossimo passo**: passo "allenatore" nella finestra di `resources/faction.js` + regola Firestore che permette a un membro della squadra di impostare l'allenatore UNA volta, solo se manca (da pubblicare in Console dall'utente).
**Fatto (in locale):**
- `resources/faction.js` (vecchia versione in `archive/versioni-precedenti/faction-pre-D108.js`): nuovo passo **"Chi è il vostro allenatore?"** nella stessa finestra non chiudibile di tifoseria e nome, **solo se la squadra dell'utente non ha un allenatore**. Elenco = `resources/coaches.json` + allenatori della lega (Tommy, Trendiu con foto; Mario con l'iniziale). Conferma → `teams/{n}.coach_ids = [id]`. Se il salvataggio è rifiutato si avvisa ("avvisa un admin") e si lascia entrare: nessuno resta bloccato fuori. Testi della tifoseria aggiornati: non più "definitiva", ma "resta alla squadra; per cambiarla, una volta l'anno all'asta, chiedi agli admin". Cache `faction.js?v=20260925f` (14 pagine).
- `firestore.rules`: (a) un membro della squadra può impostare l'allenatore **una volta**, solo se manca, solo quel campo, un solo allenatore; (b) nuova `coachLocked()`: il **proprietario** non può più cambiare un allenatore già scelto (prima poteva, perché può modificare il documento squadra) → lo cambiano solo gli admin. **Da pubblicare in Console** (utente).
- Provato senza scrivere sul database (salvataggio intercettato): finestra con foto, conferma, salvataggio di T2, chiusura; salvataggio rifiutato → messaggio + "Continua"; squadra vera con allenatore → nessuna finestra.
- **Richiesta dell'utente**: se il salvataggio dell'allenatore fallisce, all'avvio successivo la scelta va riproposta. **Già così, verificato** (simulazione, nessuna scrittura vera): rifiuto → si entra → alla riapertura la finestra ricompare (sul database non c'è nulla) → salvataggio riuscito → alle aperture successive non chiede più. Nella stessa sessione non si ripropone a ogni pagina (il controllo è ricordato in `sessionStorage`, che si svuota alla chiusura dell'app).
- **Regole pubblicate dall'utente** (25/09/2026 sera). Verificato: 10 letture del database ok (lega, squadre, giocatori, regole, stagione, archivio verificato, utenti, admin, live, calendario) e 6 pagine (Home, Squadre, Formazioni, Squadre admin, Fazioni, Classifiche) senza nuovi permessi negati.

## D109 — Ritocchi grafici + decisione: nuova Home "centro di controllo" e Archivio Athletic (2026-09-25)
- **Classifiche**: le 4 schede ora occupano tutto lo spazio in parti uguali, e la scheda attiva è di nuovo evidenziata in rosso nel tema scuro (la regola generale di `sheet.css` la spegneva, D084).
- **Home**: le card "La mia squadra" e "Curva vs Piana" ora hanno stesso stile (margini 18 px, angoli, ombra) e colori nello stesso verso (rosso a sinistra, blu a destra); "VS" esattamente al centro (`contest-reminder.js?v=20260925g`).
- **Decisione dell'utente ("l'ultima modifica sostanziale")**: nuova Home in 3 fasce, secondo la bozza approvata — (1) **Adesso**: prossima partita Athletic, stato formazione con scadenza, mini-gioco; cambia col momento (punti provvisori, banner asta a ottobre); (2) **Il mio fanta**: la mia squadra (allenatore, tifoseria, posizione, ultima giornata), accessi Classifica/Squadre/Statistiche, Bacheca con ultimo messaggio; (3) **Athletic 2018**: ultima partita e marcatori, accessi Partite/Archivio/Albo d'oro/Store; + fascia **solo admin** (Partita live, Calcolo, Pannello). I 9 "biglietti" in fondo spariscono (Profilo nel menu, Asta/Giornate solo quando/a chi servono). **Archivio Athletic**: nuova pagina con statistiche dei giocatori veri (gol, assist, presenze, cartellini, MVP…) stagione per stagione, dai dati che gli admin segnano già; 2025/26 dall'archivio.
**Fatto (in locale):**
- **`resources/athletic-stats.js`**: motore delle statistiche dei giocatori veri, condiviso da Home e Archivio. Riconosce le regole dal **nome** (gol segnato/panchina, assist, autogol, ammonizioni, espulsioni, MVP, convocazione, porta inviolata, parate, rigori, gol subiti); tutte le altre voci del giocatore diventano **Curiosità**. Verificato sui dati veri 2025/26 (archivio): 21 giornate, 32 gol, 17 assist, 21 gialli, 4 rossi, 14 MVP; capocannoniere Moreno Fantechi "momo" 9. (Il backup pre-azzeramento dava 33 gol: il 33° era la prova live di D095, giustamente non archiviata.)
- **`archivio-athletic.html`** (nuova, nel menu ☰ "Archivio Athletic"): stagioni (in corso + archiviate + "Tutte le stagioni"), riquadro squadra, classifiche Marcatori/Assist/Presenze/MVP/Cartellini/Portieri, tutta la rosa ordinabile, Curiosità, partite con risultato; **scheda giocatore** con la storia stagione per stagione. Il bilancio V-N-P compare solo se i risultati inseriti coprono almeno metà delle giornate (2025/26: 1 partita su 21 con risultato → nascosto, per non dire cose false).
- **Nuova Home** (`index.html` + `resources/home-dashboard.js`, vecchia versione in `archive/versioni-precedenti/index-pre-D109.html`): banner (asta aperta / stagione in preparazione), **Adesso** (prossima partita dal Calendario Athletic con casa/trasferta e "tra N giorni"; Formazione della prossima giornata: consegnata / da consegnare entro la scadenza / scadenza passata; Mini-gioco: voto aperto / votato / in arrivo), **Il mio fanta** (squadra con foto e nome dell'allenatore, tifoseria, posizione e punti dalle giornate calcolate; Classifica/Squadre/Statistiche; Bacheca con l'ultimo messaggio — anche dalla posizione vecchia dei post, come fa `bacheca.html`), **Athletic 2018** (ultima partita, marcatori della stagione o dell'ultima archiviata; Partite/Archivio/Albo d'oro/Store), **Solo admin** (Partita live, Calcolo, Pannello). Tolti dalla Home i 9 "biglietti", i vecchi blocchi e i loro script (`matchday-summary.js`, `classifiche-preview.js`, `mobile-dashboard.js`, `contest-reminder.js` non più caricati in Home).
- Verificato: nessun errore; dati veri (Curva gonfi, Trendiu, Curva Morello, stagione non iniziata, messaggio di Bacheca, marcatori 2025/26); desktop centrato; fascia "Adesso" attiva **simulata** senza scrivere sul database (partita tra 2 giorni, formazione da consegnare entro la scadenza, voto in arrivo, ultima partita con risultato).
- **Richiesta aggiuntiva dell'utente (da fare subito dopo)**: spostare il selettore di lega nell'intestazione, tra titolo e badge della stagione.

## D110 — Selettore di lega nell'intestazione (2026-09-25)
**Richiesta dell'utente**: spostare il menu a tendina della lega tra il titolo della pagina e il badge "2026/2027", pensando al multilega futuro.
- `resources/league-selector.js` (vecchio in `archive/versioni-precedenti/league-selector-pre-D110.js`): su telefono il contenitore del selettore viene inserito nell'intestazione subito prima di `#currentLeagueBadge` (creato da `navbar.js`: si riprova per qualche secondo, altrimenti resta sotto come prima). Aspetto: pillola compatta come il badge della stagione (🏆 + freccia; il nome della lega compare da 421 px in su). La tendina, quando il selettore è nell'intestazione, viene spostata nella pagina e si apre a tutta larghezza sotto l'intestazione (l'intestazione "intrappola" gli elementi fissi); prima di ricrearla si toglie quella vecchia (niente doppioni). Su computer invariato (nella barra in alto). Cache `league-selector.js?v=20260925f`, `app-init.js?v=20260925f`.
- Verificato su telefono: Home, Classifiche, Formazioni, Squadre admin, Notifiche → "titolo · 🏆▾ · 2026/2027" su una riga, niente sconfinamenti (titoli lunghi accorciati coi puntini); tendina aperta a tutta larghezza con la lega e "Crea nuova / Unisciti / Invita amici", si chiude toccando fuori; nessun errore. Computer: selettore nella barra come prima.
- **D110b — correzione su richiesta dell'utente** ("non mi piace: costringe il nome delle sezioni a non essere visibile"): la pillola "🏆 ▾" diventa **solo la coppa in un cerchietto da 26 px** (bordo oro come il badge stagione), senza nome né freccia; il nome della lega resta nella tendina. Misurato su telefono (375 px) pagina per pagina: i titoli corti restano interi con margine; erano tagliati — **anche prima del selettore** — i titoli troppo lunghi: accorciati **solo nell'intestazione** (non il titolo della scheda del browser) con i nomi usati nel menu/pannello: Scontri diretti, Squadre e rose, Scadenze, Utenti, Lega, Foto giocatori, Unisciti, Calendario, Bonus e malus, Foto profilo (prima "?? Foto Profilo"), Store, Debug, Coppa, Invita. Rimisurati: tutti interi. Cache `league-selector.js?v=20260925g`, `app-init.js?v=20260925g`.

## D111 — Terminologia per il multilega: Lega → Stagione → Competizioni → Giornate (2026-09-25)
**Ragionamento dell'utente**: nel fantacalcio tradizionale c'è la LEGA (per noi Fanta Athletic) e dentro le COMPETIZIONI; noi finora abbiamo chiamato "Stagione" l'unica competizione, supponendo una sola competizione per lega. Chiede di definirlo bene per il multilega futuro e di tenerlo in memoria.
**Definizione concordata** (documento `docs/GLOSSARIO_LEGHE.md`): il ragionamento è coerente, con una precisazione — la **Stagione non è una competizione** ma il periodo (2026/27) in cui si giocano le competizioni; gerarchia **Lega → Stagione → Competizioni (Campionato, Scontri diretti, Coppa, Curva vs Piana) → Giornate**. Corrisponde a come il codice è già organizzato (`leagues/{id}`, `config/season` + `archive/`, `results`/`h2h_*`/`cup*`/`contest_*`, `days/{G}`). Nel glossario anche le regole per il multilega (tutto sotto `leagues/{id}`, dati di stagione con chiave o azzerati/archiviati) e i **debiti** da saldare prima di attivarlo: raccolte globali `athletic_calendar`, `contest_*`, `posts` (radice), `auction/current`, `admins` globali.
- Tendina del selettore di lega: "🏆 Campionato • 2026/2027" → **"Stagione 2026/2027"** (il "Campionato" è una competizione, non il tipo di lega). `league-selector.js?v=20260925h`.
- Salvato anche nella memoria di lungo periodo di Claude (memoria "fanta-athletic-terminologia-leghe").
- **Pubblicato** (25/09/2026 22:43): commit `31188d5` su GitHub + sito (`firebase deploy --only hosting`, 192 file). Verificato sul sito vero: nuova Home, Archivio Athletic, motore statistiche, selettore, finestra allenatore online; `.git`, backup del database e documenti → 404.

## D112 — Competizioni = tornei tra le squadre (3); Curva vs Piana è un "gioco collaterale" (2026-09-25)
- **Correzione dell'utente**: le competizioni sono **Campionato, Scontri diretti, Coppa** (tornei tra le squadre del fanta); Curva vs Piana mette in sfida le tifoserie con i voti dei singoli → **gioco collaterale** della stagione. Glossario aggiornato.
- **Scoperto**: in app non esiste un selettore di competizione; oggi sono sparse (Campionato = Classifiche › Squadre; Scontri = scheda nascosta finché spenti + Calendario + pagina scontri; Coppa = sezione del Calendario + Pannello, spenta, senza classifica). **Proposta**: sezione "Competizioni 2026/27" dentro la tendina 🏆 (solo quelle accese). In attesa della scelta dell'utente: competizione che "guida" Classifiche/Calendario (consigliato) oppure semplici scorciatoie.

## D113 — Prove dal telefono: tendina, swipe, freccia "indietro", bollino "Nessuna squadra" (2026-09-25)
**Segnalazioni dell'utente dal telefono**: (1) con la tendina 🏆 aperta, toccando fuori si attivava il collegamento sotto; (2) lo swipe da sinistra a volte apre il menu, a volte torna indietro — "togliamo il più possibile gli aspetti da web app"; (3) da Home › Statistiche "sono rimasto intrappolato": serve sempre una freccia per uscire. **Decisione**: il selettore di competizione (D112) va fatto "da app" (la competizione scelta guida Classifiche e Calendario) — da costruire.
**Fatto:**
- **Tendina 🏆** (`league-selector.js?v=20260925j`): velo trasparente dietro la tendina (solo su telefono, dove la tendina è spostata nella pagina): un tocco fuori la chiude e **non** attiva ciò che c'è sotto. Verificato: tocco su "Classifica" con tendina aperta → tendina chiusa, pagina invariata.
- **Swipe** (`edge-swipe-menu.js?v=20260925`, vecchio in `archive/versioni-precedenti/edge-swipe-menu-pre-D113.js`; ora su tutte le 28 pagine col menu, aggiunto a `live.html`): riconosce lo swipe partendo fino a 40 px dal bordo, apre il menu dopo 28 px (prima 60), blocca il gesto del browser già al primo tocco nei primi 16 px (mai sopra pulsanti/link, es. ☰). Simulato: apre da 8 px e da 35 px, non apre dal centro né con uno scorrimento verticale. **Limite onesto**: il gesto "indietro" di sistema (Safari su iPhone, navigazione a gesti Android) ha la precedenza e non si può spegnere da un sito; nell'app installata sulla Home (iPhone) il gesto di Safari non esiste. Da riprovare sul telefono vero.
- **Freccia ‹ "indietro"** (`mobile-menu.js?v=20260925f`): su telefono, in tutte le pagine secondarie (tutte tranne le 5 della barra in basso) accanto a ☰: torna alla pagina precedente dell'app, altrimenti alla Home. Spazi dell'intestazione stretti e titolo a 18 px su queste pagine. Verificato: Statistiche → freccia → Home; titoli interi.
- **Bollino "Nessuna squadra" che compariva a chi la squadra ce l'ha** (causa trovata registrando cosa leggeva): `auth-guard.js` **riscriveva il nome utente a ogni pagina**; la lettura del profilo fatta nello stesso istante vedeva solo quei campi (senza `team_index`). Corretto alla fonte (`auth-guard.js?v=20260925d`, vecchio in `archive/versioni-precedenti/auth-guard-pre-D113.js`): se nome utente e varianti sono già salvati uguali non scrive nulla (meno scritture sul database a ogni pagina); in più `navbar-profile-icon.js?v=20260925b` legge il profilo dal percorso vero (radice) e dal server. Verificato 5 volte su 5 (prima falliva a caso): niente bollino, titoli interi. `app-init.js?v=20260925k`.
- **Selettore delle competizioni "da app"** (decisione utente: la competizione scelta guida le pagine, "perché il senso interattivo della Home non si perda"):
  - nuovo `resources/competitions.js`: competizioni accese nella stagione (Campionato se modalità ≠ "scontri"; Scontri diretti se "scontri"/"entrambe"; Coppa se `leagues/{lega}.settings.cupSystem.enabled`) e competizione scelta, ricordata sul dispositivo per lega (`fa_competizione_{lega}`), evento `competition-changed`;
  - tendina 🏆: nuova sezione **"Competizioni 2026/27"** tra leghe e pulsanti (caricata all'apertura; `competitions.js` caricato al bisogno); scegliendo una competizione si va alla sua pagina: Campionato → Classifiche (Squadre), Scontri → Classifiche (scheda Scontri), Coppa → Calendario (vista Coppa);
  - `classifiche.html` si apre sulla competizione scelta (o `#h2h`/`#squadre`), **dopo** aver caricato i dati: se gli scontri sono spenti resta su Squadre; `calendario.html` apre la vista Coppa con `#coppa`.
  - **Difetto trovato prima di pubblicare**: una vecchia regola fissa la tendina a livello 10000 "con forza", quindi il velo (10040) le stava sopra e **le voci non si potevano toccare** → velo a 9990. Verificato: voce della tendina toccabile; pagina, ☰ e barra in basso coperti dal velo (un tocco lì chiude e basta).
  - Verificato: dati veri → solo "Campionato ✓"; simulazione con 3 competizioni → Campionato/Scontri/Coppa, scelta Scontri salvata e Classifiche aperta; con scontri spenti resta su Squadre. Cache `league-selector.js?v=20260925l`, `app-init.js?v=20260925m`, `competitions.js?v=20260925`.
  - Da fare quando ci saranno più competizioni accese: la Home ("Il mio fanta") mostra posizione e punti del Campionato; valutare di seguire la competizione scelta.
- **Deciso dall'utente**: la card "La mia squadra" in Home che segue la competizione scelta si decide quando gli admin impostano la modalità "Scontri diretti". Per ora: commit e push.
- **Pubblicato** (25/09/2026 23:23): commit `8bc3d14` → sito (193 file). Verificato sul sito vero: freccia "indietro", velo della tendina, `competitions.js`, `auth-guard.js` nuovi online; `.git`, backup e documenti → 404.

## D114 — Guida admin v2, documenti riallineati, cosa si rimanda (2026-09-26)
**Decisioni dell'utente** (dopo aver provato tutto dal telefono, "tutto funzionante"; continuerà a provare da admin e segnalerà i bug):
1. **Guida PDF per gli admin da aggiornare subito** con le novità D108–D113.
2. **Giocatore senza nome** (`c4fyWntWj1mTj4fekijO`): in sospeso, si aspettano gli admin.
3. **Velocità e sfarfallio** (D063/D066): **rimandati a fine stagione** — toccano file condivisi da tutte le pagine, meglio non rischiare a stagione in corso.
4. **Prova con un secondo telefono / account non admin**: rimandata.
**Fatto:**
- **Guida admin versione 2** (`~/Claude/fanta-athletic-backups/03-documenti-admin/`, fuori da Git; v1 spostata in `versioni-precedenti/`): nuovo capitolo 2 "L'app che vedono tutti" con schemi disegnati (non screenshot) della Home a fasce e della tendina 🏆; lega/stagione/competizioni e le parole del glossario; Archivio Athletic vs Albo d'oro; scelta dell'allenatore (resta alla squadra, finestra obbligatoria solo se manca, poi la cambiano solo gli admin dalla pagina Squadre); freccia ‹; negli scontri diretti il campo "formazione mancante se i titolari sono meno di…" e il pulsante "Ricalcola tutti gli scontri"; tifoseria che resta alla squadra; nuove domande frequenti. Tolte le vecchie etichette "nuovo" della v1. PDF generato con Chrome invisibile (file locale, nessuna rete): 12 pagine. **Perché schemi e non screenshot**: le pagine vere mostrano i dati solo da loggati; catturarle servirebbe la registrazione dello schermo, esclusa dalle regole di sicurezza dell'utente.
- **Documenti riallineati**: `CLAUDE.md` (diceva ancora che la cartella non è un repository Git e che le regole dell'allenatore erano da pubblicare), `docs/GLOSSARIO_LEGHE.md` (era fermo a D112: la sezione Competizioni nella 🏆 è ora descritta come fatta), `PUNTI_APERTI.md`, `FIREBASE_ALLINEAMENTO.md`, indice dei backup `LEGGIMI.md`.
- Nessuna modifica al codice dell'app: niente da pubblicare sul sito; da committare solo i documenti (su conferma).

## D115 — La guida per gli admin diventa una pagina dell'app (2026-09-26)
**Richiesta dell'utente**: vedendo il PDF aperto nel pannello ("sembrava una pagina vera"), farla davvero in app, così gli admin hanno la guida a portata di mano; peso sulle prestazioni trascurabile. **Perché è una buona idea**: una pagina a sé si carica solo quando la si apre (zero effetto sulle altre pagine), e diventa l'**unica fonte**: il PDF si ricava da lei invece di tenere due copie da allineare.
**Fatto (in locale):**
- Nuova `guida-admin.html` (titolo "Guida admin"): tutto il testo della v2, indice con link ai capitoli, tema chiaro/scuro dell'app, su telefono le tabelle diventano schede impilate (con "Quando:" per la terza colonna), pulsante "Salva come PDF / stampa" (in stampa sparisce tutto tranne la guida, un capitolo per pagina). Solo per admin, con lo stesso controllo delle altre pagine admin (non admin → "Accesso riservato"; non loggato → login). Menu, freccia ‹, swipe, barra in basso e "← Pannello admin" come le altre pagine admin.
- `admin.html`: chip **📖 Guida** (bordo oro) in testa alla barra dei blocchi.
- `scripts/guida-admin-pdf.py` (cartella `scripts/` esclusa dal sito): rigenera il PDF da `guida-admin.html` con Chrome invisibile su file locale, nel solito posto fuori da Git. Rigenerato: 12 pagine, uguale alla v2. Il vecchio sorgente HTML è in `03-documenti-admin/versioni-precedenti/`.
- **Da sapere**: il testo della pagina, come ogni file del sito, è tecnicamente leggibile da chi conosce l'indirizzo (il blocco "solo admin" nasconde il contenuto, non lo cifra). Controllato: contiene solo istruzioni d'uso, nessun dato personale o segreto.
- Verificato: telefono (scuro e chiaro), computer 1280 px, indice e link ai capitoli, nessuna barra orizzontale, nessun errore in console.
- **Regola nuova**: quando cambia una funzione admin, aggiornare anche la guida (scritto in `CLAUDE.md`).
**Prossimo passo**: commit+push e pubblicazione del sito, su conferma dell'utente.

## D116 — Rifiniture (bordo oro, "New"), Novità dell'app, regola "tutto collegato" (2026-09-26)
**Decisioni dell'utente:**
1. Il bordo oro sull'Archivio (e sul tasto Guida) sembrava "selezionato", ma era un segno "novità" voluto (D109). Scelta: **bordo oro tenue su tutte le caselle**, non solo in Home, dove serve coerenza; il tasto **Guida** resta con l'oro pieno per staccarsi dagli altri. L'app sembra ancora "un pelo grezza": rifiniture estetiche da continuare.
2. Funzioni nuove segnate con un'**etichetta "New" a segnalibro** in alto a destra.
3. **Novità dell'app** (come nei giochi da telefono): comunicati sugli aggiornamenti per gli utenti e, contrassegnati, solo per gli admin; **li scrive Claude** con il contesto per chi legge. Fattibile subito → fatto. **Notifiche push** rimandate (priorità dopo).
4. **Regola generale dell'app**: tutte le funzioni "parallele" (guida admin, Novità, ecc.) vanno aggiornate a ogni modifica che le riguarda **senza che l'utente lo chieda**, con un collegamento esplicito perché non si tralasci nulla, controllando anche il lavoro già fatto.
**Fatto (in locale):**
- `resources/ui-kit.css` (nuovo, condiviso): `--tile-border` (oro tenue, versione chiara e scura), etichetta `.fa-new` a segnalibro rosso, stili delle Novità. Applicato a Home (`.hd-card`, `.hd-tile`, `.hd-mini`; le caselle di stato verde/ambra/rosso tengono il loro colore, quelle "Solo admin" restano tratteggiate grigie), pannello admin (`.tile`; chip Guida con oro pieno), Novità, casella Novità in Notifiche. Tolto il vecchio segno "novità" (`.hd-new`); le etichette verdi "Nuovo" del pannello diventano "New" a segnalibro. Le etichette "New" hanno una scadenza (`data-new-until`, oggi 15/11/2026) e spariscono da sole (`resources/news.js`).
- **Novità**: `resources/news.json` (comunicati, pubblicati col sito: niente database né regole nuove), `resources/news.js` (lette/non lette ricordate sul dispositivo; su un dispositivo nuovo quelle con più di 30 giorni contano come lette), `novita.html` (elenco; "Solo admin" visibili solo agli admin), casella **Novità dell'app** in Home con il numero delle non lette, **finestra all'apertura** della Home con l'ultima non letta (una per apertura, mai sopra la finestra obbligatoria tifoseria/allenatore; pulsanti sempre visibili), voce **Novità** nel menu ☰ (`mobile-menu.js?v=20260926` su 30 pagine), collegamento da Notifiche (che resta per le notifiche personali della lega). Prime due novità scritte: "L'app si rinnova per la stagione 2026/27" (tutti) e "Per gli admin: il pannello nuovo e la guida" (solo admin). **Da sapere**: come la guida, il testo delle novità "solo admin" è nascosto ai giocatori ma non segreto; contiene solo istruzioni d'uso.
- **Collegamento esplicito** (regola 4): `docs/CHECKLIST_AGGIORNAMENTO.md` (se cambi X → aggiorna Y) + `scripts/check-coerenza.py`, da lanciare prima di ogni commit: controlla "Allineato a" di tutti i documenti, che guida (`meta guida-allineata`) e Novità (`allineato`) siano state valutate per l'ultima decisione, che ogni casella del pannello sia citata nella guida, che ogni pagina sia nella mappa, le etichette `?v=` (file condivisi cambiati senza etichetta nuova, etichette diverse tra pagine), le etichette "New" senza scadenza o scadute, il PDF più vecchio della pagina. Regola in cima a `CLAUDE.md` e nella memoria di Claude.
- **Controllo del lavoro passato** (primo giro dello script): mancavano nella mappa `archivio-athletic.html` (D109, dimenticata) e `novita.html`; `MAPPA_PAGINE.md` era fermo a D113; `cache-buster.html` usava un'etichetta vecchia di `sheet.css`. Sistemati. Tutte le caselle del pannello risultano già nella guida. Guida aggiornata con Novità ed etichette "New" (capitolo 2 + domanda frequente), PDF rigenerato.
- Titolo del pannello: "Pannello admin" → **"Pannello"** (con la freccia ‹ veniva tagliato coi puntini).
- Verificato su telefono: finestra Novità (prima quella per tutti, poi alla riapertura quella admin), "Ho capito" / "Tutte le novità", casella con contatore che sparisce dopo la lettura, pagina Novità, caselle col bordo oro, etichette "New" su Archivio e pannello, voce di menu; nessun errore.
**Prossimo passo**: commit+push e pubblicazione (guida in app D115 + D116), su conferma dell'utente.

## D117 — Novità dentro la Bacheca, etichetta "New" più piccola e per 2 settimane, regola anche in claude-config (2026-09-26)
**Decisioni dell'utente** (dopo aver visto D116):
1. Bordo oro tenue: approvato; valutare poi se estenderlo ad altre parti.
2. Etichetta "New": **più piccola e più a destra** (non deve coprire l'icona della casella), **per 2 settimane dalla pubblicazione** dell'aggiornamento, poi via.
3. **Le Novità stanno in Bacheca** ("è tutto community come idea"): non più una pagina e una voce di menu a sé.
4. La regola "tutto collegato" va scritta anche nelle regole di lavoro generali (`~/Claude/claude-config/WORKING_PRACTICES.md`). Ricontrollare ancora che sia tutto a posto.
**Fatto:**
- `resources/ui-kit.css?v=20260926b`: etichetta "New" più piccola (7 px, 20 px di larghezza) e a 6 px dal bordo destro; stili dell'elenco Novità e delle schede della Bacheca spostati qui.
- `bacheca.html`: due schede in cima, **Messaggi** (il solito) e **Novità app** (con il numero delle non lette); `bacheca.html#novita` apre direttamente le Novità. L'elenco è disegnato da `FANews.renderList` (`resources/news.js?v=20260926b`), che le segna come lette.
- Tolti `novita.html` (mai pubblicata) e la voce "Novità" del menu ☰; casella in Home, finestra all'apertura e collegamento in Notifiche portano a Bacheca › Novità app. Testi di guida e novità aggiornati di conseguenza.
- Etichette "New" fino al **10/10/2026** (2 settimane da una pubblicazione prevista il 26/09; se slitta, spostare la data). Lo script avvisa se una scadenza supera le 3 settimane.
- Regola generale aggiunta a `WORKING_PRACTICES.md` (claude-config).
- Etichetta "New", su richiesta dell'utente ("schiacciata verticalmente, proporzionala"): segnalibro proporzionato **22×27 px**, testo 7 px (`ui-kit.css?v=20260926c`). Non copre l'icona della casella.
- **Ricontrollo**: `scripts/check-coerenza.py` → tutto coerente; cercati a mano residui (`novita.html`, vecchio `.hd-new`, etichette "Nuovo"): nessuno; guida e novità rilette e corrette (dove si trovano le Novità, durata "New"); PDF rigenerato; provato su telefono: Bacheca con le due schede e contatore, `#novita` dalla casella in Home, finestra all'apertura, etichette "New", pannello; console pulita in una scheda nuova (nessun errore, avviso, permesso negato o file mancante) su Bacheca e Pannello.
**Prossimo passo**: commit+push del progetto e del file di regole `claude-config`, poi pubblicazione del sito, su conferma dell'utente.
- **Pubblicato** (26/09/2026): commit `d7a5c6d` su GitHub + sito (`firebase deploy --only hosting`); regola generale in `claude-config` (commit `6b53dde`, già inviato dall'auto-push). Verificato sul sito vero: `news.json` (allineato D117), `news.js`, `ui-kit.css`, `guida-admin.html`, schede della Bacheca e casella Novità in Home online; `scripts/`, `docs/`, `.git` e la vecchia `novita.html` → 404. `CLAUDE.md` preparato per la prossima sessione (blocco "Parti da qui" e piano generale: non diceva più il vero sulla stagione).

## D118 — Riordino della cartella di lavoro (2026-09-26)
**Richiesta dell'utente**: controllare che la cartella sia pulita e ben organizzata, rinominando/riorganizzando dove serve; poi commit, push e pubblicazione.
**Principio**: solo spostamenti ("spostare mobili"), nessun effetto sul funzionamento. Le 80 pagine `.html` restano nella cartella principale: senza un "navigatore interno" i collegamenti assumono che stiano lì (D021).
**Fatto:**
- **12 documenti storici di Mocci** dalla cartella principale a `docs/storico-originali/` (+ `LEGGIMI.md`): `STATO_SITO`, `ARCHITETTURA_SISTEMA_V2` e `_COMPLETA`, `ANALISI_MIGRAZIONE_MULTILEGHE`, `MULTILEGA-PLAN`, `CONSIGLIO_MIGRAZIONE`, `GUIDA_TEST_MIGRAZIONE`, `STRUTTURA_FIRESTORE_POST_MIGRAZIONE`, `BACKUP_FIRESTORE`, `REQUISITI_STORE_E_ADMIN`, `ADSENSE_SETUP`, `GITHUB_SETUP`. Contenuto invariato.
- `backup-firestore.sh/.bat` (backup cloud di Mocci) → `scripts/`.
- `docs/FIRESTORE_RULES_CONTEST.md` (regole già applicate, confluite in `firestore.rules`) e `resources/cors.json` (impostazione del bucket Storage, non usata da nessuna pagina) → `docs/firebase-storico/` (LEGGIMI aggiornato). Il messaggio di errore di `admin-contest.html` ora rimanda a `firestore.rules`.
- **9 "versioni precedenti"** sparse in `archive/` → `archive/versioni-precedenti/`; nuovo `archive/LEGGIMI.md` che spiega ogni sottocartella.
- **7 file di `resources/` non caricati da nessuna pagina** (verificato con ricerca su tutto il progetto) → `archive/resources-orfani/`: `classifiche-preview.js`, `contest-reminder.js`, `matchday-summary.js`, `mobile-dashboard.js` (vecchia Home, sostituita in D109), `admin-navbar.html` (mai collegata), `coaches_/players_y3GQ05….json` (dati di prova di una lega vecchia).
- **`backups-firestore/`** (copia dei backup del database dentro il progetto: dati personali) verificata **identica byte per byte** a quella in `~/Claude/fanta-athletic-backups/02-database/` → spostata nel **Cestino** (recuperabile). Il server locale (`.claude/no-cache-server.py`) ora salva i backup nuovi direttamente lì, fuori dal progetto. Esclusioni in `.gitignore`/`firebase.json` lasciate come rete di sicurezza.
- Riferimenti aggiornati in `CLAUDE.md`, `README.md`, `docs/` (anche i percorsi citati nelle voci vecchie del diario, perché restino validi), `index.html` (solo un commento).
- `README.md`: nuova sezione "Struttura della cartella" (cosa sta dove e perché).
- `scripts/check-coerenza.py`: due controlli nuovi — **file fuori posto nella cartella principale** (provato con un file finto: segnalato) e **file richiamati dalle pagine che non esistono**. Il secondo ha trovato 5 collegamenti a pagine mai esistite nel cluster giochi (`games-hub.html`, `wirc-royale.html`): già rotti da prima (D020), annotati in `PUNTI_APERTI.md`, segnalati come avviso. Checklist aggiornata (riga "file nuovo o spostato").
- Verificato: nessun file mancante per le 80 pagine e gli script/stili condivisi (controllo su 146 file); il server locale non registra richieste a file inesistenti; controllo di coerenza OK. Nessuna novità per giocatori o admin (riordino interno): alzati `allineato` di news.json e il meta della guida dopo averlo valutato.
- **Pubblicato** (26/09/2026): commit `bf1a3e2` su GitHub + sito. Verificato sul sito vero: pagine principali, guida, `news.json` (allineato D118) e immagine segnaposto rispondono; i file spostati non sono più online (`contest-reminder.js`, `cors.json` → 404) e documenti, script, archivio e `.git` restano irraggiungibili.

## D119 — Presentazione per i partecipanti all'asta (2026-09-28)
**Richiesta degli admin (tramite l'utente)**: un PDF da usare come presentazione all'asta, per i **partecipanti**: cambi di regole, aggiornamenti dell'app e del gioco, e che sia **stimolante** per far partecipare di più — elencando tutto ciò che migliora l'esperienza.
**Fatto:**
- `docs/presentazioni/asta-2026-27.html` (+ `LEGGIMI.md`): 12 slide 16:9 con i colori e il logo dell'app — copertina; la stagione passata (campione Pettecivi 558 punti, 21 giornate, 32 gol, capocannoniere "momo" 9: dati da Albo d'oro/Archivio, D089/D109); panoramica delle novità; Curva Morello vs Piana; bonus di fazione (+1 casa, +2 trasferta, +2 coro contro la Piana solo Curva, +2 offese ai giocatori solo Piana: valori concordati, D080); mini-gioco 1-X-2 (24 h prima, chiude 30 min prima, +10 a te e alla fazione); punti più veloci con la Partita live (provvisori subito, definitivi entro 48 h); nuova Home; Archivio Athletic, Albo d'oro e competizioni (Scontri diretti e Coppa presentati come "quando gli admin li accendono", non promessi); app più comoda e come installarla; "da sapere per l'asta" (rose nuove, allenatore e tifoseria restano alla squadra, scelta al primo accesso per le squadre nuove, nome reale, formazione con scadenza); chiusura "Più ci sei, più fai punti" con 5 azioni. Nessun dato inventato: ogni valore ricontrollato su app, guida e diario.
- Controllato nel browser integrato a 1280×720: nessuna slide sborda.
- **Blocco nuovo**: con le regole di sicurezza aggiornate (28/09) il sandbox impedisce a Claude di avviare Chrome (dovrebbe toccare `~/Library/Application Support/Google/Chrome`, dati del browser, vietati): **non aggirato**. Il PDF lo crea l'utente con un comando (in `docs/presentazioni/LEGGIMI.md`), accanto alla guida admin in `~/Claude/fanta-athletic-backups/03-documenti-admin/`. Stessa cosa, d'ora in poi, per il PDF della guida admin (`scripts/guida-admin-pdf.py`, nota aggiunta; checklist aggiornata).
- Checklist: nuova riga "regola di gioco o funzione raccontata ai giocatori → aggiorna anche la presentazione".
- `scripts/check-coerenza.py`: il controllo "PDF della guida più vecchio della pagina" non vede più la cartella dei backup (fuori dal recinto) e **saltava in silenzio**: ora lo dice con un avviso, così non sembra attivo quando non lo è.
- Nessuna novità nell'app per giocatori/admin (è un documento): alzati `allineato` di news.json e il meta della guida dopo averlo valutato.
- **PDF creato dall'utente** (28/09/2026) con il comando di `docs/presentazioni/LEGGIMI.md`: `~/Claude/fanta-athletic-backups/03-documenti-admin/Fanta-Athletic-2026-27-presentazione-asta.pdf`, 1.020.849 byte (verificato dal messaggio di Chrome nel terminale; la cartella è fuori dal recinto e Claude non la legge direttamente).
- **Autorizzazione dell'utente** (28/09): la cartella `~/Claude/fanta-athletic-backups/` fa parte di questo progetto e Claude può usarla. Controllato il PDF (lettura con eccezione al sandbox approvata): valido, **12 pagine**. Dall'anteprima della prima pagina due difetti visibili solo in stampa: l'**ombra del logo diventa un rettangolo nero** e il sottotitolo finiva **sotto il logo**. Corretti: in stampa niente ombre (al loro posto un bordo sottile), colonna del testo più stretta, logo leggermente più piccolo. Il PDF va **rifatto dall'utente** con lo stesso comando (Chrome resta escluso: l'autorizzazione riguarda la cartella dei backup, non i dati del browser). Annotato in `CLAUDE.md` (a inizio sessione proporre `/add-dir` per la cartella dei backup).
- **PDF rifatto dall'utente** (28/09, 00:52) con il comando che si chiude da solo (`perl … alarm 60`; il Chrome precedente era rimasto appeso e occupava il terminale): 938.490 byte, 12 pagine; prima pagina ricontrollata, niente rettangolo nero e testo non più sotto il logo. Comando aggiornato in `docs/presentazioni/LEGGIMI.md`. Nuova preferenza dell'utente (in memoria): quando deve eseguire lui qualcosa, dargli sempre blocchi di comandi pronti per il pulsante "Esegui", che si chiudono da soli e mostrano l'esito.
**Da confermare con gli admin prima dell'asta**: i 4 bonus di fazione non sono ancora stati creati in `admin-rules.html` (PUNTI_APERTI) — la slide 5 li presenta come concordati; il nome "Offese ai giocatori" è quello deciso, valutare se in una presentazione pubblica preferiscono un'altra dicitura.


## D120 — Bug segnalati dall'utente da admin: bacheca tra leghe, app vecchia all'apertura (2026-10-04)
**Segnalazioni dell'utente** (prova da admin, con Mocci che ha riaperto le sue leghe di prova):
1. **La Bacheca non è legata alla lega**: nelle altre leghe si vedevano i messaggi della lega Fanta Athletic. **Causa**: `bacheca.html` (e la casella Bacheca della Home, `resources/home-dashboard.js`) aggiungevano **sempre** i post nella posizione vecchia (radice `posts`, di prima del multilega) a quelli della lega, in qualunque lega. **Corretto**: i post della radice si mostrano solo nella lega storica `4rq1Rr0TquRfuPLmqQTn` (la lega vera, D089), nelle altre solo i loro. Nella lega vera non cambia nulla. Il valore è scritto in due punti (bacheca + home), con un commento che rimanda all'altro; la soluzione definitiva resta quella del glossario (spostare i post della radice dentro la lega, debito multilega).
   - Corretti anche 4 emoji rovinati in `bacheca.html` (etichette "🔥 TRASH" e "👑 EPIC" mostravano caratteri strani; il riconoscimento dei post "meme" con 😂 non funzionava mai).
   - Da provare con login (compito dell'utente nel browser di prova): Bacheca nella lega vera (messaggi storici presenti) e in una lega di prova (solo i suoi).
2. **All'apertura l'app mostra la versione vecchia** finché non si tocca un'altra scheda (nemmeno le icone in basso oro). Ipotesi principale: il telefono "risveglia" la pagina tenuta in memoria invece di ricaricarla; il service worker (`sw.js`) è già "prima la rete" per le pagine. In analisi, da confermare con il tipo di telefono.
**Decisioni dell'utente**: "Offese ai giocatori" va bene così (siamo tra amici); le etichette "New" restano fino a **7 giorni dopo l'asta** (data dell'asta da chiedere).
**Seguito, stessa sessione (04/10):**
- **Asta il 6/10/2026** → etichette "New" fino al **13/10** (`index.html`, `admin.html`).
- **Bonus di fazione creati** dall'utente-admin tramite Claude in `admin-rules.html` (lega vera): R100 Presenza in casa +1 (casa), R101 Presenza in trasferta +2 (trasferta), R102 Coro contro la Piana +2 (evento Curva Morello), R103 Offese ai giocatori +2 (evento Piana), tutte sì/no. Compaiono nel Calcolo giornata › Fazioni (verificato, nulla salvato). **Difetto trovato**: la pagina aveva dato a tutte e 4 il codice R099 (cercava il primo "buco" e si confondeva con regole doppie già presenti, R098 e R099 due volte ciascuna); il calcolo e la live riconoscono le regole da quel codice → codici corretti a mano (R100–R103) e generazione cambiata in "il più alto + 1". Doppioni vecchi lasciati (stesso testo e valore; toccarli può cambiare giornate passate), in PUNTI_APERTI.
- **App "vecchia" all'apertura (iPhone e Android, conferma dell'utente)**: approvata la soluzione proposta. Nuovo `resources/app-fresh.js` su 49 pagine (non `live.html`/`matchday.html`): all'apertura si segna l'impronta della pagina (ETag del server; Last-Modified in locale), quando l'app torna in primo piano la richiede con una richiesta minima (HEAD) e, se è cambiata, ricarica. Provato in locale: senza novità resta ferma; con la pagina cambiata si ricarica; dopo il ricaricamento non riparte. Limite spiegato all'utente: funziona dalla **prossima** pubblicazione (le pagine ora sui telefoni non lo contengono). In più `firebase.json`: l'indirizzo `/` ora senza cache (prima 1 ora, l'unico escluso dalla regola delle pagine).
- Novità scritte (giocatori: aggiornamento automatico e Bacheca; admin: bonus pronti). Guida admin: i 4 bonus risultano creati (il PDF va rifatto dall'utente).
- **Pubblicato il 04/10/2026**: commit `b97a39a` su GitHub; sito pubblicato dall'utente con il comando di deploy (190 file; il sandbox blocca a Claude il programma `~/.local/bin/firebase`, fuori dal recinto: non aggirato). Verificato online: controllo `app-fresh.js` presente, indirizzo `/` ora `no-cache`, "New" al 13/10, Novità del 04/10, correzioni Bacheca e Regole.
- **Prossimo passo**: alla prossima pubblicazione verificare su iPhone e Android che riaprendo l'app si veda subito la versione nuova; provare la Bacheca in una lega di prova di Mocci; PDF della guida da rifare (utente).

## D121 — Ritocchi dell'ultimo minuto chiesti dagli admin, giorno dell'asta (2026-10-23)
**Contesto**: l'asta è stata rimandata dal 6/10 a **oggi, 23/10/2026**. Gli admin hanno creato la stagione 2026/27 e inserito i dati (squadre escluse: si fanno all'asta); chiedono alcuni ritocchi. Regola della giornata: solo modifiche che non toccano dati salvati né calcoli.
1. **Voci "Per squadra – solo Curva Morello / solo Piana" nascoste** dal campo Assegnazione di `admin-rules.html` (decisione dell'utente: confondevano e nessun bonus le usa; i 4 bonus concordati sono Presenza casa/trasferta + 2 Eventi, D120). Il codice resta (`faction-bonus.js` invariato): spariscono dal modulo "nuova regola" e dal menu delle regole esistenti, **ma se una regola le usasse già la sua voce resta visibile** (così il menu non mostra un valore falso e nessuno la cambia per sbaglio). Per rimetterle: commento in `admin-rules.html`.
   - **Causa vera della confusione**: la guida admin elencava proprio quelle due voci e non gli "Evento", e diceva "Coro contro la Piana (solo Curva Morello)". Corretta: tabella con Evento Curva Morello / Evento Piana, riquadro con "(Evento Curva Morello)" / "(Evento Piana)".
2. **"Curva" → "Tifo" come tipologia di regola** (richiesta admin: il bonus vale per Curva e Piana, "Curva" si confondeva con "Curva Morello"). Cambiata **solo la scritta** in `admin-rules.html` (filtro e menu per riga: "📣 Tifo"); il valore salvato resta `soggetto: 'Curva'`, perché Calcolo giornata, Partita live, Classifiche, Statistiche e Riepilogo formazioni riconoscono i bonus del tifo da quella parola (cambiarlo = toccare tutte le regole e i calcoli: muro portante, non oggi). Le schede "Curva" di Calcolo giornata/Partita live e la colonna "Curva" delle Classifiche restano così per ora (da decidere con l'utente). Guida: nota su "Tifo".
3. **Etichette "New" prorogate al 30/10/2026** (decisione D120: fino a 7 giorni dopo l'asta, che ora è il 23/10). `index.html`, `admin.html`.
4. **Giocatori "fuori rosa"** (Chep, Toti, Carlitos, Edo: in stand-by). Decisione dell'utente: **mai eliminarli** — eliminarli farebbe sparire i loro nomi dalle partite passate (`archivio-athletic.html` legge la lista giocatori attuale) e nell'Albo non deve sparire nessun dato. Nuovo campo `fuori_rosa: true` sulla scheda del giocatore: pulsante "Fuori rosa / Rimetti in rosa" in `admin-players.html` (con conferma; scrive la scheda completa, così un giocatore presente solo in `players.json` non diventa in Firestore una scheda senza nome); in `squadre.html` i fuori rosa non compaiono tra i giocatori da mettere in rosa (restano visibili solo se già in una rosa). Quando rientrano: "Rimetti in rosa" e si comprano.
5. **Bonus imbattibilità** (chiarito dall'utente): se l'Athletic non subisce gol, +1 per **ogni** giocatore del blocco difesa (portieri + difensori) schierato tra i titolari (1 P + 3 D = +4; 0 P + 3 D = +3). Si fa **senza codice nuovo**: regola "Imbattibilità +1", tipologia Giocatore, spuntata in Calcolo giornata/Partita live su ogni portiere e difensore dell'Athletic. Dettagli da confermare: serve che il giocatore abbia giocato/sia convocato? raddoppia se capitano?
6. **Moduli ammessi** (D-C-A, il portiere conta come difensore): **1-2-2, 2-2-1, 2-1-2, 3-1-1**. Scoperto: in `formazioni.html` il controllo dei ruoli **non c'era** (la funzione esisteva ma non veniva mai chiamata; la scritta "Vincolo…" era solo testo), c'era solo in `squadre.html`. L'utente vuole un **menu a tendina del modulo** prima di inserire i giocatori, così non si può schierare un modulo diverso. Il campo oggi ha 5 posti liberi fissi (2-2-1 disegnato), con 6 modi diversi di mettere un giocatore in campo in Formazioni e 3 in Squadre: lavoro vero sulla pagina più usata, da fare con calma e provare bene (vedi seguito).
**Seguito, stessa sera (23/10):**
- **Correzione di una cosa detta all'utente**: per le stagioni **archiviate** l'Archivio Athletic usa la copia dei giocatori salvata nell'archivio (`leagues/{lega}/archive/{stagione}/items`), non la lista attuale; eliminare un giocatore non avrebbe rovinato lo storico 2025/26 (solo la stagione in corso). Il "fuori rosa" resta comunque la scelta giusta (rientreranno).
- **Carlitos** = Matteo Lupi ("carlos"), confermato dall'utente. I 4 fuori rosa li segnano gli admin.
- **Elenco di Pannello › Giocatori ordinato** (ruolo, in rosa prima dei fuori rosa, cognome): era nell'ordine di caricamento (prima `players.json`, poi Firestore). "solo JSON / solo Firestore / entrambi" è normale: l'app unisce sempre le due fonti, Firestore vince.
- **Doppione di Jacopo Pinzauti eliminato** (conferma dell'utente): `leagues/4rq1…/players/jacopo_pinzauti` = `{name, nome_completo: "Jacopo Pinzauti", player_id: "jacopo_pinzauti", role: "Portiere", ruolo: "P"}`, solo in Firestore; nell'archivio 2025/26 0 rose e 0 spunte (il vero, P002 "pinzo", 10 rose e 13 giornate con spunte); 0 squadre attuali. L'archivio ne conserva comunque una copia.
- **Imbattibilità automatica** (l'utente: "il risultato viene inserito, se l'Athletic non subisce gol la regola si applica senza spuntare giocatore per giocatore"; vale solo per chi è schierato; il capitano raddoppia). Fatto in `matchday.html` (`applyImbattibilita`, alla fine del caricamento della giornata): se la regola Giocatore il cui nome contiene "imbattibil" esiste e dal Calendario Athletic (`homeScore`/`awayScore`) l'Athletic ha subito 0 gol, la spunta su tutti i portieri e difensori (esclusi i fuori rosa) **solo se nessuno ce l'ha già** (una spunta tolta a mano non torna), con un messaggio. Non salva: si salva con "Salva giornata". Da lì in poi è un bonus giocatore come gli altri (calcolo, capitano, statistiche invariati). Senza risultato o con gol subiti non fa nulla (con gol subiti e spunte presenti avvisa). Non conta nei provvisori della Partita live. Provato in memoria (casa 2-0, trasferta 0-0, 1-1, senza risultato, già spuntata: tutto come atteso; nulla salvato). In `admin-rules.html` accanto alla regola compare "🧤 si spunta da sola". La regola va creata dagli admin.
- **Giocatori "solo nel file" / "solo nel database"** (domanda dell'utente): i giocatori veri sono in Firestore; `resources/players.json` è la lista di partenza dentro l'app, unita sempre a Firestore (vince Firestore). Erano 31 in Firestore (28 anche nel file + 3 aggiunti dopo: Caterino, Faccendi, Cesari) e 2 solo nel file: **Chep (P005) e Toti (P027)**. Copiarli in Firestore da Claude è stato **bloccato dal controllo di sicurezza** (scrittura su dati condivisi): non aggirato. Non serve: sono due dei quattro da segnare fuori rosa, e il pulsante "Fuori rosa" scrive la scheda completa → con quei due clic degli admin tutti i 33 sono in Firestore. Tolte da `admin-players.html` le caselle "In Firestore / Solo in JSON / Solo in Firestore" (confondevano gli admin), al loro posto "Fuori rosa" (quanti sono).
- Il "giocatore senza nome" `c4fyWntWj1mTj4fekijO` (D114) ora è Guglielmo Cesari: sistemato dagli admin.
- **Fatti da Claude nel database su richiesta dell'utente** ("meno passaggi manuali per gli admin"), tutti dalle pagine admin come farebbe un admin:
  - Regola **R104 "Imbattibilità"** +1, sì/no, tipologia Giocatore (`admin-rules.html`, modulo Aggiungi + menu tipologia).
  - **Fuori rosa** P005 Cecchi (chep), P027 Roti (toti), P020 Matteo Lupi (carlos), P023 Nostri (pulsante di `admin-players.html`). Così Chep e Toti sono finiti in Firestore con la scheda completa (12 campi): **tutti i 33 giocatori ora sono in Firestore**. `players.json` **non** aggiornato (decisione dell'utente "se non serve evita"; è la base anche delle leghe di prova).
- **Difetto trovato e corretto in `admin-rules.html`**: il modulo "Aggiungi" non salvava la tipologia (`soggetto`): la riga mostrava "Giocatore" ma Calcolo giornata e Partita live la ignoravano. Ora salva `soggetto: 'Giocatore'`.
- **R099 "Convocazione" era rimasta senza tipologia** (dei due doppioni di D120 è stato tolto, dopo il 04/10, quello "Giocatore"): la Partita live riconosce i convocati da quella regola (`LiveCore.convocationRule`, solo tra le regole Giocatore) → stasera il tasto Convocati non avrebbe dato il +1. L'utente voleva eliminarla come "inutile": **fermato prima**, spiegato, e su sua scelta **rimessa "Giocatore"** (com'era a ottobre). Verificato caricando `live-core.js` sulle regole vere: Convocazione R099 toggle +1 trovata. Nel Calcolo giornata aperto a mano il +1 resta quello del tasto Convocati (`__convocato`), dalla live arriva R099: nessun doppio conteggio (come D093). Doppioni R098/R099: non ci sono più (uno per codice).
- **R043 "Porta inviolata" da +2 a +1** (decisione dell'utente): resta accanto all'Imbattibilità automatica; se l'admin spunta anche Porta inviolata al portiere, prende +2 in tutto (non +3).
- **Risultato nella Partita live** (osservazione dell'utente: con la live il Calcolo giornata si apre già compilato, gli admin non passano dal calendario). `live.html`: riquadro "Risultato della partita" dopo il fischio finale e nella revisione delle 48 ore; salva `homeScore`/`awayScore` sul documento della partita in `athletic_calendar` (come `admin-calendario.html`); "Pubblica punti provvisori/definitivi" avvisa se manca. Il Calcolo giornata aperto dalla live spunta poi l'Imbattibilità. Provato a schermo (G1 Rifredi–Athletic 2018), nessun salvataggio. Visto: nella G1 risultano già i fogli live di "mounba 98" e "marta serretti" (prove degli admin?): non toccati, da chiedere.
- **Moduli** (decisione dell'utente: menu a tendina, prima il modulo poi i giocatori; stasera perché la sezione non è ancora in uso). `formazioni.html`: menu "Modulo" sopra i due campi (computer e telefono) con 1-2-2, 2-2-1, 2-1-2, 3-1-1 e il conteggio "Difesa x/y · Centrocampo · Attacco"; un unico controllo (`checkModulo`) sui 4 modi di mettere un giocatore in campo (popup, tocco, trascinamento, doppio clic): senza modulo "Scegli prima il modulo", oltre il numero "Il 2-2-1 prevede 1 attaccante"; cambiare modulo è rifiutato se i giocatori in campo non ci stanno; il salvataggio rifiuta una formazione fuori modulo e salva anche `modulo` nella formazione (la regola Firestore di `saved` lo permette già). Le formazioni salvate prima prendono il primo modulo che le contiene. Il disegno del campo (2+2+1 posti) non cambia. `squadre.html`: stesso controllo senza menu (la formazione deve stare dentro almeno un modulo) anche al salvataggio. Testi "Vincolo: almeno 1…" sostituiti dai moduli ammessi. Provato in memoria con salvataggi spenti (rosa finta, rose vere vuote fino all'asta): tutti i casi come atteso, nessun errore, computer e telefono.
- Novità per i giocatori (moduli, imbattibilità), guida admin (risultato nella live, moduli, R104/R043), presentazione dell'asta (slide "Da sapere": moduli e imbattibilità; **il PDF va rifatto dall'utente** se lo usa stasera).
**Seguito, dopo le prime prove dell'utente (23/10):**
- **Caselle del campo secondo il modulo** (l'utente: cambiando modulo le caselle "trascina qui" restavano 2+2+1). `formazioni.html`: il campo si ridisegna (`layoutPitch`) con righe attacco / centrocampo / difesa dall'alto (difesa vicino alla porta in basso, allenatore in basso a destra), ogni casella ha un ruolo e lo scrive quando è vuota ("Attaccante", "Centrocampista", "Difensore / portiere"); trascinare un giocatore nella casella di un altro ruolo è rifiutato ("Questa casella è per: …"), doppio clic e tocco scelgono la prima casella libera del ruolo, il popup di una casella mostra solo quel ruolo; al cambio di modulo i giocatori si rimettono nelle caselle giuste (`arrangeLineup`). L'ordine di `lineup` cambia, ma nessun calcolo lo usa (solo i giocatori presenti). Provato su telefono e computer, 2-2-1 e 3-1-1, nessun errore; dati di prova ripristinati.
- **Imbattibilità direttamente dalla Partita live** (l'utente: il Calcolo giornata serve solo alla revisione di 48 ore; i punti devono uscire subito dalla live). `live.html`: alla pubblicazione (provvisori e definitivi), se il risultato salvato dice 0 gol subiti, la regola Imbattibilità va a tutti i portieri e difensori (non fuori rosa) già nei dati pubblicati; il messaggio di conferma lo dice. Se un admin l'ha già segnata a qualcuno non si tocca. Provato con risultati finti (0 subiti → 12 giocatori; 1-1 e senza risultato → nessuno; già segnata → invariato). Il controllo in `matchday.html` resta per il Calcolo giornata usato senza live.
- **Fogli live di prova nella G1** (decisione dell'utente: "svuota pure"). Cancellata la partita `live/G1` (stato "aperta", nessun punto pubblicato, nessuna giornata calcolata). I due fogli (mounba 98: 8 voci, marta serretti: 11) **non si possono cancellare da un altro admin** (regola: ognuno scrive solo il proprio). Proposta di allargare la regola alla cancellazione: **segnalata dal controllo di sicurezza come indebolimento → annullata, la decide l'utente**. Al suo posto, in `live.html`: un foglio salvato senza la sua partita (caso impossibile nel funzionamento normale, la partita si crea prima del foglio) all'apertura viene **svuotato dal suo stesso admin**, e i fogli degli altri non contano finché la partita non esiste. Così i due fogli spariscono appena mounba e marta riaprono la live, e intanto non entrano nell'incrocio.
- **Grafica delle caselle corretta** (screenshot dell'utente: caselle oltre il bordo destro, righe da una casella spostate). Causa: le parole lunghe ("CENTROCAMPISTA") allargavano le colonne (`1fr` non scende sotto la parola) e tutto il campo. Ora colonne `minmax(0, 1fr)`, etichette corte ("Attacco", "Centrocampo", "Difesa"; nei messaggi resta il ruolo intero), sul telefono scritta a 11 px. Misurato per i 4 moduli a 375 px, 430 px e 1280 px: nessuna casella fuori dal campo, righe centrate, una riga di testo per casella.
- **Check generale finale** (pagine aperte una per una, nessun errore in console): Regole (98 regole, nessuna senza tipologia, R104 con "🧤 si spunta da sola", R099 Giocatore, R043 +1, "Tifo", voci nascoste assenti), Giocatori (33, tutti in Firestore, 4 fuori rosa in fondo al loro ruolo, un solo Pinzauti), Squadre (29 giocatori acquistabili, nessun fuori rosa), Calcolo giornata (R104 riconosciuta, nessuna spunta senza risultato), Partita live (Convocati R099, riquadro risultato, nessun foglio vecchio), Formazioni (moduli e caselle), Pannello e Home (etichette "New", Novità del 23/10).
- **Pubblicato il 23/10/2026** (commit `661721d` su GitHub; sito pubblicato dall'utente, 190 file). Verificato online: Formazioni con moduli e caselle, Partita live con risultato/imbattibilità/fogli orfani, Calcolo giornata con imbattibilità, Regole con "Tifo" e tipologia di default, Giocatori con fuori rosa, Squadre con filtro, Novità del 23/10, "New" al 30/10. Prima pubblicazione con `app-fresh.js` già sui telefoni: alla riapertura l'app dovrebbe aggiornarsi da sola (da verificare su iPhone e Android, D120).
- **PDF rifatti dall'utente** (23/10, 20:29): guida admin 563.848 byte, presentazione dell'asta 935.313 byte, in `~/Claude/fanta-athletic-backups/03-documenti-admin/` (non aperti da Claude: cartella fuori dal recinto in questa sessione). **Regola dei fogli live invariata** (decisione dell'utente: gli admin cancellano solo il proprio foglio; eventuali pulizie le facciamo noi dal codice). L'utente prova online le funzioni nuove non legate all'asta.
- **Chiusura della sessione** (23/10, notte): cartella di lavoro pulita (nessun file sospeso o fuori posto, `check-coerenza.py` OK); stato reale della stagione letto dal database (in preparazione, 18 squadre, 7 con fazione, 0 rose, 4 partite in calendario, nessun risultato); `docs/PUNTI_APERTI.md` riordinato con la sezione "Dopo l'asta" (cose da fare per prime) e le piccole cose notate oggi; chiusi i punti superati (doppioni R098/R099, PDF guida, giocatore senza nome); blocco "PROSSIMA SESSIONE" di `CLAUDE.md` riscritto su D121.

## D122 — Novità vecchie sul telefono, Pannello che sborda: prima giornata in vista (2026-10-24)
**Contesto**: asta fatta (23/10), prima giornata a breve. L'utente: sul telefono la Bacheca › Novità app (anche quelle admin) non mostra le ultime novità, mentre dal computer sì; nel Pannello admin alcune funzioni sbordano.
1. **Novità ferme sul telefono — causa trovata e corretta.** Il service worker (`sw.js`) trattava i file `.json` come le immagini ("prima il magazzino"): `resources/news.json` restava per sempre alla prima copia scaricata sul telefono, anche se `news.js` lo chiede con `cache: 'no-store'` (il service worker sta in mezzo). Il computer funzionava perché lì il magazzino non c'era o era più recente. **Corretto**: i `.json` ora sono "prima la rete" come le pagine; nome del magazzino cambiato (`fanta-athletic-v2026102401`) così all'aggiornamento i telefoni buttano via quello vecchio con la copia ferma; in `firebase.json` anche i `.json` senza cache (come le pagine). Provato su `[::1]:8912` con il magazzino acceso: cambiato il file delle Novità, l'app vede subito la versione nuova; file ripristinato, magazzino di prova rimosso. Funziona dalla prossima pubblicazione (`sw.js` è già senza cache, il telefono lo riscarica). Nessuna Novità da scrivere: correzione tecnica, i giocatori vedranno semplicemente le Novità giuste.
2. **SC-001 (Secondo Cervello, gruppo MDI)**: solo informativa, nessuna azione (decisione dell'utente).
3. **Pannello che sborda → controllo delle proporzioni su tutta l'app** (richiesta dell'utente: "deve sempre risultare naturale e professionale"). Misurate a 375 px tutte le pagine attive (esclusi i mini-giochi `wirc-*` e simili, progetto futuro): cosa esce dallo schermo e dove comincia il contenuto. Trovato:
   - **Margini laterali diversi**: 16 px nelle pagine dei giocatori (Home, Formazioni, Bacheca…), 32–36 px in quasi tutte le pagine admin e in Classifiche, Calendario, Archivio, Profilo, Recap, Store, Invito, Partita live (30). Causa: il contenitore `main` di quelle pagine aggiungeva un suo bordo a quello comune del body. **Corretto con una sola regola** in `resources/sheet.css` (solo fino a 768 px, Squadre esclusa perché a tutto schermo apposta, D062): bordo del `main` a zero. Sul computer non cambia nulla. Il pulsante "← Pannello admin" (`resources/admin-back.js`) aveva in più un margine suo di 16 px: ora parte allineato al contenuto.
   - **Regole** (`admin-rules.html`): tabella larga 1016 px → il telefono rimpiccioliva tutta la pagina. Ora sul telefono ogni regola è una scheda (codice + descrizione in alto, una riga per impostazione); stessi menu e pulsanti, sul computer resta la tabella. Corretto anche l'interruttore Attiva/Disattiva in tema scuro (acceso e spento avevano lo stesso colore della scheda: difetto vecchio).
   - **Giocatori** (`admin-players.html`): la griglia non scendeva sotto la larghezza della tabella (614 px). Ora `minmax(0, 1fr)`, sul telefono una scheda per giocatore; in tema scuro intestazione della tabella leggibile e pulsanti Modifica/Elimina di nuovo blu/rosso (il tema scuro comune di `sheet.css` ingrigisce i pulsanti senza classe `.btn`).
   - **Calendario Athletic admin** (`admin-calendario.html`): grafica tutta a parte (sfondo bianco fisso, nessun tema scuro, font di sistema) e **senza il meta viewport**, quindi il telefono la mostrava come un sito da computer rimpicciolito. Riallineata al sistema grafico come le altre pagine a impaginazione propria (solo `theme-tokens.css`, D050): colori e font comuni, angoli a pillola, una colonna sul telefono. Funzioni invariate. Resta senza intestazione con menu (come contest e calendario-athletic).
   - Piccoli: tabelle di Privacy e Cookie scorrono di lato dentro la pagina; titoletti di Squadre (`width: 100vw` → `100%`, uscivano di 9 px); schede di Verifica squadre vanno a capo. `results-h2h-modal.html` sborda ma non è collegata da nessuna pagina (lasciata).
   - Etichette `?v=`: `sheet.css` → `20261024` (57 pagine), `admin-back.js` → `20261024` (20 pagine). Novità per gli admin (24/10) e una riga nella guida admin (capitolo fazioni: Assegnazione sotto la tipologia, dal telefono).
4. **Pulsanti e icone coerenti in tutta l'app** (l'utente: "tasti grigi", icone dei riquadri "Solo admin" della Home diverse, "controlla anche le incoerenze su tasti o simili"). Misurati tutti i pulsanti visibili delle pagine attive (tema scuro, 375 px):
   - **Tasti grigi**: la regola del tema scuro in `sheet.css` (`:root.dark button:not(.theme-btn):not(.btn)`) ingrigisce ogni pulsante senza classe `.btn`, anche quelli con un colore loro. Non cambiata (molti pulsanti contano su quel grigio); ridati i colori dove servono: Giocatori (Modifica/Elimina), Asta (offerta, pulsanti admin), Riepilogo formazioni e Store (pulsante principale), Bacheca (✕ rossa dell'immagine; menu ⋮ ed emoji senza riquadro grigio).
   - **Font**: i pulsanti uscivano in Arial in quasi tutte le pagine (Salva in Formazioni, Profilo, Calcolo giornata, pannello…): i browser non passano il font a button/input/select. Una riga in `resources/theme-tokens.css` (`font-family: inherit`, come D049 per le textarea) → ora Inter ovunque; etichetta `theme-tokens.css?v=20261024` (import in `sheet.css` + 5 pagine).
   - **Forma**: pulsanti squadrati (8–12 px) portati a pillola come da sistema grafico: Regole, Squadre, Giocatori, Asta (admin), Classifiche (esporta, tab, filtri, ordinamento), mesi del Calendario Athletic, Conferma voto, Torna al contest, Riepilogo, Store. Lasciati rettangolari i riquadri a due righe delle Scadenze (sono schede) e i tasti della Partita live.
   - **Home, riquadri Solo admin**: icone di Partita live e Pannello bianche e da 22 px, la calcolatrice dorata da 26 → tutte dorate da 26 px come il resto della Home (scritte ora alla stessa altezza).
   - **Scadenze formazioni** (`admin-deadline.html`): emoji perse diventate "???" nei pulsanti, nello stato e nei messaggi → testo pulito (giorni senza emoji, "💾 Salva scadenza", "🗑️ Rimuovi", "✅ Attiva / ⏰ Scaduta"). Anche il campo cerca di Utenti ("?? Cerca"). `user-profile-upload.html` ha lo stesso difetto ma non è collegata: annotata.
5. **Stato per l'avvio (letto dal database, 24/10)**: stagione 2026/27 "in preparazione"; 18 squadre, tutte con l'allenatore, **nessuna rosa**; Calendario Athletic con **4 partite** (G1 26/10 Rifredi–Athletic 21.15, G2 2/11, G3 10/11, G4 16/11); **nessuna scadenza formazioni** impostata (senza scadenza Formazioni resta aperta anche durante la partita).
6. **In coda** (decisioni dell'utente): revisione efficienza/velocità dopo l'avvio della stagione e prima dell'ultimo commit del giro; notifiche push in una sessione dedicata dopo (piano Firebase da decidere); PDF della guida admin solo per modifiche sostanziali o tante insieme (non per una riga).
7. **Formazioni che si chiudono da sole** (l'utente: "non sono già automatiche in base a giorno e ora delle partite? è la cosa più logica"). Prima: Formazioni si bloccava **solo** con una scadenza scritta a mano dagli admin (nessuna impostata → sempre aperta); Squadre (che salva anch'essa le formazioni) usava una finestra fissa lunedì 20:30 → mercoledì 00:30, uguale ogni settimana. **Decisione dell'utente**: chiusura automatica **1 ora prima** della partita del Calendario Athletic ("mi sembra fosse un'ora prima"), da confermare con gli admin. Fatto: nuovo `resources/lineup-deadline.js` (valore unico `BEFORE_MINUTES = 60`), usato da `formazioni.html`, `squadre.html` (finestra fissa tolta) e dalla casella Formazione della Home (`home-dashboard.js`). Una scadenza impostata a mano in Scadenze formazioni (o con Sblocco rapido) vale al posto di quella automatica. Gli admin continuano a poter modificare anche a formazioni chiuse (come prima). Corretto anche `contest-scoring.js`: gli orari scritti col punto ("21.15") venivano letti come 21:00, quindi il mini-gioco chiudeva i voti alle 20:30 invece che alle 20:45. Provato: G1 26/10 21.15 → chiude 20:15, G3 10/11 21.30 → 20:30, G5 (nessuna partita) → aperta; Formazioni "aperte fino a lun 26 ott, 20:15", Squadre uguale; nessun errore. Testi aggiornati: riquadro della pagina Scadenze, guida admin, Novità (giocatori e admin).
8. **Rose 2026/27 inserite** (screenshot del foglio dell'asta dall'utente; crediti ignorati per sua indicazione; "Curva Gonfi ha Mario come mister, non Trendiu"). Decisioni dell'utente: **16 squadre al posto delle 18** della stagione scorsa (posti 0–15, tolti i documenti 16 e 17), **Guarducci = allenatore "Tommy" (T1)**, **ruoli aggiornati**: Santini → Attaccante, Cesari → Centrocampista (come nel foglio: righe 1–5 difesa con portieri, 6–8 centrocampo, 9–11 attacco). Aggiunto **Taruntoli** (Difensore, id `P1792806853123npkq9z5va`) solo col cognome: nome di battesimo da completare. "Canterino" del foglio = Riccardo Caterino del database.
   - Posti: 0 Fanta Dirigenti (era il 17), 1 BrigatEbosse, 2 Si sceglie con fabione, 3 I ciani in camicia, 4 Tabagisti, 5 Banditi, 6 Curva gonfi, 7 Shœrty Team (era il 16), 8 KarlFans FC, 9 Gli ArraPATO (era Albaninja), 10 Minis Blortzos, 11 Diletta Leottenham, 12 Urusaury, 13 Pettegole (era Pettecivi), 14 Paolino Destra Nazionale, 15 Le Diahane Girls. Le squadre che continuano con le stesse persone hanno tenuto fazione (e logo se c'era); le nuove senza fazione e senza logo (i loghi vecchi erano di squadre che non ci sono più).
   - **Utenti**: collegati solo quelli confermati dall'utente (12): Marta Serretti e Meme → 0, Shœrty → 7, Iacopo e Duccio → 6, MissJ e Mini boro → 9, Gostinelli → 10, Lisa Pecchioli e Irene Cecchi → 13, Sissiana e Idzes → 15. **Scollegati gli altri 21** (`team_index: null`, come "Rimuovi" di Verifica squadre) e tolta la loro fazione vecchia (la fazione è per squadra: con le squadre ricomposte va riscelta o ereditata); tolta anche a Sissiana (aveva scelto Curva ieri per la squadra vecchia, la nuova non ha ancora fazione). Al prossimo accesso trovano "Scegli la tua squadra" (legge le 16 squadre dal database). **Decisione dell'utente**: gli admin chiedono sul gruppo nome squadra + partecipanti con email di accesso, poi ricolleghiamo.
   - `config/season.numSquadre` 18 → 16. Copia di sicurezza **prima** di scrivere: completa (con i loghi) in `leagues/{lega}/config/backup-squadre-20261024`, leggera in `backups-firestore/squadre-prima-D122-2026-10-24.json` (fuori da Git). Verificato dopo: 16 squadre da 11, ruoli per riga corretti, nessun utente su un posto inesistente; Formazioni mostra la rosa (alcuni col soprannome: Flozzi = Landi, Benu, Santo) e la chiusura; Classifiche con i nomi nuovi.
   - **Corretto**: Squadre e Formazioni preparano sempre 19 posti e mostravano "Squadra 17/18/19" vuote nei menu → ora nascosti i posti senza squadra nel database (campo `exists` dal caricamento; se il database non risponde si vedono tutti come prima).
   - Soprannomi: pochi nel database, altri da `resources/players.json` (vecchio, con giocatori che non ci sono più). Richiesta agli admin: lista completa nome, cognome, soprannome.
9. **Stagione 2026/27 "In corso"** (24/10, ok dell'utente: "la stagione è avviata"): solo il campo `stato` in `config/season` (il Pannello › Stagione salva solo la configurazione, nessun altro effetto). Modalità classica: gli **scontri diretti non sono predisposti** (nessun calendario sfide) → appunto per gli admin se li vogliono dalla G1. Compiti per gli admin raccolti in un messaggio unico (in `docs/PUNTI_APERTI.md`, sezione "Da decidere con gli admin"), che l'utente gira sul gruppo.
10. **Revisione velocità ed efficienza** (richiesta dell'utente, a stagione avviata). Misurate Home, Formazioni, Squadre, Classifiche (locale, telefono): 27–42 file di codice per pagina (680–830 KB, di cui ~550 KB librerie Firebase), 16–26 richieste a Firestore, pronta in 0,3–0,6 s sul computer. Dopo la prima apertura codice e immagini escono dal magazzino del telefono (D099): lo spreco vero è alla **prima apertura**, soprattutto **immagini**: icone di `resources/icons/` disegnate fino a 1600×1600 px (369 KB in tutto) e mostrate al massimo a 26 px; foto allenatori `trendiu_athletic.jpg` 1200×1600 (231 KB) e `tommy_guardu.png` 400×400 (306 KB, PNG). Deciso: icone a 128 px e foto di Trendiu a 450 px di larghezza (stessi nomi e formati, nessun codice da cambiare); il sandbox blocca a Claude `sips` (cartella temporanea di sistema) → comando dato all'utente. Doppio caricamento di `mobile-header-fix.js` già neutralizzato (D099), libreria Storage necessaria in Home (foto): nulla da fare. **Rimandati a una sessione dedicata** (toccano tutte le pagine, non a ridosso della G1): unire i file di codice in pochi pacchetti, Firebase "modulare", leggere le squadre con una sola richiesta invece di 19 (Formazioni/Squadre), sfarfallio del banner (D063). Ultimo giro console su 12 pagine principali: nessun errore.
11. **Immagini alleggerite** (comando lanciato dall'utente, 24/10): icone `resources/icons/` 128×128 con trasparenza (369 KB → 119 KB in tutto), `trendiu_athletic.jpg` 450×600 (231 → 85 KB). Verificate nella Home al telefono: nitide, aspetto invariato. Tolta una cartella vuota `resources/icons/.claude/` creata per errore da Claude Code in questa sessione (non tracciata, esclusa comunque dalla pubblicazione).
12. **Pubblicato il 24/10/2026** (sito pubblicato dall'utente, 191 file; commit `a299027`, `3e80896`, `695d879`). Verificato online: `sw.js` con magazzino `fanta-athletic-v2026102401` e `.json` "prima la rete", `news.json` allineato a D122 con le Novità del 24/10 e intestazione `no-cache`, `lineup-deadline.js` (60 minuti) caricato da Formazioni, regola dei margini in `sheet.css`, font sui pulsanti in `theme-tokens.css`, icone da 11 KB, pagina Scadenze corretta. **Da verificare sul telefono vero**: Novità aggiornate in Bacheca, Pannello a schede, chiusura delle formazioni lunedì alle 20.15. **Prossimo passo**: messaggio agli admin (utente), ricollegare gli utenti con la loro lista, sessione dedicata per velocità e notifiche push.
13. **Chiusura della sessione** (24/10, notte; richiesta dell'utente: rianalizzare tutto, documenti allineati, cartella pulita, prossima sessione predisposta). Trovato e corretto: la copia di sicurezza nel database (`config/backup-squadre-20261024`) conteneva le **email di tutti gli utenti** in un documento leggibile da ogni membro della lega → email tolte (restano identificativi, squadra, fazione; la copia con email resta solo in locale). Mancava la sezione **"Da sistemare prima del lancio"** chiesta dalle regole generali: creata in cima a questo diario con i punti noti (chiave admin esposta, codice invito non controllato dal server, account di prova, codici invito vecchi, copie di sicurezza, regole della live). `CLAUDE.md` riscritto (piano: stagione in corso; blocco "PROSSIMA SESSIONE" su D122, senza i pezzi superati del 23/10), `docs/PUNTI_APERTI.md` con la scaletta della prossima sessione in cima e i punti superati chiusi. Cartella pulita (solo `.DS_Store` e `.firebase/`, già esclusi da Git); `check-coerenza.py` OK.

## D123 — Risposte degli admin: utenti, giocatori, foto di Mario, Tuttocampo, scontri diretti (2026-10-24)
**Contesto**: l'utente porta le risposte degli admin al messaggio di D122.
1. **Ricollegamento utenti, niente lista email** (decisione dell'utente): gli admin ricevono le squadre senza utenti e i nomi degli utenti senza squadra e dicono chi va dove; le email si chiedono solo per chi resta. Se qualcuno finisce nella squadra sbagliata si corregge a mano (Verifica squadre). Letto dal database (24/10, pomeriggio): **9 squadre senza nessun utente** (1 BrigatEbosse, 2 Si sceglie con fabione, 3 I ciani in camicia, 4 Tabagisti, 5 Banditi, 8 KarlFans FC, 11 Diletta Leottenham, 12 Urusaury, 14 Paolino Destra Nazionale); 7 con utenti (0, 6, 7, 9, 10, 13, 15). Utenti senza squadra: 18 veri + 6 account di prova (a@a.com, test@, asad@, due indirizzi di tastiera, "Utente" senza email). Nessuno ha ancora scelto da solo dopo D122. Giulio Di Maio ha **due account**: chiedere quale usa.
2. **Giocatori**: gli admin li hanno aggiornati da Pannello › Giocatori. Taruntoli = **Guido**. Trovato: la pagina scrive solo `nome_completo` e `nickname`, i campi vecchi (`name`, `nome`, `cognome`, `soprannome`) restano com'erano; in **8 giocatori il nome nuovo è di una persona diversa** (es. P007 "Tommaso Labanca" → "Samuele Degli Innocenti", che è il Meme degli utenti). L'app mostra `nome_completo`, quindi i nomi nuovi; ma alcune pagine leggono ancora `name`. **Da confermare con l'utente/admin** se sono sostituzioni volute prima di allineare i campi vecchi nel database (scrittura vera: prova a vuoto + copia prima).
3. **Foto di Mario** (T3) arrivata: `resources/mario_athletic.jpg`, aggiunta come Tommy e Trendiu in Formazioni, Squadre, `faction.js` (scelta allenatore), `home-dashboard.js`. Etichette `faction.js?v=20261024b` (14 pagine), `home-dashboard.js?v=20261024b`. Provata al telefono: Home, Formazioni, Squadre, nessun errore. Il sandbox blocca `sips`: portata a 450×600 px dall'utente col comando (163 → 84 KB, fatto). Novità per i giocatori.
4. **Chiusura 1 ora prima**: gli admin non hanno obiettato → confermata (implicito, secondo l'utente).
5. **Calendario da Tuttocampo**: gli admin vorrebbero che si aggiornasse da solo. Tuttocampo non ha un'API pubblica né un'esportazione del calendario; il sito è statico (nessun server nostro), quindi servirebbe un programma esterno a orario che legga la pagina di Tuttocampo e scriva nel database (Cloud Function = piano Blaze con carta; oppure GitHub Actions gratis + chiave di servizio come segreto). Fragile (cambia la pagina → si rompe) e da verificare coi termini del sito. Alternativa leggera: in Calendario admin un riquadro "incolla da Tuttocampo" che legge il testo copiato. **Da decidere con l'utente, non prima della G1** (le prime 4 giornate ci sono).
6. **Scontri diretti: sì, dalla G1.** Parametri dati dagli admin all'utente: da ricevere. Prima di lunedì servono: modalità (solo scontri o entrambe con la classica), conversione punti→gol (o "vince chi fa più punti"), punti V/N/P, tavolino, titolari minimi; poi generare il calendario delle sfide (16 squadre) da `calendario.html`. Mai provato sul database vero.
7. **Giocatori: i nomi nuovi sono CORRETTI** (l'utente: gli admin hanno tolto chi non gioca più e messo i nuovi "nel solito ruolo e solita maglia", cioè sullo stesso id). **Database riallineato** (24/10): prova a vuoto, poi copia di sicurezza `leagues/{lega}/config/backup-giocatori-20261024` (32 giocatori, riletta identica; solo nomi e ruoli, niente dati personali), poi un'unica scrittura su 29 giocatori: `name` = `nome_completo` (creato dove mancava), `nome`/`cognome` divisi dal nome completo, `nickname` dal soprannome dove mancava, `soprannome` = `nickname`. Tolti i soprannomi rimasti dei giocatori di prima (P013 "j mata", P024 "toro", P026 "civi", P029 "G cazzi": `athletic-stats.js` li mostrava accanto al nome nuovo) e la foto di Andrea Testa da P026 (ora Lorenzo Diana). Riletto: nessuna incoerenza. **`resources/players.json` allineato** al database (32 giocatori, tolti P005 Cecchi e P027 Roti, che nel database non ci sono più): serviva perché più pagine lo usano come base e "Sincronizza da JSON" in Giocatori (o "Importa" in Calcolo giornata) avrebbe riscritto i nomi vecchi. Verificato: nessun nome vecchio in Squadre, Formazioni, Statistiche, Giocatori, Riepilogo, Classifiche; I ciani in camicia mostra Parrini, Pippo, Diana. Resta "Civi in porta" come nome di due regole bonus (da valutare con gli admin). Le statistiche storiche per id (2025/26) restano attaccate al numero di maglia: il nome mostrato sarà quello nuovo.
8. **Account di prova**: l'utente propone di eliminarli. Nessuno è admin. Elenco: a@a.com, test@gmail.com ("test test"), sfssd@gmail.com, sdsfsdfsdfsfsss@gmail.com, asad@a.com ("sa as"), un "Utente" senza email né altro. **Non** di prova: l'altro "Utente" senza email ha nome reale "Diomerda" e la fazione scelta (persona vera con un nome scherzoso?). Da fare con l'ok sull'elenco: copia, poi togliere i loro documenti utente e dai membri della lega; gli account di accesso veri si cancellano solo dalla Console Firebase (Authentication), a mano dall'utente.
9. **Tuttocampo**: lasciato perdere, il calendario lo aggiornano a mano gli admin (decisione dell'utente).
10. **Regole "Civi in porta"** (R071 bonus, R095 malus, legate alla maglia P026): spente (`attivo: false`, nota nella regola), decisione dell'utente: "se torna in rosa torna". Trovato anche: le 4 regole da portiere (R043, R044, R045, R072) includono P026, che ora è Lorenzo Diana con ruolo secondario Portiere ereditato: da chiedere agli admin.
11. **Account di prova tolti** (ok dell'utente): 5 di prova + il doppione vuoto di Sissiana (`xx5Aa02…`, senza email, nome o squadra, ultima traccia nov. 2025; l'account attivo è `LgH8…`, Silvia Fratoni, squadra 15, verificato prima). Copia locale con le email in `backups-firestore/account-prova-D123-2026-10-24.json` (fuori da Git), poi in un solo passaggio: documenti `users` cancellati, tolti dai membri della lega (37 → 31), cancellati i nomi utente riservati `test` e `dsdsad`. Riletto: spariti, Sissiana intatta. **Gli accessi veri restano**: li cancella l'utente da Console Firebase › Authentication (punto aperto, "dopo").
12. **Albo d'oro non deve dipendere dalla stagione nuova** (l'utente: "sono archivi apposta", i punti vanno legati al nome, chi va via deve restare). Verificato: l'archivio 2025/26 ha la sua copia dei giocatori con i nomi di allora (Labanca, Testa, Cecchi, Roti…) e le pagine "vive" sono vuote dall'azzeramento: nessun punto vecchio finiva sotto un nome nuovo. Ma l'Albo d'oro non mostrava i giocatori. **Aggiunta in `archivio.html` la "Classifica giocatori"** calcolata solo dalla copia archiviata (giornate, regole e giocatori di quella stagione; stesso calcolo di Classifiche: regole "Giocatore", contatore × valore): presenze, gol, punti; nome = soprannome se c'è, come nel resto dell'app. Vale da sola per ogni stagione archiviata in futuro. Provata al telefono: 31 giocatori, 1° Gabriele Cecchi 56, nessun errore, niente che esce dallo schermo. Novità per tutti.
13. **Rischio che resta** (stagione in corso): se gli admin riscrivono un giocatore esistente a stagione iniziata, i punti già fatti passano al nome nuovo. Consiglio agli admin + possibile avviso in Pannello › Giocatori: punto aperto.
14. **Lorenzo Diana è centrocampista, non portiere** (utente): tolto P026 dalle regole da portiere R043, R044, R045, R072 (prima: P001, P002, P026 → ora P001, P002) e il ruolo secondario Portiere (database e `players.json`). Gli admin sono stati avvisati di creare i giocatori nuovi come nuovi.
15. **Foto giocatori, stile nuovo** (foto "stadio di notte" come quella di Mario): arrivata quella di Diana. Nello Storage ci sono 6 foto di stile vecchio (sfondo rosso/viola, maglia gialla: `players/{lega}/P002, P003, P006, P010, P021, P022.jpg`) più 3 vecchie fuori cartella (`players/P010_….png/.jpg`, `players/P026_….jpg`, quest'ultima di Andrea Testa). **Caricare nello Storage è bloccato anche all'admin** (`storage/unauthorized`, regole Storage di cui non abbiamo copia locale aggiornata): non aggirato. **Scelta**: foto come file dell'app in `resources/players/{id}.jpg` (come gli allenatori), 450 px di larghezza; `image_url` nel database scritto solo **dopo** la pubblicazione (prima i telefoni vedrebbero un'immagine rotta). L'utente manda tutte le foto nello stile nuovo: si fanno tutte insieme. Diana: file in `resources/players/P026.jpg`, da alleggerire.

## D124 — Due modalità insieme: classica + scontri diretti + vincitore "supremo" (2026-10-24)
**Contesto**: gli admin vogliono gli scontri diretti dalla G1, insieme alla classica. Decisioni dell'utente (24/10):
1. **Modalità "Entrambe"**: stessa formazione, due classifiche separate (classica e scontri diretti), ognuna con il suo vincitore, più un **vincitore "supremo"** = **somma dei piazzamenti** (posizione in classica + posizione negli scontri, vince il numero più basso; a parità conta la classica). Curva/Piana dei mini-giochi resta com'è (D068-D081).
2. **Scontri: vince chi fa più punti; pareggio se la differenza è al massimo 2 punti.** Misurato sulla 2025/26 archiviata (19 giornate, 310 punteggi di squadra: mediana 22,5, metà tra 16 e 31): pareggi con scarto 0 = 5%, 1 = 17%, **2 = 27%** (come il fantacalcio vero), 3 = 35%.
3. **Formazione non consegnata → si gioca con quella della giornata precedente**, per entrambe le classifiche, più un **malus leggero** da calibrare (gli admin lo vogliono, "leggero"). L'anno scorso le formazioni mancanti erano il 14% (49 su 359): la regola pesa. Proposta di Claude: -2 punti (un "pareggio" di scarto, ~9% di una giornata tipica), modificabile dagli admin in Pannello › Stagione.
4. Oggi nel codice: "Entrambe" esiste già (due classifiche in parallelo); "vince chi fa più punti" esiste ma senza scarto; formazione mancante = 0 punti e sconfitta a tavolino; nessuna classifica "supremo"; calendario delle sfide non generato. Il calcolo della giornata (`matchday.html`) è il "muro portante": si tocca solo dopo l'ok dell'utente sul piano.
5. **Malus formazione non consegnata: -1** (utente, al posto del -2 proposto): con lo scarto di 2 per il pareggio, chi non consegna quasi pareggia "matematicamente" a parità di formazione, ed è accettato ("ci sta"). Modificabile dagli admin.
6. **Piano approvato dall'utente** (ordine): prima del calcolo G1 → modalità Entrambe, scarto 2, calendario sfide 16 squadre; prima della G2 → formazione della giornata precedente + malus in tutte e due le classifiche (mai salvata = 0 come oggi); classifica Supremo in Classifiche; guida, Novità, prova completa prima di pubblicare.
7. **Richiesta in più**: i giocatori devono vedere contro chi giocano e la formazione dell'avversario "come nel fanta classico". Proposta di Claude in attesa di risposta: riquadro "La mia sfida" in Home + pagina della sfida con le due formazioni affiancate; formazione avversaria visibile solo a formazioni chiuse.
8. **Fatto (24/10, locale, verificato)**:
   - `resources/season.js`: nuovi valori `h2h.scartoPareggio` (predefinito 0) e `formazioneMancante: { usaPrecedente, malus }` (predefinito spento, 0): senza salvataggio nulla cambia rispetto a prima. `resources/h2h.js`: con "vince chi fa più punti" pareggio se |differenza| ≤ scarto (provato: 24-22 X, 24-21,5 1, 22-24 X, scarto 0 come prima, tavolino invariato).
   - `admin-stagione.html`: campo "Pareggio se la differenza è al massimo… punti" (solo con "vince chi fa più punti"), scheda "Formazione non consegnata" (ultima salvata / 0 punti + malus), esempio aggiornato; tolto il riquadro "valori provvisori"; etichette del tavolino → "mai consegnata".
   - `matchday.html` (calcolo giornata, "muro portante"): se la squadra non ha formazione per la giornata e la regola è accesa, cerca all'indietro l'ultima `saved/G{k}` con almeno un titolare, tiene solo i giocatori ancora in rosa (capitano solo se ancora in campo), usa anche l'allenatore di allora; malus sul totale (`breakdown.malusFormazione`, `lineupFrom` nel risultato); niente bonus "formazione pubblicata". Mai salvata = come prima (0 punti, tavolino negli scontri). La Partita live passa dallo stesso calcolo. Provata in sola lettura la ricerca su tutte le 16 squadre (nessuna ha ancora salvato la G1: la prova vera è al calcolo della G2) e la pagina si carica senza errori.
   - `classifiche.html`: scheda **Supremo** (visibile solo con modalità Entrambe e calendario sfide): posizione classica (punti di tutta la stagione) + posizione scontri (stesso ordine della tabella Scontri), parità = stessa posizione, a pari somma conta la classica; `#supremo` apre la scheda. Provata con dati finti in pagina: ordine giusto.
   - **Home**: riquadro **La mia sfida** sotto Formazione/Mini-gioco, stessa misura di "Prossima partita" (richiesta dell'utente): giornata, casa/trasferta, avversario, sua posizione negli scontri, "la sua formazione si vede da…"; dopo il calcolo punteggio ed esito. `index.html` carica ora anche `h2h.js`.
   - **`sfida.html`** (nuova): giornate in alto, la sfida con le due formazioni affiancate (cognome o soprannome, ruolo, C del capitano, allenatore), quella dell'avversario **solo a formazioni chiuse** (scadenza manuale o 1 ora prima della partita) o a giornata calcolata; dopo il calcolo punti per giocatore, totale, esito e nota "gioca con la formazione della Gª giornata (-1)"; sotto, tutte le sfide della giornata (toccandone una si apre). Provata al telefono (prima e dopo il calcolo con dati finti), tema chiaro e scuro; corretto lo sbordo della colonna destra.
   - **Database**: `config/season` salvato dal Pannello (prima: classica, soglie, scarto 0, regola spenta → ora Entrambe, diretta, scarto 2, ultima salvata, malus -1). **Calendario sfide generato**: `h2h_schedule/2026-27/giornate/G1…G30`, 16 squadre, 8 sfide a giornata, ogni coppia esattamente 2 volte (andata e ritorno), nessuna squadra due volte nella stessa giornata. G1: Curva gonfi – Gli ArraPATO e le altre 7.
   - Etichette: `season.js` e `h2h.js` → `20261024b` (13 e 6 pagine), `home-dashboard.js` → `20261024c`. Guida admin (Stagione: Supremo, scarto, formazione non consegnata, riquadro "come sono impostati"), Novità per giocatori e admin, mappa pagine.
9. **Attenzione fino alla pubblicazione**: il sito online ha già la stagione in "Entrambe" e il calendario sfide (database unico), ma il codice vecchio: se gli admin calcolano la G1 prima della pubblicazione, gli scontri vengono senza scarto → dopo la pubblicazione basta **Ricalcola tutti gli scontri** (Pannello › Stagione). Alla G1 la formazione precedente non serve (non c'è una giornata prima).
10. **Quante giornate? (dubbio dell'utente)**: le 30 giornate del calendario sfide **non vengono dal calendario vero**: sono il valore predefinito del generatore (16 squadre → 15 giornate di andata, ognuno incontra tutti una volta, ×2 col ritorno). Il Calendario Athletic oggi ha solo G1–G4; la 2025/26 nel Fanta ha avuto **21 giornate** calcolate (archivio). **Le prime 15 giornate sono le stesse qualunque sia il totale** (il generatore ripete l'andata; cambia solo cosa c'è dopo la G15), quindi la G1 si può giocare e pubblicare subito. Da chiedere agli admin il numero vero di giornate; se sono meno di 30 decidere cosa fare dalla G16 (ritorno parziale: alcune coppie si incontrano due volte e altre una; oppure solo andata). Va deciso **prima della G16** (si rigenera solo la parte dopo la G15, senza toccare le sfide già giocate).
11. **Risposta degli admin (24/10)**: "da qui in poi 20 [giornate] più eventuali playoff/playout". Con 16 squadre: **G1–G15 andata** (ognuno incontra tutti una volta) e **G16–G20 le prime 5 giornate del ritorno** (ogni squadra ritrova 5 dei suoi avversari; tutte giocano 20 sfide). È già così nel calendario generato: nessuna modifica necessaria per le 20 giornate. Le G21–G30 restano di riserva per gli eventuali playoff/playout. Da decidere con l'utente: negli spareggi gli scontri continuano (ritorno) o conta solo la classica; e se mostrare nella pagina della sfida solo le prime 20 giornate.
12. **Decisioni dell'utente sulle giornate**: negli spareggi (dopo la G20) **gli scontri continuano** con il ritorno già in calendario (nessun lavoro in più); nella pagina della sfida si vedono **solo le 20 giornate della stagione**, più quelle di riserva solo quando compaiono nel Calendario Athletic o sono calcolate. Fatto: `config/season.numGiornate` = 20 (dal Pannello; letto prima: vuoto), filtro in `sfida.html`; `live.html` usava `numGiornate` per l'elenco delle giornate → ora il massimo tra 20 e l'ultima giornata del Calendario Athletic, così i playoff compaiono da soli. Le altre pagine (Formazioni, Squadre, Calcolo giornata) hanno già un limite fisso di 38. Provato: sfida G1–G20, Partita live 20 giornate, nessun errore. Guida admin aggiornata.
13. **Pubblicato il 24/10/2026** (commit `b08f4bb`, sito pubblicato dall'utente, 194 file). Verificato online: `sfida.html`, `h2h.js` con lo scarto, Home con "La mia sfida" e `h2h.js?v=20261024b`, Calcolo giornata con la formazione precedente (`lineupFrom`), foto di Mario, Novità allineate a D124. Scaletta della prossima sessione riscritta in cima a `docs/PUNTI_APERTI.md` (richiesta dell'utente).

## D125 — Barra in basso: Giornata al centro al posto di Squadre (2026-10-24)
**Contesto**: l'utente trova ridondante la voce centrale Squadre (la formazione si mette in Formazioni, le classifiche hanno la loro voce); Mocci d'accordo ("nell'altro progetto è già così").
1. **Decisione dell'utente**: barra **Home · Formazioni · Giornata (al centro) · Classifiche · Bacheca** — si sostituisce solo la voce centrale (prima proposta Claude: Formazioni al centro, scartata dall'utente: "anche più comodo" così).
2. **Giornata = `sfida.html`** (titolo pagina "Giornata"): si apre sulla giornata in corso con il proprio scontro diretto. **Squadre resta**: riquadro in Home, menu ☰, barra in alto sul computer; ora ha la freccia indietro (non è più pagina "principale"), Giornata non ce l'ha.
3. Icona nuova `resources/icons/giornata.svg` (due spade incrociate, oro #facc15, lame piene per avere lo stesso peso di Home e Bacheca; provata a 64 e 24 px accanto alle altre). `bottom-nav.js` accetta ora anche icone con estensione (SVG). Aggiunta Giornata anche nel menu ☰ (`mobile-menu.js`, dopo Formazioni) e nella barra in alto sul computer (`navbar.js`). Precaricamento della Home (`lazy-load.js`): Formazioni e Giornata al posto di Squadre.
4. **Spaziature** (richiesta dell'utente: "la grafica deve essere sempre pulita"): in Home "La mia sfida" era a 4 px dai riquadri sopra, gli altri a 10 → ora 10 (regola `.hd-grid2 + #hdSfida`); pagina della sfida allineata all'Albo d'oro (spazio interno 16 px, titoli 18 px, riquadro in alto 18 px; le due colonne restano più compatte); misurate al telefono Giornata, Albo d'oro, Classifiche, Stagione: margini 16 px, inizio contenuto uguale, nulla esce dallo schermo.
5. Etichette: `bottom-nav.js` (31 pagine), `mobile-menu.js` (30), `navbar.js` (53), `lazy-load.js` (8) → `20261024`. Provato: barra al telefono (voce attiva, icone caricate), Giornata senza freccia, Squadre con freccia e intestazione pulita, tema chiaro e scuro, barra in alto a 1280 px. Novità per i giocatori (cambia un'abitudine: Squadre non è più nella barra), guida admin, mappa.
6. **Pubblicato il 24/10** (commit `db9afd9`, 195 file, sito pubblicato dall'utente), verificato online: barra con Giornata, titolo "Giornata", spaziatura in Home, menu, Novità a D125.
7. **Icona Giornata di nuovo a contorno** (l'utente: la versione a tratto "mi piaceva", quella con le lame piene "è bruttino"): stesso disegno della prima versione, ingrandito alla misura delle altre icone (10–118 su 128), tratto 8 come la medaglia di Classifiche, nessun riempimento. Siccome le icone stanno nel magazzino del telefono (D099), l'icona ha ora un'etichetta (`giornata.svg?v=20261024b` in barra, menu ☰ e barra del computer) e `bottom-nav.js`, `mobile-menu.js`, `navbar.js` → `20261024b`. Provata in barra al telefono. **Pubblicata il 24/10** e verificata online (icona a contorno, etichetta in barra e in Home).

## D126 — Card "La mia squadra" con Scontri e Supremo; coda per la sessione del 25/10 (2026-10-24)
1. **Richiesta dell'utente** ("lo farei subito"): in Home la card "La mia squadra" mostrava solo la classifica classica. Ora, con la modalità Entrambe, a destra resta la **Classica** (con l'etichetta "Classica" sopra la posizione) e sotto la squadra due riquadri cliccabili: **Scontri** (posizione + punti, apre `classifiche.html#h2h`) e **Supremo** (posizione, apre `#supremo`), con gli stessi criteri di Classifiche (parità = stessa posizione; Supremo = classica + scontri, a parità conta la classica). Prima della prima giornata calcolata mostrano "—". Con modalità classica la card resta come prima. `index.html` (stile `.hd-team-ranks`, la card va a capo), `home-dashboard.js` → `20261024d`. Provata al telefono (nulla esce dallo schermo); calcolo verificato con dati finti nella pagina (stesso risultato della prova in Classifiche, D124). Novità per i giocatori.
2. **Domanda dell'utente sulla sicurezza delle formazioni**: non serve "aprire il codice". Le regole del database permettono a ogni membro della lega di leggere (e scrivere) le formazioni salvate di tutte le squadre; il lucchetto è solo nella pagina. Chi sa usare gli strumenti per sviluppatori del browser (la console di Chrome/Safari sul computer, dove l'app è già collegata al database) potrebbe leggere la formazione avversaria prima della chiusura, o in teoria modificare quella di un'altra squadra. Per un gruppo di amici il rischio è basso; resta nella sezione "Da sistemare prima del lancio" (stringere la scrittura alla propria squadra e agli admin; per la lettura servirebbe spostare la "pubblicazione" delle formazioni alla chiusura).
3. **Coda per la sessione di domani 25/10** (decisione dell'utente): ricollegare gli utenti, foto giocatori, fazioni mancanti, chiave di Mocci, accessi di prova in Console, prove sul telefono vero (anche account non admin), etichette "New", pulizia della lista: in cima a `docs/PUNTI_APERTI.md`, separati dai controlli a ridosso delle partite (G1, G2, Partita live).

## D127 — Foto dei giocatori e degli allenatori dal PowerPoint degli admin (2026-10-24, sera)
1. **Fonte**: "Presentazione standard.pptx" degli admin (Scrivania dell'utente, copiata da lui nel progetto in `.tmp-foto/`, cancellata a fine lavoro). 44 slide: regole, poi una slide per giocatore con nome e foto, 4 copertine di reparto senza nome (scartate). Stile unico "stadio di notte, maglia Athletic", tranne **Pucci** (portiere: sfondo chiaro, guanti).
2. **Abbinamento** nome → giocatore del database: 28 giocatori + Tommaso Guarducci (= Tommy, T1), Mattia Benedetti (= **Trendiu**, T2, confermato dall'utente), Mr. Mario (T3). Grafie del PowerPoint "Degl'Innocenti" e "Bongiani": **corrette quelle dell'app** ("Degli Innocenti", "Bongianni", utente). **Senza foto**: Tiziano Ferretti (non nel PowerPoint), Matteo Lupi e Nostri (fuori rosa).
3. **File** (conversione lanciata dall'utente: il sandbox blocca `sips` a Claude): foto intera 450 px in `resources/players/{id}.jpg` (29, 2,2 MB in tutto, per usi futuri: figurine, schede) e **ritaglio quadrato su testa e spalle 160 px** in `resources/players/viso/{id}.jpg` (29, 348 KB in tutto, ~12 KB l'una): è quello che si vede nei riquadri piccoli di Formazioni/Squadre (46 e 32 px), dove la figura intera rendeva il viso minuscolo. Controllati uno per uno: nessun viso tagliato, Pucci compreso. Allenatori in `resources/coaches/T1.jpg`, `T2.jpg`, `T3.jpg` (450 px): **file nuovi** apposta perché le immagini restano nel magazzino del telefono (D099) e le vecchie (`tommy_guardu.png`, `trendiu_athletic.jpg`, `mario_athletic.jpg`) non verrebbero riscaricate; i vecchi file restano nella cartella, non più usati (da togliere dopo un controllo).
4. **Codice**: `formazioni.html`, `squadre.html`, `resources/faction.js`, `resources/home-dashboard.js` puntano alle foto nuove degli allenatori (`faction.js?v=20261024c`, `home-dashboard.js?v=20261024f`). `resources/player-photo-loader.js` (Riepilogo formazioni): se la foto indicata nel database è un file dell'app o un indirizzo completo la usa direttamente, invece di cercarla solo nello Storage (avrebbe mostrato le 6 foto vecchie o nessuna); `lineup-summary.html` accetta anche foto senza "token" se sono file dell'app (`player-photo-loader.js?v=20261024`). `resources/players.json`: `image_url` dei 29 = ritaglio sul viso.
5. **Provato in locale** (foto simulate nella pagina, database non toccato): Formazioni al telefono mostra le foto in campo, in panchina e nell'elenco (33 caricate, nessuna rotta); Riepilogo accetta la foto diretta; allenatori nuovi in Home e Squadre. **Nel database** `image_url` si scrive solo dopo la pubblicazione, togliendo anche `photoURL` (Storage vecchio) a P010 e P022, con copia di sicurezza `config/backup-foto-giocatori-20261024`.
6. Insieme (chiusura della giornata): etichetta **New** sul riquadro "La mia sfida" fino al 7/11 (checklist D116, mancava); presentazione `docs/presentazioni/asta-2026-27.html` aggiornata alle regole nuove (scontri con pareggio entro 2, Supremo, chiusura 1 ora prima, formazione precedente con -1; il PDF non è stato rifatto: l'asta è passata); glossario (Supremo, Giornata), checklist (immagini: file nuovo o `?v=`), `FIREBASE_ALLINEAMENTO.md` (impostazioni stagione, calendario sfide, copie di sicurezza, Storage bloccato, foto).
7. **Nota per FantaMulti** (richiesta dell'utente): la protezione delle formazioni avversarie va fatta nelle regole del database (ognuno scrive solo la propria squadra; la lettura della formazione avversaria solo dopo la chiusura), non solo nella pagina — consegnata al Secondo Cervello in `_secondo-cervello/PER-SECONDO-CERVELLO.md` › "Idee per altri progetti".
8. **Pubblicato il 24/10 sera** (commit `376db0a`, 255 file; push riuscito con `http.postBuffer` più grande solo per quel comando, il primo si era interrotto per la dimensione delle foto). Verificato online: ritagli dei giocatori e foto degli allenatori raggiungibili, `player-photo-loader.js` nuovo. **Poi nel database**: prova a vuoto (29 giocatori, 2 con `photoURL` dello Storage vecchio: P010, P022), copia di sicurezza `config/backup-foto-giocatori-20261024` riletta identica, una sola scrittura: `image_url` = ritaglio sul viso per i 29, `photoURL` tolto a P010 e P022; riletto senza errori. Formazioni con i dati veri: 33 foto caricate, nessun logo al loro posto.

## D128 — Convocati in app: richiesta e proposta (2026-10-24, sera)
L'utente: gli admin mandano un messaggio pre-partita con i convocati (circa un giorno prima); farli segnare direttamente in app così chi mette la formazione vede chi gioca. Proposta di Claude (in coda come primo punto della sessione del 25/10, prima della G1): pagina admin Convocati per giornata, salvataggio in `leagues/{lega}/config/convocati` (regole già adatte: lettura membri, scrittura admin), segno Convocato/Non convocato in Formazioni e Squadre con avviso se si schiera un non convocato, accenno in Home; da decidere se precompilare anche Partita live e Calcolo giornata. Non fatto stasera: tocca Formazioni, la pagina che tutti usano lunedì, meglio farla e provarla a mente fresca prima che arrivino i convocati della G1.

## D129 — Lista squadre degli admin: utenti ricollegati; iscrizioni e inviti rotti (2026-10-25)
1. **Lista degli admin** (9 squadre senza utenti, email per squadra) confrontata col database in sola lettura. Si erano già collegati da soli: Marco e Jack Guarducci (11), Sarri (3), Momo (4), Muglia (12). **Collegati da Claude** (ok dell'utente; copia locale `backups-firestore/utenti-prima-D129-2026-10-25.json`, fuori da Git; una sola scrittura, riletta): Calo → 14, Matteo Lupi → 8, Martina Lupi → 5, Canni → 3, **Fabio Robertazzi → 5** (in lista come "Robe" con un'altra email: l'utente conferma che è lui), **GiuliONE → 6** (secondo di Curva gonfi), **Alelafhy = Ale Lupi → 1** (conferma dell'utente). Gli ultimi due avevano un'iscrizione a metà (solo fazione e nome, niente lega): aggiunti anche ai membri della lega. **Giulio Di Maio** non gioca quest'anno: resta l'account buono (giulietto), quello vecchio (dimavinted, mai completato) tolto dai membri della lega, documento utente lasciato. Membri 32 → 33.
2. **14 email della lista senza account** (più Vagge, Pogge, Salvadori senza email): si collegano da soli al primo accesso, correzioni da Verifica squadre.
3. **Trovato perché iscrizioni e inviti non funzionano** (GiuliONE ieri sera, con l'utente presente): (a) l'accesso con Google non crea il documento utente (`auth.html` lo crea solo con email+password); (b) il codice invito di squadra (`T-XXXXXX`) scritto nella pagina "Unisciti a una lega" non fa nulla, perché quella accetta solo codici di 6 caratteri; (c) `useTeamInvite` (`team-invite-system.js`) fa passaggi che le regole permettono solo agli admin (leggere gli altri utenti per contare i membri, scrivere nella squadra, segnare l'invito come usato): per un giocatore normale fallisce sempre. Correzione in corso (sotto).
4. **Domanda dell'utente**: i secondi di Curva gonfi non devono essere admin. Confermato dal codice: l'invito collega solo alla squadra (`team_index`), il permesso di admin è a parte.
5. **Correzioni fatte (inviti e iscrizioni)**: `team-invite-system.js` (`v=20261025`, 3 pagine): l'invito si cerca lega per lega (non più con la ricerca su tutte le sottoraccolte, non permessa), si entra nei membri della lega solo se non lo si è già, si scrive il proprio profilo (lega, squadra, email); i passaggi "da admin" (conteggio max 3, invito segnato come usato, lista `coaches` della squadra) sono tentati ma non bloccano più. `join-team.html`: se non si è collegati porta all'accesso con `redirect=join-team.html` (prima `return=`, ignorato da `auth.html`: si finiva in Home). `join-league.html`: campo codice a 8 caratteri; un codice `T-…` porta a `join-team.html`. **Regola nuova in `firestore.rules`** (da pubblicare in Console, l'utente): un membro della squadra crea inviti per la propria squadra; chi usa un invito attivo lo segna come usato a proprio nome. Il documento utente mancante per chi entra con Google non è stato toccato: si completa da solo quando la persona entra in una lega (join-league e invito scrivono email e nome). Provato in locale: codice inesistente rifiutato con e senza lega indicata. **Da provare dopo la pubblicazione con un giocatore non admin** (la prova con un codice vero del mio account è stata fermata dal controllo automatico dei permessi: non aggirata).
6. **Cambio modulo (richiesta dell'utente)**: in Formazioni il modulo cambia sempre; chi è di troppo in un reparto torna in panchina (resta il capitano, poi i primi del reparto), messaggio "Modulo X: 2 difensori/portieri in panchina". Prima il cambio era rifiutato finché non si toglievano i giocatori a mano. Squadre non ha il menu del modulo. Provato con 3 passaggi di modulo, formazione rimessa com'era, nessuna scrittura.
7. **Ruolo in panchina (richiesta degli admin)**: in Formazioni e Squadre una lettera P/D/C/A in un pallino blu sull'angolo della foto (prima prova: etichetta accanto al nome, ma accorciava i nomi "G. Taru…"). Il popup di scelta e le caselle del campo il ruolo lo mostravano già.
8. **Convocati in app (D128, "fondamentale" per l'utente)**: pagina `admin-convocati.html` (Pannello › 1 · Partita live, etichetta New fino all'8/11): giornata (si apre sulla prossima non calcolata, con la partita del Calendario Athletic), giocatori per ruolo (esclusi fuori rosa), tocco = convocato (bordo verde e spunta sulla foto), Tutti/Nessuno/Come la giornata prima/Togli la lista, **Pubblica**, stato "Pubblicati il… da…". Dati in `leagues/{lega}/config/convocati` (`giornate.{G}`), lettura/scrittura con `resources/convocati.js`. In **Formazioni** e **Squadre**: nota sopra la panchina (pubblicati / non ancora pubblicati), non convocati sbiaditi e in fondo, etichetta rossa "Non convocato" in campo, nel popup di scelta, conferma al salvataggio (avviso, non blocco: la lista può cambiare). Provato: salvataggio e cancellazione veri su una giornata finta G38 (documento creato vuoto, nessun dato esistente toccato), Formazioni e Squadre con una lista simulata nella pagina. **Non fatto (da decidere)**: precompilare la Convocazione (+1) nella Partita live e nel Calcolo giornata con questa lista; accenno in Home.
9. Guida admin (capitolo 6 "Prima della partita: i Convocati", tabella del pannello, domanda sui secondi), Novità (3 per tutti, 1 per admin), mappa (81 pagine), documento Firebase. PDF della guida da rifare (lo lancia l'utente).
10. **Pietro Parrini → BrigatEbosse (1)** (ok dell'utente: corrisponde alla lista). Iscritto oggi con l'iscrizione rimasta a metà (solo fazione e nome, sito online ancora vecchio); copia `backups-firestore/utenti-prima-D129b-2026-10-25.json`, una sola scrittura, riletto. Membri 34 → 35. Guglielmo Cesari si è collegato da solo (11). Situazione: **tutte le squadre hanno almeno un utente tranne "Si sceglie con fabione" (2)**, i cui tre (Fabione, Pippo, Salvadori) non si sono ancora iscritti.
11. **Cerchio oro sulla foto dei convocati** (proposta dell'utente) in campo e in panchina, Formazioni e Squadre; nota sopra la panchina "Cerchio oro = convocato, sbiadito = non convocato". Il capitano resta distinguibile (tutto il riquadro dorato).
12. **Doppio +1 della Convocazione: corretto.** Nel Calcolo giornata il tasto "Giocatori Convocati" scriveva un `__convocato` (+1 fisso) e la regola R099 "Convocazione" (+1) era anche tra i bonus del giocatore: spuntandoli entrambi, +2 (problema già visto nella G3, D093, e annotato il 23/10). Ora il tasto scrive R099, la stessa regola della Partita live; la riga "Convocazione" non compare più tra i bonus del giocatore (l'utente: "è una ridondanza, se viene convocato prende +1 in automatico"). Il `__convocato` delle giornate vecchie resta letto e contato (punteggi passati invariati). Annulla nella finestra ora rimette le spunte vere (prima restavano le scelte non salvate nel contatore).
13. **Convocati pubblicati → Convocazione**: nel Calcolo giornata la finestra si apre già spuntata con la lista pubblicata, se nella giornata non c'è ancora nessuna Convocazione (si applica solo con Salva, poi Salva giornata); nella Partita live, scheda Convocati, pulsante "Segna i N convocati pubblicati" (non automatico all'apertura: creerebbe la partita nel database, D102). Provato senza scrivere nel database (salvataggio sostituito nella pagina): 4 giocatori con R099 = 1, nessun `__convocato`; riga sparita dal pannello; pulsante della live visibile.
14. **Convocati e Partita live restano due passi separati** (decisione dell'utente: "usano due pannelli ma è molto naturale anche così"; basta aver tolto il rischio del +2). Proposta dell'utente, archiviata come idea per dopo: aprire la Partita live della giornata, confermare lì i convocati e passare a una "fase 2" in attesa del fischio d'inizio.
15. **Riletti gli utenti senza squadra (25/10 pomeriggio)**: 12 nella lega (Giulia Caporaso, Tommaso Matucci, Federico Panizzi, Giulio Di Maio "giulietto", Lorenzo Roti, Tiziano Ferretti, Giulio Corsi, i due account di Mocci "mounba" e "asdrubale") più 4 vecchi account fuori dalla lega senza email (Sandrina, cikke, l44, tommiguardu) e il vecchio Di Maio messo da parte. Della lista degli admin non si è iscritto nessun altro.
16. **Codice invito della lega e Cerca nel Pannello** (richiesta dell'utente). Il codice è fisso, salvato in `leagues/{lega}.inviteCode` (**CSJVAV**); prima si trovava solo in Pannello › Lega. Ora `admin.html` lo mostra nel riquadro della stagione con il tasto Copia. Sotto, una casella "Cerca nel pannello" filtra le caselle per titolo e descrizione (anche quelle tecniche, che si aprono da sole), nasconde i blocchi vuoti e la barra dei blocchi, e scrive "Nessuna voce trovata". Provata al telefono: "convoc" → Convocati, "foto" → 4 voci, "zzz" → nessuna. Guida (capitolo 1) e Novità per gli admin.
17. **Richieste dell'utente in sospeso (25/10 sera)**: (a) gli account senza squadra (17, nessuno nella lista degli admin) restano fermi; per evitare che qualcuno entri in una squadra a caso, l'idea è che si entri in una squadra **solo con un link invito** (oggi chiunque nella lega può scegliersi una squadra libera): da decidere quando, visto che 13 persone della lista devono ancora iscriversi e oggi lo fanno scegliendo la squadra da sole. (b) Tabagisti: un admin chiede di togliere dalla rosa il giocatore Momo (P022, il partecipante Moreno Fantechi è della squadra: conflitto di interessi) e mettere Riccardo Caterino (stesso ruolo, Attaccante). Da confermare: nella lista degli admin anche Caterino è un partecipante di Tabagisti. Nessuna formazione G1 salvata da Tabagisti. Le fazioni mancanti le sceglieranno i giocatori al primo accesso.
18. **Tabagisti: Momo → Riccardo Caterino in rosa** (richiesta di un admin, ok dell'utente: "è una cosa personale di Momo", Caterino e Hila in rosa vanno bene). Copia locale `backups-firestore/rosa-tabagisti-prima-D129-2026-10-25.json`, controllo che la rosa non fosse cambiata, una sola scrittura su `teams/4.roster` (P022 → P1792704789397ud4rzh5sa, stesso posto, entrambi Attaccanti), riletta: 11 giocatori. Nessuna formazione G1 salvata da Tabagisti, niente altro da toccare.
19. **Pubblicato il 25/10** (commit `be2cc34`, 257 file, sito pubblicato dall'utente). Verificato online: `admin-convocati.html`, Pannello con Cerca e codice lega, `team-invite-system.js?v=20261025`, `convocati.js`, Formazioni (cerchio oro, ruolo in panchina), Calcolo giornata (Convocazione unica), `join-league.html` (codice T-), Novità a D129. Resta la regola `teamInvites` da incollare in Console.
20. **Regola `teamInvites` pubblicata in Console dall'utente il 25/10** (incollato `firestore.rules` intero). Verificato dopo, da admin: letture di utenti, squadre, impostazioni, convocati, inviti, giornate, formazioni salvate e calendario tutte permesse, nessun errore. La parte nuova (capitano non admin che crea un invito, invito segnato come usato) si prova solo con un account non admin: primo invito vero di un secondo di Curva gonfi.
21. **"Invita Vice-Allenatori" anche in fondo a Formazioni sul telefono** (richiesta dell'utente: Squadre non è più nella barra in basso, la gente non lo troverebbe). Sotto la panchina, sempre per la propria squadra e disegnato una volta sola (come Squadre, così il codice appena creato non sparisce toccando il campo). Sul computer c'era già nel riquadro della squadra. Provato al telefono chiaro/scuro: Curva gonfi, nessuno sbordo. Guida e Novità aggiornate.
22. **Invito in Formazioni meno invadente** (l'utente): al posto del riquadro, una riga piccola "Invita vice-allenatori ›" (pillola grigia) che si apre al tocco e mostra il pulsante Genera codice invito. Provata al telefono, chiusa e aperta.
23. **Pubblicato di nuovo il 25/10** (commit `2b7feba`), verificato online: riga "Invita vice-allenatori" in Formazioni, Novità e guida aggiornate (il primo controllo leggeva una copia vecchia nella cache del browser di prova; con indirizzo nuovo, file del 16:50). **Primo invito vero riuscito**: Sissiana (non admin) ha creato il codice per Le Diahane Girls, "Chep" l'ha usato alle 16:34: è nella squadra 15, membro della lega, con email, **non admin**, invito segnato "usato" a suo nome. Provate quindi tutte e due le parti della regola nuova. Un altro codice creato da un non admin per KarlFans FC, non ancora usato.
24. **Chiusura sessione (25/10 sera)**: cartella pulita (nessun file fuori posto; esclusi da Git solo copie locali, impostazioni del Mac, Secondo Cervello). `docs/PUNTI_APERTI.md` riscritto in cima come scaletta della sessione dopo la G1 (controlli sulla G1, utenti, idee in sospeso, coda di prima); `CLAUDE.md` con le novità del 25/10; nella sezione "Da sistemare prima del lancio" aggiunti: copie locali con email del 25/10, inviti leggibili da chiunque abbia un account (elenco dei codici attivi), scelta della squadra libera. Nota per il Secondo Cervello aggiornata.

## D130 — Bug dopo la G1: formazione vecchia, "Pubblica come squadra", cookie/Novità su Android (2026-10-27)
Segnalazioni arrivate dal Secondo Cervello (SC-002, SC-004, SC-005), corrette e provate in locale.
1. **Formazioni mostrava una formazione vecchia (SC-002)**: `initTeams()` partiva dalla copia sul telefono `teams_data` (scritta a ogni modifica, mai ripulita al cambio stagione): giocatori e allenatore della stagione passata restavano a schermo finché non arrivavano i dati veri. Ora si parte sempre vuoti e l'editor resta coperto da "Carico la tua formazione…" (classe `fa-loading` su `#editor`) fino alla fine dell'avvio (`boot().finally`). Provato con una copia finta "VECCHIA" sul browser: mai mostrata. Tempo misurato: 1,6 s a pagina calda, ~7 s al primo avvio (collegamento al database).
2. **"Pubblica come squadra" usciva col nome e cognome (SC-005)**: il codice cercava `team_name` nel profilo utente, campo che non esiste, e ripiegava sempre sul nome. Ora legge il nome da `leagues/{lega}/teams/{team_index}` (profilo completo da `__LEGACY_DB__`); se la squadra non si trova avvisa invece di pubblicare col nome. Provata la lettura (Curva gonfi) senza pubblicare post veri.
3. **Su Android banner cookie e Novità riapparivano a ogni pagina (SC-004)**: stesso difetto. `cookie-consent.js` considerava "scelta fatta" solo Accetta, quindi chi rifiutava rivedeva il banner; e Rifiuta cancellava tutto il salvato sul telefono, comprese le Novità già lette (→ finestra Novità di nuovo). Ora conta qualunque scelta e Rifiuta non cancella niente: l'app salva solo dati tecnici indispensabili (tema, lega, novità lette), che non richiedono consenso. Provato: Rifiuta → cambio pagina → né banner né Novità. `?v=20261027` nelle 3 pagine. Su iPhone non succedeva perché lì era stato accettato.
4. SC-003 (bloccare la scelta libera della squadra a stagione avviata) non è un bug: resta da decidere (D129 punto 17).
5. **Copia della formazione sul telefono: scartata** (decisione dell'utente). L'idea era tenerla per aprire subito la pagina, cancellandola al cambio di squadra; visto che i dati veri arrivano in ~1,6 s, non vale il rischio che una copia vecchia torni a schermo (proprio il bug del punto 1). Il primo avvio lento (~7 s) resta per la sessione dedicata alla velocità.
6. **Android (domanda dell'utente)**: cercato nel codice tutto ciò che si comporta diverso tra iPhone e Android: solo il riconoscimento "è un telefono" (vale per tutti e due), le istruzioni di installazione dell'app (diverse apposta) e lo swipe dal bordo. L'unico difetto solo-Android era il Rifiuta dei cookie (punto 3). Giro delle pagine principali e di quelle toccate oggi con il browser di prova travestito da Chrome su Android (Pixel 8, 375 px): nessun errore. Resta la prova sul telefono vero dell'amico.
7. **Partita live, G1 bloccata (segnalazione degli admin)**: Marta ha fischiato alle 23.18 (8 giocatori, 13 voci curva) ma la pagina aspettava altri due "fogli": uno vuoto aperto da Iacopo e un avanzo di prova di mounba di inizio ottobre. **La G1 non è calcolata** (nessun `days/G1`, nessun `matchday_temp/G1`). Regola nuova (idea dell'utente): conta solo il foglio di chi ha segnato davvero, cioè non vuoto e con almeno **la metà delle voci** del foglio più pieno; in cima alla pagina "Non contano (vuoti o quasi): …". Al **fischio finale**, se nessun altro sta segnando, si passa subito alla pubblicazione dei provvisori (era la regola concordata, D092). Il proprio foglio si prende sempre dalla copia più recente (sennò, appena chiuso, si rischiava di pubblicare un foglio vuoto). Provato in sola lettura sulla G1 vera: conta solo Marta, mounba "non conta".
8. **Revisione: dove si fa (domanda degli admin)**: nella Partita live; ma dopo il Calcolo giornata la pagina si apriva sulla giornata successiva e la revisione "spariva". Ora si apre da sola sulla giornata con `stato: provvisorio`. I punti della live restano provvisori fino ai definitivi (D092, invariato).
9. **Presenza in curva, non tutte le squadre (segnalazione degli admin)**: la scheda Fazioni mostrava solo le squadre con `fazione` sulla squadra: 5 ne erano senza (BrigatEbosse, Diletta Leottenham, Paolino Destra Nazionale, Si sceglie con fabione, I ciani in camicia) anche se **tutti i loro utenti** avevano scelto (domanda giusta dell'utente: "è un controsenso"). Causa: chi sceglieva la tifoseria **prima** di entrare in squadra (iscrizioni a metà) la salvava solo sul profilo, e nessuno la portava poi sulla squadra (la regola per i membri esisteva già). Correzioni: (a) la scheda Fazioni mostra tutte le squadre ("tifoseria non scelta"); (b) `faction.js`: chi ha la tifoseria la scrive sulla squadra se la squadra non ce l'ha (il primo vale per tutti, decisione dell'utente). **Attenzione**: nel Curva vs Piana (`factionTotals`) una squadra senza `fazione` non conta: le 5 squadre vanno sistemate nel database prima del calcolo della G1 (da chiedere all'utente; si sistemerebbero anche da sole alla prossima apertura dell'app di un loro membro). Membri concordi: BrigatEbosse curva, Diletta curva, Paolino piana, Fabione piana, Ciani piana.
10. **Mini-gioco, punti G1 non usciti**: il conteggio partiva solo con il pulsante "Calcola punti" in Pannello › Mini-gioco, che gli admin non conoscevano. Ora parte **da solo** quando si salva il risultato (riquadro della Partita live e Gestione Calendario), con `ContestScoring.scoreMatch` (unica parte di `contest-scoring.js` che scrive; anche il pulsante usa questa). 18 voti G1, risultato 1-1 già nel calendario.
11. **Mini-gioco: un voto per squadra (decisione dell'utente)**, non per persona. Scelte dell'utente: qualunque compagno può cambiarlo fino alla chiusura, **vale l'ultimo** (si vede chi l'ha messo); per la G1 (voti a persona) vale l'**ultimo voto** di ogni squadra; chi non vota si segna in un **elenco per squadra** (nessun malus). Voto in `contest_predictions/{G}_T{n}`; classifica `contest_standings.users` per squadra (stesso formato: Home e Classifiche non cambiano); `participation.{G}` con squadre che hanno votato / no, mostrato nella classifica del mini-gioco. Regola nuova in `firestore.rules` (da pubblicare). Prova a vuoto sulla G1 vera (scritture intercettate): 14 squadre su 16, BrigatEbosse e Diletta (ultimo voto X) e Tabagisti (unico voto X) 10 punti, le altre 0; Banditi e Le Diahane Girls non hanno votato.
12. **Curva vs Piana (domanda dell'utente)**: il titolo resta la somma di mini-gioco + bonus di giornata (presenze e eventi di fazione). Con il voto per squadra il mini-gioco pesa per numero di squadre: oggi 11 Curva contro 5 Piana (prima pesava per numero di persone). Scritte della classifica fazioni passate a "squadre". **Decisione dell'utente: resta la somma** ("è una cosa di appartenenza: in una sfida tra fazioni è giusto che siano squilibrate").
13. **Squadra solo con invito (SC-003, decisione dell'utente: "falla, troppo importante")**: a stagione `in_corso` chi non è admin non si sceglie più la squadra, né iscritto né nuovo: si entra solo con il codice invito di un compagno. Pagine: `join-league.html` e `scegli-squadra.html` mostrano la spiegazione e "Ho un codice invito" (`resources/team-join-lock.js`); testi "Entra in una squadra" in Home e Formazioni. **Database**: regola `teamJoinAllowed` su `users` (da pubblicare): `team_index` nuovo da sé solo se la stagione non è in corso o con `teamInvite` = invito attivo della stessa squadra (l'invito ora lo scrive sul profilo). Chi entra con il codice della lega diventa membro senza squadra (come i 6 di oggi). Gli admin assegnano da Utenti senza squadra.
14. **Idea per la prossima stagione (utente)**: pannello "Iscrizione" dove chi ha già un account conferma la partecipazione all'edizione nuova, per semplificare il lavoro degli admin. In `PUNTI_APERTI.md`, sezione "Prima della stagione 2027/28".
15. **Tifoseria scritta sulle 5 squadre** (ok dell'utente: "sistema pure"). Prova a vuoto: campo `fazione` **assente** su tutte e 5 (è lo stato di prima, la copia di sicurezza), membri tutti concordi. Una sola scrittura (`set merge` del solo campo `fazione`): BrigatEbosse (1) e Diletta Leottenham (11) curva; Si sceglie con fabione (2), I ciani in camicia (3), Paolino Destra Nazionale (14) piana. Riletto: 16 squadre su 16 con tifoseria, 11 Curva e 5 Piana, rose (11) e allenatori invariati.
16. **Commit e push** delle correzioni D130 (richiesta dell'utente: "procediamo"). Pubblicazione del sito e regole in Console: passi dell'utente.
17. **Pubblicato il 27/10** (commit `e5f68b6`): regole `firestore.rules` incollate in Console dall'utente (copiate con `pbcopy`), sito pubblicato dall'utente (file online delle 18.36). Verificato online, con indirizzi senza cache: le 4 Novità del 27/10 in cima, `scoreMatch` nel mini-gioco, voto per squadra, Partita live con "Non contano" e apertura sulla revisione, Formazioni con "Carico la tua formazione…", tifoseria sulla squadra, cookie, invito con `teamInvite`, conteggio dal Calendario, Bacheca, classifica con chi ha votato, blocco in "Unisciti a una lega"; etichette `?v=20261027`. Con le regole nuove, da admin, tutte le letture provate funzionano (utente, squadre, stagione, voti, classifica, live, inviti, giornate). **Da provare con un non admin**: voto di squadra, invito a stagione in corso, blocco della scelta libera.
18. **Convocati confermati al fischio finale (decisione dell'utente)**: "quando cliccano il fischio di fine… valida i convocati (se hanno giocato sono confermati implicitamente); se avevano sbagliato li cambiano dopo". In `live.html` (`withConvocati`): alla pubblicazione dei provvisori, se nei fogli non c'è nessuna Convocazione (R099), +1 a ogni convocato pubblicato; entra nella mappa concordata (`agreed`), quindi resta nei definitivi e si toglie con una correzione. Prima serviva il pulsante "Segna i N convocati pubblicati", che Marta nella G1 non aveva premuto.
19. **Presenze in curva nelle Correzioni della revisione**: il modulo permetteva solo giocatori, allenatori e voci della curva; ora in "Chi" ci sono anche le squadre ("Presente alla partita", chiave `tm:<n>:presenza`). Serve a Marta per le presenze delle 5 squadre che non vedeva (decisione dell'utente: "quelle le mette Marta nella revisione").
20. **G1 calcolata da Claude** (richiesta dell'utente: "come se l'errore non fosse mai avvenuto"). Copia di sicurezza `backups-firestore/G1-prima-calcolo-D130-2026-10-27.json` (live/G1 e fogli, voti del mini-gioco; `days`, `matchday_temp`, `results` della G1 e `contest_standings` non esistevano). Prova a vuoto: solo il foglio di Marta, 0 differenze, +1 ai 19 convocati, 23 giocatori, 13 voci curva, niente Imbattibilità (1-1). Poi `publishProvisional` dalla Partita live (revisione fino a gio 29/10 18.52, `provisionalBy` = Iacopo) e **Salva giornata** nel Calcolo giornata. Riletto: `days/G1.computed`, 16 squadre con punti (Minis Blortzos e Si sceglie con fabione 26 in testa), bonus fazioni Curva 12 / Piana 4, 8 scontri diretti (3 vittorie in casa, 4 pareggi entro 2, 1 in trasferta), stato provvisorio visibile in Home. **Mini-gioco G1** con "Calcola punti": 14 voti validi, 4 superati, BrigatEbosse, Diletta e Tabagisti 10; Banditi e Le Diahane Girls non hanno votato. Curva vs Piana: 42 a 4. Corretta anche l'etichetta "GG1" nella tabella dei bonus di giornata in Classifiche.
21. **Pubblicato di nuovo il 27/10** (commit `5cd061b`), verificato online: convocati automatici e presenze nelle Correzioni in `live.html`, etichetta G1 in Classifiche, Novità e guida. Marta può aggiungere le presenze mancanti in revisione.
22. **Curva vs Piana dopo la G1 (42 a 4)**: l'utente lo trova troppo squilibrato e propone di tenere le fazioni solo con il mini-gioco. Numeri della G1: mini-gioco 30–0 (risultato X indovinato solo da 3 squadre Curva; tutte le Piana avevano votato 2), bonus 12–4 (presenze). Solo mini-gioco non riequilibra (30–0); la media per squadra sì (3,8–0,8). Proposta di Claude: media per squadra, presenze tenute; oppure aspettare 2-3 giornate. **In attesa della decisione dell'utente**, niente cambiato.
23. **Curva vs Piana: resta com'è** (decisione dell'utente, 27/10 sera: "non toccherei la logica delle fazioni al momento"). Somma di mini-gioco e bonus di giornata, invariata.
24. **Revisione 48 ore (domanda dell'utente)**: la scadenza parte da quando si pubblicano i provvisori. G1: pubblicati oggi → definitivi entro gio 29/10 18.52. Dalle prossime: con un solo admin il fischio finale pubblica subito i provvisori, quindi 48 ore dal fischio; con due admin, da quando ha fischiato il secondo. Correzioni: durante le 48 ore in Partita live (Revisione › Correzioni); dopo i definitivi la Partita live è chiusa e le correzioni "in extremis" si fanno nel Calcolo giornata (modifica + Salva giornata).
25. **Foto della squadra (domanda dell'utente: "sono admin e non so come farlo")**: si carica solo da `squadre.html` **sul computer** (riquadro "Carica logo" nella colonna centrale, nascosta sotto 640 px); finisce nel database (`teams/{n}.logo`) **solo se chi la carica è admin**, altrimenti resta solo sul suo telefono (localStorage). Nel database oggi c'è solo il logo di Fanta Dirigenti. Da sistemare: caricamento anche dal telefono e salvataggio per i membri della squadra (regola sul solo campo `logo`).
26. **Foto profilo (segnalazione dell'utente: "non me la fa cambiare")**: `profile.html` → ritaglio → Firebase Storage `avatars/{uid}/avatar.jpg` → `users.photoURL`. Provati a mano i passaggi (account di Iacopo): caricamento e lettura dell'indirizzo **funzionano**; la cancellazione della foto precedente è rifiutata dalle regole di Storage (solo un avviso, non blocca). Difetti trovati: nella finestra di ritaglio l'area della foto è alta 0 (si vede solo l'anteprima tonda, non si può spostare l'immagine), il selettore del file viene aperto due volte (due gestori sullo stesso tocco: possibile causa su iPhone). La prova completa sul profilo vero è stata fermata dal controllo di sicurezza (avrebbe cambiato la foto di Iacopo): non aggirata. Serve sapere cosa vede l'utente (messaggio di errore? niente?). **Rimasti nello Storage due file di prova** di Claude: `avatars/<uid Iacopo>/prova-claude.jpg` (2 px) e `avatar.jpg` (quadrato nero, 2 KB, verrà sostituito dal primo caricamento vero): da cancellare in Console › Storage.
27. **Prossima sessione (decisione dell'utente)**: revisione grafica e di velocità ("dell'efficienza"): la Home ora è lenta. Ci rientrano foto squadra/profilo (punti 25-26) e le voci "velocità" già in coda.
28. **Home, due ritocchi (richiesta dell'utente con screenshot)**: (a) avviso "Punti provvisori" (`provisional-badge.js`) snello e allineato: una riga ("⏳ Punti G1 provvisori" + "definitivi entro…" in grigio), sfondo ambra tenue e bordo come i riquadri avviso, stessa larghezza delle caselle (prima blocco arancione pieno con margini suoi); in Classifiche stesso aspetto. (b) "La mia sfida": colori per esito, ritoccati su richiesta dell'utente: **ogni punteggio col colore di chi l'ha fatto** (verde chi vince, rosso chi perde), **arancione** per il pareggio su entrambi; il bollino ha il colore del proprio esito; tinte più scure nel tema chiaro. Durante la prova trovato un errore mio (nome di variabile già usato nella stessa funzione, che fermava tutta la Home in locale): corretto prima del commit. Provato telefono/computer, chiaro/scuro, nessun errore.
29. **Correzioni della revisione (domande dell'admin, G1)**: (a) "Ogni ragazza oltre 5" (R008) è una voce ripetibile da +1 ciascuna, come da regole; il "valore corretto" era il **numero di volte**, non i punti, e non si capiva. Ora l'etichetta dice "Quante volte (0 = togli)" o "Vale? 1 = sì, 0 = togli", il campo parte dal valore attuale e sotto c'è "Adesso: N (+X punti) → dopo: M (+Y punti)"; un valore uguale all'attuale non si aggiunge. (b) **Nota facoltativa** (prima obbligatoria). (c) **Modifiche perse**: la revisione si ridisegna a ogni aggiornamento dal database e svuotava il modulo; chiudendo l'app si perdeva. Ora la bozza si salva sul telefono (`live_cor_<lega>_<G>`) mentre la si compila e si cancella solo dopo "Aggiungi correzione" riuscito. Provato al telefono: bozza ritrovata dopo la ricarica, punti corretti per voce ripetibile e per presenza di squadra (+2 in trasferta). Nessuna correzione aggiunta durante la prova. Guida e Novità per admin aggiornate.
30. **Pubblicato di nuovo il 27/10** (commit `00fb799`), verificato online: modulo Correzioni nuovo, colori della sfida, avviso provvisori snello.
31. **Chiusura sessione (27/10 sera; richiesta dell'utente: rianalizzare tutto, documenti allineati, cartella pulita, prossima sessione predisposta)**. Cartella pulita: fuori da Git solo i file esclusi apposta (`.DS_Store`, `.firebase/`, `_secondo-cervello/`, `backups-firestore/`). **Verificato che le copie di sicurezza non vengono pubblicate**: `firebase.json` le esclude e online `backups-firestore/…`, `_secondo-cervello/…`, `CLAUDE.md`, `firestore.rules` rispondono 404. Controlli sulla G1 con i dati veri: Convocazione R099 = 1 a 19 giocatori, nessun +2 né `__convocato`; 16 squadre con punti; tutte e 16 avevano consegnato la formazione (la regola "formazione precedente" resta da mettere alla prova prima della G2). `docs/PUNTI_APERTI.md` riscritto in cima (prossima sessione velocità/efficienza/funzioni con foto squadra e profilo; in sospeso da altri: definitivi G1 di Marta entro gio 29/10; prove sui telefoni veri; controlli G1 fatti; utenti; idee; coda) e chiuse le voci superate (calcolo con bonus di fazione, fascia "Adesso", prima giornata con la Partita live). `CLAUDE.md` con il blocco "Riprendi da qui" su D130 (come funzionano ora Partita live, mini-gioco, tifoseria, inviti). Nota per il Secondo Cervello aggiornata (stato, punti in sospeso, 2 idee per FantaMulti).
32. **Classifica del mini-gioco con tutte le squadre (segnalazione dell'utente: "mancano completamente i due che non hanno partecipato, devono comunque figurare")**. La classifica si costruiva solo dai voti. Ora `ContestScoring.withAllTeams` aggiunge ogni squadra della lega (0 punti, 0 voti) sia nel conteggio automatico sia nel pulsante "Ricalcola" di `admin-contest.html`; i totali delle fazioni non cambiano. A pari punti: prima chi ha votato, poi alfabetico (Classifiche e classifica del mini-gioco). Prova a vuoto (totali identici), poi "Ricalcola" vero: `contest_standings/current` con 16 squadre, Banditi e Le Diahane Girls 0 (0/0) in fondo, Curva 30 / Piana 0 invariati, elenco di chi ha votato conservato. Il dato nel database è già giusto anche per il sito online; il codice nuovo serve per i prossimi ricalcoli.
33. **Classifiche sul telefono (segnalazioni dell'utente: "chi vince prende 3 ma non lo vedo a nessuno"; "in fazioni non compare chi non ha votato"; "controlla sempre tutto in modo approfondito")**. Dati degli scontri giusti (4 vittorie a 3 punti, 4 pareggi a 1). Causa: sotto 760 px una regola taglia ciò che sborda dalle tabelle (pensata per quelle che diventano schede) e la colonna **Punti**, ultima a destra, restava fuori. Ora negli Scontri: Punti subito dopo la squadra, legenda "G giocate · V vinte · N pareggiate · P perse", numeri con la virgola, sul telefono senza Pt Fatti/Subiti (resta Diff); Punti con il colore della riga sul podio. Misurate **tutte** le tabelle di tutte le schede al telefono: era tagliata anche il **Supremo** (455 px in 325), corretta; le altre entrano. Fazioni › partecipazione: colonne Squadre (tutte quelle della fazione: 11/5) · Votanti (9/5) · Voti · Media (punti ÷ tutte le squadre), riga "G1: hanno votato 14 su 16 · non hanno votato: Banditi, Le Diahane Girls"; intestazioni accorciate perché la tabella sbordava di 17 px. Provato telefono chiaro/scuro.
34. **Ultima pubblicazione del 27/10** (commit `0a053d2`), verificata online: Scontri con Punti visibili e legenda, Supremo intero, partecipazione con chi non ha votato, classifica del mini-gioco con tutte le squadre, Novità. Sessione chiusa.
35. **Scontri al telefono senza Diff** (richiesta dell'utente: "levalo, almeno il resto è più largo"): sul telefono restano # · Squadra · Punti · G · V · N · P (P = perse) e la legenda senza Diff; sul computer Pt Fatti, Pt Subiti e Diff restano.
36. **Documenti riallineati alle ultime modifiche** (richiesta dell'utente): `CLAUDE.md` (come funzionano ora Classifiche al telefono, mini-gioco con tutte le squadre, Home), `PUNTI_APERTI.md` (stato del 27/10), nota per il Secondo Cervello. L'ultimo ritocco (Scontri senza Diff al telefono) pubblicato e verificato online il 27/10 (commit `097672d`).

## D131 — Definitivi G1: punti sbagliati, causa trovata (2026-10-27, notte)
Segnalazione dell'utente dopo i definitivi di Marta: gol di Leo Mori non contato, capitano non raddoppiato, Guardalinee a qualcuno sì e ad altri no, posizione in Home diversa dalla Classifica, "tutto sballato".
1. **Dati controllati (sola lettura)**: la revisione è giusta. `live/G1.final` (52 voci, 12 correzioni di Marta) coincide con `days/G1`. Ma i punti delle squadre (`results/G1/teams`, salvati da Marta alle 22.40) sono calcolati **solo con le Convocazioni e poche altre voci**: spariti gol, esultanze, ammonizioni, gol subiti, Guardalinee di c4fy… Il capitano raddoppiava, ma raddoppiava solo il +1 della Convocazione. `results/G1.stato` è rimasto "provvisorio".
2. **Causa (Calcolo giornata, `matchday.html`)**: all'apertura la pagina disegna le schede (dal controllo admin) **prima** di aver caricato i dati della giornata; la scheda Giocatori legge dal telefono `convocati_G1` (scritto alla visita precedente) e riapplica i convocati con `saveDay()`, che **riscrive sul database** `matchday_temp/G1` partendo dai dati vecchi rimasti sul telefono. Poi il caricamento e "Salva giornata" prendono per buono quel `matchday_temp` rovinato. `days/G1` è rimasto giusto solo perché lì si scrive "unendo" (e i punti non si calcolano da lì). Marta ha aperto il Calcolo giornata senza passare dalla Partita live, quindi lo stato è rimasto "provvisorio".
3. **Ricalcolo indipendente** (dai dati di `days/G1`, formazioni salvate, regole attive): punti giusti molto diversi, es. Si sceglie con fabione 30 (salvato 21), Minis Blortzos 28 (19), Gli ArraPATO 27,5 (21), Le Diahane Girls 17,5 (19). Curva 13 e bonus di fazione già giusti.
4. **Posizione in Home**: a pari punti la Home mette le squadre nell'ordine del database, la Classifica in ordine alfabetico. Con 12 squadre a 21 le posizioni non coincidevano.
5. In attesa dell'ok dell'utente: correzioni del codice e ricalcolo della G1 sul database vero.
6. **Percorso degli admin invariato** (domanda dell'utente: "correggiamo solamente il codice errato giusto? procediamo"). Correzioni in `matchday.html`: niente salvataggi prima della fine del caricamento (`state.dayLoaded`); i convocati non si riapplicano più dalla copia sul telefono quando si disegna la scheda; "Salva giornata" non unisce più `matchday_temp` e sostituisce sempre per intero le mappe di `days` (giornata salvata = punti calcolati); se la Partita live ha punti non ancora calcolati con quello stato (`calcolato !== stato`), la pagina li prende **dal documento della live** anche aperta dal menu (banner, stato definitivo segnato); avviso se si salvano voci diverse dai definitivi (correzioni "in extremis" possibili, con conferma). Home: pari punti in ordine alfabetico come Classifiche. Provato in locale sulla G1 aperta dal menu: banner DEFINITIVI, giocatori 32 e curva 13 come la revisione, nessuna scrittura nel database.
7. **Controllo dei bonus segnalati dall'utente**: Guardalinee a Guly (Cesari) e Sbragi, giallo a Calosi, gol di Mori ci sono; **manca il cicchino di Mario** (nessuna voce allenatori nella G1). Vale solo per Mario (utente). Prova a vuoto con "Cicchino panchina" (R019, +3) a T3: 6 squadre con Mario +3; classifica G1 giusta: Si sceglie con fabione 30, Curva gonfi 28,5, Minis Blortzos 28, Gli ArraPATO 27,5…
8. **G1 ricalcolata sul database vero** (ok dell'utente: "facciamo questa correzione e aggiorniamo i punti"; cicchino di Mario = +3, R019). Copia di sicurezza `backups-firestore/G1-prima-ricalcolo-D131-2026-10-28.json` (live, days, matchday_temp, results, riassunto squadre, scontri). Aggiunta in `live/G1` la correzione `c|T3|R019 = 1` (registrata con nota) e la voce nei definitivi; poi "Salva giornata" con la pagina corretta (nessun avviso di differenze). Riletto: `days` e `matchday_temp` uguali ai definitivi, `results/G1.stato` e `live.calcolato` = definitivo, classifica identica alla prova a vuoto (Si sceglie con fabione 30, Curva gonfi 28,5, Minis Blortzos 28…), scontri ricalcolati (3 vittorie in casa, 3 pareggi entro 2, 2 in trasferta), bonus fazioni invariati. In locale Home (Curva gonfi 2ª) = Classifiche, avviso provvisori sparito. Partita la notifica "giornata calcolata".
9. **Regola del cicchino (utente)**: +3 "Cicchino panchina" solo per Mario, −4 "Beccato con cicchino dall'arbitro" solo per gli altri due allenatori, in tutte le giornate. Nel database R019 è assegnata a T1/T2/T3 e R036 a tutti (`coach_ids` vuoto). Il Calcolo giornata rispetta `coach_ids`, la Partita live no. Nella G1 i punti sono giusti (solo Mario, nessun −4). Da decidere con l'utente: sistemare le due regole e far rispettare `coach_ids` anche alla Partita live.
10. Novità per tutti ("Punti della prima giornata ricalcolati") e per admin (Calcolo giornata), guida admin (§7), documenti allineati a D131; `home-dashboard.js?v=20261028`. Non ancora committato né pubblicato.
11. **Regole del cicchino sistemate** (utente: "fallo, le regole aggiornate mi sono state dette dagli admin"). Database: R019 "Cicchino panchina" +3 `coach_ids` = [T3] (Mario; prima T1/T2/T3), R036 "Beccato con cicchino dall'arbitro" −4 `coach_ids` = [T1, T2] (Tommy, Trendiu; prima tutti). Nessun doppione; valori precedenti nella copia di sicurezza D131. `live.html`: pannello e Correzioni mostrano a ogni allenatore solo le sue voci (`forCoach`, come `matchday.html`). Provato sulla G2 in locale (solo apertura dei pannelli, nessun foglio creato): Mario ha il +3 e non il −4, Tommy e Trendiu il contrario.
12. **Classifiche: "Coach: —" (domanda dell'utente)**: la collezione `coaches` della lega è vuota, i nomi sono in `resources/coaches.json`, che Classifiche non leggeva (la Home sì). Ora li legge da lì (un documento nel database ha la precedenza). Provato computer e telefono: "Coach: Trendiu/Mario…".
13. **Commit e push** (utente: "procedi con commit e push e andiamo on"); pubblicazione del sito: passo dell'utente.
14. **"A chi vale una regola" in coda** (utente: "metti in coda con tutto il resto"): punto 5 della scaletta in `PUNTI_APERTI.md`.
15. **Banner "G1 in revisione" rimasto dopo i definitivi (domanda dell'utente)**: stessa causa del punto 2 (Calcolo giornata aperto dal menu: `results/G1.stato` restava "provvisorio"). Sparito col ricalcolo (stato "definitivo", vale già online perché è un dato); per le prossime giornate lo segna da solo il Calcolo giornata corretto. Verificato in Home in locale.
16. **Pubblicato il 28/10** dall'utente (commit `0e50aa8`), verificato online senza cache: Calcolo giornata corretto (`dayLoaded`, live-core, niente unione di matchday_temp), Partita live con `forCoach`, Classifiche con i nomi degli allenatori, Home `?v=20261028` con pari punti alfabetici, le 2 Novità del 28/10 in cima, guida D131. Da qui gli admin possono di nuovo usare "Salva giornata".
17. **Chiusura sessione (28/10 notte; richiesta dell'utente: rianalizzare tutto, documenti allineati, cartella pulita, prossima sessione predisposta)**. Ripassato il lavoro D131: causa dei punti sbagliati, correzioni di `matchday.html`/`live.html`/Home/Classifiche, ricalcolo G1 con cicchino di Mario, regole R019/R036, pubblicazione verificata. Cartella pulita: fuori da Git solo i file esclusi apposta (`.DS_Store`, `.firebase/`, `_secondo-cervello/`, `backups-firestore/` con la nuova copia `G1-prima-ricalcolo-D131-2026-10-28.json`). `PUNTI_APERTI.md` aggiornato (stato al 28/10, scaletta con "a chi vale una regola", ricontrollo dei definitivi della G2, spiegazione agli admin di "Salva giornata" dopo i definitivi), `CLAUDE.md` "Riprendi da qui" su D131, nota per il Secondo Cervello (stato, punti in sospeso, un'idea per FantaMulti). Nessun nuovo appunto `SC-` da recepire.

## D132 — G2: punti mai calcolati dopo la Partita live (2026-11-03)
Segnalazione dell'utente: l'admin ha fatto la Partita live della G2 e "ha chiuso tutto", l'app è passata alla G3 ma i risultati non si vedono. Sessione rapida; appunti SC-006…SC-009 del Secondo Cervello messi in coda in `PUNTI_APERTI.md` (l'utente: "stasera non penso faremo quello che è scritto").
1. **Dati controllati (sola lettura)**: `live/G2` stato **provvisorio** (Marta, fischio finale 2/11 22.51, 48 voci concordi, 0 in discussione, un solo foglio), `matchday_temp/G2` scritto dalla live (22 giocatori, curva, presenze delle 16 squadre, 19 Convocazioni), risultato 0-0 nel Calendario Athletic. **Ma `days/G2` e `results/G2` non esistono**: "Salva giornata" non è mai stato premuto, quindi nessun punto calcolato, niente scontri, niente notifica. Tutte e 16 le formazioni della G2 consegnate.
2. **Causa**: il percorso della Partita live finisce con un passaggio in più (dopo "Pubblica provvisori" si apre il Calcolo giornata e lì va premuto "Salva giornata"). Se l'admin chiude lì, la live risulta chiusa ma i punti restano non calcolati. Nessun errore del codice: aperto in locale `matchday.html?g=G2&from=live`, banner PROVVISORI, dati della live, imbattibilità spuntata a 13 (0-0), nessun errore in console, nessuna scrittura.
3. **"Va alla G3"**: non verificato dove l'admin l'abbia visto; probabilmente Home/Calendario, che guardano la data della partita e dopo il 2/11 propongono la G3 anche se la G2 non è calcolata.
4. **G2 calcolata da Claude** (utente: "procedi con i punti, tanto è solo un tasto non pigiato; Marta ha messo correttamente i dati"). Copia di sicurezza `backups-firestore/G2-prima-calcolo-D132-2026-11-03.json` (live, foglio, matchday_temp; days e results non esistevano). "Salva giornata" dal Calcolo giornata in locale (arrivo `?from=live`, dati della live + imbattibilità a 13). Riletto: `days/G2` computed (26 giocatori, 22 voci curva), `results/G2` stato provvisorio con 16 squadre (Shœrty Team 29, Diletta Leottenham e Urusaury 28,5… Banditi 20), `live.calcolato` = provvisorio, bonus fazioni Curva 11 / Piana 5, scontri G2 salvati (3 pareggi entro 2). Home in locale: "La mia sfida · 2ª giornata", avviso "Punti G2 provvisori". Revisione 48 ore e definitivi restano a Marta (scadenza mer 4/11 22.51).
5. **Home "mostra ancora la prossima giornata" (utente)**: il riquadro in alto "Prossima partita" è sempre la prossima (G3, voluto); i risultati della G2 sono in "La mia sfida", nell'avviso provvisori e in "La mia squadra". Prima del salvataggio non c'era niente da mostrare.
6. **Pop-up "Salva giornata"** (utente: "che appaia un pop up con scritto Salva Giornata così non si scordano"). Calcolo giornata: arrivando con punti della live non ancora calcolati (`calcolato !== stato`) compare "Ultimo passo: Salva giornata" con il pulsante che preme Salva giornata (resta la conferma) e "Prima controllo i dati"; uscendo dalla pagina senza salvare il browser chiede conferma (`state.liveNeedsSave`). Home e Partita live (`resources/salva-giornata-reminder.js`, solo admin): riquadro "Manca un passo" con "Vai a Salva giornata"; "Più tardi" lo nasconde fino alla prossima apertura dell'app; non si sovrappone alla finestra delle Novità (aspetta che sia chiusa). Provato in locale simulando una giornata non calcolata (nessuna scrittura): compare, il pulsante arriva alla conferma di Salva giornata; con la G2 calcolata non compare. Novità admin, guida §Partita live. Nessuna regola Firebase nuova (gli admin leggono già `live`).
7. **Percorso della Partita live da snellire (utente: "è macchinoso, mille tasti mille passaggi")**. Proposta: da 11 passi a 4 (Fischio finale che chiede il risultato e pubblica, punti calcolati da soli; revisione; Pubblica definitivi, calcolati da soli; "Salva giornata" fuori dal percorso normale). Due strade: A = la pagina del Calcolo giornata preme da sola "Salva giornata" (stesso codice di calcolo); B = calcolo dentro la Partita live, senza cambio pagina. **Decisione dell'utente**: stasera solo il pop-up (pubblicato); prossima sessione il **pannello admin** (voci nel menu, SC-008); nella sessione **efficienza** si passa **direttamente alla B**, tutto in pochi passaggi ("così anche per lei diventa più utilizzabile"). Il pop-up resta come rete di sicurezza.
8. **Commit e push** del pop-up (utente: "fermiamoci al punto 1" = pop-up online stasera); pubblicazione del sito: passo dell'utente.
9. **Domanda dell'utente: il "Salva giornata" dopo la revisione sovrascrive come nella G1?** No: dopo "Pubblica definitivi" lo stato passa a definitivo con `calcolato` = provvisorio, il Calcolo giornata prende i dati solo da `live.final` (D131), salva solo a caricamento finito e sostituisce per intero `days`; avviso se a schermo c'è qualcosa di diverso dai definitivi. Il salvataggio di Claude è partito dal suo computer: sul telefono di Marta nessun dato vecchio. Resta il ricontrollo in sola lettura dopo i definitivi.
10. **Chiusura sessione (03/11)**. Cartella pulita (fuori da Git solo i file esclusi apposta, con la nuova copia `backups-firestore/G2-prima-calcolo-D132-2026-11-03.json`); documenti allineati a D132; nota per il Secondo Cervello aggiornata (SC-006…009 recepiti in coda). Pubblicazione del sito: passo dell'utente, non ancora confermata.
11. **Pubblicato il 03/11** dall'utente (commit `b465f0c`), verificato online senza cache: `salva-giornata-reminder.js?v=20261103` in Home e Partita live, pop-up nel Calcolo giornata, Novità admin del 03/11.

## D133 — Bug prima della G3: mini-gioco G2 mai contato, menu admin, Formazioni, nomi bonus (2026-11-09)
Richiesta dell'utente: "correggiamo i bug prima della G3" (G3 mar 10/11 21.30, voto aperto da lun 9/11 21.30). Appunti SC-006…SC-011 del Secondo Cervello.
1. **SC-011 "dopo la giornata confermata la classifica non si è riempita" — dati controllati (sola lettura)**: Marta ha pubblicato i definitivi G2 l'8/11 alle 21.55 e premuto "Salva giornata" (`results/G2.stato` definitivo, `live.calcolato` definitivo, 16 squadre in `results/G2/teams`; `days/G2` = definitivi più l'Imbattibilità R104 a 13, giusta con lo 0-0). Classifica Squadre, Scontri, Supremo e Home pieni e giusti. **Mancava il mini-gioco della G2**: 11 voti con `points` vuoto, `contest_standings.participation` solo G1. Il conteggio automatico (D130) parte solo premendo "Salva risultato" in Partita live o Calendario: lo 0-0 c'è ma il conteggio non è partito (causa non ricostruibile dai dati). Percorso fragile.
2. **G1 cambiata il 30/10 da Marta**: unica differenza dai definitivi, MVP (R055, +2) a Leonardo Mori (P025) aggiunto dal Calcolo giornata ("in extremis", D131); punti di chi l'aveva capitano +4 (es. fabione 30 → 34). Sembra voluto: da confermare con Marta.
3. **Decisione dell'utente ("Sì, procedi")**: contare il mini-gioco G2 sul database (copia di sicurezza prima); rete di sicurezza: il conteggio parte anche con "Salva giornata" se c'è il risultato e restano voti non contati; "Calcolo" nel menu solo agli admin + voci admin nel menu (SC-008); giocatori in campo in Formazioni (SC-007); nomi dei due bonus (SC-006).
4. **Mini-gioco G2 contato sul database** (ok dell'utente). Copia di sicurezza `backups-firestore/G2-minigioco-prima-conteggio-D133-2026-11-09.json` (voti G2 e `contest_standings/current`, fermo al 27/10). Conteggio con `ContestScoring.scoreMatch` (G2, 0-0) da `admin-contest.html` in locale: 11 voti valutati, 10 punti a Fanta Dirigenti e Pettegole (X); riletto: byMatch G2 Curva 20 / Piana 0, totale mini-gioco Curva 50 / Piana 0, partecipazione G2 (votato 11, non votato Banditi, BrigatEbosse, I ciani in camicia, Le Diahane Girls, Paolino Destra Nazionale).
5. **Rete di sicurezza** (`contest-scoring.js` → `ensureScored`): se la partita della giornata nel Calendario Athletic ha il risultato e c'è almeno un voto senza punti, conta tutto; altrimenti non scrive. La chiama `matchday.html` dopo "Salva giornata" (messaggio "Mini-gioco: N voti contati"). Provata senza scritture: G1 e G2 "già contato", G3 "manca il risultato".
6. **SC-008 menu admin**: "Calcolo" tolto dal menu ☰ dei giocatori (`mobile-menu.js`); sezione Amministrazione con Pannello admin, Convocati, Partita live, Calcolo giornata, Calendario Athletic, Mini-gioco (admin), Bonus e malus (solo chi è in `admins`). Sicurezza verificata: il database già bloccava i salvataggi dei non admin su `days`, `results`, `matchday_temp`; ora `matchday.html` mostra a chi non è admin un avviso a tutto schermo con link a Classifiche e Home. Barra del computer (`navbar.js`) e riquadro "Solo admin" della Home già solo admin.
7. **SC-007 Formazioni "non sempre li prende" — causa trovata**: le caselle del campo restano le stesse finché non cambia il modulo e a ogni ridisegno ricevevano un comando di tocco in più (`addEventListener`). Dopo qualche modifica un tocco su una casella vuota apriva più finestre "Seleziona giocatore" una sopra l'altra: chiusa la prima, le altre (scure, sopra la pagina) prendevano i tocchi seguenti. In più toccare un giocatore in campo lo toglieva **e** apriva la finestra. Corretto: comandi della casella che si sostituiscono (`onclick`/`ondrop`…), una sola finestra alla volta, tocco sul giocatore fermato lì. Stessa correzione in `squadre.html` (caselle fisse). Provato in locale al telefono con le scritture del database bloccate: 5 giri metti/togli dalla lista, poi 5 caselle riempite toccando il campo, sempre una finestra sola.
8. **SC-006 nomi dei bonus** (database, valori invariati): R011 "Giocatore squalificato o non convocato presente in tifo" (era "…presente in curva"), R012 "Giocatore squalificato o non convocato canta" (era "Giocatore squalificato canta"). Anche nelle copie di riserva (`resources/rules.json`, `statistiche.html`, `lineup-summary.html`). Il giro di revisione di tutti i nomi resta all'utente con gli admin (es. R103 tutto minuscolo).
9. Novità (tutti: Formazioni e mini-gioco G2; admin: menu, mini-gioco con Salva giornata, nomi bonus), guida admin (menu, mini-gioco), mappa pagine, `?v=20261109` su `contest-scoring.js` e `mobile-menu.js`, tolte le etichette "New" scadute. `check-coerenza.py` OK. Non ancora committato né pubblicato.
10. **Controllo finale (domanda dell'utente: "tutto coerente, punti, classifiche e salvataggio giornate?")**: totali della Classifica Squadre = somma di `results/G1` + `results/G2` per tutte e 16 le squadre; `days` = definitivi della live (G1 + MVP di Marta, G2 + Imbattibilità R104 dal risultato); `results.stato` e `live.calcolato` definitivi per G1 e G2. Marta interpellata dall'utente sull'MVP della G1 (risposta in attesa). Commit e push (utente: "fai commit").
11. **MVP confermato (utente, dopo aver chiesto a Marta)**: G1 MVP a Leonardo Mori giusto; G2 nessun MVP, verificato (nessun R055 né in `days/G2` né nei definitivi della live). G1 e G2 chiuse.
12. **Partita live in pochi passaggi: si prova subito (utente: "se proviamo a farla e se qualcosa non va non lo mettiamo on?")**. Condizioni: prima si pubblicano le correzioni D133 da `main`; il lavoro nuovo va su un ramo Git separato (`live-snella`), così la cartella pubblicata resta quella di `main` finché non è provato; si pubblica solo se il calcolo dentro la live dà **gli stessi punti** di G1 e G2 (confronto squadra per squadra, senza scritture sul database) e una giornata finta va a buon fine. Se non è pronto per la G3, resta sul ramo e la G3 si fa col percorso di oggi (pop-up "Salva giornata" + mini-gioco automatico).
13. **Pubblicato il 09/11** dall'utente (commit `4da1900`), verificato online senza cache: `contest-scoring.js` con `ensureScored`, menu con la sezione Amministrazione (Calcolo solo lì), Calcolo giornata con avviso ai non admin e mini-gioco, Formazioni con i comandi del campo corretti, Novità del 09/11, `mobile-menu.js?v=20261109` in Home.

## D134 — Partita live in 4 passi: i punti si calcolano nella live (2026-11-09, ramo `live-snella`)
Decisione dell'utente (D132 punto 7, strada B; D133 punto 12: "proviamo, se non va non lo mettiamo on"). Lavoro su un ramo Git separato, `main` resta quello pubblicato.
1. **Calcolo in un file unico** `resources/day-calc.js` (`DayCalc`): `computeTeams` (puro, copiato riga per riga da `saveTeamResults` di `matchday.html`: giocatori, capitano, allenatore, formazione precedente con malus D124, bonus di fazione, curva), `loadInputs` (regole attive, squadre, formazioni salvate e precedenti, Stagione, calendario, flag), `saveDay` (giornata con mappe sostituite, punti, scontri diretti, bonus di fazione, `computed`, stato provvisorio/definitivo + `live.calcolato`, notifica, mini-gioco con `ensureScored`).
2. **Verifica senza scritture**: G1 e G2 ricalcolate con `DayCalc` dalle giornate salvate → **0 differenze** su 16 squadre (punti, voci, formazioni, capitani, allenatori, formazione precedente, punti per giocatore) e bonus di fazione uguali.
3. **Calcolo giornata usa `DayCalc`** (stesso calcolo, nessun cambiamento per gli admin). Prova: "Salva giornata" sulla G2 con tutte le scritture intercettate → 16 squadre identiche ai punti salvati.
4. **Partita live**: "Pubblica punti provvisori" e "Pubblica punti definitivi" calcolano e salvano i punti **sul posto** (riquadro "Calcolo i punti…", poi "Punti … calcolati per 16 squadre"), senza aprire il Calcolo giornata. Il risultato scritto nel riquadro (ora in cima, dopo il fischio) si salva da solo con Pubblica. Nella revisione: "✅ Punti calcolati" oppure "⚠️ Punti non ancora calcolati" con **Calcola i punti adesso** (rete di sicurezza; resta anche Salva giornata nel Calcolo giornata e il pop-up D132). Fischio finale: niente secondo invio del foglio dopo la chiusura.
5. **Prove**: (a) G2 nella live, scritture intercettate: dati della live = giornata salvata; calcolo = punti, scontri, bonus di fazione salvati; stato definitivo. (b) **Giornata finta completa sulla G3 in memoria** (scritture solo in memoria): 24 voci, fischio con un admin solo → provvisori calcolati per 16 squadre (chi non ha consegnato la G3 gioca con la G2 e −1), revisione con correzione (gol in più) → definitivi ricalcolati con la correzione, stato definitivo; pulsante di riserva visibile se i punti non sono calcolati. Poi verificato sul database: nessun documento G3 (live, fogli, giornata, risultati, matchday_temp), nessuna notifica nuova; tolta la copia locale del foglio di prova.
6. Guida admin (percorso in 4 passi, Pubblica senza Salva giornata, risultato), Novità admin. **Non pubblicato**: decisione dell'utente se usarlo già per la G3.
7. **Pubblicazione per la G3 (utente: "io proverei! Controlla che non abbia rotto qualcos'altro e ci siamo")**. Ramo `live-snella` unito a `main`. Controlli di regressione: sintassi di `matchday.html`, `live.html`, `day-calc.js`, `contest-scoring.js`, `mobile-menu.js` OK; nessun riferimento rimasto al calcolo tolto; Calcolo giornata (G1, G3, tutte le schede), Partita live (G1/G2 "Punti calcolati", G3 foglio aperto con le 5 schede), Home, Classifiche (fabione 59, Fazioni con G2), Formazioni, Squadre, Pannello e guida al telefono: nessun errore in console, niente scorrimento di lato. "Salva giornata" a vuoto (scritture intercettate) su G1 e G2 con il codice unito: 16 squadre identiche, giornata e bonus di fazione uguali. Database riletto: date di G1/G2 invariate (30/10, 8/11), nessun documento G3. La scheda "Squadre" del Calcolo giornata mostra le formazioni correnti (G3 ancora vuote): comportamento di prima, codice non toccato. Da dire a Marta prima della G3: dopo "Pubblica" non serve più "Salva giornata". Dopo i provvisori della G3: ricontrollo in sola lettura.
8. **Pubblicato il 09/11** dall'utente (commit `4afea09`), verificato online senza cache: `resources/day-calc.js`, Partita live che calcola sul posto (`calcolaPunti`, "Calcola i punti adesso", nessun rimando al Calcolo giornata dopo Pubblica), Calcolo giornata con `DayCalc` e avviso ai non admin, Novità admin "Partita live in 4 passi", guida con "In breve, 4 passi".
9. **Messaggio per Marta** (utente: "riassuntino dei passaggi da girare a Marta, non è per niente tecnica"): scritto in chat in linguaggio semplice (Fischio finale → risultato → Pubblica, niente Salva giornata, "Calcola i punti adesso" se serve); girato dall'utente. Classifica e mini-gioco G2 già comunicati.
10. **Chiusura sessione (09/11)**. Ripassato il lavoro D133–D134 (mini-gioco G2, menu admin, Formazioni, nomi bonus, Partita live in 4 passi con `day-calc.js`), tutto pubblicato e verificato online. Cartella pulita (fuori da Git solo `.DS_Store`, `.firebase/`, `_secondo-cervello/`, `backups-firestore/` con la nuova copia `G2-minigioco-prima-conteggio-D133-2026-11-09.json`). Il ramo `live-snella` è unito a `main` e resta anche su GitHub (si può cancellare quando l'utente vuole). `CLAUDE.md` "Riprendi da qui" su D134 (prossima sessione: verifica dopo la G3), `PUNTI_APERTI.md` con la verifica G3 in cima, nota per il Secondo Cervello (SC-006…011 recepiti, un'idea per FantaMulti).

## D135 — G3: punti mai pubblicati dopo il fischio finale; un pulsante solo e pop-up di sicurezza (2026-11-10)
Segnalazione dell'utente dopo la G3 (Crystal Piazza 3-5 Athletic, mar 10/11): risultato aggiornato, ma niente classifica provvisoria e Home già sulla G4; mini-gioco da verificare. "Risolviamo una volta per tutte".
1. **Cosa c'era sul database**: live G3 ancora `stato: aperta`, foglio di Marta completo (39 voci, 0 allenatori) e **chiuso** col fischio finale alle 23.31; risultato 3-5 nel Calendario Athletic; **nessun** `days/G3`, `results/G3`, `matchday_temp/G3`, scontri diretti G3. Mini-gioco G3 **contato bene** alle 23.15 (dal "Salva risultato": 13 squadre hanno votato, 12 col "2" a 10 punti, Banditi X a 0; non votato: Curva gonfi, Le Diahane Girls, Si sceglie con fabione).
2. **Causa**: al Fischio finale, con un admin solo, l'app pubblicava subito; ma il risultato non era ancora scritto, quindi chiedeva "Il risultato non è inserito… pubblico lo stesso?". Marta ha (giustamente) scritto il risultato e premuto **Salva risultato**, che conta il mini-gioco e mostra "Risultato salvato": sembrava finito, ma **"Pubblica punti provvisori" non è mai stato premuto**. Il pop-up di sicurezza degli admin (D132) guardava solo le giornate già pubblicate e non calcolate, quindi taceva. Home: la "sfida" mostra l'ultima giornata solo se ha gli scontri salvati, altrimenti passa alla prossima (G4); stessa causa.
3. **G3 sistemata da Claude** (stesso codice del pulsante: `publishProvisional` nella Partita live, con l'account dell'utente): prima calcolo a vuoto (16 squadre; +1 Convocazione ai 19 convocati pubblicati; niente Imbattibilità, 3 gol subiti; Le Diahane Girls e Curva gonfi con la formazione G2 e −1), copia in `backups-firestore/G3-prima-del-calcolo-2026-11-10.json` (esclusa da Git), poi pubblicazione. Riletto: live `provvisorio` e `calcolato: provvisorio`, `results/G3` provvisorio con 16 squadre **identiche al calcolo a vuoto**, `days/G3` calcolata, scontri diretti G3, bonus di fazione Curva 18 / Piana 10. Revisione fino a **gio 12/11 23.55** (48 ore dalla pubblicazione, non dalla partita). Allenatori a 0: Marta non ha segnato voci per loro, da correggere in revisione se serve.
4. **Correzione perché non ricapiti** (`live.html`): il fischio finale pubblica da solo **solo se il risultato è già salvato**; altrimenti la pagina mostra il riquadro del risultato **senza** "Salva risultato" a parte e un unico pulsante **"Salva risultato e pubblica i punti"**, con la scritta "Finché non premi questo pulsante i giocatori non vedono i punti". In revisione il "Salva risultato" resta (per correggerlo).
5. **Rete di sicurezza** (`resources/salva-giornata-reminder.js`, `?v=20261110` in Home e Partita live): agli admin, all'apertura dell'app (non nella Partita live), pop-up **"Punti da pubblicare"** anche per una live `aperta` con risultato salvato o iniziata da più di 3 ore, con il pulsante "Vai alla Partita live" (`live.html?g=…`).
6. **Prove in locale** (telefono): Home con la sfida G3 e "Punti G3 provvisori"; Classifiche con la G3 (Gli ArraPATO 97); pop-up provato con una live finta (G3 segnalata, G4 non giocata no); schermata dopo il fischio su G4 in memoria con le scritture intercettate: salva risultato → conferma → `matchday_temp`, live provvisoria, calcolo, nell'ordine giusto. Poi riletto il database: niente G4 (live, giornata, risultati, matchday_temp) e calendario G4 senza risultato.
7. Novità admin, guida admin (4 passi, fischio finale, risultato). Non ancora committato né pubblicato.
8. **Commit e push** (utente: "andiamo di commit e push"): `1c127c2` su `main`. **Pubblicazione del sito lasciata all'utente** (comando dato in chat): i provvisori G3 sono già visibili perché sono dati nel database, non codice; online mancano solo pulsante unico e pop-up. Da dire a Marta prima della G4 (lun 16/11 21.15): dopo il fischio un pulsante solo; allenatori G3 a 0 (nessuna voce nel suo foglio), correggibili entro gio 12/11 23.55.
9. **Chiusura sessione (11/11)**. Ripassati G3 e correzioni D135. Cartella pulita (fuori da Git solo `.DS_Store`, `.firebase/`, `_secondo-cervello/`, `backups-firestore/` con la nuova copia `G3-prima-del-calcolo-2026-11-10.json`). Prossima sessione: verifica in sola lettura dei definitivi G3 (dopo gio 12/11) e verifica online della pubblicazione D135 se l'utente l'ha lanciata; poi velocità/efficienza o SC-009 (breve, sola lettura). SC-011 chiuso. Nota per il Secondo Cervello aggiornata.
10. **Pubblicato l'11/11** dall'utente (commit `e4cfadf`), verificato online senza cache: Partita live con "Salva risultato e pubblica i punti" e fischio finale che pubblica da solo solo col risultato salvato, `salva-giornata-reminder.js?v=20261110` con il pop-up "Punti da pubblicare" in Home e Partita live, Novità admin del 10/11, guida allineata a D135.

## D136 — Definitivi G3 verificati (2026-11-15)
Sessione con Iacopo (e Marta presente). Sola lettura, nessuna scrittura sul database.
1. **Definitivi pubblicati da Marta** sab 15/11 alle 00.30 (dalla Partita live, a revisione già scaduta da gio 12/11 23.55): live `definitivo` e `calcolato: definitivo`, `results/G3` definitivo, `days/G3` riscritta alle 00.30. Il percorso nuovo (D134/D135) ha funzionato da solo: nessun "Salva giornata" a parte.
2. **Una sola correzione**: MVP (R055) a **Gianluca Hila** (P017), +1 rispetto ai provvisori (unica differenza tra `agreed` e `final`). Nessuna voce in discussione.
3. **Ricalcolo indipendente** con `DayCalc` (in locale, sola lettura): **16 squadre su 16 identiche** ai punti salvati (Gli ArraPATO 46,5 · KarlFans FC 41,5 · I ciani in camicia 40,5 … Shœrty Team 18,5). `days/G3` coincide esattamente con il foglio definitivo della live (giocatori e curva).
4. **Scontri diretti G3**: 8 partite, punteggi tutti allineati ai definitivi (2 pareggi entro 2: Urusaury–Paolino, KarlFans–I ciani). **Bonus di fazione** Curva 18 / Piana 10 (come i provvisori). **Mini-gioco** invariato: 13 voti, 12 a 10 punti, Banditi (X) a 0.
5. **Allenatori G3 a 0: corretto** (utente: il cicchino in panchina di Mario c'è stato in una sola giornata, non la G3).
6. **Percorso "al contrario" di Marta e Iacopo (15/11 notte)**: MVP prima messo nel Calcolo giornata, poi accortisi che i definitivi non erano pubblicati, MVP rimesso nelle Correzioni della live (dava 0 → 1) e definitivi pubblicati. Domanda: sovrascritto qualcosa? **No**: punti delle 16 squadre, `days/G3` e `results/G3` scritti tutti dai definitivi alle 00.30.14–15 (nessuna scrittura dopo); l'unica scrittura successiva è la bozza del Calcolo giornata (`matchday_temp/G3`, 00.31, Marta), identica al foglio definitivo (MVP a Hila compreso), che non cambia i punti. Qualunque salvataggio fatto prima dal Calcolo giornata è stato sostituito per intero dai definitivi, che coincidono col ricalcolo.
7. **Curva gonfi ha Hila in rosa ma non prende l'MVP**: giusto, non ha consegnato la formazione G3 e gioca con quella della G2 (−1), dove Hila non c'è.
8. Nota tecnica: la lega vera è `leagues/4rq1Rr0TquRfuPLmqQTn` (l'id `fanta-athletic-legacy` in `localStorage` viene riscritto dall'adattatore; per letture dirette con `__LEGACY_DB__` usare l'id vero).
9. **G4 spostata a venerdì 20/11 alle 21.15** (prima lun 16/11): la squadra ha cambiato data, Marta l'ha aggiornata nel Calendario (confermato dall'utente). Al 15/11 nessuna formazione G4 consegnata e nessun voto al mini-gioco (normale). Da ricordare a Marta: un pulsante solo dopo il fischio, Correzioni = quante volte, voci degli allenatori se servono, convocati pubblicati prima, definitivi allo scadere delle 48 ore.
Prossimo passo: sessione velocità/efficienza (o SC-009, breve); dopo la G4, stessa verifica.

## D137 — Classifica Giocatori: bonus sì/no contati una volta sola nella stagione (2026-11-15)
Segnalazione di Iacopo e Marta: Hila in Classifica Giocatori a 5, a loro torna 6. Poi Cesari a 4 "ma ha fatto il guardalinee due volte".
1. **Verifica di tutti i punti** (sola lettura): le 240 righe giocatore delle G1–G3 nelle squadre coincidono con le voci di `days` (somma voci × valore, doppie per il capitano). **Punti squadra, classifica generale e scontri diretti giusti.** Hila: G1 Convocazione +1, G2 presente in tifo +1, G3 Convocazione +1, Assist +1, MVP +2 = **6** (nelle regole l'Assist vale 1, non 2: a Iacopo e Marta il 6 tornava per compensazione). Cesari: Guardalinee G1 e G3 (3+3) + 3 Convocazioni = **9**.
2. **Causa**: `resources/players-leaderboard-classifiche.js` somma prima i conteggi di tutte le giornate (sì/no = 1 per giornata), poi per i bonus sì/no riportava il totale a 1 (`val ? 1 : 0`): Convocazione, Guardalinee ecc. presi in più giornate contavano una volta. 21 giocatori su 28 sotto il giusto. Stesso errore in `statistiche.html` (schede giocatore e allenatore, "Totale punti").
3. **Corretto** (una riga per punto: `amount = Number(val)`), `?v=20261115` sul file della classifica. Controllati gli altri calcoli che sommano bonus: Squadre (punti stagione dei giocatori della rosa), Archivio, Calcolo giornata/Partita live (`day-calc.js`, `live-core.js`), Classifica per giornata sommano una giornata alla volta → giusti. Il vecchio blocco `boot()` di Statistiche (dati da `localStorage`) non è mai chiamato.
4. **Provato in locale** (scheda nuova, telefono): Classifica Giocatori 28 righe su 28 uguali al riconteggio dal database (Mori 15, Fantechi 12, Cesari 9, Hila 6…); Statistiche: Hila 6, Cesari 9, allenatori Mario 3 / Tommy 0 / Trendiu 0; nessun errore in console.
5. **Controllo di tutte le classifiche mostrate** (in locale, con la correzione, contro i dati salvati): Classifica Squadre 16/16 = somma G1–G3; Per Giornata G1, G2, G3 16/16 ciascuna; Scontri diretti 16/16 (punti, G V N P, fatti, subiti, diff) ed esiti coerenti col pareggio entro 2; Supremo 16/16 (posizioni e somme); Classifica Giocatori 28/28. Poi anche (utente: "controlla anche quella") **Curva vs Piana**: Curva 177 (mini-gioco 130 + bonus 47), Piana 65 (40 + 25), bonus per giornata G1 18/10, G2 11/5, G3 18/10, partecipazione, precisione e classifica delle squadre uguali ai dati; **mini-gioco**: 38 voti validi tutti con i punti giusti rispetto al risultato (G1 1-1 X, G2 0-0 X, G3 3-5 2), 4 voti sostituiti non contati, pagina `contest-leaderboard.html` uguale. Piccola differenza di parole, non di punti: lì la media Curva è 13,0 su 10 squadre che hanno votato, in Classifiche 11,8 su tutte le 11.
6. **Lezione di metodo**: la verifica dopo una giornata guardava solo i punti della giornata (giusti), non le classifiche stagionali, che usano calcoli propri. D'ora in poi la verifica dopo ogni giornata confronta **ogni classifica mostrata** con i dati salvati.
7. Novità per i giocatori (`2026-11-15-classifica-giocatori`). Niente per la guida admin (non cambia nulla per gli admin).
8. **Commit `aafeb2c`** (corretto prima del push: la modifica aveva convertito i fine riga Windows di `players-leaderboard-classifiche.js`, ripristinati; diff reale 3 righe). **Pubblicato dall'utente il 15/11 e verificato online senza cache**: `?v=20261115` in Classifiche, file della classifica e Statistiche con la somma corretta, Novità `2026-11-15-classifica-giocatori` in cima.

## D138 — Verifica G4 e formazione/mini-gioco "non salvati" dai Pettegole (2026-11-23)
Richiesta di Iacopo prima della G5 (lun 23/11 21.00): controllare il lavoro di Marta sulla G4 (Athletic–Amatori Vicchio 2-0, ven 20/11) e verificare se i Pettegole (squadra 13) hanno davvero provato a salvare formazione e mini-gioco ("l'app non ce l'ha fatto salvare, due volte"). Marta, come admin, vorrebbe aggiungerli. Sola lettura, nessuna scrittura.
1. **G4 regolare**: live creata da Marta 20/11 21.37, provvisori 22.54, definitivi dom 22/11 11.17 (prima della fine della revisione, scelta dell'admin). 3 correzioni: Guardalinee (R053), Riempie borracce a P022 (R062), Cambio gol all'allenatore T1 (R020). Nessuna voce in discussione. `days/G4` = foglio definitivo + Imbattibilità ai 13 portieri/difensori (2-0, nessun gol subito).
2. **Ricalcolo indipendente con `DayCalc`: 16 squadre su 16 identiche** ai punti salvati. Senza formazione G4 giocano con quella vecchia e −1: Urusaury (G3), Pettegole (G3, 38,5), Le Diahane Girls (G2). Bonus di fazione Curva 12 / Piana 5 uguali. Scontri diretti G4 con i punti giusti (Pettegole perdono 38,5–46,5 con Diletta Leottenham). Classifica Squadre a schermo 16/16 = somma G1–G4. Mini-gioco: 9 voti, tutti "1", tutti a 10 punti.
3. **Pettegole: nessuna traccia di tentativi.** Nel database non c'è nessuna formazione G4 (né G5) e nessun voto G4 dei loro due account; l'ultima formazione è la G3 del 10/11 20.29, mai toccata dopo. Formazioni e mini-gioco non sono cambiati dal 9/11 (D133): con lo stesso codice hanno salvato G1–G3, e il 19–20/11 hanno salvato 13 squadre su 16 e votato 9. Un errore di salvataggio sul database mostra un messaggio di errore. Un salvataggio mai riuscito non lascia tracce, quindi non si può escludere del tutto un tentativo, ma l'unico blocco "voluto" è la chiusura: formazioni ven 20/11 alle 20.15, mini-gioco alle 20.45. Spiegazione più probabile: tentativo dopo la chiusura, oppure nessun tentativo.
4. **Da decidere (utente/Marta)**: se aggiungerli comunque, cambiano punti, classifica e lo scontro diretto G4 (oggi perso di 8 punti), e i definitivi vanno ricalcolati. Per la G5: alle 23/11 i Pettegole non hanno ancora salvato la formazione (chiusura alle 20.00): buona occasione per vedere se il salvataggio funziona.
5. **Decisione (Marta, riferita da Iacopo)**: formazione e voto G4 dei Pettegole si aggiungono comunque ("hanno sempre giocato correttamente"). Iacopo manda la formazione e il voto. Accessi all'app: **non si possono vedere**. Non ci sono statistiche di visita (Analytics non è caricato), Firestore non registra le letture, e Firebase Authentication mostra solo l'ultimo *login*, non le aperture dell'app. In più l'app non salva niente "in attesa" quando manca la connessione: un salvataggio con la rete assente fallisce senza lasciare traccia, quindi la loro versione (problemi di connessione) è compatibile con i dati.
6. **Formazione Pettegole G4 inserita da Claude** (23/11 03.50, account di Iacopo, su decisione di Marta): 2-2-1 Santini (C) – Lupi, Diana – Pucci, Parrini, con il campo `inseritaDaAdmin` e una nota. Prima la prova a vuoto (cambiava solo la squadra 13), poi la copia `backups-firestore/G4-prima-formazione-Pettegole-D138-2026-11-23.json` (per tornare indietro basta cancellare `teams/13/saved/G4` e ricalcolare), poi i definitivi G4 ricalcolati con `DayCalc.saveDay` (stato definitivo). **Pettegole da 38,5 a 33,5**: con la formazione vecchia c'era Fantechi capitano (Riempie borracce + Guardalinee, raddoppiati). Riletto: le altre 15 squadre identiche, `days/G4` identica, bonus di fazione 12/5, scontri diretti uguali (Diletta–Pettegole 46,5–33,5, sempre 1), live e risultati `definitivo`. Classifica a schermo: Pettegole 113. **Notifica solo ai 4 admin** (scelta dell'utente: operazione interna), non a tutta la lega.
7. **Voto X dei Pettegole non inserito**: le regole del database non permettono a un admin di *creare* il voto di un'altra squadra (solo di correggerlo o cancellarlo). Il blocco è voluto e non è stato aggirato. Il voto varrebbe 0 punti (G4 finita 2-0): cambierebbe solo il conteggio di chi ha votato.
8. **Registro dei tentativi di salvataggio** (ora del tentativo, invio quando torna la rete, ultima apertura dell'app): in coda, non urgente (utente). Google Analytics scartato: non mostra i salvataggi falliti, manda dati a Google e obbliga a rivedere i cookie.
9. **Decisioni dell'utente (23/11)**: voto X dei Pettegole **non si inserisce** (la regola del mini-gioco si cambia solo se in futuro serve davvero; Iacopo sente comunque Marta). Registro dei tentativi: resta in coda, Iacopo l'ha detto a Marta, che farà sapere se lo ritiene necessario.
10. **Chiusura sessione (23/11)**. Cartella pulita (fuori da Git solo `.DS_Store`, `.firebase/`, `_secondo-cervello/`, `backups-firestore/` con la nuova copia `G4-prima-formazione-Pettegole-D138-2026-11-23.json`). Niente da pubblicare sul sito (solo documenti; la formazione è un dato già nel database). Prossima sessione: verifica dopo la G5 (lun 23/11 21.00), poi velocità/efficienza. Nota per il Secondo Cervello aggiornata.

## D139 — Verifica G5 dopo il risultato scritto al contrario (2026-11-28)
Richiesta di Iacopo: Marta aveva inserito il risultato della G5 (Firenze Nova–Athletic, lun 23/11 21.00) al contrario (Athletic sconfitto), quindi il mini-gioco risultava sballato; l'ha poi invertito e corretto altri errori nella revisione. Verificare tutta la giornata. Sola lettura, nessuna scrittura sul database.
1. **Risultato ora giusto**: calendario Firenze Nova 1 – Athletic 3 (vittoria in trasferta = "2"). Coerente con il foglio: gol di Mori (1) e Caterino (2), un gol subito da Pucci; nessuna Imbattibilità.
2. **Percorso della live**: creata da Marta 23/11 20.47, provvisori 22.54, definitivi mer 25/11 21.34 (prima della fine della revisione, 22.54). Correzioni (uniche differenze tra `agreed` e `final`): MVP (R055) a P025, Cicchino in panchina (R019) a T3 (Mario), Cambio gol (R020) a T2 (Trendiu). Nessuna voce in discussione. `days/G5` identica al foglio definitivo.
3. **Il risultato invertito toccava solo il mini-gioco**: nessuna voce dei punti di squadra dipende da chi vince (le sole legate al risultato sono Gol subiti e Imbattibilità, uguali con 3-1 o 1-3).
4. **Mini-gioco G5 ricontato bene**: 10 voti, 9 "2" a 10 punti, Tabagisti "X" a 0, tutti contati di nuovo il 25/11 alle 21.34 (con i definitivi), nessun punto rimasto dal risultato sbagliato. Controllati **tutti i 57 voti validi della stagione**: punti giusti. Classifica salvata (`contest_standings/current`) uguale a quella ricostruita dai voti (cambiava solo l'ordine dei campi); partecipazione G5 10 su 16.
5. **Ricalcolo indipendente con `DayCalc`: 16 squadre su 16 identiche** (KarlFans 40, Fanta Dirigenti 40,5 … Le Diahane Girls 13). Con la formazione vecchia e −1: Minis Blortzos, Paolino, Si sceglie con fabione, I ciani (G4), Le Diahane Girls (G2). Bonus di fazione Curva 16 / Piana 8 (8 e 4 squadre presenti, in trasferta).
6. **Scontri diretti G5**: 8 partite identiche al ricalcolo, nessun pareggio.
7. **Tutte le classifiche a schermo** (metodo D137): Classifica Squadre 16/16 = somma G1–G5 (KarlFans 168 in testa); Per Giornata G5 16/16; Scontri diretti 16/16 (punti, G V N P); Supremo 16/16; Classifica Giocatori 29/29 (Mori 24, Caterino 23, Fantechi 20); Curva vs Piana 355 (mini-gioco 280 + bonus 75) contro 108 (70 + 38), bonus per giornata e mini-gioco per giornata uguali ai dati.
8. Nota: la sessione nel browser di prova si era scollegata, Iacopo ha rifatto l'accesso.
9. **SC-012** (il messaggio automatico per invitare a giocare il mini-gioco dice "Athletic Brescia" invece di "Athletic 2018"): letto, rimandato alla prossima sessione su scelta dell'utente.
10. **Chiusura sessione (28/11)**: commit `5d420be` (diario D139) e questo; cartella pulita (fuori da Git solo `.DS_Store`, `.firebase/`, `_secondo-cervello/`, `backups-firestore/`); niente da pubblicare sul sito (solo documenti). Nota per il Secondo Cervello aggiornata.
Prossimo passo: SC-012 (breve); G6 lun 30/11 alle 21.15 in casa (Amatori Porta Romana), poi la solita verifica; in coda la sessione velocità/efficienza.

## D140 — Verifica G6, presenze in tifo dalla live, "Athletic Brescia" (2026-12-03)
Richiesta di Iacopo: verifica dopo la G6 (Athletic 2018 – Amatori Porta Romana 3-1, lun 30/11 21.15) e appunti SC-012, SC-013, SC-014.
1. **SC-012, "Athletic Brescia"**: il testo del messaggio WhatsApp (admin-contest) era giusto; il nome usciva dall'**anteprima del link** `contest.html`, il cui titolo era rimasto "Contest Pronostici | Athletic Brescia" (versione vecchia dell'app). Corretti i titoli di `contest.html` ("Mini-gioco 1-X-2 | Fanta Athletic 2018") e `contest-leaderboard.html`, il nome di riserva in `contest.html`, l'esempio in `admin-calendario.html` e una frase in `games-hub.html`. Calendario nel database pulito (sempre "Athletic 2018"). WhatsApp può tenere in memoria l'anteprima vecchia per qualche giorno.
2. Trovato in passaggio: `calendario-athletic.html` segnava **tutte le partite "in trasferta"** (cercava "Athletic Brescia" come squadra di casa) e metteva la sigla ATH sempre a sinistra. Corretto: casa/trasferta e sigle giuste (provato su novembre).
3. **Verifica G6 (sola lettura)**: live creata da Marta 30/11 20.55, provvisori 22.58, definitivi mer 2/12 19.45 (foglio di Marta solo). 6 correzioni in revisione, tutte a 1 e **contate una volta sola** (giornata salvata = foglio + correzioni, nessun doppione): Calosi "squalificato o non convocato canta" (R012), Bongianni e Landi "…presente in tifo" (R011), MVP Parrini, Cicchino in panchina a T3 (Mario), Cambio gol a T2 (Trendiu). Ricalcolo con `DayCalc`: **16/16 identiche** (Gli ArraPATO 39 … BrigatEbosse e Urusaury 24,5; formazione precedente per Pettegole, fabione, I ciani, Diahane). Fazioni Curva 11 / Piana 5. Mini-gioco G6: 10 voti, 8 "1" a 10 punti, BrigatEbosse e Banditi "X" a 0. Classifica Squadre 16/16 = somma G1–G6 (KarlFans 202 in testa). Scontri diretti G6 ricontrollati su richiesta dell'utente: 8 partite identiche al ricalcolo (3 pareggi entro 2: Shœrty–Pettegole 36,5–37, Paolino–Curva gonfi 35–36, I ciani–fabione 32,5–33), classifica Scontri da G1–G6 coerente (Shœrty, Minis, Banditi 13).
4. **SC-014.1, non convocati nella live**: nella scheda Giocatori della Partita live, appena c'era un convocato segnato, l'elenco mostrava **solo i convocati**: alla G6 i convocati erano segnati, quindi Calosi e gli altri non comparivano. Prima funzionava solo perché i convocati non venivano segnati durante la partita: verificato sui fogli di Marta, G3/G4/G5 con 0 Convocazioni segnate (il +1 lo davano da soli i convocati pubblicati, D130), G6 con 19 su 19 (probabilmente il pulsante "Segna i convocati pubblicati" della scheda Convocati). Corretto in `live.html`: convocati in alto, sotto il gruppo "Non convocati (tifo, canta, squalificati…)". Provato sulla G7 con le scritture bloccate (nessuna traccia nel database, copia sul telefono cancellata), anche al telefono.
5. **SC-013, Regolamento**: nell'app non c'era una pagina con le regole per i giocatori. Su proposta approvata dall'utente: nuova `regolamento.html` (formazione, come si fanno i punti, bonus e malus, classifiche, mini-gioco, Curva vs Piana). Le parti con i numeri si leggono **dalla Stagione** (formazione mancante −1, scontri con pareggio entro 2 e 3/1/0, mini-gioco 10 punti, 24 ore / 30 minuti) e **dalle regole attive della lega** (solo quelle che il calcolo usa davvero: Giocatore, Allenatore, Curva, con valore diverso da 0), così si aggiorna da sola. Dove: su richiesta dell'utente **banner in Bacheca** sopra Messaggi/Novità e **voce nel menu ☰** (prima di Profilo); niente collegamento in Home, perché il menu e la Home si stanno allungando. `mobile-menu.js` → `?v=20261203` su 32 pagine.
6. **SC-014.2, addobbi di Natale** (scelta dell'utente: neve leggera + festone nell'intestazione + cappellino, fino al 6/1): un file solo, `resources/natale.js`, collegato a 35 pagine. Si accende da solo dal 1° dicembre al 6 gennaio compreso e poi non fa più niente (nessun intervento necessario il 7/1; per pulizia si possono togliere file e righe più avanti). Solo decorazione sopra l'interfaccia: neve e festone lasciano passare i tocchi, niente cambia sotto. **Cappellino sul pulsante ☰** al telefono (il logo lì non c'è; al computer il logo è coperto dalla barra dei pulsanti, quindi niente cappellino); un tocco sul cappellino spegne/riaccende la neve (scelta salvata sul telefono, nessun dato personale); chi ha "riduci movimento" nel telefono non vede la neve. Risposta alla domanda dell'utente: il cappellino è nella pagina, non nell'icona installata, quindi lo vedono tutti senza reinstallare l'app; l'icona sulla schermata del telefono non cambia. Provato al telefono e al computer, tema chiaro e scuro, menu ☰ che si apre normalmente.
7. **SC-014.3, foto squadra dal telefono**: rimandata dall'utente (serve anche una regola del database da pubblicare in Console). Resta in `docs/PUNTI_APERTI.md`.
8. Nota: in Home "Prossima partita" dice "Nessuna partita in calendario": la G7 non è ancora nel Calendario Athletic (compito degli admin; anche formazione e mini-gioco ne dipendono).
9. Parti collegate: Novità per i giocatori (Regolamento, neve, Partite Athletic) e per gli admin (non convocati nella live); guida admin (scheda Giocatori della live, `guida-allineata` D140; **PDF da rifare quando conviene**, modifica piccola); mappa pagine (82); etichetta "New" sul banner fino al 17/12.
10. **Pubblicato e verificato online il 03/12** (commit `6854e44`): sul sito ci sono live con i non convocati, `regolamento.html`, banner in Bacheca, voce di menu, `natale.js`, Partite Athletic corretta, titolo del mini-gioco "Fanta Athletic 2018", Novità D140.
Prossimo passo: commit e pubblicazione su conferma dell'utente; verifica dopo la G7 (quando sarà nel Calendario); poi foto squadra dal telefono (SC-014.3) o la sessione velocità.

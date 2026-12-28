/** Simulation B: monitoring dashboard, inspired by general ideas of tools such as Checkmk and Nagios. */
import type { Bi } from '../types/content'
import { change, ok, stop, type Exercise, type LabState } from './engine'

export type State = 'OK' | 'WARNING' | 'CRITICAL' | 'UNKNOWN'
export interface Check { id: string; name: Bi; state: State; output: string; meaning: Bi; since: Bi; load?: number }
export interface Host { id: string; role: Bi; up: boolean; checks: Check[]; parent?: string }
export interface WatchState extends LabState {
  hosts: Host[]
  /** "HOST" or "HOST/check" */
  selected?: string
  acks: Record<string, Bi>
  downtimes: Record<string, Bi>
  /** The colleague has cleaned up /var; the next check will notice */
  cleaned: boolean
  tried?: 'ack-empty'
}

const check = (id: string, name: Bi, state: State, output: string, meaning: Bi, since: Bi, load?: number): Check => ({ id, name, state, output, meaning, since, load })
const days = (n: number): Bi => [`${n} Tage`, `${n} days`]
const min = (n: number): Bi => [`${n} Min.`, `${n} min`]
const cpu = (n: number, state: State = 'OK', since = days(21)) => check('cpu', ['CPU-Auslastung', 'CPU utilisation'], state, `${state} - Total CPU: ${n}%`, state === 'OK' ? ['Die Auslastung liegt unter dem Schwellenwert.', 'Utilisation is below the threshold.'] : ['Die Auslastung liegt über dem Schwellenwert von 80 %, aber noch unter 90 %. Beobachten und prüfen, welcher Prozess sie verursacht.', 'Utilisation is above the threshold of 80% but still below 90%. Watch it and check which process causes it.'], since, n)
const ram = (n: number) => check('ram', ['Arbeitsspeicher', 'Memory'], 'OK', `OK - RAM used: ${n}%`, ['Genügend freier Arbeitsspeicher.', 'Enough free memory.'], days(21), n)
const ping = (): Check => check('ping', ['Erreichbarkeit (Ping)', 'Reachability (ping)'], 'OK', 'OK - rta 0.4ms, lost 0%', ['Das System antwortet schnell und ohne Paketverlust.', 'The system responds quickly and without packet loss.'], days(21))
const down = (since: Bi): Check => check('ping', ['Erreichbarkeit (Ping)', 'Reachability (ping)'], 'CRITICAL', 'CRITICAL - rta nan, lost 100%', ['Keine Antwort: Das System ist aus, defekt oder über das Netzwerk nicht erreichbar.', 'No response: the system is off, faulty or cannot be reached over the network.'], since)

export const initial = (): WatchState => ({ acks: {}, downtimes: {}, cleaned: false, hosts: [
  { id: 'DC01', role: ['Domänencontroller', 'Domain controller'], up: true, checks: [ping(), cpu(14), ram(48), check('ad', ['Dienst Active Directory', 'Active Directory service'], 'OK', 'OK - Service NTDS: running', ['Der Verzeichnisdienst läuft, Anmeldungen sind möglich.', 'The directory service is running; sign-ins are possible.'], days(21)), check('ntp', ['Zeitsynchronisation', 'Time synchronisation'], 'OK', 'OK - Offset 3 ms, NTP synchronised', ['Die Uhrzeit stimmt. Das ist für die Anmeldung mit Kerberos wichtig.', 'The time is correct. This matters for Kerberos sign-in.'], days(21))] },
  { id: 'FILESERVER01', role: ['Dateiserver', 'File server'], up: true, checks: [ping(), check('agent', ['Monitoring-Agent', 'Monitoring agent'], 'UNKNOWN', 'UNKNOWN - Agent not responding, no data for 18 min', ['Das Monitoring bekommt keine Daten. Der Server selbst antwortet auf Ping. Über Speicherplatz und Dienste ist gerade nichts bekannt.', 'Monitoring receives no data. The server itself responds to ping. Nothing is currently known about disk space and services.'], min(18))] },
  { id: 'APP01', role: ['Anwendungsserver ERP', 'ERP application server'], up: true, checks: [ping(), cpu(87, 'WARNING', min(25)), ram(71), check('erp', ['Dienst ERP', 'ERP service'], 'OK', 'OK - HTTP 200, 0.42 s', ['Die Anwendung antwortet normal.', 'The application responds normally.'], days(9))] },
  { id: 'WEB01', role: ['Webserver', 'Web server'], up: true, checks: [ping(), cpu(22), check('https', ['HTTPS', 'HTTPS'], 'OK', 'OK - HTTP 200, 0.18 s', ['Die Webseite wird schnell ausgeliefert.', 'The website is delivered quickly.'], days(9)), check('cert', ['Zertifikat', 'Certificate'], 'WARNING', 'WARNING - Certificate expires in 12 days', ['Noch funktioniert alles. In zwölf Tagen würden Browser vor der Seite warnen. Jetzt ist Zeit für die geplante Erneuerung.', 'Everything still works. In twelve days browsers would warn about the site. Now is the time for a planned renewal.'], days(2))] },
  { id: 'DB01', role: ['Datenbankserver', 'Database server'], up: true, checks: [ping(), cpu(35), ram(78), check('db', ['Datenbankdienst', 'Database service'], 'OK', 'OK - 42 connections, 6 ms', ['Die Datenbank nimmt Verbindungen an.', 'The database accepts connections.'], days(30))] },
  { id: 'LINUX01', role: ['Linux-Server für Protokolle', 'Linux log server'], up: true, checks: [ping(), cpu(31), ram(54), check('root', ['Dateisystem /', 'Filesystem /'], 'OK', 'OK - 41% used (20.5 of 50.0 GB)', ['Genügend Platz auf dem Systemlaufwerk.', 'Enough space on the system drive.'], days(60), 41), check('var', ['Dateisystem /var', 'Filesystem /var'], 'CRITICAL', 'CRITICAL - 96% used (38.4 of 40.0 GB), trend +1.9 GB / 24 h', ['Nur noch 1,6 GB frei, und es werden täglich fast 2 GB mehr. In weniger als einem Tag ist das Dateisystem voll, dann können Dienste nicht mehr schreiben.', 'Only 1.6 GB free, and almost 2 GB more are used every day. In less than a day the filesystem will be full and services can no longer write.'], min(52), 96)] },
  { id: 'BACKUP01', role: ['Backup-Server', 'Backup server'], up: true, checks: [ping(), cpu(9), check('repo', ['Dateisystem /backup', 'Filesystem /backup'], 'CRITICAL', 'CRITICAL - 99% used (11.9 of 12.0 TB)', ['Auf dem Backup-Speicher ist kein Platz mehr für neue Sicherungen.', 'There is no space left for new backups on the backup storage.'], ['7 Std.', '7 h'], 99), check('job', ['Backup-Auftrag „Nacht“', 'Backup job "Night"'], 'CRITICAL', 'CRITICAL - Last run failed: not enough free space', ['Die letzte Sicherung ist fehlgeschlagen. Die Meldung nennt den Grund: zu wenig Speicherplatz.', 'The latest backup failed. The message gives the reason: not enough free space.'], ['6 Std.', '6 h'])] },
  { id: 'SWITCH-OG2', role: ['Netzwerk-Switch, 2. Obergeschoss', 'Network switch, 2nd floor'], up: false, checks: [down(min(11))] },
  { id: 'AP-OG2', role: ['WLAN-Access-Point, 2. Obergeschoss', 'Wi-Fi access point, 2nd floor'], up: false, parent: 'SWITCH-OG2', checks: [down(min(10))] },
  { id: 'PRINTER-OG2', role: ['Drucker, 2. Obergeschoss', 'Printer, 2nd floor'], up: false, parent: 'SWITCH-OG2', checks: [down(min(10))] },
] })

export const allChecks = (s: WatchState) => s.hosts.flatMap(h => h.checks.map(c => ({ host: h, check: c, id: `${h.id}/${c.id}` })))
export const count = (s: WatchState, st: State) => allChecks(s).filter(x => x.check.state === st).length
export const reasons: { id: string; text: Bi }[] = [
  { id: 'good', text: ['In Bearbeitung, Ticket INC0010263, Protokolle werden bereinigt', 'In progress, ticket INC0010263, logs are being cleaned up'] },
  { id: 'plan', text: ['Geplante Arbeiten laut CHG0050040', 'Planned work according to CHG0050040'] },
  { id: 'empty', text: ['ok', 'ok'] },
]

export const select = (id: string) => (s: WatchState): WatchState => ({ ...s, selected: id, say: undefined })
export const acknowledge = (id: string, comment?: Bi) => (s: WatchState): WatchState => !comment || comment[0].length < 6
  ? { ...s, tried: 'ack-empty', say: stop('Bitte einen aussagekräftigen Kommentar angeben, am besten mit Ticketnummer.', 'Please enter a meaningful comment, ideally with a ticket number.') }
  : { ...s, acks: { ...s.acks, [id]: comment }, say: ok(`${id} quittiert. Es werden keine weiteren Benachrichtigungen verschickt.`, `${id} acknowledged. No further notifications will be sent.`) }
export const downtime = (host: string, reason: Bi) => (s: WatchState): WatchState =>
  ({ ...s, downtimes: { ...s.downtimes, [host]: reason }, say: ok(`Downtime für ${host} eingetragen: heute, 20:00 bis 22:00 Uhr.`, `Downtime set for ${host}: today, 8 to 10 p.m.`) })
export const recheck = (id: string) => (s: WatchState): WatchState => {
  if (id === 'LINUX01/var' && s.cleaned) {
    const hosts = change(s.hosts, 'LINUX01', h => ({ checks: change(h.checks, 'var', { state: 'OK', output: 'OK - 58% used (23.2 of 40.0 GB)', load: 58, since: ['gerade eben', 'just now'], meaning: ['Nach dem Aufräumen ist wieder genug Platz. Die Ursache, zu viele Protokolle, sollte trotzdem behoben werden.', 'After the clean-up there is enough space again. The cause, too many logs, should still be fixed.'] }) }))
    const { [id]: _, ...acks } = s.acks
    return { ...s, hosts, acks, say: ok('Prüfung ausgeführt: Der Status ist jetzt OK. Die Quittierung wurde automatisch entfernt.', 'Check executed: the state is now OK. The acknowledgement was removed automatically.') }
  }
  return { ...s, say: ok('Prüfung ausgeführt: Der Status ist unverändert.', 'Check executed: the state is unchanged.') }
}

export const exercises: Exercise<WatchState>[] = [
  { id: 'find', title: ['Das dringendste Dateisystem finden', 'Finding the most urgent filesystem'], terms: ['monitoring-states', 'threshold', 'disk-usage'],
    task: ['Auf einem Linux-Server läuft bald ein Dateisystem voll. Suchen Sie die passende Meldung und öffnen Sie sie.', 'A filesystem on a Linux server will soon be full. Look for the matching alert and open it.'],
    hint: ['Zeigen Sie nur Probleme an. Gesucht ist eine CRITICAL-Meldung auf LINUX01.', 'Show problems only. You are looking for a CRITICAL alert on LINUX01.'],
    done: s => s.selected === 'LINUX01/var',
    success: ['96 % belegt klingt nach etwas Luft, aber der Trend zählt: Bei fast 2 GB Zuwachs am Tag bleibt weniger als ein Tag.', '96% used sounds like some room is left, but the trend counts: with almost 2 GB more every day, less than one day remains.'] },
  { id: 'ack', title: ['Eine Meldung quittieren', 'Acknowledging an alert'], terms: ['acknowledgement', 'alert'],
    prepare: s => ({ ...s, selected: 'LINUX01/var', tried: undefined, acks: {} }),
    task: ['Sie haben zu /var ein Ticket angelegt und kümmern sich darum. Quittieren Sie die Meldung mit einem hilfreichen Kommentar.', 'You have created a ticket for /var and are taking care of it. Acknowledge the alert with a helpful comment.'],
    hint: ['Ein guter Kommentar beantwortet: Wer kümmert sich, und wo steht mehr dazu?', 'A good comment answers: who is taking care of it, and where is more information?'],
    done: s => !!s.acks['LINUX01/var'],
    mistake: s => s.tried === 'ack-empty' ? ['Mit „ok“ weiß die Nachtschicht nicht, ob jemand daran arbeitet. Nennen Sie das Ticket und den Stand.', 'With "ok" the night shift does not know whether anyone is working on it. Give the ticket and the status.'] : undefined,
    success: ['Alle sehen jetzt, dass jemand daran arbeitet, und es kommen keine weiteren Benachrichtigungen. Behoben ist das Problem damit noch nicht.', 'Everyone can now see that someone is working on it, and no more notifications arrive. The problem itself is not fixed yet.'] },
  { id: 'root', title: ['Ursache oder Symptom?', 'Cause or symptom?'], terms: ['monitoring-host', 'switch', 'troubleshooting'],
    prepare: s => ({ ...s, selected: undefined }),
    task: ['Im 2. Obergeschoss sind drei Geräte gleichzeitig ausgefallen. Öffnen Sie das Gerät, bei dem Sie mit der Suche beginnen.', 'Three devices on the 2nd floor failed at the same time. Open the device where you start looking.'],
    hint: ['Welches der drei Geräte verbindet die anderen mit dem Netzwerk?', 'Which of the three devices connects the others to the network?'],
    done: s => !!s.selected?.startsWith('SWITCH-OG2'),
    mistake: s => /^(AP|PRINTER)-OG2/.test(s.selected ?? '') ? ['Dieses Gerät hängt am Switch der Etage. Fällt der Switch aus, erscheint es ebenfalls als nicht erreichbar, obwohl es in Ordnung ist.', 'This device is connected to the switch on that floor. If the switch fails, it also appears unreachable although it is fine.'] : undefined,
    success: ['Der Switch fiel eine Minute vor den anderen aus. Access Point und Drucker sind nur Symptome. Nächster Schritt: Strom und Zustand des Switches vor Ort prüfen lassen und das Netzwerkteam informieren.', 'The switch failed one minute before the others. Access point and printer are only symptoms. Next step: have power and state of the switch checked on site and inform the network team.'] },
  { id: 'unknown', title: ['Was bedeutet UNKNOWN?', 'What does UNKNOWN mean?'], terms: ['monitoring-agent', 'monitoring-states'],
    prepare: s => ({ ...s, selected: 'FILESERVER01/agent' }),
    task: ['FILESERVER01 meldet UNKNOWN: Der Agent antwortet seit 18 Minuten nicht. Der Ping funktioniert. Wie gehen Sie damit um?', 'FILESERVER01 reports UNKNOWN: the agent has not responded for 18 minutes. Ping works. How do you deal with it?'],
    hint: ['UNKNOWN sagt etwas über die Prüfung aus, nicht über den Server.', 'UNKNOWN says something about the check, not about the server.'],
    options: [
      { text: ['Prüfen, ob der Agent läuft und erreichbar ist, denn der Zustand des Servers ist gerade unbekannt', 'Check whether the agent is running and reachable, because the state of the server is currently unknown'], feedback: ['Genau. Vielleicht ist nur der Dienst des Agenten beendet, vielleicht blockiert eine neue Firewall-Regel. Bis dahin sind wir auf diesem Server blind.', 'Exactly. Perhaps only the agent service has stopped, perhaps a new firewall rule blocks it. Until then we are blind on this server.'] },
      { text: ['Nichts tun, denn der Server antwortet ja auf Ping', 'Do nothing, because the server responds to ping'], feedback: ['Ping zeigt nur, dass das System eingeschaltet ist. Eine volle Festplatte würden Sie jetzt nicht bemerken.', 'Ping only shows that the system is switched on. You would not notice a full disk now.'] },
      { text: ['Den Dateiserver sofort neu starten', 'Restart the file server immediately'], feedback: ['Damit unterbrechen Sie die Arbeit aller Benutzer, obwohl es keinen Hinweis auf einen Fehler am Server gibt.', 'You would interrupt all users’ work although there is no sign of a fault on the server.'] },
      { text: ['Die Meldung löschen, UNKNOWN ist harmlos', 'Delete the alert, UNKNOWN is harmless'], feedback: ['Eine fehlende Überwachung ist ein Risiko. Unbekannt heißt nicht in Ordnung.', 'Missing monitoring is a risk. Unknown does not mean fine.'] },
    ],
    success: ['UNKNOWN heißt: Die Prüfung liefert kein verwertbares Ergebnis. Häufige Gründe sind ein beendeter Agent, eine Firewall oder eine fehlerhafte Einstellung.', 'UNKNOWN means that the check gives no usable result. Common reasons are a stopped agent, a firewall or a wrong setting.'] },
  { id: 'backup', title: ['Warum ist das Backup fehlgeschlagen?', 'Why did the backup fail?'], terms: ['backup', 'veeam', 'backup-retention'],
    prepare: s => ({ ...s, selected: undefined }),
    task: ['Auf BACKUP01 gibt es zwei kritische Meldungen. Öffnen Sie diejenige, die die Ursache zeigt.', 'There are two critical alerts on BACKUP01. Open the one that shows the cause.'],
    hint: ['Vergleichen Sie, was zuerst aufgetreten ist, und lesen Sie die Meldung des Auftrags genau.', 'Compare what happened first and read the job’s message carefully.'],
    done: s => s.selected === 'BACKUP01/repo',
    mistake: s => s.selected === 'BACKUP01/job' ? ['Der fehlgeschlagene Auftrag ist die Folge. In seiner Meldung steht der Grund. Welche Prüfung passt dazu?', 'The failed job is the consequence. Its message states the reason. Which check matches it?'] : undefined,
    success: ['Der Speicher ist seit sieben Stunden voll, eine Stunde später scheiterte die Sicherung. Melden Sie das dem Backup-Team: Aufbewahrungsfristen prüfen oder Speicher erweitern. Löschen Sie nie selbst alte Sicherungen.', 'The storage has been full for seven hours; one hour later the backup failed. Report it to the backup team: check retention periods or extend the storage. Never delete old backups yourself.'] },
  { id: 'downtime', title: ['Geplante Arbeiten ankündigen', 'Announcing planned work'], terms: ['checkmk-downtime', 'maintenance-window', 'acknowledgement'],
    prepare: s => ({ ...s, selected: 'APP01', downtimes: {} }),
    task: ['APP01 wird heute zwischen 20 und 22 Uhr aktualisiert und neu gestartet (CHG0050040). Sorgen Sie dafür, dass die Rufbereitschaft dabei nicht unnötig geweckt wird.', 'APP01 will be updated and restarted today between 8 and 10 p.m. (CHG0050040). Make sure the on-call colleague is not woken unnecessarily.'],
    hint: ['Quittieren geht nur bei bestehenden Problemen. Für geplante Arbeiten gibt es eine eigene Funktion.', 'Acknowledging only works for existing problems. There is a separate function for planned work.'],
    done: s => !!s.downtimes.APP01,
    mistake: s => Object.keys(s.acks).some(k => k.startsWith('APP01')) ? ['Eine Quittierung gilt für eine bestehende Meldung. Der Neustart heute Abend würde trotzdem neue Alarme auslösen. Gesucht ist die geplante Downtime.', 'An acknowledgement applies to an existing alert. The restart tonight would still trigger new alerts. You need a scheduled downtime.'] : undefined,
    success: ['Während der Downtime wird weiter geprüft, aber niemand alarmiert. Danach meldet sich das Monitoring wieder normal, falls etwas nicht läuft.', 'During the downtime checks continue, but nobody is alerted. Afterwards monitoring reports normally again if something is not running.'] },
  { id: 'warning', title: ['WARNING richtig einordnen', 'Putting WARNING into context'], terms: ['threshold', 'digital-certificate', 'alert-fatigue'],
    prepare: s => ({ ...s, selected: 'WEB01/cert' }),
    task: ['WEB01 meldet: Das Zertifikat läuft in 12 Tagen ab. Die Webseite funktioniert. Was ist angemessen?', 'WEB01 reports that the certificate expires in 12 days. The website works. What is appropriate?'],
    hint: ['WARNING gibt Ihnen Zeit. Wofür sollten Sie diese Zeit nutzen?', 'WARNING gives you time. What should you use it for?'],
    options: [
      { text: ['Ein Ticket für die geplante Erneuerung anlegen, bevor es zum Ausfall kommt', 'Create a ticket for the planned renewal before an outage occurs'], feedback: ['So wird das Zertifikat in Ruhe erneuert, getestet und dokumentiert.', 'This way the certificate is renewed, tested and documented without stress.'] },
      { text: ['Nachts die Rufbereitschaft anrufen', 'Call the on-call colleague at night'], feedback: ['Es besteht keine akute Störung. Zu viele unnötige Alarme führen dazu, dass echte übersehen werden.', 'There is no acute incident. Too many unnecessary alerts cause real ones to be missed.'] },
      { text: ['Abwarten, bis der Status CRITICAL wird', 'Wait until the state becomes CRITICAL'], feedback: ['Dann bleibt wenig Zeit, und ein abgelaufenes Zertifikat sperrt Benutzer aus. Genau das soll die Warnung verhindern.', 'Then little time remains, and an expired certificate locks users out. That is exactly what the warning should prevent.'] },
      { text: ['Den Schwellenwert so ändern, dass die Warnung verschwindet', 'Change the threshold so that the warning disappears'], feedback: ['Damit verschwindet nur die Meldung, nicht das Problem.', 'That only removes the alert, not the problem.'] },
    ],
    success: ['WARNING heißt: Noch funktioniert alles, aber jemand sollte bald handeln. CRITICAL heißt: Jetzt handeln.', 'WARNING means that everything still works but someone should act soon. CRITICAL means act now.'] },
  { id: 'recheck', title: ['Die Lösung überprüfen', 'Verifying the solution'], terms: ['service-check', 'log-file', 'linux-directories'],
    prepare: s => ({ ...s, selected: 'LINUX01/var', cleaned: true }),
    task: ['Das Linux-Team hat alte Protokolle auf LINUX01 archiviert. Prüfen Sie, ob das Problem wirklich behoben ist, statt auf die nächste automatische Prüfung zu warten.', 'The Linux team has archived old logs on LINUX01. Check whether the problem is really fixed instead of waiting for the next automatic check.'],
    hint: ['Öffnen Sie die Prüfung /var auf LINUX01 und führen Sie sie sofort aus.', 'Open the /var check on LINUX01 and run it immediately.'],
    done: s => s.hosts.find(h => h.id === 'LINUX01')!.checks.find(c => c.id === 'var')!.state === 'OK',
    success: ['Erst eine neue Prüfung bestätigt die Lösung. Halten Sie im Ticket fest, was die Ursache war und wie ein erneutes Volllaufen verhindert wird.', 'Only a new check confirms the solution. Record in the ticket what the cause was and how it will be prevented from filling up again.'] },
]

/** Simulation A: service desk with ticket queue. Company, people and tickets are fictional. */
import type { Bi } from '../types/content'
import { change, ok, stop, type Exercise, type LabState } from './engine'

export type Kind = 'INC' | 'REQ' | 'RITM' | 'SCTASK' | 'CHG'
export type Group = 'desk' | 'client' | 'server' | 'network' | 'm365' | 'security'
export type TState = 'new' | 'progress' | 'waiting' | 'resolved' | 'planned' | 'closed'
export type Level3 = 1 | 2 | 3
export interface Note { by: string; time: string; internal: boolean; text: Bi; template?: string }
export interface Ticket {
  id: string; kind: Kind; title: Bi; caller: string; text: Bi; ci?: string; opened: string
  impact: Level3; urgency: Level3; group: Group; assignee?: string; state: TState
  notes: Note[]; resolution?: Bi; parent?: string; approval?: 'requested' | 'approved'; planned?: Bi
}
export interface DeskState extends LabState { tickets: Ticket[]; selected?: string; tried?: string }

export const ME = 'Sie / You'
export const kinds: Record<Kind, Bi> = {
  INC: ['Störung (Incident)', 'Incident'], REQ: ['Anfrage (Request)', 'Request'], RITM: ['Angeforderte Position (Requested Item)', 'Requested item'],
  SCTASK: ['Aufgabe zu einer Anfrage (Catalog Task)', 'Catalogue task'], CHG: ['Änderung (Change)', 'Change'],
}
export const groups: Record<Group, Bi> = {
  desk: ['Service Desk', 'Service desk'], client: ['Client-Support vor Ort', 'Onsite client support'], server: ['Server und Speicher', 'Servers and storage'],
  network: ['Netzwerk', 'Network'], m365: ['Microsoft 365', 'Microsoft 365'], security: ['IT-Sicherheit', 'IT security'],
}
export const states: Record<TState, Bi> = {
  new: ['Neu', 'New'], progress: ['In Bearbeitung', 'In progress'], waiting: ['Wartet auf Kunde', 'Waiting for customer'],
  resolved: ['Gelöst', 'Resolved'], planned: ['Geplant', 'Scheduled'], closed: ['Geschlossen', 'Closed'],
}
export const levels: Record<Level3, Bi> = { 1: ['1 Hoch', '1 High'], 2: ['2 Mittel', '2 Medium'], 3: ['3 Niedrig', '3 Low'] }
/** Common matrix: priority follows from impact and urgency. */
export const priority = (t: Pick<Ticket, 'impact' | 'urgency'>) => t.impact + t.urgency - 1
export const prioName: Record<number, Bi> = { 1: ['P1 Kritisch', 'P1 Critical'], 2: ['P2 Hoch', 'P2 High'], 3: ['P3 Mittel', 'P3 Moderate'], 4: ['P4 Niedrig', 'P4 Low'], 5: ['P5 Planung', 'P5 Planning'] }
export const sla: Record<number, Bi> = { 1: ['Lösung in 4 Stunden', 'Resolution in 4 hours'], 2: ['Lösung in 8 Stunden', 'Resolution in 8 hours'], 3: ['Lösung in 2 Arbeitstagen', 'Resolution in 2 working days'], 4: ['Lösung in 5 Arbeitstagen', 'Resolution in 5 working days'], 5: ['Nach Vereinbarung', 'By agreement'] }

export const templates: { id: string; name: Bi; text: Bi; internal: boolean }[] = [
  { id: 'webmail', internal: false, name: ['Übergangslösung Webmail', 'Workaround webmail'], text: ['Guten Tag Herr Aydin, wir arbeiten an Ihrem Outlook-Problem. Bis dahin können Sie Ihre E-Mails im Browser über outlook.office.com lesen und schreiben. Ich melde mich spätestens um 14 Uhr bei Ihnen.', 'Dear Mr Aydin, we are working on your Outlook problem. Until then you can read and write your emails in the browser at outlook.office.com. I will contact you by 2 p.m. at the latest.'] },
  { id: 'analysis', internal: true, name: ['Notiz zur Analyse', 'Analysis note'], text: ['Webmail funktioniert, also liegt es nicht am Postfach. Benutzer hat vermutlich ein altes Add-in installiert. Nächster Schritt: Outlook im abgesicherten Modus starten, dann Profil neu anlegen.', 'Webmail works, so the mailbox is not the cause. User has probably installed an old add-in. Next step: start Outlook in safe mode, then create a new profile.'] },
  { id: 'question', internal: false, name: ['Rückfrage Drucker', 'Printer query'], text: ['Guten Tag, können Sie uns bitte den Namen oder Standort des Druckers nennen? Was steht auf dem Display, und können Ihre Kollegen drucken?', 'Hello, could you please tell us the name or location of the printer? What does the display say, and can your colleagues print?'] },
]
export const resolutions: { id: string; text: Bi }[] = [
  { id: 'full', text: ['Identität per Rückruf geprüft. Konto war nach fünf Fehlversuchen gesperrt und wurde entsperrt. Altes Kennwort am Smartphone aktualisiert. Anmeldung mit der Benutzerin getestet.', 'Identity verified by calling back. Account was locked after five failed attempts and has been unlocked. Old password on smartphone updated. Sign-in tested with the user.'] },
  { id: 'short', text: ['Erledigt.', 'Done.'] },
]

const base = { impact: 3 as Level3, urgency: 3 as Level3, group: 'desk' as Group, state: 'new' as TState, notes: [] as Note[] }
export const initial = (): DeskState => ({ tickets: [
  { ...base, id: 'INC0010245', kind: 'INC', opened: '08:05', caller: 'Petra Lindner, Buchhaltung', ci: 'AD-Konto p.lindner', title: ['Benutzerkonto gesperrt', 'User account locked'], text: ['Nach dem Urlaub kann ich mich nicht mehr anmelden. Es steht dort, dass mein Konto gesperrt ist. Um 10 Uhr muss ich die Löhne freigeben.', 'After my holiday I can no longer sign in. It says my account is locked. I have to approve the payroll at 10 a.m.'], impact: 3, urgency: 1 },
  { ...base, id: 'INC0010246', kind: 'INC', opened: '08:20', caller: 'Emre Aydin, Vertrieb', ci: 'NB-0388', title: ['Outlook stellt keine Verbindung zum Server her', 'Outlook cannot connect to the server'], text: ['Outlook zeigt seit heute „Verbindung wird hergestellt“. Im Browser kann ich meine E-Mails sehen.', 'Since today Outlook has been showing "Connecting". I can see my emails in the browser.'], urgency: 2 },
  { ...base, id: 'INC0010247', kind: 'INC', opened: '08:31', caller: 'Lager, Schichtleitung', ci: 'FILESERVER02', title: ['Netzlaufwerk nicht erreichbar', 'Network drive unavailable'], text: ['Laufwerk L: ist bei allen 18 Kollegen im Lager weg. Internet und E-Mail funktionieren. Andere Netzlaufwerke öffnen sich normal. FILESERVER02 antwortet nicht.', 'Drive L: is gone for all 18 colleagues in the warehouse. Internet and email work. Other network drives open normally. FILESERVER02 does not respond.'], impact: 2, urgency: 1 },
  { ...base, id: 'INC0010248', kind: 'INC', opened: '08:44', caller: 'Jonas Weber, Einkauf', title: ['Drucker reagiert nicht', 'Printer not responding'], text: ['Der Drucker geht nicht. Bitte schnell!', 'The printer is not working. Quickly please!'] },
  { ...base, id: 'INC0010249', kind: 'INC', opened: '08:52', caller: 'Monitoring', ci: 'FILESERVER01', group: 'server', title: ['Speicherplatz auf dem Dateiserver kritisch', 'Disk space on the file server critical'], text: ['FILESERVER01, Laufwerk D: 97 % belegt, steigend. Betrifft die Ablagen aller Abteilungen (240 Benutzer). In etwa drei Stunden ist kein Speichern mehr möglich.', 'FILESERVER01, drive D: 97% used, rising. Affects the shares of all departments (240 users). Saving will no longer be possible in about three hours.'] },
  { ...base, id: 'INC0010250', kind: 'INC', opened: '08:58', caller: 'Sabine Kern, Marketing', ci: 'VPN-Gateway', title: ['VPN gestern Abend abgebrochen', 'VPN disconnected yesterday evening'], text: ['Gestern um 20:10 Uhr wurde meine VPN-Verbindung getrennt und ließ sich nicht wieder aufbauen. Heute früh geht alles.', 'Yesterday at 8:10 p.m. my VPN connection was cut and could not be re-established. This morning everything works.'] },
  { ...base, id: 'REQ0020112', kind: 'REQ', opened: '07:50', caller: 'Martin Haas, Vertriebsleitung', state: 'progress', title: ['Neue Mitarbeiterin im Vertrieb', 'New employee in sales'], text: ['Lena Brandt beginnt am 1. Februar. Bitte Laptop und Benutzerkonto bereitstellen.', 'Lena Brandt starts on 1 February. Please provide a laptop and a user account.'] },
  { ...base, id: 'RITM0030118', kind: 'RITM', opened: '07:50', caller: 'Martin Haas, Vertriebsleitung', parent: 'REQ0020112', approval: 'requested', title: ['Laptop Standard', 'Standard laptop'], text: ['Kosten 1.150 Euro, Kostenstelle 4200. Genehmigung durch das Controlling angefordert.', 'Cost 1,150 euros, cost centre 4200. Approval requested from controlling.'] },
  { ...base, id: 'RITM0030119', kind: 'RITM', opened: '07:50', caller: 'Martin Haas, Vertriebsleitung', parent: 'REQ0020112', approval: 'approved', state: 'progress', title: ['Benutzerkonto mit E-Mail', 'User account with email'], text: ['Genehmigt durch die Abteilungsleitung.', 'Approved by the head of department.'] },
  { ...base, id: 'SCTASK0040221', kind: 'SCTASK', opened: '07:51', caller: 'System', parent: 'RITM0030118', group: 'client', title: ['Laptop vorbereiten und übergeben', 'Prepare and hand over laptop'], text: ['Gerät aus dem Lager entnehmen, einrichten, Seriennummer eintragen.', 'Take device from stock, set it up, enter the serial number.'] },
  { ...base, id: 'SCTASK0040222', kind: 'SCTASK', opened: '07:51', caller: 'System', parent: 'RITM0030119', title: ['Benutzerkonto anlegen', 'Create user account'], text: ['Konto in der OU Vertrieb anlegen, Lizenz und Standardgruppen zuweisen.', 'Create account in the Sales OU, assign licence and default groups.'] },
  { ...base, id: 'CHG0050031', kind: 'CHG', opened: '12.01.', caller: 'Team Netzwerk', ci: 'VPN-Gateway', group: 'network', state: 'closed', approval: 'approved', planned: ['Gestern, 20:00 bis 21:00 Uhr', 'Yesterday, 8 to 9 p.m.'], title: ['Update der Firewall', 'Firewall update'], text: ['Neue Firmware auf dem VPN-Gateway. Während des Wartungsfensters sind VPN-Verbindungen unterbrochen. Rollback: vorherige Version einspielen.', 'New firmware on the VPN gateway. VPN connections are interrupted during the maintenance window. Rollback: reinstall the previous version.'] },
  { ...base, id: 'CHG0050032', kind: 'CHG', opened: '14.01.', caller: 'Team Server', ci: 'FILESERVER01', group: 'server', state: 'planned', approval: 'requested', planned: ['Donnerstag, 19:00 bis 20:00 Uhr', 'Thursday, 7 to 8 p.m.'], title: ['Laufwerk D: vergrößern', 'Enlarge drive D:'], text: ['Virtuelle Festplatte um 500 GB erweitern. Risiko gering, kein Neustart erwartet.', 'Extend virtual disk by 500 GB. Low risk, no restart expected.'] },
] })

const upd = (s: DeskState, id: string, patch: Partial<Ticket> | ((t: Ticket) => Partial<Ticket>), say: LabState['say']): DeskState => ({ ...s, tickets: change(s.tickets, id, patch), say })
export const find = (s: DeskState, id: string) => s.tickets.find(t => t.id === id)!

export const select = (id: string) => (s: DeskState): DeskState => ({ ...s, selected: id, say: undefined })
export const take = (id: string) => (s: DeskState) => upd(s, id, { assignee: ME, state: 'progress' }, ok(`${id} ist jetzt Ihnen zugewiesen und in Bearbeitung.`, `${id} is now assigned to you and in progress.`))
export const setLevel = (id: string, field: 'impact' | 'urgency', v: Level3) => (s: DeskState) => { const n = upd(s, id, { [field]: v }, undefined), p = priority(find(n, id)); return { ...n, say: ok(`Priorität wurde neu berechnet: ${prioName[p][0]}.`, `Priority has been recalculated: ${prioName[p][1]}.`) } }
export const setGroup = (id: string, group: Group) => (s: DeskState) => upd(s, id, { group, assignee: undefined }, ok(`${id} liegt jetzt in der Warteschlange „${groups[group][0]}“.`, `${id} is now in the queue "${groups[group][1]}".`))
export const setState = (id: string, state: TState) => (s: DeskState): DeskState => {
  const t = find(s, id)
  if (state === 'resolved' && !t.resolution) return { ...s, tried: id, say: stop('Zum Lösen fehlt die Lösungsbeschreibung. Sie ist ein Pflichtfeld.', 'The resolution notes are missing. They are mandatory for resolving a ticket.') }
  if (t.kind === 'SCTASK' && state === 'progress' && find(s, t.parent!).approval === 'requested') return { ...s, tried: id, say: stop(`Die Genehmigung für ${t.parent} steht noch aus. Die Aufgabe kann noch nicht beginnen.`, `Approval for ${t.parent} is still pending. The task cannot start yet.`) }
  return upd(s, id, { state }, ok(`Status geändert: ${states[state][0]}.`, `State changed: ${states[state][1]}.`))
}
export const addNote = (id: string, internal: boolean, text: Bi, template?: string) => (s: DeskState) =>
  upd(s, id, t => ({ notes: [...t.notes, { by: ME, time: '09:40', internal, text, template }] }), internal
    ? ok('Work Note gespeichert. Nur das IT-Team sieht sie.', 'Work note saved. Only the IT team can see it.')
    : ok('Kommentar gesendet. Der Benutzer erhält ihn per E-Mail.', 'Comment sent. The user receives it by email.'))
export const setResolution = (id: string, text: Bi) => (s: DeskState) => upd(s, id, { resolution: text }, ok('Lösungsbeschreibung eingetragen.', 'Resolution notes entered.'))

const mine = (t: Ticket) => t.notes.filter(n => n.by === ME)
export const exercises: Exercise<DeskState>[] = [
  { id: 'take', title: ['Ein Ticket übernehmen', 'Taking a ticket'], terms: ['ticket', 'assignment-group', 'service-desk'],
    task: ['Frau Lindner kann sich nicht anmelden und braucht bis 10 Uhr Zugriff. Öffnen Sie INC0010245 und übernehmen Sie das Ticket.', 'Ms Lindner cannot sign in and needs access by 10 a.m. Open INC0010245 and take the ticket.'],
    hint: ['Klicken Sie links auf das Ticket. Im Detailbereich gibt es die Schaltfläche „Übernehmen“.', 'Click the ticket on the left. The detail area has a button "Take ticket".'],
    done: s => find(s, 'INC0010245').assignee === ME && find(s, 'INC0010245').state === 'progress',
    success: ['Jetzt sehen alle, dass Sie daran arbeiten. So kümmern sich nicht zwei Personen um dasselbe Ticket, und die Reaktionszeit des SLA ist eingehalten.', 'Now everyone can see that you are working on it. This way two people do not handle the same ticket, and the SLA response time is met.'] },
  { id: 'priority', title: ['Auswirkung und Dringlichkeit einschätzen', 'Assessing impact and urgency'], terms: ['ticket-priority', 'sla', 'disk-usage'],
    task: ['Das Monitoring hat INC0010249 automatisch angelegt, aber mit der niedrigsten Priorität. Lesen Sie die Beschreibung und passen Sie Auswirkung und Dringlichkeit an.', 'Monitoring created INC0010249 automatically, but with the lowest priority. Read the description and adjust impact and urgency.'],
    hint: ['240 Benutzer in allen Abteilungen und nur noch drei Stunden Zeit: Wie viele sind betroffen, und wie schnell muss etwas geschehen?', '240 users in all departments and only three hours left: how many are affected, and how quickly must something happen?'],
    done: s => find(s, 'INC0010249').impact === 1 && find(s, 'INC0010249').urgency === 1,
    mistake: s => { const t = find(s, 'INC0010249'); return t.impact === 1 && t.urgency > 1 ? ['Die Auswirkung stimmt. Bedenken Sie noch die Zeit: In drei Stunden kann niemand mehr speichern.', 'The impact is right. Consider the time as well: in three hours nobody will be able to save.'] : t.urgency === 1 && t.impact > 1 ? ['Die Dringlichkeit stimmt. Betroffen ist aber das ganze Unternehmen, nicht nur ein Team.', 'The urgency is right. But the whole company is affected, not just one team.'] : undefined },
    success: ['Aus hoher Auswirkung und hoher Dringlichkeit ergibt sich P1. Damit gilt das kürzeste SLA, und das Serverteam wird sofort informiert.', 'High impact and high urgency result in P1. The shortest SLA applies, and the server team is informed at once.'] },
  { id: 'group', title: ['Das richtige Team finden', 'Finding the right team'], terms: ['assignment-group', 'file-server', 'escalation'],
    task: ['Im Lager fehlt allen das Laufwerk L:. Lesen Sie INC0010247 genau und weisen Sie das Ticket der passenden Gruppe zu.', 'Everyone in the warehouse is missing drive L:. Read INC0010247 carefully and assign the ticket to the right group.'],
    hint: ['Internet, E-Mail und andere Laufwerke funktionieren. Was haben die Betroffenen gemeinsam, das nicht funktioniert?', 'Internet, email and other drives work. What do those affected have in common that does not work?'],
    done: s => find(s, 'INC0010247').group === 'server',
    mistake: s => ({ network: ['Das Netzwerk scheint in Ordnung zu sein: Internet und andere Server sind erreichbar. Nur ein Server antwortet nicht.', 'The network seems to be fine: internet and other servers can be reached. Only one server does not respond.'], client: ['18 Rechner haben gleichzeitig denselben Fehler. Die Ursache liegt daher kaum an den einzelnen Geräten.', '18 computers have the same fault at the same time. So the individual devices are hardly the cause.'], m365: ['L: ist ein klassisches Netzlaufwerk auf einem eigenen Server, kein Dienst von Microsoft 365.', 'L: is a classic network drive on the company’s own server, not a Microsoft 365 service.'], security: ['Es gibt bisher keinen Hinweis auf einen Angriff. Sollte sich das ändern, wäre das Sicherheitsteam richtig.', 'So far there is no sign of an attack. If that changes, the security team would be right.'] } as Partial<Record<Group, Bi>>)[find(s, 'INC0010247').group],
    success: ['Nur FILESERVER02 antwortet nicht, also ist das Serverteam zuständig. Ihre genaue Beschreibung erspart dem Team die ersten Prüfungen.', 'Only FILESERVER02 does not respond, so the server team is responsible. Your precise description saves the team the first checks.'] },
  { id: 'missing-info', title: ['Fehlende Informationen erkennen', 'Recognising missing information'], terms: ['ticket', 'network-printer', 'troubleshooting'],
    prepare: s => ({ ...s, selected: 'INC0010248' }),
    task: ['In INC0010248 steht nur: „Der Drucker geht nicht. Bitte schnell!“ Was ist der beste nächste Schritt?', 'INC0010248 only says: "The printer is not working. Quickly please!" What is the best next step?'],
    hint: ['Was müssten Sie wissen, um den Fehler überhaupt suchen zu können?', 'What would you need to know to be able to look for the fault at all?'],
    options: [
      { text: ['Nach Druckername, Meldung am Display und weiteren Betroffenen fragen, Status „Wartet auf Kunde“', 'Ask for printer name, message on the display and others affected, state "Waiting for customer"'], feedback: ['Drei gezielte Fragen reichen für den Anfang. Der Status zeigt, warum es gerade nicht weitergeht; in vielen Systemen pausiert dabei das SLA.', 'Three specific questions are enough to start with. The state shows why nothing is happening at the moment; in many systems the SLA pauses meanwhile.'] },
      { text: ['Sofort einen Techniker zum Einkauf schicken', 'Send a technician to purchasing immediately'], feedback: ['Oft lässt sich das Problem in zwei Minuten aus der Ferne lösen. Und der Techniker wüsste nicht einmal, zu welchem Drucker er gehen soll.', 'The problem can often be solved remotely in two minutes. And the technician would not even know which printer to go to.'] },
      { text: ['Das Ticket schließen, weil die Angaben fehlen', 'Close the ticket because the details are missing'], feedback: ['Damit ist dem Benutzer nicht geholfen, und er ruft verärgert wieder an. Nachfragen gehört zu Ihren Aufgaben.', 'This does not help the user, and he will call again annoyed. Asking questions is part of your job.'] },
      { text: ['Die Priorität auf P1 setzen, weil es eilig ist', 'Set the priority to P1 because it is urgent'], feedback: ['„Schnell“ allein ergibt keine hohe Priorität. Entscheidend sind Auswirkung und Dringlichkeit, und beides ist noch unbekannt.', '"Quickly" alone does not justify a high priority. Impact and urgency decide, and both are still unknown.'] },
    ],
    success: ['Mit der Antwort auf diese Fragen können Sie den Fehler gezielt eingrenzen.', 'With the answers to these questions you can narrow down the fault.'] },
  { id: 'notes', title: ['Intern oder für den Kunden?', 'Internal or for the customer?'], terms: ['servicenow', 'workaround', 'outlook'],
    task: ['Öffnen Sie INC0010246. Schicken Sie Herrn Aydin die Übergangslösung mit Webmail als Kommentar. Speichern Sie außerdem Ihre Analyse als Work Note. Sie können Textbausteine verwenden.', 'Open INC0010246. Send Mr Aydin the webmail workaround as a comment. Also save your analysis as a work note. You can use text templates.'],
    hint: ['Wählen Sie zuerst den Textbaustein und dann, ob der Text intern bleibt oder an den Benutzer geht.', 'First choose the template, then whether the text stays internal or goes to the user.'],
    done: s => { const n = mine(find(s, 'INC0010246')); return n.some(x => !x.internal && x.template !== 'analysis') && n.some(x => x.internal) },
    mistake: s => { const n = mine(find(s, 'INC0010246')); return n.some(x => !x.internal && x.template === 'analysis') ? ['Diese Analyse sieht jetzt auch Herr Aydin, mit dem Satz über das alte Add-in. So etwas gehört in die Work Notes. Prüfen Sie vor dem Senden immer den Empfänger.', 'Mr Aydin can now see this analysis too, including the sentence about the old add-in. This belongs in the work notes. Always check the recipient before sending.'] : n.some(x => x.internal && x.template === 'webmail') ? ['Diese Nachricht war für Herrn Aydin gedacht. Als Work Note erfährt er nichts davon.', 'This message was meant for Mr Aydin. As a work note he will not hear about it.'] : undefined },
    success: ['Der Benutzer weiß, wie er weiterarbeiten kann und wann er von Ihnen hört. Das Team findet Ihre Analyse und den nächsten Schritt.', 'The user knows how to keep working and when he will hear from you. The team finds your analysis and the next step.'] },
  { id: 'approval', title: ['Anfrage, Position und Aufgabe', 'Request, item and task'], terms: ['servicenow-req', 'servicenow-ritm', 'servicenow-sctask'],
    prepare: s => ({ ...s, selected: 'SCTASK0040221' }),
    task: ['Für Lena Brandt gibt es eine Anfrage (REQ) mit zwei Positionen (RITM) und je einer Aufgabe (SCTASK). Sehen Sie sich die Einträge an. Dürfen Sie den Laptop schon vorbereiten?', 'There is one request (REQ) for Lena Brandt with two items (RITM) and one task (SCTASK) each. Look at the records. May you prepare the laptop yet?'],
    hint: ['Öffnen Sie RITM0030118 und achten Sie auf das Feld „Genehmigung“.', 'Open RITM0030118 and look at the "Approval" field.'],
    options: [
      { text: ['Nein, die Genehmigung für RITM0030118 steht noch aus', 'No, approval for RITM0030118 is still pending'], feedback: ['Richtig. Das Benutzerkonto (RITM0030119) ist dagegen genehmigt, diese Aufgabe kann beginnen.', 'Correct. The user account (RITM0030119), on the other hand, is approved; that task can begin.'] },
      { text: ['Ja, die Aufgabe SCTASK0040221 ist ja schon angelegt', 'Yes, the task SCTASK0040221 has already been created'], feedback: ['Eine Aufgabe wird oft automatisch angelegt. Ob sie beginnen darf, entscheidet die Genehmigung der Position.', 'A task is often created automatically. Whether it may start depends on the approval of the item.'] },
      { text: ['Ja, denn die Vertriebsleitung hat die Anfrage selbst gestellt', 'Yes, because the head of sales submitted the request personally'], feedback: ['Die Bestellung kostet Geld einer Kostenstelle. Hier muss zusätzlich das Controlling zustimmen.', 'The order costs a cost centre money. Controlling has to agree as well here.'] },
    ],
    success: ['REQ ist der Einkaufswagen, RITM die einzelne Position mit Genehmigung, SCTASK die konkrete Arbeit. Bezeichnungen und Regeln unterscheiden sich je nach Unternehmen.', 'REQ is the shopping basket, RITM the single item with its approval, SCTASK the actual work. Names and rules differ between companies.'] },
  { id: 'change', title: ['Störung oder geplante Arbeit?', 'Incident or planned work?'], terms: ['servicenow-chg', 'maintenance-window', 'vpn'],
    prepare: s => ({ ...s, selected: 'INC0010250' }),
    task: ['Frau Kern meldet in INC0010250, dass ihr VPN gestern um 20:10 Uhr abgebrochen ist. Welcher Eintrag erklärt das?', 'In INC0010250 Ms Kern reports that her VPN was cut yesterday at 8:10 p.m. Which record explains this?'],
    hint: ['Vergleichen Sie Uhrzeit und betroffenes System mit den Changes.', 'Compare the time and the affected system with the changes.'],
    options: [
      { text: ['CHG0050031, das Firewall-Update im Wartungsfenster', 'CHG0050031, the firewall update in the maintenance window'], feedback: ['Zeit und System passen genau. Sie können Frau Kern erklären, dass es geplante Arbeiten waren, und den Change im Ticket verlinken.', 'Time and system match exactly. You can explain to Ms Kern that it was planned work and link the change in the ticket.'] },
      { text: ['CHG0050032, die Erweiterung von Laufwerk D:', 'CHG0050032, the enlargement of drive D:'], feedback: ['Dieser Change betrifft den Dateiserver und findet erst am Donnerstag statt.', 'This change concerns the file server and will only take place on Thursday.'] },
      { text: ['INC0010247, das fehlende Netzlaufwerk', 'INC0010247, the missing network drive'], feedback: ['Dieser Server ist erst seit heute Morgen nicht erreichbar und hat mit dem VPN nichts zu tun.', 'This server has only been unavailable since this morning and has nothing to do with the VPN.'] },
    ],
    success: ['Ein Blick in den Change-Kalender spart oft lange Fehlersuche. Prüfen Sie trotzdem, ob die Ankündigung alle Benutzer erreicht hat.', 'A look at the change calendar often saves a long search. Still check whether the announcement reached all users.'] },
  { id: 'resolve', title: ['Ein Ticket richtig abschließen', 'Closing a ticket properly'], terms: ['ticket', 'account-lockout', 'identity-verification'],
    prepare: s => ({ ...s, selected: 'INC0010245', tried: undefined, tickets: change(s.tickets, 'INC0010245', { assignee: ME, state: 'progress', resolution: undefined }) }),
    task: ['Das Konto von Frau Lindner ist entsperrt, und sie hat bestätigt, dass die Anmeldung funktioniert. Lösen Sie INC0010245 mit einer Beschreibung, die auch in einem halben Jahr noch hilft.', 'Ms Lindner’s account is unlocked, and she has confirmed that signing in works. Resolve INC0010245 with notes that will still help in six months.'],
    hint: ['Füllen Sie zuerst das Feld „Lösung“ aus. Erst danach lässt sich der Status auf „Gelöst“ setzen.', 'Fill in the "Resolution" field first. Only then can the state be set to "Resolved".'],
    done: s => { const t = find(s, 'INC0010245'); return t.state === 'resolved' && (t.resolution?.[0].length ?? 0) >= 40 },
    mistake: s => { const t = find(s, 'INC0010245'); return t.state === 'resolved' ? ['„Erledigt“ hilft niemandem, wenn das Konto nächste Woche wieder gesperrt ist. Beschreiben Sie Ursache, Schritte und Test.', '"Done" helps nobody if the account is locked again next week. Describe cause, steps and test.'] : s.tried === 'INC0010245' && !t.resolution ? ['Ohne Lösungsbeschreibung nimmt das System den Status nicht an. Tragen Sie zuerst ein, was die Ursache war und was Sie getan haben.', 'The system does not accept the state without resolution notes. First enter what the cause was and what you did.'] : undefined },
    success: ['Ursache, Lösung und Test sind dokumentiert, ebenso die Identitätsprüfung. Viele Systeme schließen gelöste Tickets nach einigen Tagen automatisch.', 'Cause, solution and test are documented, and so is the identity check. Many systems close resolved tickets automatically after a few days.'] },
]

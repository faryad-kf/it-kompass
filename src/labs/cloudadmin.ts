/** Simulation E: administration of a fictional Microsoft 365 tenant, reduced to the ideas that matter in support. */
import type { Bi } from '../types/content'
import { change, ok, stop, weakProof, type Exercise, type LabState, type Proof } from './engine'

export type Licence = 'premium' | 'basic'
export interface User { id: string; name: string; job: Bi; blocked: boolean; licences: Licence[]; mfa: Bi | null; sessions: number; groups: string[] }
export interface SignIn { id: string; user: string; time: string; place: Bi; app: string; result: 'ok' | 'failed'; reason: Bi }
export interface Device { id: string; user: string; kind: Bi; compliant: boolean; note: Bi; state: 'active' | 'retired' | 'wiped'; owner: 'company' | 'private' }
export interface Mailbox { id: string; name: Bi; full: string[]; sendAs: string[] }
export interface CloudState extends LabState {
  tab: 'users' | 'mailboxes' | 'devices' | 'signins'
  selected?: string
  users: User[]; signIns: SignIn[]; devices: Device[]; mailboxes: Mailbox[]
  seats: Record<Licence, number>
  proof: Record<string, Proof>
  informed: string[]
  tried?: string
}
export const licences: Record<Licence, string> = { premium: 'Microsoft 365 Business Premium', basic: 'Microsoft 365 Business Basic' }
export const licenceInfo: Record<Licence, Bi> = {
  premium: ['Desktop-Apps, E-Mail, Teams, Intune', 'Desktop apps, email, Teams, Intune'],
  basic: ['Web-Apps, E-Mail, Teams', 'Web apps, email, Teams'],
}
export const upn = (id: string) => `${id}@alpenblick.example`

const phone: Bi = ['Authenticator-App auf dem Smartphone', 'Authenticator app on smartphone']
export const initial = (): CloudState => ({ tab: 'users', proof: {}, informed: [], seats: { premium: 6, basic: 5 },
  users: [
    { id: 'p.lindner', name: 'Petra Lindner', job: ['Buchhaltung', 'Accounting'], blocked: false, licences: ['premium'], mfa: phone, sessions: 2, groups: ['Buchhaltung'] },
    { id: 'j.weber', name: 'Jonas Weber', job: ['Einkauf', 'Purchasing'], blocked: false, licences: ['premium'], mfa: phone, sessions: 2, groups: ['Einkauf'] },
    { id: 'e.aydin', name: 'Emre Aydin', job: ['Vertrieb', 'Sales'], blocked: false, licences: ['premium'], mfa: phone, sessions: 3, groups: ['Vertrieb'] },
    { id: 's.kern', name: 'Sabine Kern', job: ['Marketing', 'Marketing'], blocked: false, licences: ['premium'], mfa: phone, sessions: 2, groups: ['Marketing'] },
    { id: 'l.brandt', name: 'Lena Brandt', job: ['Vertrieb, neu', 'Sales, new'], blocked: false, licences: [], mfa: null, sessions: 0, groups: ['Vertrieb'] },
  ],
  signIns: [
    { id: 's1', user: 'j.weber', time: '08:14', place: ['Linz, Österreich', 'Linz, Austria'], app: 'Outlook', result: 'failed', reason: ['Durch Conditional Access blockiert: Gerät ist nicht konform', 'Blocked by Conditional Access: device is not compliant'] },
    { id: 's2', user: 'p.lindner', time: '08:02', place: ['Linz, Österreich', 'Linz, Austria'], app: 'Teams', result: 'ok', reason: ['Kennwort und MFA erfolgreich', 'Password and MFA successful'] },
    { id: 's3', user: 's.kern', time: '07:55', place: ['Linz, Österreich', 'Linz, Austria'], app: 'Outlook', result: 'ok', reason: ['Kennwort und MFA erfolgreich', 'Password and MFA successful'] },
    { id: 's4', user: 's.kern', time: '08:21', place: ['Unbekannter Standort, 6.800 km entfernt', 'Unknown location, 6,800 km away'], app: 'Exchange Online', result: 'ok', reason: ['Kennwort und MFA erfolgreich, neues Gerät', 'Password and MFA successful, new device'] },
    { id: 's5', user: 'e.aydin', time: '07:40', place: ['Graz, Österreich', 'Graz, Austria'], app: 'Outlook', result: 'failed', reason: ['MFA nicht bestätigt: Zeitüberschreitung', 'MFA not confirmed: timed out'] },
  ],
  devices: [
    { id: 'NB-0402', user: 'j.weber', kind: ['Laptop, Windows 11', 'Laptop, Windows 11'], compliant: false, note: ['Richtlinie verletzt: BitLocker ist nicht aktiv', 'Policy violated: BitLocker is not active'], state: 'active', owner: 'company' },
    { id: 'NB-0388', user: 'e.aydin', kind: ['Laptop, Windows 11', 'Laptop, Windows 11'], compliant: true, note: ['Alle Richtlinien erfüllt', 'All policies met'], state: 'active', owner: 'company' },
    { id: 'PH-0117', user: 'e.aydin', kind: ['Firmenhandy, Android', 'Company phone, Android'], compliant: true, note: ['Alle Richtlinien erfüllt', 'All policies met'], state: 'active', owner: 'company' },
    { id: 'PRIV-PL', user: 'p.lindner', kind: ['Privates iPhone, mit Firmendaten', 'Private iPhone, with company data'], compliant: true, note: ['Alle Richtlinien erfüllt', 'All policies met'], state: 'active', owner: 'private' },
  ],
  mailboxes: [
    { id: 'info', name: ['Allgemeine Anfragen', 'General enquiries'], full: ['e.aydin'], sendAs: ['e.aydin'] },
    { id: 'rechnung', name: ['Rechnungseingang', 'Incoming invoices'], full: ['p.lindner'], sendAs: [] },
  ],
})

export const user = (s: CloudState, id: string) => s.users.find(x => x.id === id)!
export const used = (s: CloudState, l: Licence) => s.users.filter(u => u.licences.includes(l)).length + (l === 'premium' ? 0 : 3)
const done = (s: CloudState, de: string, en: string, patch: Partial<CloudState>): CloudState => ({ ...s, tried: undefined, ...patch, say: ok(de, en) })
const no = (s: CloudState, tried: string, de: string, en: string): CloudState => ({ ...s, tried, say: stop(de, en) })
const setUser = (s: CloudState, id: string, patch: Partial<User>) => ({ users: change(s.users, id, patch) })

export const tab = (t: CloudState['tab']) => (s: CloudState): CloudState => ({ ...s, tab: t, selected: undefined, say: undefined })
export const select = (id: string) => (s: CloudState): CloudState => ({ ...s, selected: id, tried: undefined, say: undefined })
export const verify = (id: string, p: Proof) => (s: CloudState): CloudState => p === 'callback'
  ? done(s, 'Identität durch Rückruf bestätigt.', 'Identity confirmed by calling back.', { proof: { ...s.proof, [id]: p } })
  : { ...no(s, `proof:${id}`, 'Dieser Nachweis ist laut Richtlinie nicht ausreichend.', 'According to policy this proof is not sufficient.'), proof: { ...s.proof, [id]: p } }
export const toggleLicence = (id: string, l: Licence) => (s: CloudState): CloudState => {
  const u = user(s, id), has = u.licences.includes(l)
  if (!has && used(s, l) >= s.seats[l]) return no(s, `seats:${l}`, 'Keine freie Lizenz verfügbar.', 'No free licence available.')
  return done(s, has ? 'Lizenz entfernt.' : 'Lizenz zugewiesen. Postfach und Apps stehen nach einigen Minuten bereit.', has ? 'Licence removed.' : 'Licence assigned. Mailbox and apps will be ready after a few minutes.', setUser(s, id, { licences: has ? u.licences.filter(x => x !== l) : [...u.licences, l] }))
}
export const resetMfa = (id: string) => (s: CloudState): CloudState => s.proof[id] !== 'callback'
  ? no(s, `mfa:${id}`, 'Zuerst muss die Identität geprüft werden.', 'Identity has to be verified first.')
  : done(s, 'Bisherige Methode entfernt. Bei der nächsten Anmeldung wird MFA neu eingerichtet.', 'Previous method removed. MFA will be set up again at the next sign-in.', setUser(s, id, { mfa: null }))
export const setBlocked = (id: string, blocked: boolean) => (s: CloudState) => done(s, blocked ? 'Anmeldung blockiert. Bestehende Sitzungen laufen noch weiter.' : 'Anmeldung wieder erlaubt.', blocked ? 'Sign-in blocked. Existing sessions are still active.' : 'Sign-in allowed again.', setUser(s, id, { blocked }))
export const revoke = (id: string) => (s: CloudState) => done(s, 'Alle Sitzungen wurden beendet.', 'All sessions have been revoked.', setUser(s, id, { sessions: 0 }))
export const inform = (id: string) => (s: CloudState) => done(s, 'Meldung an die IT-Sicherheit gesendet.', 'Report sent to IT security.', { informed: [...s.informed, id] })
export const setAccess = (box: string, kind: 'full' | 'sendAs', id: string, on: boolean) => (s: CloudState) => done(s, on ? 'Berechtigung erteilt. Es kann bis zu einer Stunde dauern, bis sie wirkt.' : 'Berechtigung entfernt.', on ? 'Permission granted. It can take up to an hour to take effect.' : 'Permission removed.', { mailboxes: change(s.mailboxes, box, m => ({ [kind]: on ? [...m[kind], id] : m[kind].filter(x => x !== id) })) })
export const fixDevice = (id: string) => (s: CloudState) => done(s, 'BitLocker wurde aktiviert, der Laptop hat sich neu gemeldet und ist jetzt konform.', 'BitLocker has been activated, the laptop has checked in again and is now compliant.', { devices: change(s.devices, id, { compliant: true, note: ['Alle Richtlinien erfüllt', 'All policies met'] }) })
export const deviceAction = (id: string, state: 'retired' | 'wiped') => (s: CloudState) => done(s, state === 'wiped' ? `${id} wird auf Werkseinstellungen zurückgesetzt. Alle Daten auf dem Gerät werden gelöscht.` : `Firmendaten werden von ${id} entfernt. Private Daten bleiben erhalten.`, state === 'wiped' ? `${id} is being reset to factory settings. All data on the device is deleted.` : `Company data is being removed from ${id}. Private data is kept.`, { devices: change(s.devices, id, { state }) })

const fresh = (s: CloudState, t: CloudState['tab']): CloudState => ({ ...initial(), tab: t, proof: s.proof })
export const exercises: Exercise<CloudState>[] = [
  { id: 'licence', title: ['Eine Lizenz zuweisen', 'Assigning a licence'], terms: ['microsoft-365', 'm365-licensing', 'm365-admin-center'],
    prepare: s => fresh(s, 'users'),
    task: ['Lena Brandt hat ein Konto, aber kein Postfach. Laut Antrag braucht sie Outlook als installiertes Programm und einen verwalteten Laptop. Weisen Sie die passende Lizenz zu.', 'Lena Brandt has an account but no mailbox. According to the request she needs Outlook as an installed program and a managed laptop. Assign the right licence.'],
    hint: ['Vergleichen Sie, was die beiden Lizenzen enthalten. Nur eine bringt Desktop-Apps und Intune mit.', 'Compare what the two licences contain. Only one includes desktop apps and Intune.'],
    done: s => { const l = user(s, 'l.brandt').licences; return l.includes('premium') && !l.includes('basic') },
    mistake: s => user(s, 'l.brandt').licences.includes('basic') ? ['Business Basic enthält nur die Web-Apps und kein Intune. Entfernen Sie die Lizenz wieder, sonst kostet sie unnötig Geld.', 'Business Basic only contains the web apps and no Intune. Remove the licence again, otherwise it costs money unnecessarily.'] : undefined,
    success: ['„Kein Postfach“ heißt bei neuen Benutzern fast immer: keine Lizenz. In vielen Firmen werden Lizenzen automatisch über Gruppen vergeben.', 'For new users "no mailbox" almost always means no licence. In many companies licences are assigned automatically through groups.'] },
  { id: 'signin', title: ['Das Anmeldeprotokoll lesen', 'Reading the sign-in log'], terms: ['conditional-access', 'device-compliance', 'microsoft-intune'],
    prepare: s => fresh(s, 'signins'),
    task: ['Jonas Weber: „Mein Kennwort stimmt, aber Outlook lässt mich nicht hinein.“ Finden Sie den Grund im Anmeldeprotokoll und beheben Sie ihn am richtigen Ort.', 'Jonas Weber: "My password is correct, but Outlook does not let me in." Find the reason in the sign-in log and fix it in the right place.'],
    hint: ['Das Protokoll nennt das Gerät als Grund. Wechseln Sie zu „Geräte“ und sehen Sie nach, welche Richtlinie verletzt ist.', 'The log gives the device as the reason. Go to "Devices" and see which policy is violated.'],
    done: s => s.devices.find(d => d.id === 'NB-0402')!.compliant,
    mistake: s => user(s, 'j.weber').mfa === null || s.tried === 'mfa:j.weber' ? ['Kennwort und MFA waren nicht das Problem. Lesen Sie die Begründung im Protokoll noch einmal genau.', 'Password and MFA were not the problem. Read the reason in the log carefully once more.'] : undefined,
    success: ['Conditional Access hat richtig gearbeitet: Ein unverschlüsselter Laptop soll nicht an Firmendaten kommen. Sie haben die Ursache behoben, nicht die Regel umgangen.', 'Conditional Access did its job: an unencrypted laptop must not reach company data. You fixed the cause and did not bypass the rule.'] },
  { id: 'mfa', title: ['Neues Smartphone, MFA neu einrichten', 'New smartphone, setting up MFA again'], terms: ['mfa', 'identity-verification', 'social-engineering'],
    prepare: s => { const f = fresh(s, 'users'); return { ...f, proof: {}, selected: 'e.aydin' } },
    task: ['Emre Aydin ruft von einer unbekannten Nummer an: Er hat ein neues Smartphone und kommt nicht mehr in sein Konto. Helfen Sie ihm nach dem richtigen Verfahren.', 'Emre Aydin calls from an unknown number: he has a new smartphone and can no longer get into his account. Help him using the correct procedure.'],
    hint: ['Genau so beginnen auch Betrugsversuche. Prüfen Sie zuerst, ob er es wirklich ist.', 'Fraud attempts begin exactly like this. First check that it is really him.'],
    done: s => user(s, 'e.aydin').mfa === null && s.proof['e.aydin'] === 'callback',
    mistake: s => s.tried === 'mfa:e.aydin' ? ['Wer MFA zurücksetzen lässt, übernimmt mit dem Kennwort das ganze Konto. Ohne Prüfung der Identität darf das nie geschehen.', 'Anyone who gets MFA reset can take over the whole account together with the password. This must never happen without verifying identity.'] : s.tried === 'proof:e.aydin' ? weakProof : undefined,
    success: ['Er richtet die App jetzt neu ein, am besten während Sie noch am Telefon sind. Viele Firmen nutzen dafür einen befristeten Zugangscode (Temporary Access Pass).', 'He now sets the app up again, ideally while you are still on the phone. Many companies use a time-limited code for this (Temporary Access Pass).'] },
  { id: 'mailbox', title: ['Freigegebenes Postfach: lesen oder auch senden?', 'Shared mailbox: read or also send?'], terms: ['shared-mailbox', 'exchange-online', 'least-privilege'],
    prepare: s => fresh(s, 'mailboxes'),
    task: ['Genehmigter Antrag: Sabine Kern soll das Postfach „info“ öffnen und Antworten mit der Absenderadresse info@ verschicken. Erteilen Sie die nötigen Rechte.', 'Approved request: Sabine Kern should open the "info" mailbox and send replies from the address info@. Grant the necessary permissions.'],
    hint: ['Es sind zwei verschiedene Rechte: eines zum Öffnen und eines für den Absender.', 'Two different permissions are involved: one for opening and one for the sender address.'],
    done: s => { const m = s.mailboxes.find(x => x.id === 'info')!; return m.full.includes('s.kern') && m.sendAs.includes('s.kern') },
    mistake: s => { const m = s.mailboxes.find(x => x.id === 'info')!, r = s.mailboxes.find(x => x.id === 'rechnung')!; return r.full.includes('s.kern') || r.sendAs.includes('s.kern') ? ['Das ist das Postfach für Rechnungen. Dafür gibt es keine Genehmigung. Entfernen Sie das Recht wieder.', 'This is the invoices mailbox. There is no approval for it. Remove the permission again.'] : m.full.includes('s.kern') ? ['Lesen kann sie jetzt. Beim Antworten käme aber noch eine Fehlermeldung, weil ein Recht fehlt.', 'She can read now. But replying would still produce an error message, because one permission is missing.'] : undefined },
    success: ['„Vollzugriff“ öffnet das Postfach, „Senden als“ erlaubt den Absender. Dass eines der beiden vergessen wurde, ist ein sehr häufiges Ticket.', '"Full access" opens the mailbox, "Send as" allows the sender address. Forgetting one of the two is a very common ticket.'] },
  { id: 'suspicious', title: ['Verdächtige Anmeldung', 'Suspicious sign-in'], terms: ['security-incident', 'phishing', 'microsoft-entra-id'],
    prepare: s => fresh(s, 'signins'),
    task: ['Im Anmeldeprotokoll passt etwas nicht zusammen. Finden Sie das betroffene Konto, stoppen Sie den Zugriff und informieren Sie die zuständige Stelle.', 'Something in the sign-in log does not add up. Find the affected account, stop the access and inform the responsible team.'],
    hint: ['Wer war um 07:55 Uhr in Linz und 26 Minuten später 6.800 km entfernt? Öffnen Sie dann dieses Konto unter „Benutzer“: Es sind drei Schritte.', 'Who was in Linz at 7:55 a.m. and 6,800 km away 26 minutes later? Then open this account under "Users": there are three steps.'],
    done: s => user(s, 's.kern').blocked && user(s, 's.kern').sessions === 0 && s.informed.includes('s.kern'),
    mistake: s => s.users.some(u => u.id !== 's.kern' && u.blocked) ? ['Dieses Konto ist unauffällig. Mit der Sperre kann die Person jetzt nicht arbeiten. Heben Sie sie wieder auf und vergleichen Sie Orte und Uhrzeiten.', 'This account looks normal. With the block the person cannot work now. Remove it and compare places and times.'] : undefined,
    success: ['Sperren allein genügt nicht, weil offene Sitzungen weiterlaufen. Das Sicherheitsteam lässt nun das Kennwort ändern und prüft MFA-Methoden, Weiterleitungsregeln und gelesene E-Mails. Frau Kern informieren Sie telefonisch, nicht per E-Mail.', 'Blocking alone is not enough because open sessions continue. The security team now has the password changed and checks MFA methods, forwarding rules and which emails were read. Inform Ms Kern by phone, not by email.'] },
  { id: 'lost', title: ['Verlorenes Firmenhandy', 'Lost company phone'], terms: ['mobile-device-management', 'microsoft-intune', 'security-incident'],
    prepare: s => fresh(s, 'devices'),
    task: ['Emre Aydin hat sein Firmenhandy im Zug verloren und persönlich im Büro gemeldet. Der Verlust ist bestätigt, das Löschen freigegeben. Schützen Sie die Daten.', 'Emre Aydin lost his company phone on the train and reported it in person at the office. The loss is confirmed and deletion approved. Protect the data.'],
    hint: ['Das Gerät gehört der Firma und ist in fremden Händen. Welche der beiden Aktionen entfernt wirklich alles?', 'The device belongs to the company and is in someone else’s hands. Which of the two actions really removes everything?'],
    done: s => s.devices.find(d => d.id === 'PH-0117')!.state === 'wiped' && s.devices.every(d => d.id === 'PH-0117' || d.state === 'active'),
    mistake: s => s.devices.some(d => d.id !== 'PH-0117' && d.state !== 'active') ? ['Das war das falsche Gerät. In der Praxis wären jetzt Daten verloren. Vergleichen Sie vor dem Löschen immer Gerätename und Benutzer. Starten Sie die Aufgabe neu.', 'That was the wrong device. In practice data would now be lost. Always compare device name and user before wiping. Start the exercise again.'] : s.devices.find(d => d.id === 'PH-0117')!.state === 'retired' ? ['Damit verschwinden nur die Firmendaten. Diese Aktion passt zu privaten Geräten beim Austritt. Bei einem verlorenen Firmenhandy setzt man das ganze Gerät zurück. Starten Sie die Aufgabe neu.', 'This only removes company data. This action suits private devices when someone leaves. With a lost company phone the whole device is reset. Start the exercise again.'] : undefined,
    success: ['Merken Sie sich den Unterschied: „Zurücksetzen“ (Wipe) löscht alles, „Abkoppeln“ (Retire) nur die Firmendaten. Zusätzlich werden die Sitzungen beendet und die SIM-Karte gesperrt.', 'Remember the difference: "Wipe" deletes everything, "Retire" only company data. In addition, sessions are revoked and the SIM card is blocked.'] },
  { id: 'where', title: ['Welches Admin Center?', 'Which admin centre?'], terms: ['m365-admin-center', 'microsoft-entra-id', 'microsoft-intune'],
    task: ['In dieser Übung liegt alles an einem Ort. In Wirklichkeit gibt es mehrere Admin Center. Wo sehen Sie nach, warum ein Laptop als „nicht konform“ gilt?', 'In this exercise everything is in one place. In reality there are several admin centres. Where do you check why a laptop counts as "not compliant"?'],
    hint: ['Welcher Dienst verwaltet Geräte und ihre Richtlinien?', 'Which service manages devices and their policies?'],
    options: [
      { text: ['Im Intune Admin Center', 'In the Intune admin center'], feedback: ['Dort stehen Geräte, Richtlinien und der genaue Grund für „nicht konform“.', 'It shows devices, policies and the exact reason for "not compliant".'] },
      { text: ['Im Exchange Admin Center', 'In the Exchange admin center'], feedback: ['Dort geht es um Postfächer, Verteiler und den Weg der E-Mails.', 'That is about mailboxes, distribution lists and the path of emails.'] },
      { text: ['Im Teams Admin Center', 'In the Teams admin center'], feedback: ['Dort verwalten Sie Teams, Besprechungen und Telefonie.', 'There you manage teams, meetings and telephony.'] },
    ],
    success: ['Benutzer und Lizenzen: Microsoft 365 Admin Center. Anmeldung und MFA: Entra Admin Center. Geräte: Intune. Postfächer: Exchange. Diese Zuordnung wird in Gesprächen gern gefragt.', 'Users and licences: Microsoft 365 admin center. Sign-in and MFA: Entra admin center. Devices: Intune. Mailboxes: Exchange. Interviewers like to ask about this.'] },
]

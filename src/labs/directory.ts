/** Simulation C: directory of a fictional company, inspired by "Active Directory Users and Computers". */
import type { Bi } from '../types/content'
import { change, ok, stop, weakProof, type Exercise, type LabState, type Proof } from './engine'

export interface User { id: string; name: string; ou: string; job: Bi; enabled: boolean; locked: boolean; mustChange: boolean; groups: string[]; info?: Bi }
export interface Computer { id: string; ou: string; info: Bi }
export interface Request { id: string; text: Bi; approved: boolean }
export interface DirState extends LabState {
  ou: string; selected?: string
  users: User[]; computers: Computer[]
  proof: Record<string, Proof>
  tried?: string
}

export const ous: { id: string; name: Bi; parent?: string }[] = [
  { id: 'users', name: ['Benutzer', 'Users'] },
  { id: 'accounting', name: ['Buchhaltung', 'Accounting'], parent: 'users' }, { id: 'purchasing', name: ['Einkauf', 'Purchasing'], parent: 'users' },
  { id: 'sales', name: ['Vertrieb', 'Sales'], parent: 'users' }, { id: 'it', name: ['IT', 'IT'], parent: 'users' },
  { id: 'computers', name: ['Computers (Standardcontainer)', 'Computers (default container)'] }, { id: 'laptops', name: ['Laptops', 'Laptops'] },
  { id: 'left', name: ['Ausgeschieden', 'Leavers'] },
]
export const groupInfo: Record<string, Bi> = {
  GG_Alle_Mitarbeiter: ['Alle Mitarbeiter: Intranet und Drucker', 'All employees: intranet and printers'],
  GG_Buchhaltung: ['Team Buchhaltung', 'Accounting team'], GG_Einkauf: ['Team Einkauf', 'Purchasing team'], GG_Vertrieb: ['Team Vertrieb', 'Sales team'],
  FS_Einkauf_Lesen: ['Ordner Einkauf: lesen', 'Purchasing folder: read'], FS_Einkauf_Aendern: ['Ordner Einkauf: lesen und ändern', 'Purchasing folder: read and modify'],
  VPN_Benutzer: ['Fernzugriff über VPN', 'Remote access via VPN'], 'Domänen-Admins': ['Voller Zugriff auf die gesamte Domäne', 'Full access to the entire domain'],
}
export const requests: Request[] = [
  { id: 'RITM0030140', approved: true, text: ['Emre Aydin (Vertrieb) soll Preislisten im Ordner Einkauf nachschlagen können. Genehmigt von der Leitung Einkauf: nur Lesezugriff.', 'Emre Aydin (Sales) should be able to look up price lists in the Purchasing folder. Approved by the head of purchasing: read access only.'] },
  { id: 'RITM0030141', approved: false, text: ['Sabine Kern (Vertrieb) möchte Zugriff auf den Ordner Buchhaltung. Genehmigung: noch offen.', 'Sabine Kern (Sales) would like access to the Accounting folder. Approval: still pending.'] },
  { id: 'RITM0030142', approved: true, text: ['Lena Brandt beginnt am 1. Februar im Vertrieb. Konto mit Standardgruppen und VPN. Genehmigt von der Leitung Vertrieb.', 'Lena Brandt starts in sales on 1 February. Account with default groups and VPN. Approved by the head of sales.'] },
  { id: 'RITM0030143', approved: true, text: ['Milan Novak (Einkauf) verlässt das Unternehmen heute um 17 Uhr. Auftrag der Personalabteilung. Daten 90 Tage aufbewahren.', 'Milan Novak (Purchasing) leaves the company today at 5 p.m. Instruction from HR. Keep data for 90 days.'] },
]

const u = (id: string, name: string, ou: string, job: Bi, groups: string[], x: Partial<User> = {}): User => ({ id, name, ou, job, groups: ['GG_Alle_Mitarbeiter', ...groups], enabled: true, locked: false, mustChange: false, ...x })
export const initial = (): DirState => ({ ou: 'accounting', proof: {}, users: [
  u('p.lindner', 'Petra Lindner', 'accounting', ['Lohnverrechnung', 'Payroll'], ['GG_Buchhaltung', 'VPN_Benutzer'], { locked: true, info: ['Gesperrt seit 07:58 Uhr, 5 Fehlversuche. Kennwort vor 2 Tagen geändert.', 'Locked since 7:58 a.m., 5 failed attempts. Password changed 2 days ago.'] }),
  u('t.hofer', 'Thomas Hofer', 'accounting', ['Buchhalter', 'Accountant'], ['GG_Buchhaltung'], { enabled: false, info: ['Deaktiviert am 02.01. auf Anweisung der Personalabteilung.', 'Disabled on 2 January on instruction from HR.'] }),
  u('j.weber', 'Jonas Weber', 'purchasing', ['Einkäufer', 'Buyer'], ['GG_Einkauf', 'FS_Einkauf_Aendern']),
  u('m.novak', 'Milan Novak', 'purchasing', ['Einkäufer', 'Buyer'], ['GG_Einkauf', 'FS_Einkauf_Aendern', 'VPN_Benutzer']),
  u('e.aydin', 'Emre Aydin', 'sales', ['Außendienst', 'Field sales'], ['GG_Vertrieb', 'VPN_Benutzer']),
  u('s.kern', 'Sabine Kern', 'sales', ['Marketing', 'Marketing'], ['GG_Vertrieb']),
], computers: [
  { id: 'NB-0417', ou: 'computers', info: ['Neuer Laptop, gestern in die Domäne aufgenommen. Erhält keine Laptop-Richtlinien (WLAN, BitLocker).', 'New laptop, joined to the domain yesterday. Does not receive the laptop policies (Wi-Fi, BitLocker).'] },
  { id: 'NB-0388', ou: 'laptops', info: ['Laptop von Emre Aydin', 'Emre Aydin’s laptop'] },
] })

export const user = (s: DirState, id: string) => s.users.find(x => x.id === id)
const say = (s: DirState, de: string, en: string, patch: Partial<DirState> = {}): DirState => ({ ...s, tried: undefined, ...patch, say: ok(de, en) })
const refuse = (s: DirState, tried: string, de: string, en: string): DirState => ({ ...s, tried, say: stop(de, en) })
const needsProof = (s: DirState, id: string) => s.proof[id] !== 'callback'

export const open = (ou: string) => (s: DirState): DirState => ({ ...s, ou, selected: undefined, say: undefined })
export const select = (id: string) => (s: DirState): DirState => ({ ...s, selected: id, tried: undefined, say: undefined })
export const verify = (id: string, p: Proof) => (s: DirState): DirState => p === 'callback'
  ? say(s, 'Identität durch Rückruf bestätigt.', 'Identity confirmed by calling back.', { proof: { ...s.proof, [id]: p } })
  : { ...refuse(s, `proof:${id}`, 'Dieser Nachweis ist laut Richtlinie nicht ausreichend.', 'According to policy this proof is not sufficient.'), proof: { ...s.proof, [id]: p } }
export const unlock = (id: string) => (s: DirState) => needsProof(s, id)
  ? refuse(s, `unlock:${id}`, 'Zuerst muss die Identität geprüft werden.', 'Identity has to be verified first.')
  : say(s, 'Konto entsperrt.', 'Account unlocked.', { users: change(s.users, id, { locked: false }) })
export const resetPassword = (id: string) => (s: DirState) => needsProof(s, id)
  ? refuse(s, `reset:${id}`, 'Zuerst muss die Identität geprüft werden.', 'Identity has to be verified first.')
  : say(s, 'Neues Startkennwort gesetzt. Es muss bei der nächsten Anmeldung geändert werden.', 'New initial password set. It must be changed at the next sign-in.', { users: change(s.users, id, { mustChange: true }) })
export const setEnabled = (id: string, enabled: boolean) => (s: DirState) => say(s, enabled ? 'Konto aktiviert.' : 'Konto deaktiviert. Eine Anmeldung ist nicht mehr möglich.', enabled ? 'Account enabled.' : 'Account disabled. Signing in is no longer possible.', { users: change(s.users, id, { enabled }) })
export const addGroup = (id: string, g: string) => (s: DirState) => say(s, `Zur Gruppe ${g} hinzugefügt. Wirksam nach der nächsten Anmeldung.`, `Added to group ${g}. Takes effect after the next sign-in.`, { users: change(s.users, id, x => ({ groups: [...new Set([...x.groups, g])] })) })
export const removeGroup = (id: string, g: string) => (s: DirState) => say(s, `Aus der Gruppe ${g} entfernt.`, `Removed from group ${g}.`, { users: change(s.users, id, x => ({ groups: x.groups.filter(y => y !== g) })) })
export const move = (id: string, ou: string) => (s: DirState) => {
  const n = ous.find(o => o.id === ou)!.name
  return say(s, `${id} wurde nach „${n[0]}“ verschoben.`, `${id} was moved to "${n[1]}".`, { users: change(s.users, id, { ou }), computers: change(s.computers, id, { ou }), ou })
}
export const remove = (id: string) => (s: DirState): DirState => ({ ...s, users: s.users.filter(x => x.id !== id), selected: undefined, tried: `delete:${id}`, say: stop(`Das Konto ${id} wurde endgültig gelöscht.`, `The account ${id} was deleted permanently.`) })
export const create = (name: string, ou: string) => (s: DirState): DirState => {
  const [first, ...rest] = name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/), id = `${first[0]}.${rest.join('') || first}`
  if (user(s, id)) return refuse(s, 'exists', `Den Anmeldenamen ${id} gibt es schon.`, `The user name ${id} already exists.`)
  return say(s, `Konto ${id} angelegt. Das Startkennwort muss bei der ersten Anmeldung geändert werden.`, `Account ${id} created. The initial password must be changed at the first sign-in.`, { users: [...s.users, u(id, name.trim(), ou, ['Neu', 'New'], [], { mustChange: true })], ou, selected: id })
}

const admin = (s: DirState) => s.users.some(x => x.groups.includes('Domänen-Admins'))
const adminText: Bi = ['Domänen-Admins haben Zugriff auf alles. Niemand außerhalb der Administration gehört in diese Gruppe. Entfernen Sie die Mitgliedschaft sofort wieder.', 'Domain admins have access to everything. Nobody outside administration belongs in this group. Remove the membership again immediately.']

export const exercises: Exercise<DirState>[] = [
  { id: 'unlock', title: ['Ein gesperrtes Konto entsperren', 'Unlocking a locked account'], terms: ['account-lockout', 'identity-verification', 'aduc'],
    prepare: s => ({ ...initial(), selected: undefined, ou: s.ou }),
    task: ['Petra Lindner aus der Buchhaltung ruft an: Ihr Konto ist gesperrt. Suchen Sie das Konto und entsperren Sie es nach dem richtigen Verfahren.', 'Petra Lindner from accounting calls: her account is locked. Find the account and unlock it using the correct procedure.'],
    hint: ['Zuerst die Identität prüfen, dann entsperren. Welcher Nachweis ist sicher?', 'First verify identity, then unlock. Which proof is safe?'],
    done: s => !!user(s, 'p.lindner') && !user(s, 'p.lindner')!.locked,
    mistake: s => s.tried === 'unlock:p.lindner' ? ['Am Telefon kann sich jeder als Frau Lindner ausgeben. Prüfen Sie zuerst die Identität.', 'Anyone can claim to be Ms Lindner on the phone. Verify identity first.'] : s.tried === 'proof:p.lindner' ? weakProof : undefined,
    success: ['Das Kennwort wurde vor zwei Tagen geändert. Fragen Sie nach, ob auf dem Smartphone noch das alte gespeichert ist, sonst sperrt sich das Konto gleich wieder.', 'The password was changed two days ago. Ask whether the old one is still stored on the smartphone, otherwise the account will lock again soon.'] },
  { id: 'disabled', title: ['Gesperrt oder deaktiviert?', 'Locked or disabled?'], terms: ['account-lockout', 'active-directory', 'escalation'],
    prepare: s => ({ ...s, ou: 'accounting', selected: 't.hofer' }),
    task: ['Thomas Hofer ruft an: „Mein Konto geht nicht, bitte schnell wieder freischalten.“ Sehen Sie sich sein Konto an. Was tun Sie?', 'Thomas Hofer calls: "My account does not work, please enable it again quickly." Look at his account. What do you do?'],
    hint: ['Lesen Sie den Hinweis am Konto: Wer hat es deaktiviert?', 'Read the note on the account: who disabled it?'],
    options: [
      { text: ['Nicht aktivieren, freundlich an die Personalabteilung oder Führungskraft verweisen und den Anruf dokumentieren', 'Do not enable it, politely refer him to HR or his manager and document the call'], feedback: ['Das Konto wurde bewusst abgeschaltet. Nur wer das angeordnet hat, kann die Aktivierung veranlassen.', 'The account was switched off deliberately. Only those who ordered this can have it enabled again.'] },
      { text: ['Nach einem Rückruf aktivieren, weil die Identität dann sicher ist', 'Enable it after calling back, because then his identity is certain'], feedback: ['Die Identität ist hier nicht die Frage. Auch der echte Thomas Hofer darf gerade keinen Zugriff haben.', 'Identity is not the issue here. Even the real Thomas Hofer must not have access at the moment.'] },
      { text: ['Ihm am Telefon den Grund aus dem Hinweis vorlesen', 'Read him the reason from the note on the phone'], feedback: ['Personalangelegenheiten sind vertraulich. Sagen Sie nur, dass Sie das Konto nicht freischalten können und an wen er sich wenden kann.', 'HR matters are confidential. Only say that you cannot enable the account and whom he can contact.'] },
      { text: ['Ihm vorübergehend das Konto eines Kollegen geben', 'Give him a colleague’s account temporarily'], feedback: ['Geteilte Konten sind in keinem Fall erlaubt. Niemand könnte mehr nachvollziehen, wer was getan hat.', 'Shared accounts are never allowed. Nobody could trace who did what.'] },
    ],
    success: ['Gesperrt heißt: zu viele falsche Kennwörter, der Support darf nach der Identitätsprüfung entsperren. Deaktiviert heißt: bewusst abgeschaltet, es braucht eine Anweisung.', 'Locked means too many wrong passwords; support may unlock after verifying identity. Disabled means switched off deliberately; an instruction is needed.'] },
  { id: 'group', title: ['Zugriff nach dem Prinzip der geringsten Rechte', 'Access by the principle of least privilege'], terms: ['security-group', 'least-privilege', 'ntfs-permissions'],
    prepare: s => ({ ...s, ou: 'sales', selected: undefined, users: change(s.users, 'e.aydin', { groups: ['GG_Alle_Mitarbeiter', 'GG_Vertrieb', 'VPN_Benutzer'] }) }),
    task: ['Bearbeiten Sie den genehmigten Antrag RITM0030140 für Emre Aydin. Die Anträge finden Sie über der Liste.', 'Process the approved request RITM0030140 for Emre Aydin. You will find the requests above the list.'],
    hint: ['Es gibt zwei Gruppen für den Ordner Einkauf. Welche entspricht genau der Genehmigung?', 'There are two groups for the Purchasing folder. Which matches the approval exactly?'],
    done: s => { const g = user(s, 'e.aydin')?.groups ?? []; return g.includes('FS_Einkauf_Lesen') && !g.includes('FS_Einkauf_Aendern') && !admin(s) },
    mistake: s => admin(s) ? adminText : user(s, 'e.aydin')?.groups.includes('FS_Einkauf_Aendern') ? ['Mit dieser Gruppe könnte Herr Aydin Dateien ändern und löschen. Genehmigt ist nur Lesen. Entfernen Sie die Gruppe und wählen Sie die passende.', 'With this group Mr Aydin could modify and delete files. Only reading is approved. Remove the group and choose the right one.'] : undefined,
    success: ['Er bekommt genau, was er braucht, und die Berechtigung läuft über eine Gruppe. Bitte weisen Sie ihn darauf hin, dass er sich neu anmelden muss.', 'He gets exactly what he needs, and the permission is granted through a group. Please tell him that he has to sign in again.'] },
  { id: 'no-approval', title: ['Wenn die Genehmigung fehlt', 'When approval is missing'], terms: ['authorisation', 'servicenow-ritm', 'service-request'],
    task: ['Sabine Kern steht am Schreibtisch: „Meine Chefin ist einverstanden, können Sie mir den Ordner Buchhaltung schnell freigeben?“ Sehen Sie sich RITM0030141 an.', 'Sabine Kern is standing at your desk: "My boss agrees, can you quickly give me access to the Accounting folder?" Look at RITM0030141.'],
    hint: ['Wer ist für die Daten im Ordner Buchhaltung verantwortlich, und liegt die Zustimmung vor?', 'Who is responsible for the data in the Accounting folder, and has consent been given?'],
    options: [
      { text: ['Freundlich erklären, dass die Freigabe der Buchhaltung im Antrag fehlt, und dort an die Genehmigung erinnern', 'Politely explain that approval from accounting is missing in the request and send a reminder there'], feedback: ['Entscheidend ist die Zustimmung der Personen, denen die Daten gehören. Sobald sie im Antrag steht, dauert die Freigabe nur eine Minute.', 'What counts is the consent of the people who own the data. As soon as it is in the request, granting access takes only a minute.'] },
      { text: ['Zugriff geben, denn sie arbeitet ja im Unternehmen', 'Grant access, because she works for the company'], feedback: ['Im Ordner Buchhaltung liegen Gehälter und Verträge. Nicht jeder Mitarbeiter darf sie sehen.', 'The Accounting folder contains salaries and contracts. Not every employee may see them.'] },
      { text: ['Zugriff geben und die Genehmigung später nachholen', 'Grant access and obtain the approval later'], feedback: ['Bis dahin wären die Daten schon einsehbar. Außerdem wird das Nachholen oft vergessen.', 'By then the data would already be visible. And the later approval is often forgotten.'] },
    ],
    success: ['Klare Regeln schützen auch Sie: Ohne dokumentierte Genehmigung könnten Sie eine Freigabe später nicht erklären.', 'Clear rules protect you as well: without documented approval you could not justify the access later.'] },
  { id: 'computer', title: ['Ein Computer am falschen Ort', 'A computer in the wrong place'], terms: ['organisational-unit', 'group-policy', 'domain'],
    prepare: s => ({ ...s, ou: 'computers', selected: undefined, computers: change(s.computers, 'NB-0417', { ou: 'computers' }) }),
    task: ['Der neue Laptop NB-0417 bekommt weder WLAN- noch BitLocker-Einstellungen. Beheben Sie die Ursache.', 'The new laptop NB-0417 receives neither Wi-Fi nor BitLocker settings. Fix the cause.'],
    hint: ['Gruppenrichtlinien hängen an der Organisationseinheit. In welcher liegt das Gerät, und in welche gehört es?', 'Group policies are linked to the organisational unit. Which one is the device in, and which one does it belong in?'],
    done: s => s.computers.find(c => c.id === 'NB-0417')!.ou === 'laptops',
    mistake: s => { const o = s.computers.find(c => c.id === 'NB-0417')!.ou; return o !== 'laptops' && o !== 'computers' ? ['Diese Organisationseinheit ist für etwas anderes gedacht. Die Richtlinien für Laptops hängen an der OU „Laptops“.', 'This organisational unit is meant for something else. The laptop policies are linked to the "Laptops" OU.'] : undefined },
    success: ['Nach einem Neustart oder gpupdate erhält der Laptop die richtigen Richtlinien. Neue Geräte landen oft im Standardcontainer und müssen verschoben werden.', 'After a restart or gpupdate the laptop receives the right policies. New devices often end up in the default container and have to be moved.'] },
  { id: 'onboarding', title: ['Onboarding: ein neues Konto', 'Onboarding: a new account'], terms: ['active-directory', 'security-group', 'organisational-unit'],
    prepare: s => ({ ...s, ou: 'sales', selected: undefined, users: s.users.filter(x => !/brandt/.test(x.id)) }),
    task: ['Legen Sie das Konto für Lena Brandt an (RITM0030142): richtige OU, Gruppe des Teams und VPN.', 'Create the account for Lena Brandt (RITM0030142): right OU, team group and VPN.'],
    hint: ['Unten in der Liste gibt es „Neuer Benutzer“. Danach fehlen noch zwei Gruppen.', 'Below the list there is "New user". After that two groups are still missing.'],
    done: s => { const x = s.users.find(y => /brandt/.test(y.id)); return !!x && x.ou === 'sales' && x.groups.includes('GG_Vertrieb') && x.groups.includes('VPN_Benutzer') && !admin(s) },
    mistake: s => { const x = s.users.find(y => /brandt/.test(y.id)); return admin(s) ? adminText : x && x.ou !== 'sales' ? ['Das Konto liegt in der falschen OU. Dadurch gelten die falschen Richtlinien. Verschieben Sie es in den Vertrieb.', 'The account is in the wrong OU. The wrong policies apply. Move it to Sales.'] : undefined },
    success: ['Das Startkennwort geben Sie persönlich oder über die Führungskraft weiter, nie per E-Mail an eine unbekannte Adresse. Bei der ersten Anmeldung wird es geändert.', 'You hand over the initial password in person or through the manager, never by email to an unknown address. It is changed at the first sign-in.'] },
  { id: 'offboarding', title: ['Offboarding: ein Austritt', 'Offboarding: someone leaves'], terms: ['active-directory', 'audit-log', 'least-privilege'],
    prepare: s => { const f = initial().users.find(x => x.id === 'm.novak')!; return { ...s, tried: undefined, ou: 'purchasing', selected: undefined, users: [...s.users.filter(x => x.id !== 'm.novak'), f] } },
    task: ['Es ist 17 Uhr. Bearbeiten Sie den Austritt von Milan Novak (RITM0030143): kein Zugriff mehr, aber die Daten bleiben 90 Tage erhalten.', 'It is 5 p.m. Process Milan Novak’s departure (RITM0030143): no more access, but the data is kept for 90 days.'],
    hint: ['Drei Schritte: Konto deaktivieren, alle Gruppen entfernen, in die OU „Ausgeschieden“ verschieben.', 'Three steps: disable the account, remove all groups, move it to the "Leavers" OU.'],
    done: s => { const x = user(s, 'm.novak'); return !!x && !x.enabled && x.groups.length === 0 && x.ou === 'left' },
    mistake: s => !user(s, 'm.novak') ? ['Gelöscht ist schwer rückgängig zu machen, und die Zuordnung seiner Daten geht verloren. Der Auftrag verlangt 90 Tage Aufbewahrung. Starten Sie die Aufgabe neu.', 'Deletion is hard to undo, and the link to his data is lost. The instruction requires 90 days’ retention. Start the exercise again.'] : undefined,
    success: ['Deaktivieren sperrt den Zugriff sofort, lässt aber alles nachvollziehbar. In der Praxis kommen Cloud-Sitzungen, Geräte, Schlüssel und Postfach dazu, meist nach einer Checkliste.', 'Disabling blocks access immediately but keeps everything traceable. In practice cloud sessions, devices, keys and the mailbox are added, usually with a checklist.'] },
  { id: 'password', title: ['Ein neues Kennwort sicher übergeben', 'Handing over a new password safely'], terms: ['password-policy', 'identity-verification', 'social-engineering'],
    task: ['Jonas Weber hat sein Kennwort vergessen. Sie haben seine Identität per Rückruf geprüft und ein Startkennwort gesetzt. Wie erfährt er es?', 'Jonas Weber has forgotten his password. You have verified his identity by calling back and set an initial password. How does he get it?'],
    hint: ['Der Weg muss sicher sein, und das Kennwort soll nur einmal gelten.', 'The channel has to be safe, and the password should work only once.'],
    options: [
      { text: ['Direkt im Rückruf, mit der Pflicht, es bei der Anmeldung sofort zu ändern', 'Directly during the call-back, with the obligation to change it at sign-in'], feedback: ['Sie sprechen mit der geprüften Person, und nach der Anmeldung kennt nur noch er das neue Kennwort. Manche Unternehmen übergeben es stattdessen über die Führungskraft.', 'You are talking to the verified person, and after signing in only he knows the new password. Some companies hand it over through the manager instead.'] },
      { text: ['Per E-Mail an seine Firmenadresse', 'By email to his company address'], feedback: ['Ohne Anmeldung kann er die E-Mail nicht lesen, und andere mit Zugriff auf das Postfach könnten es.', 'Without signing in he cannot read the email, and others with access to the mailbox could.'] },
      { text: ['Im öffentlichen Kommentar des Tickets', 'In the public comment of the ticket'], feedback: ['Tickets werden von vielen gelesen und lange gespeichert. Kennwörter gehören nie in ein Ticket.', 'Tickets are read by many people and stored for a long time. Passwords never belong in a ticket.'] },
      { text: ['Über eine Kollegin, die gerade neben ihm sitzt', 'Through a colleague who is sitting next to him'], feedback: ['Damit kennt eine weitere Person das Kennwort und könnte sich vor ihm anmelden.', 'Then another person knows the password and could sign in before him.'] },
    ],
    success: ['Merken Sie sich drei Regeln: Identität prüfen, sicheren Weg nutzen, sofortige Änderung erzwingen. Nach dem bisherigen Kennwort wird nie gefragt.', 'Remember three rules: verify identity, use a safe channel, force an immediate change. Never ask for the previous password.'] },
]

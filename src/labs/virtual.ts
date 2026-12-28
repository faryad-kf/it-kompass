/** Simulation D: a small virtual infrastructure. The same model is shown with the words of three products. */
import type { Bi } from '../types/content'
import { change, ok, stop, type Exercise, type LabState } from './engine'

export type Product = 'vmware' | 'hyperv' | 'proxmox'
export const products: { id: Product; name: string }[] = [{ id: 'vmware', name: 'VMware vSphere' }, { id: 'hyperv', name: 'Hyper-V' }, { id: 'proxmox', name: 'Proxmox VE' }]
/** Same idea, different word. This table is the point of the product switch. */
export const words: Record<'console' | 'host' | 'store' | 'snapshot' | 'migrate' | 'cpu' | 'tools', Record<Product, Bi>> = {
  console: { vmware: ['vCenter Server mit vSphere Client', 'vCenter Server with vSphere Client'], hyperv: ['Hyper-V-Manager oder Failovercluster-Manager', 'Hyper-V Manager or Failover Cluster Manager'], proxmox: ['Weboberfläche von Proxmox VE', 'Proxmox VE web interface'] },
  host: { vmware: ['ESXi-Host', 'ESXi host'], hyperv: ['Hyper-V-Host', 'Hyper-V host'], proxmox: ['Node (Knoten)', 'Node'] },
  store: { vmware: ['Datastore', 'Datastore'], hyperv: ['Speicherort der virtuellen Festplatten', 'Location of the virtual hard disks'], proxmox: ['Storage', 'Storage'] },
  snapshot: { vmware: ['Snapshot', 'Snapshot'], hyperv: ['Prüfpunkt', 'Checkpoint'], proxmox: ['Snapshot', 'Snapshot'] },
  migrate: { vmware: ['vMotion', 'vMotion'], hyperv: ['Livemigration', 'Live migration'], proxmox: ['Online-Migration', 'Online migration'] },
  cpu: { vmware: ['vCPU', 'vCPU'], hyperv: ['Virtueller Prozessor', 'Virtual processor'], proxmox: ['vCPU (Sockets und Cores)', 'vCPU (sockets and cores)'] },
  tools: { vmware: ['VMware Tools', 'VMware Tools'], hyperv: ['Integrationsdienste', 'Integration services'], proxmox: ['QEMU-Gastagent', 'QEMU guest agent'] },
}

export interface Host { id: string; cpu: number; ram: number }
export interface Store { id: string; size: number }
export interface Snap { id: string; name: Bi; days: number; size: number }
export interface Vm { id: string; role: Bi; host: string; store: string; on: boolean; hung?: boolean; cpu: number; ram: number; load: number; ramLoad: number; disk: number; net: string; snaps: Snap[]; updated?: boolean; info?: Bi }
export interface VirtState extends LabState { product: Product; hosts: Host[]; stores: Store[]; vms: Vm[]; selected?: string; tried?: string }

export const initial = (): VirtState => ({ product: 'vmware',
  hosts: [{ id: 'HOST-A', cpu: 32, ram: 256 }, { id: 'HOST-B', cpu: 32, ram: 256 }],
  stores: [{ id: 'STORE-01', size: 2000 }, { id: 'STORE-02', size: 4000 }],
  vms: [
    { id: 'DC01', role: ['Domänencontroller', 'Domain controller'], host: 'HOST-A', store: 'STORE-01', on: true, cpu: 2, ram: 8, load: 12, ramLoad: 48, disk: 100, net: 'VLAN 10 Server', snaps: [] },
    { id: 'FILESERVER01', role: ['Dateiserver', 'File server'], host: 'HOST-A', store: 'STORE-02', on: true, cpu: 4, ram: 32, load: 25, ramLoad: 52, disk: 2200, net: 'VLAN 10 Server', snaps: [] },
    { id: 'APP01', role: ['Anwendungsserver ERP', 'ERP application server'], host: 'HOST-A', store: 'STORE-01', on: true, cpu: 8, ram: 96, load: 55, ramLoad: 71, disk: 300, net: 'VLAN 10 Server', snaps: [] },
    { id: 'DB01', role: ['Datenbankserver', 'Database server'], host: 'HOST-A', store: 'STORE-01', on: true, cpu: 8, ram: 96, load: 40, ramLoad: 78, disk: 700, net: 'VLAN 10 Server', snaps: [{ id: 'old', name: ['vor Datenbank-Update', 'before database update'], days: 143, size: 680 }], info: ['Das Update wurde vor 143 Tagen erfolgreich abgeschlossen (CHG0049102).', 'The update was completed successfully 143 days ago (CHG0049102).'] },
    { id: 'WEB01', role: ['Webserver', 'Web server'], host: 'HOST-B', store: 'STORE-01', on: true, cpu: 2, ram: 8, load: 22, ramLoad: 40, disk: 60, net: 'VLAN 30 DMZ', snaps: [] },
    { id: 'PRINT01', role: ['Druckserver', 'Print server'], host: 'HOST-B', store: 'STORE-02', on: true, cpu: 2, ram: 8, load: 4, ramLoad: 35, disk: 80, net: 'VLAN 10 Server', snaps: [] },
    { id: 'TEST01', role: ['Testsystem', 'Test system'], host: 'HOST-B', store: 'STORE-02', on: false, cpu: 4, ram: 16, load: 0, ramLoad: 0, disk: 120, net: 'VLAN 40 Test', snaps: [] },
  ] })

export const vm = (s: VirtState, id: string) => s.vms.find(v => v.id === id)!
export const ramOf = (s: VirtState, host: string) => s.vms.filter(v => v.host === host && v.on).reduce((n, v) => n + v.ram, 0)
export const cpuOf = (s: VirtState, host: string) => s.vms.filter(v => v.host === host && v.on).reduce((n, v) => n + v.cpu, 0)
export const storeUsed = (s: VirtState, id: string) => s.vms.filter(v => v.store === id).reduce((n, v) => n + v.disk + v.snaps.reduce((m, x) => m + x.size, 0), 0)
export const percent = (a: number, b: number) => Math.round(a / b * 100)

const set = (s: VirtState, id: string, patch: Partial<Vm> | ((v: Vm) => Partial<Vm>), say: LabState['say']): VirtState => ({ ...s, tried: undefined, vms: change(s.vms, id, patch), say })
export const show = (product: Product) => (s: VirtState): VirtState => ({ ...s, product, say: undefined })
export const select = (id: string) => (s: VirtState): VirtState => ({ ...s, selected: id, tried: undefined, say: undefined })
export const power = (id: string, how: 'on' | 'shutdown' | 'off') => (s: VirtState): VirtState => {
  const v = vm(s, id)
  if (how === 'on') return set(s, id, { on: true, hung: false, load: Math.max(5, v.load === 99 ? 6 : v.load), ramLoad: v.ramLoad || 30 }, ok(`${id} wird gestartet.`, `${id} is starting.`))
  if (how === 'shutdown') return v.hung
    ? { ...s, tried: `shutdown:${id}`, say: stop(`${id} reagiert nicht auf das Herunterfahren.`, `${id} does not respond to the shutdown request.`) }
    : set(s, id, { on: false }, ok(`${id} wurde vom Betriebssystem sauber heruntergefahren.`, `${id} was shut down cleanly by the operating system.`))
  return { ...set(s, id, { on: false }, stop(`${id} wurde hart ausgeschaltet, wie durch Ziehen des Netzsteckers.`, `${id} was powered off hard, as if the plug had been pulled.`)), tried: `off:${id}${s.tried === `shutdown:${id}` ? ':after' : ''}` }
}
export const takeSnapshot = (id: string) => (s: VirtState): VirtState => set(s, id, v => ({ snaps: [...v.snaps, { id: `new${v.snaps.length}`, name: ['vor Update', 'before update'], days: 0, size: 1 }] }), ok('Momentaufnahme erstellt.', 'Snapshot created.'))
export const deleteSnapshot = (id: string, snap: string) => (s: VirtState): VirtState => set(s, id, v => ({ snaps: v.snaps.filter(x => x.id !== snap) }), ok('Momentaufnahme gelöscht. Der aktuelle Stand der VM bleibt erhalten, der Speicherplatz wird frei.', 'Snapshot deleted. The current state of the VM is kept, and the space is released.'))
export const revert = (id: string, snap: string) => (s: VirtState): VirtState => {
  const x = vm(s, id).snaps.find(y => y.id === snap)!
  return { ...set(s, id, { updated: false }, stop(`${id} wurde auf den Stand von vor ${x.days} Tagen zurückgesetzt. Alles danach ist verloren.`, `${id} was reverted to the state of ${x.days} days ago. Everything after that is lost.`)), tried: `revert:${id}` }
}
export const update = (id: string) => (s: VirtState): VirtState => ({ ...set(s, id, { updated: true }, ok('Update installiert. Der Dienst startet wieder.', 'Update installed. The service is starting again.')), tried: vm(s, id).snaps.some(x => x.days === 0) ? undefined : `update:${id}` })
export const migrate = (id: string, host: string) => (s: VirtState): VirtState => {
  const v = vm(s, id), h = s.hosts.find(x => x.id === host)!
  if (v.on && ramOf(s, host) + v.ram > h.ram) return { ...s, tried: `full:${id}`, say: stop(`${host} hat nicht genug freien Arbeitsspeicher.`, `${host} does not have enough free memory.`) }
  return set(s, id, { host }, ok(`${id} läuft jetzt auf ${host}${v.on ? ', ohne Unterbrechung für die Benutzer' : ''}.`, `${id} now runs on ${host}${v.on ? ', without interruption for users' : ''}.`))
}

const load = (s: VirtState) => percent(ramOf(s, 'HOST-A'), 256)
export const exercises: Exercise<VirtState>[] = [
  { id: 'overview', title: ['Host und virtuelle Maschine unterscheiden', 'Telling hosts and virtual machines apart'], terms: ['hypervisor', 'virtual-machine', 'vcpu'],
    task: ['Sehen Sie sich die Übersicht an. Welche Aussage stimmt?', 'Look at the overview. Which statement is correct?'],
    hint: ['Zählen Sie, wie viele Server es wirklich als Gerät gibt und wie viele nur als Software.', 'Count how many servers really exist as devices and how many exist only as software.'],
    options: [
      { text: ['Zwei echte Server stellen Rechenleistung bereit, auf der sieben virtuelle Maschinen verteilt sind', 'Two physical servers provide the computing power on which seven virtual machines are distributed'], feedback: ['Genau. Die Hosts sind Geräte im Serverraum. Auf ihnen läuft ein Hypervisor, der CPU, Arbeitsspeicher und Speicherplatz an die VMs verteilt.', 'Exactly. The hosts are devices in the server room. They run a hypervisor that distributes CPU, memory and disk space to the VMs.'] },
      { text: ['Es gibt sieben echte Server und zwei Verwaltungsprogramme', 'There are seven physical servers and two management programs'], feedback: ['HOST-A und HOST-B sind die echten Geräte. DC01, WEB01 und die anderen sind virtuell.', 'HOST-A and HOST-B are the physical devices. DC01, WEB01 and the others are virtual.'] },
      { text: ['Jede VM ist fest mit einem Host verbunden und kann nicht umziehen', 'Every VM is tied to one host and cannot move'], feedback: ['Im Gegenteil: Eine VM besteht aus Dateien und kann auf einen anderen Host verschoben werden, oft im laufenden Betrieb.', 'On the contrary: a VM consists of files and can be moved to another host, often while it is running.'] },
    ],
    success: ['Fällt ein Host aus, sind alle VMs darauf betroffen. Deshalb gibt es fast immer mindestens zwei.', 'If one host fails, all VMs on it are affected. That is why there are almost always at least two.'] },
  { id: 'migrate', title: ['Einen überlasteten Host entlasten', 'Relieving an overloaded host'], terms: ['vmotion', 'vcpu', 'server-cluster'],
    prepare: s => ({ ...initial(), product: s.product }),
    task: ['HOST-A ist beim Arbeitsspeicher zu über 90 % belegt, HOST-B hat viel Platz. Verschieben Sie im laufenden Betrieb eine VM, sodass HOST-A unter 80 % kommt.', 'More than 90% of the memory on HOST-A is allocated, HOST-B has plenty of room. Move one running VM so that HOST-A drops below 80%.'],
    hint: ['Kleine VMs helfen kaum. Vergleichen Sie, wie viel Arbeitsspeicher jede zugewiesen hat.', 'Small VMs hardly help. Compare how much memory each one has been allocated.'],
    done: s => load(s) < 80 && s.vms.filter(v => v.id !== 'TEST01').every(v => v.on),
    mistake: s => s.vms.some(v => v.id !== 'TEST01' && !v.on) ? ['Damit fällt ein Dienst für alle Benutzer aus. Zum Verschieben muss die VM nicht ausgeschaltet werden.', 'This takes a service down for all users. The VM does not have to be switched off to be moved.'] : load(s) < 92 && load(s) >= 80 ? ['Richtige Richtung, aber die VM war zu klein. HOST-A liegt noch über 80 %.', 'Right direction, but the VM was too small. HOST-A is still above 80%.'] : undefined,
    success: ['Die Benutzer merken davon nichts. In größeren Umgebungen verteilt das System die VMs automatisch, bei VMware heißt das DRS.', 'Users notice nothing. In larger environments the system distributes the VMs automatically; at VMware this is called DRS.'] },
  { id: 'snapshot', title: ['Vor dem Update absichern', 'Safety before an update'], terms: ['snapshot', 'servicenow-chg', 'rollback-plan'],
    prepare: s => ({ ...s, selected: 'WEB01', tried: undefined, vms: change(s.vms, 'WEB01', { snaps: [], updated: false, on: true }) }),
    task: ['WEB01 bekommt im Wartungsfenster ein Update (CHG0050051, genehmigt). Führen Sie es so durch, dass Sie bei einem Fehler sofort zurückkönnen.', 'WEB01 receives an update in the maintenance window (CHG0050051, approved). Carry it out so that you can go back immediately if something goes wrong.'],
    hint: ['Erstellen Sie zuerst eine Momentaufnahme, dann installieren Sie das Update.', 'Create a snapshot first, then install the update.'],
    done: s => !!vm(s, 'WEB01').updated && vm(s, 'WEB01').snaps.length > 0 && s.tried !== 'update:WEB01',
    mistake: s => s.tried === 'update:WEB01' ? ['Diesmal ging es gut. Hätte das Update den Webserver beschädigt, gäbe es keinen schnellen Weg zurück. Starten Sie die Aufgabe neu und sichern Sie zuerst den Stand.', 'It went well this time. If the update had damaged the web server, there would be no quick way back. Start the exercise again and save the state first.'] : undefined,
    success: ['Funktioniert alles, löschen Sie den Snapshot nach ein bis drei Tagen. Notieren Sie das am besten gleich als Aufgabe im Change.', 'If everything works, delete the snapshot after one to three days. It is best to note this as a task in the change right away.'] },
  { id: 'old-snapshot', title: ['Der vergessene Snapshot', 'The forgotten snapshot'], terms: ['snapshot', 'datastore', 'virtual-disk'],
    prepare: s => ({ ...s, selected: undefined, tried: undefined, vms: change(s.vms, 'DB01', { snaps: initial().vms.find(v => v.id === 'DB01')!.snaps, on: true }) }),
    task: ['STORE-01 ist fast voll. Finden Sie heraus, was dort unnötig Platz belegt, und beheben Sie es ohne Datenverlust.', 'STORE-01 is almost full. Find out what is taking up unnecessary space there and fix it without losing data.'],
    hint: ['Sehen Sie sich die VMs auf STORE-01 an. Welche trägt noch einen alten Zwischenstand mit sich?', 'Look at the VMs on STORE-01. Which one is still carrying an old saved state?'],
    done: s => vm(s, 'DB01').snaps.length === 0,
    mistake: s => s.tried === 'revert:DB01' ? ['Zurücksetzen verwirft alle Daten der letzten 143 Tage. In einer echten Umgebung wäre das ein schwerer Datenverlust. Gemeint war: Snapshot löschen, der aktuelle Stand bleibt dabei erhalten.', 'Reverting discards all data of the last 143 days. In a real environment this would be a serious loss of data. What was meant: delete the snapshot; the current state is kept.'] : undefined,
    success: ['„Snapshot löschen“ klingt gefährlich, führt aber nur die Änderungen zusammen. Bei großen, alten Snapshots kann das lange dauern und den Server bremsen, daher mit dem zuständigen Team in einem ruhigen Zeitraum.', '"Delete snapshot" sounds dangerous but only merges the changes. With large, old snapshots this can take a long time and slow the server down, so do it with the responsible team during a quiet period.'] },
  { id: 'hung', title: ['Eine VM reagiert nicht mehr', 'A VM has stopped responding'], terms: ['virtual-machine', 'escalation', 'troubleshooting'],
    prepare: s => ({ ...s, selected: 'PRINT01', tried: undefined, vms: change(s.vms, 'PRINT01', { on: true, hung: true, load: 99 }) }),
    task: ['Der Druckserver PRINT01 hängt: Anmeldung und Ping gehen nicht, CPU bei 99 %. Das Serverteam hat dem Neustart zugestimmt. Bringen Sie ihn in der richtigen Reihenfolge wieder zum Laufen.', 'The print server PRINT01 has frozen: sign-in and ping fail, CPU at 99%. The server team has agreed to a restart. Get it running again in the right order.'],
    hint: ['Zuerst der sanfte Weg. Erst wenn der nicht wirkt, hart ausschalten. Danach wieder starten.', 'The gentle way first. Only if that does not work, power off hard. Then start it again.'],
    done: s => { const v = vm(s, 'PRINT01'); return v.on && !v.hung },
    mistake: s => s.tried === 'off:PRINT01' ? ['Der Versuch, sauber herunterzufahren, fehlte. Hartes Ausschalten kann Dateien beschädigen und ist nur der letzte Ausweg.', 'You did not try a clean shutdown first. Powering off hard can damage files and is only the last resort.'] : undefined,
    success: ['Der Server läuft wieder. Prüfen Sie zum Schluss, ob wirklich gedruckt wird, und lesen Sie im Ereignisprotokoll nach, warum er hing.', 'The server is running again. Finally, check that printing really works, and look in the event log for the reason why it froze.'] },
  { id: 'not-backup', title: ['Snapshot oder Backup?', 'Snapshot or backup?'], terms: ['snapshot', 'backup', 'three-two-one-rule'],
    task: ['Ein Kollege sagt: „Wir haben von jeder VM einen Snapshot, ein Backup brauchen wir nicht.“ Was antworten Sie?', 'A colleague says: "We have a snapshot of every VM, so we do not need a backup." What do you answer?'],
    hint: ['Was passiert mit dem Snapshot, wenn STORE-01 defekt ist?', 'What happens to the snapshot if STORE-01 fails?'],
    options: [
      { text: ['Der Snapshot liegt auf demselben Speicher wie die VM. Fällt der aus, ist beides weg. Wir brauchen eine getrennte Kopie', 'The snapshot is on the same storage as the VM. If that fails, both are gone. We need a separate copy'], feedback: ['Genau darum geht es. Ein Backup ist eine eigenständige Kopie an einem anderen Ort und lässt sich auch nach Monaten noch zurückspielen.', 'That is the point. A backup is an independent copy in another place and can still be restored after months.'] },
      { text: ['Stimmt, ein Snapshot ist die modernere Form des Backups', 'True, a snapshot is the more modern form of backup'], feedback: ['Das ist ein verbreiteter Irrtum. Ein Snapshot hängt von der ursprünglichen Festplatte der VM ab.', 'This is a common misconception. A snapshot depends on the VM’s original disk.'] },
      { text: ['Stimmt, solange wir die Snapshots nie löschen', 'True, as long as we never delete the snapshots'], feedback: ['Alte Snapshots wachsen, füllen den Speicher und machen die VM langsamer. Sie sind für Stunden oder wenige Tage gedacht.', 'Old snapshots grow, fill the storage and slow the VM down. They are meant for hours or a few days.'] },
    ],
    success: ['Diese Frage kommt auch in Vorstellungsgesprächen vor. Merksatz: Der Snapshot hilft beim Update, das Backup hilft beim Ausfall.', 'This question also comes up in interviews. Remember: the snapshot helps with an update, the backup helps with a failure.'] },
  { id: 'words', title: ['Drei Produkte, dieselbe Idee', 'Three products, the same idea'], terms: ['vmware-vcenter', 'hyper-v', 'proxmox-ve'],
    task: ['Schalten Sie oben zwischen den Produkten um und beobachten Sie die Bezeichnungen. In einer Anzeige steht: „Sie kennen Hyper-V.“ Wie heißt dort der Snapshot?', 'Switch between the products at the top and watch the names. An advertisement says: "You know Hyper-V." What is a snapshot called there?'],
    hint: ['Wählen Sie oben Hyper-V und öffnen Sie eine VM.', 'Choose Hyper-V at the top and open a VM.'],
    options: [
      { text: ['Prüfpunkt (Checkpoint)', 'Checkpoint'], feedback: ['Richtig. Wer die Idee verstanden hat, findet sich in jedem der drei Produkte schnell zurecht.', 'Correct. Anyone who has understood the idea will soon find their way around all three products.'] },
      { text: ['Datastore', 'Datastore'], feedback: ['So nennt VMware den Speicherort für die Dateien der VMs.', 'That is VMware’s name for the place where the VMs’ files are stored.'] },
      { text: ['vMotion', 'vMotion'], feedback: ['Das ist bei VMware das Verschieben einer laufenden VM auf einen anderen Host.', 'At VMware that is moving a running VM to another host.'] },
      { text: ['Node', 'Node'], feedback: ['So heißt bei Proxmox ein einzelner Host im Verbund.', 'That is what Proxmox calls a single host in the cluster.'] },
    ],
    success: ['Im Gespräch dürfen Sie das genau so sagen: „Mit Hyper-V habe ich noch nicht gearbeitet, das Prinzip kenne ich aus einer Übungsumgebung.“', 'In an interview you can say exactly that: "I have not worked with Hyper-V yet, but I know the principle from a practice environment."'] },
]

import type { SampleAd } from '../../types/content'

/** Invented advertisements for practice. Companies and places are fictional or general. */
export const sampleAds: SampleAd[] = [
  { id: 'service-desk-agent', title: ['IT Service Desk Agent, Deutschland', 'IT service desk agent, Germany'], text: [
`IT Service Desk Agent (m/w/d), Vollzeit, hybrides Arbeiten

Ihre Aufgaben:
- Annahme von Störungen und Service Requests per Telefon, E-Mail und Portal
- Dokumentation in ServiceNow und Einhaltung der SLA
- Lösung im First-Level-Support, Eskalation an den Second-Level-Support
- Zurücksetzen von Kennwörtern und Entsperren von Benutzerkonten im Active Directory
- Unterstützung bei Microsoft 365, Outlook, Teams und VPN

Ihr Profil:
- Abgeschlossene Ausbildung als Fachinformatiker für Systemintegration oder vergleichbare Qualifikation, gerne auch Quereinsteiger
- Gute Kenntnisse in Windows 11
- Grundkenntnisse in Netzwerken (DNS, DHCP)
- Sehr gute Deutschkenntnisse, gute Englischkenntnisse
- Erfahrung mit ITIL wünschenswert

Wir bieten:
- Unbefristeten Vertrag, 6 Monate Probezeit
- Gleitzeit und zwei Tage Homeoffice

Bitte nennen Sie uns Ihre Gehaltsvorstellung und Ihren frühesten Eintrittstermin.`,
`IT service desk agent (m/f/d), full-time, hybrid working

Your tasks:
- Taking incidents and service requests by phone, email and portal
- Documentation in ServiceNow and meeting the SLA
- Resolution in first-level support, escalation to second-level support
- Resetting passwords and unlocking user accounts in Active Directory
- Support for Microsoft 365, Outlook, Teams and VPN

Your profile:
- Completed apprenticeship as an IT specialist for system integration or comparable qualification, career changers welcome
- Good knowledge of Windows 11
- Basic knowledge of networking (DNS, DHCP)
- Very good German, good English
- Experience with ITIL is desirable

We offer:
- Permanent contract, probation period of 6 months
- Flexitime and two days of home working

Please state your salary expectation and earliest starting date.`] },
  { id: 'junior-admin-at', title: ['Junior Systemadministrator, Österreich', 'Junior system administrator, Austria'], text: [
`Junior Systemadministrator (w/m/d), 38,5 Stunden, Raum Linz

Aufgaben:
- Betreuung unserer Windows Server und Linux-Systeme (Debian)
- Administration von Active Directory, Gruppenrichtlinien und WSUS
- Betrieb der virtuellen Umgebung mit VMware vSphere, Umstieg auf Proxmox
- Überwachung mit Checkmk, Kontrolle der Backups mit Veeam
- Mitarbeit bei Changes im Wartungsfenster, Rufbereitschaft nach der Einarbeitung

Anforderungen:
- Technische Ausbildung (HTL, Lehre) oder erste Berufserfahrung im Support
- Fundierte Kenntnisse in Windows, Grundkenntnisse in Linux
- Verständnis für TCP/IP, VLAN und Firewall
- Hands-on-Mentalität und Teamfähigkeit

Von Vorteil:
- PowerShell oder Ansible
- Erfahrung mit Docker

Das Mindestgehalt laut Kollektivvertrag beträgt 2.900 Euro brutto pro Monat. Eine Überzahlung ist je nach Qualifikation möglich.`,
`Junior system administrator (f/m/d), 38.5 hours, Linz area

Tasks:
- Looking after our Windows Server and Linux systems (Debian)
- Administration of Active Directory, Group Policy and WSUS
- Running the virtual environment with VMware vSphere, migration to Proxmox
- Monitoring with Checkmk, checking backups with Veeam
- Taking part in changes during the maintenance window, on-call duty after training

Requirements:
- Technical education (HTL technical college or apprenticeship) or first professional experience in support
- Solid knowledge of Windows, basic knowledge of Linux
- Understanding of TCP/IP, VLAN and firewalls
- Hands-on mentality and team skills

An advantage:
- PowerShell or Ansible
- Experience with Docker

The minimum salary under the collective agreement is 2,900 euros gross per month. Pay above the collective agreement is possible depending on qualifications.`] },
  { id: 'm365-workplace', title: ['Workplace Administrator Microsoft 365', 'Workplace administrator Microsoft 365'], text: [
`Workplace Administrator Microsoft 365 (m/w/d)

Das erwartet Sie:
- Verwaltung von Benutzern, Gruppen und Lizenzen in Microsoft Entra ID und im Microsoft 365 Admin Center
- Betrieb von Exchange Online, SharePoint Online und Microsoft Teams
- Gerätemanagement mit Intune und Windows Autopilot
- Umsetzung von MFA und Conditional Access gemeinsam mit der IT-Sicherheit
- Second-Level-Support für 1.200 Benutzer

Das bringen Sie mit:
- Mindestens ein Jahr einschlägige Berufserfahrung im IT-Support
- Gute Kenntnisse in Microsoft 365 und Windows 11
- Sicherer Umgang mit Tickets in Jira
- Verständnis für Datenschutz (DSGVO)
- Idealerweise Kenntnisse in PowerShell
- Erste Erfahrungen mit Microsoft 365 Copilot sind ein Plus`,
`Workplace administrator Microsoft 365 (m/f/d)

What to expect:
- Managing users, groups and licences in Microsoft Entra ID and the Microsoft 365 admin center
- Running Exchange Online, SharePoint Online and Microsoft Teams
- Device management with Intune and Windows Autopilot
- Implementing MFA and Conditional Access together with IT security
- Second-level support for 1,200 users

What you bring:
- At least one year of relevant professional experience in IT support
- Good knowledge of Microsoft 365 and Windows 11
- Confident handling of tickets in Jira
- Understanding of data protection (GDPR)
- Ideally knowledge of PowerShell
- First experience with Microsoft 365 Copilot is a plus`] },
  { id: 'working-student', title: ['Werkstudent IT-Support', 'Working student, IT support'], text: [
`Werkstudent IT-Support (m/w/d), bis 20 Stunden pro Woche

Deine Aufgaben:
- Du richtest Laptops, Dockingstations und Drucker ein.
- Du hilfst beim Onboarding neuer Kolleginnen und Kollegen.
- Du bearbeitest einfache Tickets und schreibst Anleitungen in Confluence.
- Du unterstützt bei der Inventur der Geräte (Asset Management).

Dein Profil:
- Du bist an einer Hochschule eingeschrieben.
- Du interessierst dich für Windows, Netzwerke und Microsoft 365.
- Du sprichst sehr gut Deutsch und bleibst auch bei Stress freundlich.
- Erste Erfahrung mit Linux oder TeamViewer ist von Vorteil, aber kein Muss.

Der Vertrag ist zunächst auf 12 Monate befristet. Die Arbeitszeiten stimmen wir mit deinen Vorlesungen ab.`,
`Working student, IT support (m/f/d), up to 20 hours a week

Your tasks:
- You set up laptops, docking stations and printers.
- You help with the onboarding of new colleagues.
- You handle simple tickets and write instructions in Confluence.
- You help with the device inventory (asset management).

Your profile:
- You are enrolled at a university.
- You are interested in Windows, networking and Microsoft 365.
- You speak very good German and stay friendly even under pressure.
- First experience with Linux or TeamViewer is an advantage but not a must.

The contract is initially limited to 12 months. We arrange working hours around your lectures.`] },
]

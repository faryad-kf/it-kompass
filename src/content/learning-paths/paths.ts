import type { LearningPath } from '../../types/content'

export const paths: LearningPath[] = [
  {
    id: 'first-support-job', title: ['Mein erster IT-Support-Job', 'My first IT support job'], days: 30,
    about: ['Der vollständige Einstieg: Abläufe, Windows, Netzwerk, Active Directory und Microsoft 365.', 'The complete introduction: procedures, Windows, networking, Active Directory and Microsoft 365.'],
    stages: [
      { title: ['So arbeitet ein Service Desk', 'How a service desk works'], goal: ['Sie verstehen, wie Anfragen aufgenommen, eingeordnet und weitergegeben werden.', 'You understand how requests are received, categorised and passed on.'], terms: ['service-desk', 'ticket', 'incident', 'service-request', 'first-level-support', 'second-level-support', 'escalation', 'ticket-priority', 'sla'] },
      { title: ['Fehler systematisch lösen', 'Solving faults systematically'], goal: ['Sie können ein Problem eingrenzen und dokumentieren.', 'You can narrow down and document a problem.'], terms: ['troubleshooting', 'workaround', 'knowledge-base', 'windows-11', 'task-manager', 'device-manager', 'docking-station', 'ram'] },
      { title: ['Netzwerk-Grundlagen', 'Networking basics'], goal: ['Sie finden heraus, an welcher Stelle eine Verbindung unterbrochen ist.', 'You can find out where a connection is interrupted.'], terms: ['ip-address', 'dhcp', 'dns', 'default-gateway', 'switch', 'router', 'vpn', 'network-port', 'firewall'] },
      { title: ['Konten und Berechtigungen', 'Accounts and permissions'], goal: ['Sie verstehen Anmeldung, Gruppen und Zugriffsrechte.', 'You understand sign-in, groups and access rights.'], terms: ['authentication', 'authorisation', 'active-directory', 'domain', 'domain-controller', 'account-lockout', 'security-group', 'mapped-drive', 'group-policy'] },
      { title: ['Microsoft 365 im Alltag', 'Microsoft 365 in everyday work'], goal: ['Sie kennen die Dienste hinter Outlook, Teams und OneDrive.', 'You know the services behind Outlook, Teams and OneDrive.'], terms: ['microsoft-365', 'microsoft-entra-id', 'mfa', 'exchange-online', 'shared-mailbox', 'microsoft-teams', 'onedrive', 'phishing'] },
      { title: ['Typische Arbeitsplatzfälle', 'Typical workplace cases'], goal: ['Sie können häufige Tickets fachlich richtig beschreiben.', 'You can describe common tickets correctly.'], terms: ['windows-services', 'print-spooler', 'windows-update', 'bitlocker', 'event-viewer', 'remote-desktop', 'backup', 'servicenow', 'itil'] },
    ],
  },
  {
    id: 'express', title: ['Schnellstart für Bewerbungen', 'Fast track for applications'], days: 10,
    about: ['Nur die Begriffe, die in Anzeigen und Gesprächen für den Einstieg am häufigsten gebraucht werden.', 'Only the terms needed most often in advertisements and interviews for entry-level jobs.'],
    stages: [
      { title: ['Support und Tickets', 'Support and tickets'], goal: ['Sie können den Ablauf im Support erklären.', 'You can explain how support works.'], terms: ['service-desk', 'first-level-support', 'incident', 'service-request', 'sla', 'escalation', 'itil', 'servicenow'] },
      { title: ['Technik im Gespräch', 'Technology in the interview'], goal: ['Sie beantworten die häufigsten Fachfragen kurz und klar.', 'You answer the most common technical questions briefly and clearly.'], terms: ['troubleshooting', 'ip-address', 'dns', 'dhcp', 'vpn', 'active-directory', 'group-policy', 'security-group'] },
      { title: ['Moderner Arbeitsplatz', 'Modern workplace'], goal: ['Sie können über Microsoft 365 und Sicherheit sprechen.', 'You can talk about Microsoft 365 and security.'], terms: ['windows-11', 'microsoft-365', 'microsoft-entra-id', 'exchange-online', 'mfa', 'phishing', 'virtual-machine', 'backup'] },
    ],
  },
  {
    id: 'modern-workplace', title: ['Microsoft 365 und sichere Anmeldung', 'Microsoft 365 and secure sign-in'], days: 14,
    about: ['Vertiefung für Stellen wie „Workplace Administrator“ oder „Microsoft 365 Administrator“.', 'In-depth path for jobs such as "Workplace Administrator" or "Microsoft 365 Administrator".'],
    stages: [
      { title: ['Identität', 'Identity'], goal: ['Sie erklären, wie Anmeldung und Zugriff in der Cloud funktionieren.', 'You can explain how sign-in and access work in the cloud.'], terms: ['authentication', 'authorisation', 'active-directory', 'microsoft-entra-id', 'mfa', 'sso', 'conditional-access'] },
      { title: ['Dienste', 'Services'], goal: ['Sie wissen, welcher Dienst welche Aufgabe hat.', 'You know which service does what.'], terms: ['microsoft-365', 'exchange-online', 'shared-mailbox', 'microsoft-teams', 'sharepoint-online', 'onedrive'] },
      { title: ['Geräte', 'Devices'], goal: ['Sie verstehen, wie Firmengeräte verwaltet und geschützt werden.', 'You understand how company devices are managed and protected.'], terms: ['microsoft-intune', 'windows-update', 'bitlocker', 'uefi', 'group-policy'] },
    ],
  },
]

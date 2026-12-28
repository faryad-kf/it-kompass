import type { LearningPath } from '../../types/content'

/**
 * Six paths, ordered by `next`. Ids are permanent. A term counts in every path that contains it.
 * Prerequisites come first within a path; the validator checks this.
 */
export const paths: LearningPath[] = [
  {
    id: 'express', next: 'first-support-job', title: ['Schnellstart für Bewerbungen', 'Fast track for applications'], days: 10,
    about: ['Nur die Begriffe, die in Anzeigen und Gesprächen für den Einstieg am häufigsten gebraucht werden.', 'Only the terms needed most often in advertisements and interviews for entry-level jobs.'],
    stages: [
      { title: ['Support und Tickets', 'Support and tickets'], goal: ['Sie können den Ablauf im Support erklären.', 'You can explain how support works.'], terms: ['service-desk', 'first-level-support', 'incident', 'service-request', 'sla', 'escalation', 'itil', 'servicenow', 'jira'] },
      { title: ['Technik im Gespräch', 'Technology in the interview'], goal: ['Sie beantworten die häufigsten Fachfragen kurz und klar.', 'You answer the most common technical questions briefly and clearly.'], terms: ['troubleshooting', 'ip-address', 'dns', 'dhcp', 'vpn', 'active-directory', 'group-policy', 'security-group', 'remote-support'] },
      { title: ['Moderner Arbeitsplatz', 'Modern workplace'], goal: ['Sie können über Microsoft 365 und Sicherheit sprechen.', 'You can talk about Microsoft 365 and security.'], terms: ['windows-11', 'microsoft-365', 'microsoft-entra-id', 'exchange-online', 'mfa', 'phishing', 'identity-verification', 'virtual-machine', 'backup'] },
      { title: ['Stellenanzeigen lesen', 'Reading job advertisements'], goal: ['Sie unterscheiden Pflicht und Wunsch und verstehen die üblichen Bedingungen.', 'You can tell mandatory from preferred requirements and understand the usual conditions.'], terms: ['must-have-requirements', 'skill-levels', 'job-experience', 'comparable-qualification', 'working-student', 'on-call-duty', 'hybrid-working', 'salary-expectation', 'probation-period'] },
    ],
  },
  {
    id: 'first-support-job', next: 'enterprise-itsm', title: ['Mein erster IT-Support-Job', 'My first IT support job'], days: 30,
    about: ['Der vollständige Einstieg: Abläufe, Windows, Netzwerk, Active Directory und Microsoft 365.', 'The complete introduction: procedures, Windows, networking, Active Directory and Microsoft 365.'],
    stages: [
      { title: ['So arbeitet ein Service Desk', 'How a service desk works'], goal: ['Sie verstehen, wie Anfragen aufgenommen, eingeordnet und weitergegeben werden.', 'You understand how requests are received, categorised and passed on.'], terms: ['service-desk', 'ticket', 'incident', 'service-request', 'first-level-support', 'second-level-support', 'escalation', 'ticket-priority', 'sla', 'onsite-support', 'remote-support'] },
      { title: ['Fehler systematisch lösen', 'Solving faults systematically'], goal: ['Sie können ein Problem eingrenzen und dokumentieren.', 'You can narrow down and document a problem.'], terms: ['troubleshooting', 'workaround', 'knowledge-base', 'windows-11', 'task-manager', 'device-manager', 'endpoint', 'docking-station', 'usb-c', 'ram', 'device-driver', 'command-prompt'] },
      { title: ['Netzwerk-Grundlagen', 'Networking basics'], goal: ['Sie finden heraus, an welcher Stelle eine Verbindung unterbrochen ist.', 'You can find out where a connection is interrupted.'], terms: ['ip-address', 'dhcp', 'dns', 'default-gateway', 'icmp-ping', 'switch', 'router', 'wlan', 'access-point', 'vpn', 'network-port', 'firewall'] },
      { title: ['Konten und Berechtigungen', 'Accounts and permissions'], goal: ['Sie verstehen Anmeldung, Gruppen und Zugriffsrechte.', 'You understand sign-in, groups and access rights.'], terms: ['authentication', 'authorisation', 'identity-verification', 'active-directory', 'domain', 'domain-controller', 'password-policy', 'account-lockout', 'security-group', 'least-privilege', 'mapped-drive', 'group-policy'] },
      { title: ['Microsoft 365 im Alltag', 'Microsoft 365 in everyday work'], goal: ['Sie kennen die Dienste hinter Outlook, Teams und OneDrive.', 'You know the services behind Outlook, Teams and OneDrive.'], terms: ['microsoft-365', 'microsoft-entra-id', 'mfa', 'm365-licensing', 'exchange-online', 'outlook', 'shared-mailbox', 'distribution-list', 'microsoft-teams', 'onedrive', 'sspr', 'social-engineering', 'phishing'] },
      { title: ['Typische Arbeitsplatzfälle', 'Typical workplace cases'], goal: ['Sie können häufige Tickets fachlich richtig beschreiben.', 'You can describe common tickets correctly.'], terms: ['windows-services', 'print-spooler', 'network-printer', 'user-profile', 'credential-manager', 'windows-update', 'blue-screen', 'safe-mode', 'bitlocker', 'event-viewer', 'remote-desktop', 'device-provisioning', 'backup', 'servicenow', 'itil'] },
    ],
  },
  {
    id: 'enterprise-itsm', next: 'junior-admin', title: ['Enterprise IT Support und ITSM', 'Enterprise IT support and ITSM'], days: 30,
    about: ['Wie große Unternehmen arbeiten: Prozesse, ServiceNow, Monitoring, Fernwartung und Sicherheit.', 'How large companies work: processes, ServiceNow, monitoring, remote administration and security.'],
    stages: [
      { title: ['Prozesse nach ITIL', 'Processes based on ITIL'], goal: ['Sie ordnen Incident, Problem und Change richtig ein.', 'You can tell incident, problem and change apart.'], terms: ['itsm', 'itil', 'incident-management', 'problem', 'change-request', 'change-management', 'change-advisory-board', 'maintenance-window', 'rollback-plan', 'major-incident', 'service-catalogue'] },
      { title: ['ServiceNow und andere Plattformen', 'ServiceNow and other platforms'], goal: ['Sie lesen Ticketnummern und finden sich in neuen Systemen schnell zurecht.', 'You can read ticket numbers and find your way around new systems quickly.'], terms: ['servicenow', 'servicenow-req', 'servicenow-ritm', 'servicenow-sctask', 'servicenow-chg', 'assignment-group', 'configuration-item', 'cmdb', 'it-asset-management', 'jira', 'confluence', 'zendesk', 'topdesk', 'otrs', 'azure-devops', 'kanban', 'scrum'] },
      { title: ['Betrieb und Übergabe', 'Operations and handover'], goal: ['Sie verstehen Bereitschaft, Runbooks und Übergaben.', 'You understand on-call work, runbooks and handovers.'], terms: ['third-level-support', 'system-environments', 'on-call-duty', 'runbook', 'shift-handover', 'first-contact-resolution', 'mttr'] },
      { title: ['Monitoring', 'Monitoring'], goal: ['Sie deuten Meldungen und wissen, was zu tun ist.', 'You can interpret alerts and know what to do.'], terms: ['monitoring', 'monitoring-host', 'service-check', 'threshold', 'monitoring-states', 'alert', 'acknowledgement', 'checkmk-downtime', 'false-positive', 'monitoring-agent', 'checkmk', 'nagios', 'zabbix', 'prtg', 'grafana', 'prometheus'] },
      { title: ['Fernzugriff und Werkzeuge', 'Remote access and tools'], goal: ['Sie kennen die Programme, mit denen Teams täglich arbeiten.', 'You know the programs teams use every day.'], terms: ['remote-desktop', 'ssh', 'teamviewer', 'anydesk', 'remote-desktop-manager', 'putty', 'winscp', 'software-deployment', 'configuration-manager', 'keepass'] },
      { title: ['Sicherheit im Unternehmen', 'Security in the enterprise'], goal: ['Sie erkennen Vorfälle und melden sie richtig.', 'You recognise incidents and report them correctly.'], terms: ['information-security', 'identity-access-management', 'role-based-access-control', 'microsoft-defender', 'malware', 'ransomware', 'security-incident', 'vulnerability', 'patch-management', 'soc', 'gdpr'] },
    ],
  },
  {
    id: 'junior-admin', next: 'modern-workplace', title: ['Junior Systemadministrator', 'Junior system administrator'], days: 45,
    about: ['Der Schritt vom Support in die Administration: Windows Server, Linux, Virtualisierung, Backup und Automatisierung.', 'The step from support into administration: Windows Server, Linux, virtualisation, backup and automation.'],
    stages: [
      { title: ['Windows Server', 'Windows Server'], goal: ['Sie kennen die wichtigsten Rollen eines Windows-Servers.', 'You know the main roles of a Windows server.'], terms: ['windows-server', 'server-manager', 'active-directory', 'domain', 'domain-controller', 'organisational-unit', 'aduc', 'group-policy', 'file-server', 'ntfs-permissions', 'print-server', 'wsus', 'remote-desktop-services', 'service-account', 'laps', 'ldap', 'kerberos'] },
      { title: ['PowerShell und Automatisierung', 'PowerShell and automation'], goal: ['Sie lesen einfache Befehle und verstehen den Nutzen von Automatisierung.', 'You can read simple commands and understand the benefits of automation.'], terms: ['powershell', 'task-scheduler', 'powershell-remoting', 'configuration-management', 'ansible', 'salt-project', 'git'] },
      { title: ['Netzwerk vertiefen', 'Networking in more depth'], goal: ['Sie verstehen, wie Server erreichbar und geschützt werden.', 'You understand how servers are made reachable and protected.'], terms: ['tcp-ip', 'ip-address', 'subnet-mask', 'vlan', 'nat', 'network-port', 'tcp-udp', 'dns', 'dns-records', 'fqdn', 'https', 'tls', 'digital-certificate', 'smb', 'ntp', 'proxy', 'load-balancer'] },
      { title: ['Linux', 'Linux'], goal: ['Sie erkennen die üblichen Befehle und deuten ihre Ausgabe.', 'You recognise the usual commands and can interpret their output.'], terms: ['linux', 'linux-distribution', 'ubuntu', 'debian', 'rhel', 'suse-linux', 'bash', 'root-user', 'sudo', 'ssh', 'ssh-key', 'linux-directories', 'linux-permissions', 'package-manager', 'apt', 'dnf', 'linux-process', 'systemd', 'linux-systemctl', 'linux-journalctl', 'log-file', 'grep', 'disk-usage', 'cron'] },
      { title: ['Virtualisierung', 'Virtualisation'], goal: ['Sie erklären Host, VM, Snapshot und Migration.', 'You can explain host, VM, snapshot and migration.'], terms: ['virtual-machine', 'hypervisor', 'vmware', 'vmware-esxi', 'vmware-vcenter', 'vmware-vsphere', 'hyper-v', 'proxmox-ve', 'virtual-disk', 'datastore', 'snapshot', 'vmotion', 'server-cluster', 'high-availability', 'failover', 'vdi', 'citrix'] },
      { title: ['Speicher und Backup', 'Storage and backup'], goal: ['Sie wissen, wie Daten gesichert und wiederhergestellt werden.', 'You know how data is backed up and restored.'], terms: ['file-system', 'raid', 'nas', 'san', 'backup', 'restore', 'full-backup', 'incremental-backup', 'differential-backup', 'backup-retention', 'three-two-one-rule', 'veeam', 'disaster-recovery', 'rpo', 'rto'] },
      { title: ['Container im Überblick', 'Containers at a glance'], goal: ['Sie erkennen die Begriffe in Anzeigen und Gesprächen.', 'You recognise the terms in advertisements and conversations.'], terms: ['container', 'docker', 'docker-image', 'kubernetes', 'devops', 'infrastructure-as-code'] },
    ],
  },
  {
    id: 'modern-workplace', next: 'ai-support', title: ['Microsoft 365, Azure und Modern Workplace', 'Microsoft 365, Azure and the modern workplace'], days: 30,
    about: ['Vertiefung für Stellen wie „Workplace Administrator“ oder „Microsoft 365 Administrator“.', 'In-depth path for jobs such as "Workplace Administrator" or "Microsoft 365 Administrator".'],
    stages: [
      { title: ['Cloud-Grundlagen', 'Cloud basics'], goal: ['Sie erklären Cloud, On-Premises und die üblichen Modelle.', 'You can explain cloud, on-premises and the usual models.'], terms: ['cloud-computing', 'on-premises', 'hybrid-cloud', 'saas', 'iaas', 'paas', 'shared-responsibility', 'azure'] },
      { title: ['Identität', 'Identity'], goal: ['Sie erklären, wie Anmeldung und Zugriff in der Cloud funktionieren.', 'You can explain how sign-in and access work in the cloud.'], terms: ['authentication', 'authorisation', 'active-directory', 'microsoft-entra-id', 'entra-connect', 'mfa', 'passkey', 'sso', 'conditional-access', 'sspr', 'zero-trust'] },
      { title: ['Dienste', 'Services'], goal: ['Sie wissen, welcher Dienst welche Aufgabe hat.', 'You know which service does what.'], terms: ['microsoft-365', 'm365-admin-center', 'm365-licensing', 'service-health', 'exchange-online', 'outlook', 'shared-mailbox', 'distribution-list', 'message-trace', 'email-quarantine', 'microsoft-teams', 'sharepoint-online', 'onedrive', 'microsoft-purview'] },
      { title: ['Geräte', 'Devices'], goal: ['Sie verstehen, wie Firmengeräte verwaltet und geschützt werden.', 'You understand how company devices are managed and protected.'], terms: ['microsoft-intune', 'mobile-device-management', 'device-compliance', 'windows-autopilot', 'mobile-application-management', 'windows-update', 'bitlocker', 'uefi', 'tpm', 'microsoft-defender', 'group-policy'] },
      { title: ['Azure im Überblick', 'Azure at a glance'], goal: ['Sie finden sich in den Grundbegriffen von Azure zurecht.', 'You know your way around the basic terms of Azure.'], terms: ['azure-subscription', 'resource-group', 'virtual-machine', 'azure-virtual-machine', 'azure-virtual-network', 'network-security-group', 'azure-storage', 'azure-monitor', 'azure-virtual-desktop', 'availability-zone'] },
    ],
  },
  {
    id: 'ai-support', title: ['KI im IT-Support', 'AI in IT support'], days: 10,
    about: ['KI verstehen, sinnvoll einsetzen und Ergebnisse prüfen, ohne vertrauliche Daten preiszugeben.', 'Understand AI, use it sensibly and check results without revealing confidential data.'],
    stages: [
      { title: ['Grundbegriffe', 'Basic terms'], goal: ['Sie erklären, was ein Sprachmodell kann und was nicht.', 'You can explain what a language model can and cannot do.'], terms: ['artificial-intelligence', 'machine-learning', 'generative-ai', 'large-language-model', 'prompt', 'prompt-engineering', 'ai-token', 'context-window', 'hallucination'] },
      { title: ['Sicher und verantwortungsvoll', 'Safe and responsible use'], goal: ['Sie wissen, welche Daten nie in ein KI-Werkzeug gehören, und prüfen jede Antwort.', 'You know which data never belongs in an AI tool, and you check every answer.'], terms: ['ai-data-protection', 'gdpr', 'output-verification', 'responsible-ai', 'enterprise-ai', 'eu-ai-act'] },
      { title: ['Werkzeuge', 'Tools'], goal: ['Sie ordnen die bekannten Produkte ein.', 'You can place the well-known products.'], terms: ['chatgpt', 'claude', 'google-gemini', 'microsoft-copilot', 'microsoft-365-copilot', 'github-copilot'] },
      { title: ['Arbeiten mit KI', 'Working with AI'], goal: ['Sie nutzen KI für Fehlersuche, Texte und Dokumentation.', 'You use AI for troubleshooting, texts and documentation.'], terms: ['troubleshooting', 'ai-troubleshooting', 'knowledge-base', 'ai-documentation', 'ai-ticket-classification', 'ai-agent', 'retrieval-augmented-generation', 'model-context-protocol'] },
    ],
  },
]

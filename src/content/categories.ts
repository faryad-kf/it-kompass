import type { Category } from '../types/content'

export const categories: Category[] = [
  { id: 'support', name: ['IT-Support-Grundlagen', 'IT support fundamentals'], about: ['Wie ein IT-Support aufgebaut ist und wie Anfragen bearbeitet werden.', 'How IT support is organised and how requests are handled.'] },
  { id: 'itsm', name: ['IT-Service-Management', 'IT service management'], about: ['Begriffe und Abläufe rund um Tickets, Störungen und Änderungen.', 'Terms and procedures around tickets, incidents and changes.'] },
  { id: 'platforms', name: ['Ticketsysteme und Plattformen', 'Ticketing and platforms'], about: ['Werkzeuge, in denen Support-Teams arbeiten und dokumentieren.', 'Tools in which support teams work and document.'] },
  { id: 'windows', name: ['Windows-Arbeitsplatz', 'Windows workplace'], about: ['Die wichtigsten Windows-Werkzeuge für die Fehlersuche am Arbeitsplatz.', 'The most important Windows tools for workplace troubleshooting.'] },
  { id: 'infrastructure', name: ['Hardware und Arbeitsplatz', 'Hardware and workplace'], about: ['Geräte am Arbeitsplatz, ihre Einrichtung und ihr Austausch.', 'Workplace devices, their setup and replacement.'] },
  { id: 'directory', name: ['Active Directory und Server', 'Active Directory and servers'], about: ['Zentrale Verwaltung von Benutzern, Computern und Berechtigungen.', 'Central management of users, computers and permissions.'] },
  { id: 'm365', name: ['Microsoft 365', 'Microsoft 365'], about: ['Cloud-Dienste für E-Mail, Zusammenarbeit und Geräteverwaltung.', 'Cloud services for email, collaboration and device management.'] },
  { id: 'cloud', name: ['Cloud und Azure', 'Cloud and Azure'], about: ['Wie Rechenleistung und Dienste aus der Cloud bezogen werden.', 'How computing power and services are obtained from the cloud.'] },
  { id: 'network', name: ['Netzwerk', 'Networking'], about: ['Wie Geräte miteinander verbunden sind und wo es haken kann.', 'How devices are connected and where things can go wrong.'] },
  { id: 'security', name: ['IT-Sicherheit und Anmeldung', 'IT security and sign-in'], about: ['Konten schützen, Zugriffe regeln, Angriffe erkennen.', 'Protecting accounts, controlling access, recognising attacks.'] },
  { id: 'linux', name: ['Linux', 'Linux'], about: ['Grundbegriffe und Befehle für die Arbeit mit Linux-Servern.', 'Basic terms and commands for working with Linux servers.'] },
  { id: 'virtualisation', name: ['Virtualisierung', 'Virtualisation'], about: ['Viele Server und Arbeitsplätze auf gemeinsamer Hardware.', 'Many servers and workplaces on shared hardware.'] },
  { id: 'monitoring', name: ['Monitoring', 'Monitoring'], about: ['Systeme überwachen und Alarme richtig einordnen.', 'Watching systems and interpreting alerts correctly.'] },
  { id: 'storage', name: ['Backup und Speicher', 'Backup and storage'], about: ['Daten speichern, sichern und wiederherstellen.', 'Storing, backing up and restoring data.'] },
  { id: 'tools', name: ['Administrationswerkzeuge', 'Administration tools'], about: ['Programme für Fernzugriff, Softwareverteilung und Automatisierung.', 'Programs for remote access, software deployment and automation.'] },
  { id: 'devops', name: ['Container, DevOps und agile Arbeit', 'Containers, DevOps and agile work'], about: ['Begriffe aus moderner Infrastruktur und Projektarbeit.', 'Terms from modern infrastructure and project work.'] },
  { id: 'applications', name: ['Anwendungen und Datenbanken', 'Applications and databases'], about: ['Geschäftsanwendungen und die Technik dahinter.', 'Business applications and the technology behind them.'] },
  { id: 'ai', name: ['Künstliche Intelligenz im IT-Support', 'Artificial intelligence in IT support'], about: ['KI verstehen, sinnvoll einsetzen und Ergebnisse prüfen.', 'Understanding AI, using it sensibly and checking results.'] },
  { id: 'jobs', name: ['Arbeitsmarkt und Bewerbung', 'Job market and applications'], about: ['Begriffe aus deutschen und österreichischen Stellenanzeigen.', 'Terms from German and Austrian job advertisements.'] },
]

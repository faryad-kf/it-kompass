import type { Category } from '../types/content'

export const categories: Category[] = [
  { id: 'support', name: ['IT-Support-Grundlagen', 'IT support fundamentals'], about: ['Wie ein IT-Support aufgebaut ist und wie Anfragen bearbeitet werden.', 'How IT support is organised and how requests are handled.'] },
  { id: 'itsm', name: ['IT-Service-Management', 'IT service management'], about: ['Begriffe und Abläufe rund um Tickets, Störungen und Änderungen.', 'Terms and procedures around tickets, incidents and changes.'] },
  { id: 'platforms', name: ['Ticketsysteme und Plattformen', 'Ticketing and platforms'], about: ['Werkzeuge, in denen Support-Teams arbeiten und dokumentieren.', 'Tools in which support teams work and document.'] },
  { id: 'windows', name: ['Windows-Arbeitsplatz', 'Windows workplace'], about: ['Die wichtigsten Windows-Werkzeuge für die Fehlersuche am Arbeitsplatz.', 'The most important Windows tools for workplace troubleshooting.'] },
  { id: 'directory', name: ['Active Directory und Server', 'Active Directory and servers'], about: ['Zentrale Verwaltung von Benutzern, Computern und Berechtigungen.', 'Central management of users, computers and permissions.'] },
  { id: 'm365', name: ['Microsoft 365', 'Microsoft 365'], about: ['Cloud-Dienste für E-Mail, Zusammenarbeit und Geräteverwaltung.', 'Cloud services for email, collaboration and device management.'] },
  { id: 'network', name: ['Netzwerk', 'Networking'], about: ['Wie Geräte miteinander verbunden sind und wo es haken kann.', 'How devices are connected and where things can go wrong.'] },
  { id: 'security', name: ['IT-Sicherheit und Anmeldung', 'IT security and sign-in'], about: ['Konten schützen, Zugriffe regeln, Angriffe erkennen.', 'Protecting accounts, controlling access, recognising attacks.'] },
  { id: 'infrastructure', name: ['Hardware und Infrastruktur', 'Hardware and infrastructure'], about: ['Geräte am Arbeitsplatz und Technik im Rechenzentrum.', 'Workplace devices and data centre technology.'] },
]

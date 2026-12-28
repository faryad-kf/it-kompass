import type { Scenario } from '../../types/content'

/** Cases from infrastructure, operations and security. */
export const casesOperations: Scenario[] = [
  {
    id: 'dns-failure', area: 'network', level: 'beginner',
    title: ['Intranet wird nicht gefunden', 'Intranet cannot be found'],
    problem: ['Frau Berger aus der Buchhaltung ruft an: „Seit heute früh öffnet sich das Intranet nicht mehr. Im Browser steht DNS_PROBE_FINISHED_NXDOMAIN. E-Mails und Internet funktionieren. Meine Kollegin im selben Büro hat das Problem auch.“', 'Ms Berger from accounting calls: "The intranet has not opened since this morning. The browser shows DNS_PROBE_FINISHED_NXDOMAIN. Email and internet work. My colleague in the same office has the same problem."'],
    known: [
      ['Betroffen ist nur der zweite Stock, im ersten Stock öffnet sich die Seite.', 'Only the second floor is affected; the page opens on the first floor.'],
      ['Der Intranet-Server ist im Monitoring grün.', 'The intranet server is green in monitoring.'],
      ['Gestern Abend gab es eine Änderung am Netz im zweiten Stock.', 'There was a change to the second-floor network yesterday evening.'],
    ],
    ask: [
      ['Wie lautet die genaue Fehlermeldung?', 'What is the exact error message?'],
      ['Sind auch andere interne Seiten oder Laufwerke betroffen?', 'Are other internal pages or drives affected too?'],
      ['Wer im selben Stock hat das Problem noch?', 'Who else on the same floor has the problem?'],
    ],
    tools: [
      ['nslookup: zeigt, welcher DNS-Server antwortet und was er liefert', 'nslookup: shows which DNS server answers and what it returns'],
      ['ipconfig /all: zeigt die Netzwerkeinstellungen des PCs, auch den DNS-Server', 'ipconfig /all: shows the PC’s network settings, including the DNS server'],
    ],
    causes: [
      ['Die PCs im zweiten Stock bekommen per DHCP einen falschen DNS-Server.', 'The PCs on the second floor receive a wrong DNS server via DHCP.'],
      ['Einer von mehreren DNS-Servern kennt den Eintrag nicht.', 'One of several DNS servers does not know the record.'],
      ['Der DNS-Eintrag wurde gelöscht oder falsch geändert.', 'The DNS record was deleted or changed incorrectly.'],
    ],
    decisions: [
      {
        question: ['Was prüfen Sie zuerst?', 'What do you check first?'],
        options: [
          { text: ['Mit nslookup und ipconfig /all einen betroffenen PC mit einem funktionierenden vergleichen', 'Compare an affected PC with a working one using nslookup and ipconfig /all'], feedback: ['Richtig. Der Vergleich ändert nichts und zeigt sofort, welcher DNS-Server gefragt wird und was er antwortet.', 'Correct. The comparison changes nothing and shows at once which DNS server is asked and what it answers.'] },
          { text: ['Auf beiden PCs ipconfig /flushdns ausführen', 'Run ipconfig /flushdns on both PCs'], feedback: ['Als schneller Test vertretbar und harmlos. Zwei PCs mit demselben veralteten Eintrag sind aber unwahrscheinlich.', 'Acceptable as a quick test and harmless. But two PCs with the same outdated record are unlikely.'] },
          { text: ['Den Intranet-Server neu starten lassen', 'Have the intranet server restarted'], feedback: ['Im ersten Stock funktioniert die Seite, also läuft der Server. Ein Neustart würde nur alle anderen unterbrechen.', 'The page works on the first floor, so the server is running. A restart would only interrupt everyone else.'] },
        ],
      },
      {
        question: ['Die PCs im zweiten Stock fragen einen öffentlichen DNS-Server statt des internen. Wie geht es weiter?', 'The PCs on the second floor ask a public DNS server instead of the internal one. What next?'],
        options: [
          { text: ['Den Befund an das Netzwerkteam geben, damit es die DHCP-Einstellung korrigiert', 'Pass the finding to the network team so that they correct the DHCP setting'], feedback: ['Richtig. So wird die Ursache an einer Stelle behoben, und zwar für alle Geräte im Stock.', 'Correct. This fixes the cause in one place, for all devices on the floor.'] },
          { text: ['Den internen DNS-Server auf beiden PCs von Hand eintragen', 'Enter the internal DNS server manually on both PCs'], feedback: ['Das hilft sofort, aber nur diesen zwei PCs. Die feste Einstellung wird leicht vergessen und stört später, zum Beispiel im Homeoffice.', 'This helps at once, but only these two PCs. The fixed setting is easily forgotten and causes trouble later, for example when working from home.'] },
          { text: ['Die IP-Adresse des Intranets in die hosts-Datei schreiben', 'Write the intranet’s IP address into the hosts file'], feedback: ['Damit verstecken Sie das Symptom. Zieht der Server um, zeigt der PC auf die alte Adresse, und niemand weiß mehr, warum.', 'This hides the symptom. If the server moves, the PC points to the old address and nobody remembers why.'] },
        ],
      },
    ],
    steps: [
      { action: ['Klären, welche Stockwerke und Seiten betroffen sind.', 'Clarify which floors and pages are affected.'], why: ['Ein klares Muster grenzt die Ursache ein.', 'A clear pattern narrows down the cause.'] },
      { action: ['Den Server über seine IP-Adresse testen.', 'Test the server by its IP address.'], why: ['Klappt das, fehlt nur die Namensauflösung.', 'If that works, only name resolution is missing.'] },
      { action: ['nslookup intranet.firma.example auf beiden PCs ausführen.', 'Run nslookup intranet.firma.example on both PCs.'], why: ['Unterschiedliche Antworten zeigen, dass verschiedene DNS-Server gefragt werden.', 'Different answers show that different DNS servers are being asked.'] },
      { action: ['Befund mit Screenshots an das Netzwerkteam übergeben.', 'Hand over the finding with screenshots to the network team.'], why: ['Das Team kann sofort korrigieren, ohne neu zu suchen.', 'The team can correct it at once without searching again.'] },
      { action: ['Nach der Korrektur ipconfig /renew und ipconfig /flushdns ausführen.', 'After the correction, run ipconfig /renew and ipconfig /flushdns.'], why: ['Der PC holt neue Einstellungen und vergisst alte Antworten.', 'The PC fetches new settings and forgets old answers.'] },
    ],
    permissions: ['Prüfbefehle auf dem PC dürfen Sie selbst ausführen. Änderungen an DHCP oder DNS macht das Netzwerkteam, in der Regel mit Change.', 'You may run the diagnostic commands on the PC yourself. Changes to DHCP or DNS are made by the network team, normally with a change.'],
    escalate: [
      ['Mehrere Stockwerke oder Standorte können interne Namen nicht auflösen.', 'Several floors or sites cannot resolve internal names.'],
      ['Der interne DNS-Server antwortet gar nicht.', 'The internal DNS server does not answer at all.'],
    ],
    workNote: ['Intranet im 2. Stock nicht erreichbar, 1. Stock ok. Server per IP erreichbar. nslookup am betroffenen PC: Anfrage geht an öffentlichen DNS-Server, Name unbekannt. Am PC im 1. Stock antwortet DC01 korrekt. Vermutung: falsche DHCP-Option seit Änderung gestern Abend. An Netzwerkteam übergeben, Screenshots angehängt.', 'Intranet not reachable on 2nd floor, 1st floor ok. Server reachable by IP. nslookup on affected PC: query goes to a public DNS server, name unknown. On the 1st-floor PC, DC01 answers correctly. Assumption: wrong DHCP option since yesterday evening’s change. Handed over to network team, screenshots attached.'],
    reply: ['Guten Tag Frau Berger, wir haben die Ursache gefunden: Die PCs in Ihrem Stock haben eine falsche Netzwerkeinstellung erhalten. Das Netzwerkteam korrigiert sie gerade. Ich melde mich bis 11 Uhr bei Ihnen. Bitte starten Sie Ihren PC danach einmal neu.', 'Dear Ms Berger, we have found the cause: the PCs on your floor received an incorrect network setting. The network team is correcting it now. I will contact you by 11:00. Please restart your PC once after that.'],
    verify: ['nslookup zeigt am betroffenen PC den internen DNS-Server und die richtige Adresse. Frau Berger und ihre Kollegin bestätigen, dass sich das Intranet öffnet.', 'On the affected PC, nslookup shows the internal DNS server and the correct address. Ms Berger and her colleague confirm that the intranet opens.'],
    terms: ['dns', 'dhcp', 'dns-records', 'ip-address', 'change-request', 'troubleshooting'],
  },
  {
    id: 'expired-certificate', area: 'security', level: 'intermediate',
    title: ['Zertifikat des Kundenportals abgelaufen', 'Customer portal certificate has expired'],
    problem: ['Montag, 7:40 Uhr. Der Vertrieb meldet: „Mehrere Kunden rufen an. Auf portal.firma.example erscheint eine Warnung, dass die Verbindung nicht sicher ist. Der Fehlercode lautet NET::ERR_CERT_DATE_INVALID. Was sollen wir ihnen sagen?“', 'Monday, 7:40. Sales reports: "Several customers are calling. A warning on portal.firma.example says that the connection is not secure. The error code is NET::ERR_CERT_DATE_INVALID. What should we tell them?"'],
    known: [
      ['Laut Browser ist das Zertifikat am Sonntag um 23:59 Uhr abgelaufen.', 'According to the browser, the certificate expired on Sunday at 23:59.'],
      ['Webserver WEB01 läuft, die Anwendung ist fehlerfrei.', 'Web server WEB01 is running, the application has no errors.'],
      ['Die Warnung erscheint bei allen, intern und extern.', 'The warning appears for everyone, internally and externally.'],
    ],
    ask: [
      ['Wer ist für das Portal und das Zertifikat verantwortlich?', 'Who is responsible for the portal and the certificate?'],
      ['Gibt es schon ein neues Zertifikat, das nur noch nicht installiert ist?', 'Is there already a new certificate that has simply not been installed yet?'],
      ['Welche anderen Systeme nutzen dasselbe Zertifikat?', 'Which other systems use the same certificate?'],
    ],
    tools: [
      ['Zertifikatsansicht im Browser: zeigt Ablaufdatum, Namen und Aussteller', 'Certificate view in the browser: shows expiry date, names and issuer'],
      ['openssl s_client -connect portal.firma.example:443: zeigt, welches Zertifikat der Server wirklich ausliefert', 'openssl s_client -connect portal.firma.example:443: shows which certificate the server really delivers'],
    ],
    causes: [
      ['Die Erneuerung wurde vergessen, die Erinnerung ging an eine frühere Kollegin.', 'The renewal was forgotten; the reminder went to a former colleague.'],
      ['Das neue Zertifikat ist da, wurde aber nicht installiert oder der Dienst nicht neu geladen.', 'The new certificate exists but was not installed, or the service was not reloaded.'],
      ['Die automatische Erneuerung ist fehlgeschlagen.', 'Automatic renewal failed.'],
      ['Bei nur einem Betroffenen: Datum und Uhrzeit am Gerät sind falsch.', 'If only one person is affected: the date and time on the device are wrong.'],
    ],
    decisions: [
      {
        question: ['Was soll der Vertrieb den Kunden sagen?', 'What should sales tell the customers?'],
        options: [
          { text: ['Die Warnung ernst nehmen, sich nicht anmelden und auf unsere Meldung warten', 'Take the warning seriously, do not sign in and wait for our message'], feedback: ['Richtig. Das ist ehrlich und sicher. Bieten Sie für dringende Fälle Telefon oder E-Mail an.', 'Correct. This is honest and safe. Offer phone or email for urgent cases.'] },
          { text: ['Auf „Erweitert“ klicken und die Seite trotzdem öffnen, wir kennen das Problem', 'Click "Advanced" and open the page anyway, since we know the problem'], feedback: ['Verständlich, weil es schnell geht. Kunden lernen so aber, Warnungen zu ignorieren. Bei der nächsten gefälschten Seite klicken sie genauso.', 'Understandable, because it is quick. But customers learn to ignore warnings and will click in the same way on the next fake page.'] },
          { text: ['Einen anderen Browser verwenden', 'Use a different browser'], feedback: ['Jeder aktuelle Browser prüft das Ablaufdatum. Die Warnung sieht nur anders aus, und die Kunden rufen noch einmal an.', 'Every current browser checks the expiry date. The warning only looks different, and the customers will call again.'] },
        ],
      },
      {
        question: ['Das neue Zertifikat liegt bereit. Wie kommt es auf WEB01?', 'The new certificate is ready. How does it get onto WEB01?'],
        options: [
          { text: ['Mit einem Notfall-Change und kurzer Freigabe durch die Portalverantwortliche', 'With an emergency change and quick approval from the portal owner'], feedback: ['Richtig. Der Notfall-Change ist für solche Störungen gedacht: schnell, aber mit Freigabe, zweiter Person und Rückweg.', 'Correct. Emergency changes are meant for incidents like this: fast, but with approval, a second person and a way back.'] },
          { text: ['Sofort austauschen und danach dokumentieren, kaputt ist es ja schon', 'Replace it immediately and document it afterwards, as it is broken anyway'], feedback: ['Riskant: Ein Fehler in der Konfiguration kann weitere Seiten auf WEB01 treffen. Die Freigabe dauert oft nur ein Telefonat.', 'Risky: a configuration mistake can affect other sites on WEB01. Approval often takes just one phone call.'] },
          { text: ['Im regulären Wartungsfenster am Donnerstagabend', 'In the regular maintenance window on Thursday evening'], feedback: ['Sauber geplant, aber zu spät. Das Portal wäre vier Tage lang praktisch nicht nutzbar.', 'Properly planned, but too late. The portal would be practically unusable for four days.'] },
        ],
      },
    ],
    steps: [
      { action: ['Störungsmeldung veröffentlichen und Vertrieb informieren.', 'Publish an outage notice and inform sales.'], why: ['Alle geben Kunden dieselbe sichere Auskunft.', 'Everyone gives customers the same safe information.'] },
      { action: ['Verantwortliche anrufen und neues Zertifikat bestellen oder suchen lassen.', 'Call the owner and have a new certificate ordered or located.'], why: ['Nur berechtigte Personen dürfen Zertifikate für die Firma anfordern.', 'Only authorised people may request certificates for the company.'] },
      { action: ['Notfall-Change anlegen, Konfiguration sichern, Zertifikat einspielen lassen.', 'Create an emergency change, save the configuration, have the certificate installed.'], why: ['Bei Problemen kommt man schnell zum alten Stand zurück.', 'If there are problems, you can quickly return to the previous state.'] },
      { action: ['Seite mit mehreren Browsern und Geräten testen.', 'Test the page with several browsers and devices.'], why: ['Ein fehlendes Zwischenzertifikat fällt oft nur auf manchen Geräten auf.', 'A missing intermediate certificate often shows up only on some devices.'] },
      { action: ['Überwachung des Ablaufdatums einrichten lassen.', 'Have monitoring of the expiry date set up.'], why: ['Sonst passiert dasselbe beim nächsten Ablauf wieder.', 'Otherwise the same thing happens at the next expiry.'] },
    ],
    permissions: ['Sie dürfen prüfen, informieren und den Change vorbereiten. Bestellung und Austausch brauchen eine Freigabe. Der private Schlüssel gehört nie in E-Mail, Chat oder Ticket.', 'You may check, inform and prepare the change. Ordering and replacing need approval. The private key never belongs in an email, chat or ticket.'],
    escalate: [
      ['Die zuständige Person ist 30 Minuten lang nicht erreichbar.', 'The responsible person cannot be reached for 30 minutes.'],
      ['Dasselbe Zertifikat wird auch von VPN oder E-Mail genutzt.', 'The same certificate is also used by VPN or email.'],
    ],
    workNote: ['Zertifikat portal.firma.example seit So 23:59 abgelaufen, alle Besucher betroffen. WEB01 und Anwendung ok. Vertrieb 7:50 informiert: keine Anmeldung trotz Warnung. Fr. Hofer (Portal) erreicht, neues Zertifikat angefordert. Notfall-Change angelegt, Freigabe Hofer 8:20. Offen: Einspielen durch Webteam, Test extern, Ablaufdatum ins Monitoring.', 'Certificate portal.firma.example expired Sun 23:59, all visitors affected. WEB01 and application ok. Sales informed 7:50: no sign-in despite warning. Reached Ms Hofer (portal), new certificate requested. Emergency change created, approval Hofer 8:20. Open: installation by web team, external test, expiry date into monitoring.'],
    reply: ['Guten Morgen, das Sicherheitszertifikat unseres Kundenportals ist abgelaufen. Wir tauschen es heute Vormittag aus. Bitten Sie die Kunden, sich bis dahin nicht anzumelden. Dringende Bestellungen nehmen Sie bitte telefonisch auf. Wir melden uns spätestens um 10 Uhr.', 'Good morning, the security certificate of our customer portal has expired. We are replacing it this morning. Please ask customers not to sign in until then. Please take urgent orders by phone. We will update you by 10:00 at the latest.'],
    verify: ['Der Browser zeigt keine Warnung und ein neues Ablaufdatum, auch über ein Mobilfunknetz von außen. Ein Kunde oder der Vertrieb bestätigt die Anmeldung.', 'The browser shows no warning and a new expiry date, also from outside over a mobile network. A customer or sales confirms that sign-in works.'],
    terms: ['digital-certificate', 'tls', 'https', 'web-server', 'change-request', 'monitoring'],
  },
  {
    id: 'server-disk-full', area: 'linux', level: 'intermediate',
    title: ['Speicherplatz auf einem Server fast voll', 'Server disk almost full'],
    problem: ['Monitoring, 10:30 Uhr: „CRITICAL: LINUX01, Dateisystem /var zu 96 % belegt (48,0 von 50,0 GB).“ Auf dem Server läuft die Versandsoftware. Benutzer haben sich noch nicht gemeldet.', 'Monitoring, 10:30: "CRITICAL: LINUX01, file system /var 96% used (48.0 of 50.0 GB)." The shipping software runs on this server. No users have complained yet.'],
    known: [
      ['Bis gestern 17 Uhr waren es konstant 61 %.', 'Until 17:00 yesterday it was constantly 61%.'],
      ['Seitdem wächst die Belegung um etwa 1 GB pro Stunde.', 'Since then usage has grown by about 1 GB per hour.'],
      ['Gestern Nachmittag hat der Hersteller an der Versandsoftware einen Fehler gesucht.', 'Yesterday afternoon the vendor was looking for a fault in the shipping software.'],
    ],
    ask: [
      ['Wie viel Zeit bleibt, bis das Dateisystem voll ist?', 'How much time is left until the file system is full?'],
      ['Was hat der Hersteller gestern umgestellt?', 'What did the vendor change yesterday?'],
      ['Wer entscheidet, welche Logdateien man noch braucht?', 'Who decides which log files are still needed?'],
    ],
    tools: [
      ['df -h: zeigt die Belegung aller Dateisysteme', 'df -h: shows the usage of all file systems'],
      ['sudo du -xh --max-depth=1 /var: zeigt, welcher Ordner groß ist', 'sudo du -xh --max-depth=1 /var: shows which folder is large'],
    ],
    causes: [
      ['Die Versandsoftware schreibt seit gestern sehr ausführliche Logs (Debug-Modus).', 'The shipping software has been writing very detailed logs since yesterday (debug mode).'],
      ['Die Logrotation läuft nicht, alte Logs werden weder gepackt noch entfernt.', 'Log rotation is not running; old logs are neither compressed nor removed.'],
      ['Eine gelöschte Datei ist noch von einem Prozess geöffnet und belegt weiter Platz.', 'A deleted file is still open in a process and keeps using space.'],
    ],
    decisions: [
      {
        question: ['Es bleiben etwa zwei Stunden. Was tun Sie zuerst?', 'About two hours are left. What do you do first?'],
        options: [
          { text: ['Mit df und du feststellen, welcher Ordner wächst', 'Use df and du to find out which folder is growing'], feedback: ['Richtig. Das dauert wenige Minuten, ändert nichts und liefert die Grundlage für jede weitere Entscheidung.', 'Correct. It takes a few minutes, changes nothing and gives you the basis for every further decision.'] },
          { text: ['Die größte Datei unter /var/log löschen', 'Delete the largest file under /var/log'], feedback: ['Gefährlich: Vielleicht braucht der Hersteller genau diese Datei. Hält ein Prozess sie offen, wird nicht einmal Platz frei.', 'Dangerous: the vendor may need exactly this file. If a process keeps it open, the space is not even freed.'] },
          { text: ['Den Alarm quittieren und morgen früh nachsehen', 'Acknowledge the alert and look at it tomorrow morning'], feedback: ['Bei 1 GB pro Stunde ist /var gegen Mittag voll. Dann können Versand und andere Dienste ausfallen.', 'At 1 GB per hour, /var will be full around noon. Then shipping and other services may fail.'] },
          { text: ['Den Server neu starten, damit temporäre Dateien verschwinden', 'Restart the server so that temporary files disappear'], feedback: ['Logdateien unter /var bleiben bei einem Neustart erhalten. Sie unterbrechen nur den Versand.', 'Log files under /var survive a restart. You would only interrupt shipping.'] },
        ],
      },
      {
        question: ['Unter /var/log/versand liegen 18 GB Debug-Logs. Was nun?', 'There are 18 GB of debug logs under /var/log/versand. What now?'],
        options: [
          { text: ['Anwendungsteam anrufen: Debug-Modus beenden und Logs nach Absprache auslagern', 'Call the application team: end debug mode and move the logs as agreed'], feedback: ['Richtig. Damit stoppt die Ursache, und die Daten für die Fehlersuche bleiben erhalten.', 'Correct. This stops the cause and keeps the data for troubleshooting.'] },
          { text: ['Das Dateisystem mit LVM um 20 GB vergrößern lassen', 'Have the file system extended by 20 GB with LVM'], feedback: ['Mit Freigabe eine brauchbare Notlösung, wenn niemand vom Anwendungsteam erreichbar ist. Allein verschiebt es das Problem nur um 20 Stunden.', 'With approval, a usable emergency measure if nobody from the application team can be reached. On its own it only delays the problem by 20 hours.'] },
          { text: ['Den Schwellenwert auf 98 % anheben', 'Raise the threshold to 98%'], feedback: ['Damit verschwindet der Alarm, nicht das Problem. Ihnen fehlt dann genau die Vorwarnzeit, die Sie heute haben.', 'This removes the alert, not the problem. You would lose exactly the warning time you have today.'] },
        ],
      },
    ],
    steps: [
      { action: ['Verlauf ansehen und Restzeit abschätzen.', 'Look at the history and estimate the time left.'], why: ['Davon hängt die Priorität ab.', 'The priority depends on it.'] },
      { action: ['Großen Ordner mit df und du eingrenzen.', 'Narrow down the large folder with df and du.'], why: ['Sie suchen nach Fakten statt nach Verdacht zu löschen.', 'You look for facts instead of deleting on suspicion.'] },
      { action: ['Anwendungsteam mit Befund und Restzeit anrufen.', 'Call the application team with the finding and the time left.'], why: ['Bei zwei Stunden Vorlauf ist eine E-Mail zu langsam.', 'With two hours’ notice, an email is too slow.'] },
      { action: ['Nach Freigabe Logs packen oder auf ein anderes Laufwerk verschieben.', 'After approval, compress the logs or move them to another drive.'], why: ['Die Daten bleiben für den Hersteller verfügbar.', 'The data stays available for the vendor.'] },
      { action: ['Wachstum eine Stunde lang beobachten.', 'Watch the growth for one hour.'], why: ['Freier Platz allein beweist nicht, dass die Ursache weg ist.', 'Free space alone does not prove that the cause is gone.'] },
    ],
    permissions: ['Anzeigen und messen dürfen Sie selbst. Löschen, Verschieben und Vergrößern nur nach Freigabe durch das Anwendungsteam oder laut Runbook.', 'You may view and measure on your own. Deleting, moving and extending only with approval from the application team or according to the runbook.'],
    escalate: [
      ['Weniger als eine Stunde Restzeit und niemand vom Anwendungsteam erreichbar.', 'Less than one hour left and nobody from the application team can be reached.'],
      ['Die Versandsoftware meldet bereits Schreibfehler.', 'The shipping software already reports write errors.'],
    ],
    workNote: ['LINUX01: /var 96 %, Wachstum ca. 1 GB/h seit gestern 17:00. Ursache: /var/log/versand, 18 GB Debug-Logs nach Herstellertermin. Hr. Kovacs (Anwendungsteam) 10:50 angerufen: Debug-Modus um 11:05 beendet, Logs gepackt auf Archivlaufwerk verschoben. Stand 11:15: 61 %. Nichts gelöscht. Kontrolle um 12:15.', 'LINUX01: /var 96%, growing approx. 1 GB/h since 17:00 yesterday. Cause: /var/log/versand, 18 GB of debug logs after vendor session. Called Mr Kovacs (application team) 10:50: debug mode ended at 11:05, logs compressed and moved to archive drive. Status 11:15: 61%. Nothing deleted. Check at 12:15.'],
    reply: ['Hallo Peter, LINUX01 läuft gerade voll, /var ist bei 96 %. Grund sind die Debug-Logs der Versandsoftware von gestern. Kannst du den Debug-Modus bitte bis 11:30 Uhr ausschalten und mir sagen, ob wir die alten Logs auslagern dürfen? Ich lösche nichts ohne dein Okay.', 'Hi Peter, LINUX01 is filling up, /var is at 96%. The reason is yesterday’s debug logs from the shipping software. Could you please switch off debug mode by 11:30 and tell me whether we may move the old logs? I will not delete anything without your okay.'],
    verify: ['df -h zeigt wieder rund 61 %, der Wert bleibt eine Stunde lang stabil, und das Monitoring steht auf OK. Der Versand arbeitet normal.', 'df -h shows around 61% again, the value stays stable for an hour, and monitoring is back to OK. Shipping works normally.'],
    terms: ['disk-usage', 'log-file', 'threshold', 'monitoring-states', 'lvm', 'acknowledgement', 'linux'],
  },
  {
    id: 'linux-service-down', area: 'linux', level: 'intermediate',
    title: ['Webdienst auf Linux-Server ausgefallen', 'Web service on a Linux server is down'],
    problem: ['Monitoring, 14:12 Uhr: „CRITICAL: WEB01, HTTPS nicht verfügbar, Connection refused auf Port 443.“ Kurz danach meldet das Marketing, dass die Firmenwebsite nicht lädt.', 'Monitoring, 14:12: "CRITICAL: WEB01, HTTPS unavailable, connection refused on port 443." Shortly afterwards marketing reports that the company website does not load.'],
    known: [
      ['WEB01 antwortet auf Ping, die Anmeldung per SSH klappt.', 'WEB01 answers ping, and signing in via SSH works.'],
      ['CPU, Arbeitsspeicher und Festplatte sind unauffällig.', 'CPU, memory and disk look normal.'],
      ['Um 14:10 Uhr begann der Change CHG0004711: neue Weiterleitung in nginx, Kollege Jonas Wagner.', 'Change CHG0004711 started at 14:10: new redirect in nginx, colleague Jonas Wagner.'],
    ],
    ask: [
      ['Was genau wurde um 14:10 Uhr geändert?', 'What exactly was changed at 14:10?'],
      ['Gibt es eine Sicherung der alten Konfiguration?', 'Is there a copy of the old configuration?'],
      ['Laufen noch andere Seiten auf WEB01?', 'Are other sites running on WEB01?'],
    ],
    tools: [
      ['systemctl status nginx: zeigt, ob der Dienst läuft', 'systemctl status nginx: shows whether the service is running'],
      ['sudo journalctl -u nginx --since today: zeigt die Meldungen des Dienstes', 'sudo journalctl -u nginx --since today: shows the service’s messages'],
      ['sudo nginx -t: prüft die Konfiguration, ohne etwas zu starten', 'sudo nginx -t: checks the configuration without starting anything'],
    ],
    causes: [
      ['Fehler in der neuen Konfiguration, nginx startet damit nicht.', 'Error in the new configuration, so nginx does not start.'],
      ['Der Dienst wurde gestoppt und nicht wieder gestartet.', 'The service was stopped and not started again.'],
      ['Ein anderes Programm belegt bereits Port 443.', 'Another program is already using port 443.'],
    ],
    decisions: [
      {
        question: ['Sie sind per SSH auf WEB01. Was tun Sie zuerst?', 'You are on WEB01 via SSH. What do you do first?'],
        options: [
          { text: ['Status und Log von nginx ansehen und ins Ticket kopieren', 'Look at the nginx status and log and copy them into the ticket'], feedback: ['Richtig. Das kostet eine Minute und nennt meistens Datei und Zeile des Fehlers.', 'Correct. It takes a minute and usually names the file and line of the error.'] },
          { text: ['nginx sofort neu starten', 'Restart nginx at once'], feedback: ['Manche Runbooks erlauben einen Versuch, nachdem die Logs gesichert sind. Hier scheitert er: Der Fehler steht in der Konfiguration, nicht im Dienst.', 'Some runbooks allow one attempt after the logs have been saved. Here it fails: the error is in the configuration, not in the service.'] },
          { text: ['Den ganzen Server neu starten', 'Restart the whole server'], feedback: ['Das dauert länger, unterbricht auch gesunde Dienste und ändert nichts an der fehlerhaften Datei.', 'This takes longer, also interrupts healthy services and changes nothing in the faulty file.'] },
          { text: ['Port 443 in der Firewall freigeben lassen', 'Have port 443 opened in the firewall'], feedback: ['„Connection refused“ heißt meistens: Der Server ist erreichbar, aber kein Programm nimmt die Verbindung an. Eine Firewall führt eher zu einer Zeitüberschreitung.', '"Connection refused" usually means: the server is reachable, but no program accepts the connection. A firewall more often leads to a timeout.'] },
        ],
      },
      {
        question: ['nginx -t meldet einen Fehler in portal.conf, Zeile 18. Jonas hat sie eben bearbeitet. Was nun?', 'nginx -t reports an error in portal.conf, line 18. Jonas has just edited it. What now?'],
        options: [
          { text: ['Jonas anrufen und mit ihm laut Rollback-Plan die alte Datei zurückspielen', 'Call Jonas and restore the old file with him according to the rollback plan'], feedback: ['Richtig. Die Website läuft schnell wieder, und Jonas kann die neue Fassung in Ruhe testen.', 'Correct. The website is back quickly, and Jonas can test the new version calmly.'] },
          { text: ['Den Tippfehler in Zeile 18 selbst korrigieren', 'Correct the typo in line 18 yourself'], feedback: ['Sieht schnell aus, aber Sie kennen das Ziel der Änderung nicht. Vielleicht arbeiten Sie sogar gleichzeitig mit Jonas an derselben Datei.', 'It looks quick, but you do not know the aim of the change. You might even be working on the same file as Jonas at the same time.'] },
          { text: ['Die ganze Datei portal.conf umbenennen, damit nginx startet', 'Rename the whole portal.conf file so that nginx starts'], feedback: ['nginx startet dann vielleicht, aber ohne die Einstellungen dieser Seite. Der Alarm ist weg, das Problem nicht.', 'nginx may then start, but without the settings for this site. The alert is gone, the problem is not.'] },
        ],
      },
    ],
    steps: [
      { action: ['Website selbst aufrufen und Server anpingen.', 'Open the website yourself and ping the server.'], why: ['So trennen Sie einen Ausfall des Dienstes von einem Ausfall des Servers.', 'This separates a service failure from a server failure.'] },
      { action: ['Status und Log sichern.', 'Save status and log.'], why: ['Nach mehreren Startversuchen ist die erste Meldung schwerer zu finden.', 'After several start attempts, the first message is harder to find.'] },
      { action: ['Change-Kalender prüfen und Kollegen anrufen.', 'Check the change calendar and call the colleague.'], why: ['Eine Änderung zwei Minuten vor dem Ausfall ist die heißeste Spur.', 'A change two minutes before the failure is the strongest lead.'] },
      { action: ['Alte Konfiguration zurückspielen und mit nginx -t prüfen.', 'Restore the old configuration and check it with nginx -t.'], why: ['Der Test zeigt Fehler, bevor der Dienst startet.', 'The test shows errors before the service starts.'] },
      { action: ['nginx starten und alle Seiten auf WEB01 testen.', 'Start nginx and test all sites on WEB01.'], why: ['Der Ausfall kann mehr als eine Seite betroffen haben.', 'The failure may have affected more than one site.'] },
    ],
    alternative: ['Jonas darf den Fehler auch direkt korrigieren, wenn er ihn sicher erkennt und das Change-Fenster noch offen ist.', 'Jonas may also correct the error directly if he recognises it with certainty and the change window is still open.'],
    permissions: ['Status, Logs und Konfigurationstest sind reine Prüfungen. Dateien ändern und den Dienst starten Sie nur laut Runbook oder gemeinsam mit dem Change-Verantwortlichen.', 'Status, logs and the configuration test are checks only. You change files and start the service only according to the runbook or together with the person responsible for the change.'],
    escalate: [
      ['Jonas ist nicht erreichbar, und es gibt keine alte Konfiguration.', 'Jonas cannot be reached and there is no old configuration.'],
      ['nginx startet auch mit der alten Datei nicht.', 'nginx does not start with the old file either.'],
    ],
    workNote: ['WEB01: nginx seit 14:12 gestoppt, Ping und SSH ok. nginx -t: Fehler in portal.conf Zeile 18, Datei um 14:10 geändert (CHG0004711). 14:20 J. Wagner angerufen, Rollback vereinbart. Alte Datei zurückgespielt, Test ok, Dienst 14:26 gestartet. Alle drei Seiten geprüft. Log angehängt.', 'WEB01: nginx stopped since 14:12, ping and SSH ok. nginx -t: error in portal.conf line 18, file changed at 14:10 (CHG0004711). Called J. Wagner 14:20, agreed rollback. Restored old file, test ok, service started 14:26. Checked all three sites. Log attached.'],
    reply: ['Guten Tag Frau Nowak, die Firmenwebsite war von 14:12 bis 14:26 Uhr nicht erreichbar. Grund war eine fehlerhafte Einstellung bei einer Änderung. Wir haben sie zurückgenommen, die Seite läuft wieder. Bitte melden Sie sich, falls Ihnen noch etwas auffällt.', 'Dear Ms Nowak, the company website was unavailable from 14:12 to 14:26. The reason was an incorrect setting during a change. We have reversed it, and the site is running again. Please let us know if you notice anything else.'],
    verify: ['systemctl status nginx zeigt „active (running)“, die Website lädt auch von außerhalb des Firmennetzes, und der Alarm im Monitoring ist wieder OK.', 'systemctl status nginx shows "active (running)", the website also loads from outside the company network, and the alert in monitoring is back to OK.'],
    terms: ['linux-systemctl', 'linux-journalctl', 'web-server', 'network-port', 'rollback-plan', 'service-check'],
  },
  {
    id: 'failed-backup', area: 'storage', level: 'beginner',
    title: ['Backup-Job fehlgeschlagen', 'Backup job has failed'],
    problem: ['Donnerstag, 7:30 Uhr, automatische E-Mail der Backup-Software: „Job FILESERVER01 täglich: fehlgeschlagen. Auf dem Zielspeicher BACKUP01 ist nicht genügend Speicherplatz frei.“ Im Postfach liegt dieselbe Meldung auch von Mittwoch.', 'Thursday, 7:30, automatic email from the backup software: "Job FILESERVER01 daily: failed. There is not enough free space on backup target BACKUP01." The mailbox also contains the same message from Wednesday.'],
    known: [
      ['Die letzte erfolgreiche Sicherung ist von Montag, 23:10 Uhr.', 'The last successful backup is from Monday, 23:10.'],
      ['Der Zielspeicher ist zu 99 % voll.', 'The backup target is 99% full.'],
      ['FILESERVER01 selbst läuft ohne Fehler.', 'FILESERVER01 itself is running without errors.'],
    ],
    ask: [
      ['Welche anderen Jobs nutzen denselben Speicher?', 'Which other jobs use the same storage?'],
      ['Wurden zuletzt viele Daten auf den Dateiserver kopiert?', 'Was a lot of data recently copied to the file server?'],
      ['Wie lange müssen Sicherungen aufbewahrt werden?', 'How long must backups be kept?'],
    ],
    tools: [
      ['Backup-Konsole: zeigt Jobverlauf, Fehlertext und Größe jeder Sicherung', 'Backup console: shows job history, error text and size of each backup'],
      ['Monitoring: zeigt, wie der Speicher auf BACKUP01 gewachsen ist', 'Monitoring: shows how storage on BACKUP01 has grown'],
    ],
    causes: [
      ['Die Datenmenge ist gewachsen, der Speicher ist zu klein geplant.', 'The amount of data has grown and the storage was planned too small.'],
      ['Alte Sicherungen werden nicht wie vorgesehen entfernt.', 'Old backups are not being removed as intended.'],
      ['Jemand hat große Dateien auf den Server oder den Backup-Speicher kopiert.', 'Somebody copied large files to the server or the backup storage.'],
    ],
    decisions: [
      {
        question: ['Was ist Ihre erste Reaktion?', 'What is your first reaction?'],
        options: [
          { text: ['Joblog lesen, letzte gute Sicherung notieren und das Backup-Team heute früh informieren', 'Read the job log, note the last good backup and inform the backup team this morning'], feedback: ['Richtig. Entscheidend ist nicht der rote Job, sondern die Lücke: Bei einem Ausfall wären alle Daten seit Montagabend verloren.', 'Correct. What matters is not the red job but the gap: in a failure, all data since Monday evening would be lost.'] },
          { text: ['Den Job sofort noch einmal starten', 'Start the job again at once'], feedback: ['Bei einem kurzen Netzwerkfehler wäre das in Ordnung. Hier fehlt Speicherplatz, also scheitert der Job wieder und belastet den Dateiserver am Vormittag.', 'This would be fine for a brief network error. Here space is missing, so the job will fail again and put load on the file server in the morning.'] },
          { text: ['Auf BACKUP01 die ältesten Sicherungsdateien löschen', 'Delete the oldest backup files on BACKUP01'], feedback: ['Sicherungen bauen oft aufeinander auf. Fehlt eine Datei, sind spätere vielleicht unbrauchbar. Außerdem gelten Aufbewahrungsfristen.', 'Backups often build on each other. If one file is missing, later ones may be unusable. Retention periods apply as well.'] },
          { text: ['Eine Nacht abwarten, oft klappt es beim nächsten Mal', 'Wait one night, as it often works next time'], feedback: ['Genau das ist am Mittwoch schon passiert. Voller Speicher wird nicht von allein frei.', 'This is exactly what happened on Wednesday. Full storage does not free itself.'] },
        ],
      },
      {
        question: ['Der Speicher wurde erweitert, der Job ist grün. Schließen Sie das Ticket?', 'The storage has been extended and the job is green. Do you close the ticket?'],
        options: [
          { text: ['Erst einige Dateien testweise in einen eigenen Ordner wiederherstellen und öffnen', 'First restore a few files to a separate folder as a test and open them'], feedback: ['Richtig. Ein grüner Job sagt, dass Daten geschrieben wurden. Erst der Restore zeigt, dass man sie auch zurückbekommt.', 'Correct. A green job says that data was written. Only the restore shows that you can get it back.'] },
          { text: ['Ja, der Job war erfolgreich', 'Yes, the job was successful'], feedback: ['Häufig, aber zu früh. Notieren Sie wenigstens Größe und Zeitpunkt der Sicherung und lassen Sie einen Restore-Test einplanen.', 'Common, but too early. At least note the size and time of the backup and have a restore test scheduled.'] },
          { text: ['Erst einen Ordner am Originalort wiederherstellen', 'First restore a folder to its original location'], feedback: ['Ein Test am Originalort kann aktuelle Dateien mit alten überschreiben. Testen Sie immer an einem getrennten Ort.', 'A test in the original location can overwrite current files with old ones. Always test in a separate place.'] },
        ],
      },
    ],
    steps: [
      { action: ['Fehlertext und Datum der letzten guten Sicherung notieren.', 'Note the error text and the date of the last good backup.'], why: ['Daraus ergibt sich, wie groß die Lücke ist.', 'This tells you how large the gap is.'] },
      { action: ['Prüfen, ob weitere Jobs betroffen sind.', 'Check whether other jobs are affected.'], why: ['Bei vollem Speicher scheitern bald auch andere Sicherungen.', 'With full storage, other backups will soon fail too.'] },
      { action: ['Ticket mit hoher Priorität an das Backup-Team geben.', 'Send a high-priority ticket to the backup team.'], why: ['Niemand spürt die Störung, das Risiko ist trotzdem hoch.', 'Nobody notices the fault, but the risk is still high.'] },
      { action: ['Nach der Erweiterung den Job außerhalb der Hauptzeit starten lassen.', 'After the extension, have the job started outside peak hours.'], why: ['Die Lücke schließt sich, ohne die Benutzer zu bremsen.', 'The gap is closed without slowing users down.'] },
      { action: ['Einige Dateien testweise wiederherstellen.', 'Restore a few files as a test.'], why: ['Erst ein erfolgreicher Restore zeigt, dass das Backup brauchbar ist.', 'Only a successful restore shows that the backup is usable.'] },
    ],
    permissions: ['Logs lesen und einen Test-Restore in einen eigenen Ordner dürfen Junioren oft selbst. Sicherungen löschen oder Aufbewahrungsfristen ändern darf nur das Backup-Team mit Freigabe.', 'Juniors may often read logs and do a test restore to a separate folder themselves. Only the backup team, with approval, may delete backups or change retention periods.'],
    escalate: [
      ['Seit mehr als zwei Tagen gibt es für ein wichtiges System keine gute Sicherung.', 'There has been no good backup of an important system for more than two days.'],
      ['Sicherungsdateien fehlen oder sind unerwartet verändert: sofort an das Security-Team melden.', 'Backup files are missing or unexpectedly changed: report to the security team at once.'],
    ],
    workNote: ['Job „FILESERVER01 täglich“ Di und Mi Nacht fehlgeschlagen, Ursache: BACKUP01 zu 99 % voll. Letzte gute Sicherung Mo 23:10. Zwei weitere Jobs auf demselben Speicher mit Warnung. 7:45 an Backup-Team übergeben, Fr. Petrović telefonisch informiert. Offen: Speicher erweitern, Job nachholen, Restore-Test.', 'Job "FILESERVER01 daily" failed Tue and Wed night, cause: BACKUP01 99% full. Last good backup Mon 23:10. Two more jobs on the same storage with warnings. Handed over to backup team 7:45, informed Ms Petrović by phone. Open: extend storage, rerun job, restore test.'],
    reply: ['Hallo Mira, die Sicherung von FILESERVER01 ist zwei Nächte nacheinander fehlgeschlagen, BACKUP01 ist voll. Der letzte gute Stand ist von Montag, 23:10 Uhr. Könnt ihr heute Platz schaffen, damit die nächste Sicherung durchläuft? Ich übernehme gern den Restore-Test.', 'Hi Mira, the backup of FILESERVER01 has failed two nights in a row; BACKUP01 is full. The last good state is from Monday, 23:10. Can you make space today so that the next backup completes? I am happy to do the restore test.'],
    verify: ['Der Job endet ohne Warnung, die Größe ist plausibel, und drei wiederhergestellte Testdateien lassen sich öffnen. Auch die folgende Nacht ist erfolgreich.', 'The job finishes without a warning, its size is plausible, and three restored test files can be opened. The following night is successful too.'],
    terms: ['backup', 'restore', 'backup-retention', 'rpo', 'incremental-backup', 'file-server'],
  },
  {
    id: 'vm-not-reachable', area: 'virtualisation', level: 'intermediate',
    title: ['Virtuelle Maschine nicht erreichbar', 'Virtual machine not reachable'],
    problem: ['Herr Yılmaz aus der Personalabteilung schreibt um 7:05 Uhr: „Die Zeiterfassung startet nicht. Seit heute früh kommt nur eine Fehlerseite. Gestern um 18 Uhr ging noch alles.“ Das Monitoring zeigt APP01 als DOWN.', 'Mr Yılmaz from HR writes at 7:05: "Time tracking does not start. Since this morning there has only been an error page. Everything still worked at 18:00 yesterday." Monitoring shows APP01 as DOWN.'],
    known: [
      ['APP01 ist eine virtuelle Maschine und antwortet nicht auf Ping.', 'APP01 is a virtual machine and does not answer ping.'],
      ['Andere VMs auf demselben Host laufen normal.', 'Other VMs on the same host run normally.'],
      ['Gestern Abend gab es Wartungsarbeiten an den virtuellen Netzwerken.', 'There was maintenance work on the virtual networks yesterday evening.'],
    ],
    ask: [
      ['Ist die VM eingeschaltet?', 'Is the VM powered on?'],
      ['Was wurde gestern an APP01 oder am Netzwerk geändert?', 'What was changed on APP01 or the network yesterday?'],
      ['Seit wann meldet das Monitoring den Ausfall?', 'Since when has monitoring reported the outage?'],
    ],
    tools: [
      ['vCenter oder Hyper-V-Manager: zeigt Status, Ereignisse und Netzwerkadapter der VM', 'vCenter or Hyper-V Manager: shows the VM’s state, events and network adapter'],
      ['Konsole der VM: zeigt den Bildschirm, auch wenn das Netzwerk fehlt', 'VM console: shows the screen even without a network connection'],
    ],
    causes: [
      ['Der virtuelle Netzwerkadapter ist getrennt oder mit dem falschen Netz verbunden.', 'The virtual network adapter is disconnected or attached to the wrong network.'],
      ['Das Betriebssystem in der VM hängt.', 'The operating system inside the VM has frozen.'],
      ['Die VM ist ausgeschaltet oder angehalten, zum Beispiel wegen eines vollen Datastores.', 'The VM is powered off or paused, for example because of a full datastore.'],
    ],
    decisions: [
      {
        question: ['Der Ping auf APP01 schlägt fehl. Was tun Sie als Nächstes?', 'The ping to APP01 fails. What do you do next?'],
        options: [
          { text: ['Status, Ereignisse und Konsole der VM in der Verwaltung ansehen', 'Look at the VM’s state, events and console in the management tool'], feedback: ['Richtig. Die Konsole braucht kein Netzwerk der VM. Sie sehen sofort, ob das System läuft und nur die Verbindung fehlt.', 'Correct. The console does not need the VM’s network. You see at once whether the system is running and only the connection is missing.'] },
          { text: ['Die VM hart zurücksetzen (Reset)', 'Hard-reset the VM'], feedback: ['Ein Reset ist wie Stromziehen: Offene Daten können beschädigt werden. Ohne Blick auf die Konsole wissen Sie nicht, ob er überhaupt helfen kann.', 'A reset is like pulling the plug: open data can be damaged. Without looking at the console you do not know whether it can help at all.'] },
          { text: ['Auf den letzten Snapshot zurückgehen', 'Revert to the last snapshot'], feedback: ['Alles, was seit dem Snapshot gespeichert wurde, wäre weg, hier also Arbeitszeiten. Das ist eine Entscheidung für den Notfall, nicht für den Anfang.', 'Everything saved since the snapshot would be gone, in this case working hours. That is an emergency decision, not a first step.'] },
        ],
      },
      {
        question: ['Windows läuft, aber der Adapter hängt seit gestern Abend am Netz „Test“ statt „Produktion“. Was nun?', 'Windows is running, but since yesterday evening the adapter has been attached to network "Test" instead of "Production". What now?'],
        options: [
          { text: ['Befund an das Virtualisierungsteam melden, damit es das Netz im Rahmen des Changes korrigiert', 'Report the finding to the virtualisation team so that they correct the network as part of the change'], feedback: ['Richtig. Das Team kennt die Arbeiten von gestern und kann prüfen, ob weitere VMs falsch zugeordnet sind.', 'Correct. The team knows yesterday’s work and can check whether other VMs are assigned incorrectly.'] },
          { text: ['Das Netz selbst umstellen, das sind zwei Klicks', 'Change the network yourself, it is just two clicks'], feedback: ['Nur vertretbar, wenn Rolle und Runbook es ausdrücklich erlauben und Sie das Team informieren. Sonst ist es eine ungenehmigte Änderung in der Produktion.', 'Only acceptable if your role and the runbook expressly allow it and you inform the team. Otherwise it is an unapproved change in production.'] },
          { text: ['In Windows eine IP-Adresse aus dem Testnetz eintragen', 'Enter an IP address from the test network in Windows'], feedback: ['Die VM wäre dann im falschen Netz erreichbar, aber die Benutzer finden sie nicht unter ihrem Namen. Aus einem Fehler werden zwei.', 'The VM would then be reachable in the wrong network, but users would not find it under its name. One fault becomes two.'] },
        ],
      },
    ],
    steps: [
      { action: ['Prüfen, ob nur APP01 oder mehrere VMs betroffen sind.', 'Check whether only APP01 or several VMs are affected.'], why: ['Fallen viele aus, liegt es eher am Host oder am Speicher.', 'If many fail, the host or the storage is more likely the cause.'] },
      { action: ['Status und Ereignisse der VM ansehen.', 'Look at the VM’s state and events.'], why: ['Dort steht, wann sie zuletzt geändert oder verschoben wurde.', 'They show when it was last changed or moved.'] },
      { action: ['Konsole öffnen.', 'Open the console.'], why: ['Sie unterscheiden ein hängendes System von fehlendem Netzwerk.', 'You distinguish a frozen system from a missing network.'] },
      { action: ['Netzwerkadapter mit einer funktionierenden VM vergleichen.', 'Compare the network adapter with a working VM.'], why: ['Der Vergleich zeigt das falsche Netz sofort.', 'The comparison shows the wrong network at once.'] },
      { action: ['Befund mit Screenshot übergeben und Personalabteilung informieren.', 'Hand over the finding with a screenshot and inform HR.'], why: ['Das Team korrigiert schneller, und die Benutzer können planen.', 'The team corrects it faster, and users can plan.'] },
    ],
    permissions: ['Ansehen dürfen Sie alles, wofür Sie Leserechte haben. Reset, Snapshot und Netzwechsel sind Eingriffe in die Produktion und brauchen Freigabe.', 'You may view everything you have read access to. Resets, snapshots and network changes affect production and need approval.'],
    escalate: [
      ['Mehrere VMs oder ein ganzer Host sind betroffen.', 'Several VMs or a whole host are affected.'],
      ['Die Konsole zeigt einen Bluescreen oder Fehler beim Zugriff auf die Festplatte.', 'The console shows a blue screen or disk access errors.'],
    ],
    workNote: ['APP01 seit gestern 21:40 nicht erreichbar, übrige VMs auf dem Host ok. VM eingeschaltet, Konsole zeigt normale Anmeldung. Netzwerkadapter mit „Test“ statt „Produktion“ verbunden, geändert gestern 21:38 laut Ereignisliste. An Virtualisierungsteam übergeben, Bitte um Prüfung weiterer VMs. Keine Änderung durch mich.', 'APP01 not reachable since 21:40 yesterday, other VMs on the host ok. VM powered on, console shows normal sign-in screen. Network adapter attached to "Test" instead of "Production", changed 21:38 yesterday according to event list. Handed over to virtualisation team, asked them to check other VMs. No change made by me.'],
    reply: ['Guten Morgen Herr Yılmaz, der Server der Zeiterfassung läuft, hat aber seit den Wartungsarbeiten von gestern keine Verbindung zum Firmennetz. Das zuständige Team behebt das gerade. Bitte notieren Sie die Zeiten bis dahin von Hand. Ich melde mich bis 8 Uhr wieder.', 'Good morning Mr Yılmaz, the time tracking server is running but has had no connection to the company network since yesterday’s maintenance. The responsible team is fixing this now. Please note working times by hand until then. I will contact you again by 8:00.'],
    verify: ['APP01 antwortet auf Ping, das Monitoring steht auf UP, und Herr Yılmaz bestätigt, dass er eine Zeit buchen kann.', 'APP01 answers ping, monitoring shows UP, and Mr Yılmaz confirms that a time entry can be made.'],
    terms: ['virtual-machine', 'vmware-vcenter', 'virtual-switch', 'icmp-ping', 'snapshot', 'monitoring-host'],
  },
  {
    id: 'security-update', area: 'security', level: 'intermediate',
    title: ['Dringendes Sicherheitsupdate für Webserver', 'Urgent security update for web servers'],
    problem: ['Dienstag, 9:15 Uhr. Das Security-Team schreibt: „Im Linux-Kernel unserer Webserver wurde eine kritische Schwachstelle gefunden, die bereits ausgenutzt wird. Betroffen sind WEB01 und WEB02. Der Hersteller hat ein Update veröffentlicht. Bitte innerhalb von 48 Stunden installieren.“', 'Tuesday, 9:15. The security team writes: "A critical vulnerability has been found in the Linux kernel of our web servers, and it is already being exploited. WEB01 and WEB02 are affected. The vendor has released an update. Please install it within 48 hours."'],
    known: [
      ['Das Update braucht einen Neustart.', 'The update requires a restart.'],
      ['Ein Testserver mit derselben Version ist vorhanden.', 'A test server with the same version is available.'],
      ['Der reguläre Patchtag ist erst in drei Wochen.', 'The regular patch day is not for another three weeks.'],
    ],
    ask: [
      ['Welche Version ist installiert, und ab welcher ist die Lücke geschlossen?', 'Which version is installed, and in which version is the vulnerability fixed?'],
      ['Gibt es Hinweise, dass die Server schon angegriffen wurden?', 'Are there signs that the servers have already been attacked?'],
      ['Wann ist ein kurzer Ausfall am wenigsten störend?', 'When would a short outage be least disruptive?'],
    ],
    tools: [
      ['Sicherheitshinweis des Herstellers: nennt CVE-Nummer und betroffene Versionen', 'Vendor security advisory: names the CVE number and affected versions'],
      ['apt list --upgradable oder dnf check-update: zeigt verfügbare Updates', 'apt list --upgradable or dnf check-update: shows available updates'],
      ['uname -r: zeigt den Kernel, der gerade läuft', 'uname -r: shows the kernel that is currently running'],
    ],
    causes: [
      ['Die Lücke wurde neu entdeckt, das Update ist erst seit gestern verfügbar.', 'The vulnerability was newly discovered, and the update has only been available since yesterday.'],
      ['Updates wurden installiert, aber der nötige Neustart fehlt noch.', 'Updates were installed, but the required restart is still missing.'],
      ['Die Server fehlen in der automatischen Update-Verteilung.', 'The servers are missing from automatic update distribution.'],
    ],
    decisions: [
      {
        question: ['Wie gehen Sie vor?', 'How do you proceed?'],
        options: [
          { text: ['Notfall-Change anlegen, zuerst den Testserver aktualisieren, danach die Produktion', 'Create an emergency change, update the test server first, then production'], feedback: ['Richtig. Sie bleiben in der Frist und merken Probleme, bevor Kunden sie merken.', 'Correct. You stay within the deadline and notice problems before customers do.'] },
          { text: ['Beide Webserver sofort aktualisieren, Sicherheit geht vor', 'Update both web servers immediately, as security comes first'], feedback: ['Der Gedanke ist gut, aber ein ungetestetes Update mit Neustart am Vormittag kann das Portal lahmlegen. 48 Stunden reichen für einen kurzen Test.', 'The thought is good, but an untested update with a restart in the morning can bring down the portal. 48 hours are enough for a short test.'] },
          { text: ['Das Update in den regulären Patchtag aufnehmen', 'Include the update in the regular patch day'], feedback: ['Für normale Updates richtig. Eine Lücke, die schon ausgenutzt wird, darf keine drei Wochen offen bleiben.', 'Right for ordinary updates. A vulnerability that is already being exploited must not stay open for three weeks.'] },
          { text: ['Beide Server bis zum Update vom Netz nehmen', 'Take both servers offline until the update'], feedback: ['Bei einem laufenden Angriff oder ohne Update kann das nötig sein. Darüber entscheiden Security-Team und Serviceverantwortliche, nicht der Support allein.', 'This may be necessary during an ongoing attack or without an update. The security team and the service owner decide this, not support alone.'] },
        ],
      },
      {
        question: ['Auf WEB01 ist das Update installiert, aber uname -r zeigt noch die alte Version. Was heißt das?', 'The update is installed on WEB01, but uname -r still shows the old version. What does that mean?'],
        options: [
          { text: ['Der Neustart fehlt. Er folgt im genehmigten Fenster, danach prüfe ich erneut', 'The restart is missing. It follows in the approved window, then I check again'], feedback: ['Richtig. Bis zum Neustart läuft der alte Kernel weiter, die Lücke ist also noch offen.', 'Correct. Until the restart, the old kernel keeps running, so the vulnerability is still open.'] },
          { text: ['Nichts, der Paketmanager hat Erfolg gemeldet', 'Nothing, the package manager reported success'], feedback: ['Er meldet nur, dass die Dateien auf der Festplatte liegen. Dieser Irrtum ist häufig und gefährlich, weil der Server als sicher gilt.', 'It only reports that the files are on the disk. This mistake is common and dangerous because the server is considered safe.'] },
          { text: ['Die Installation war fehlerhaft, ich installiere noch einmal', 'The installation was faulty, so I install it again'], feedback: ['Eine zweite Installation ändert nichts am laufenden Kernel. Prüfen Sie zuerst, ob ein Neustart aussteht.', 'A second installation changes nothing about the running kernel. First check whether a restart is pending.'] },
        ],
      },
    ],
    steps: [
      { action: ['Installierte Version mit dem Hinweis des Herstellers vergleichen.', 'Compare the installed version with the vendor’s advisory.'], why: ['Nur so wissen Sie, welche Server wirklich betroffen sind.', 'Only then do you know which servers are really affected.'] },
      { action: ['Notfall-Change mit Rollback-Plan anlegen und freigeben lassen.', 'Create an emergency change with a rollback plan and get approval.'], why: ['Alle Beteiligten kennen Risiko, Zeitpunkt und Rückweg.', 'Everyone involved knows the risk, the time and the way back.'] },
      { action: ['Testserver aktualisieren und Portal darauf prüfen.', 'Update the test server and check the portal on it.'], why: ['Unverträglichkeiten fallen ohne Folgen für Kunden auf.', 'Incompatibilities show up without consequences for customers.'] },
      { action: ['Backup prüfen, dann WEB01 und WEB02 nacheinander aktualisieren und neu starten.', 'Check the backup, then update and restart WEB01 and WEB02 one after the other.'], why: ['Macht der erste Server Probleme, ist der zweite noch unverändert.', 'If the first server has problems, the second is still unchanged.'] },
      { action: ['Laufende Version prüfen und an das Security-Team melden.', 'Check the running version and report it to the security team.'], why: ['Das Team muss nachweisen, dass die Lücke geschlossen ist.', 'The team has to prove that the vulnerability has been fixed.'] },
    ],
    alternative: ['Stehen beide Server hinter einem Load Balancer, kann man einen nach dem anderen herausnehmen und aktualisieren. Dann merken Kunden im Idealfall nichts.', 'If both servers are behind a load balancer, you can take out and update one after the other. Ideally, customers notice nothing.'],
    permissions: ['Versionen prüfen und den Testserver nach Absprache aktualisieren dürfen Sie selbst. Updates und Neustarts in der Produktion brauchen den genehmigten Change.', 'You may check versions and, by arrangement, update the test server yourself. Updates and restarts in production need the approved change.'],
    escalate: [
      ['In den Logs stehen unbekannte Anmeldungen oder Prozesse: sofort Sicherheitsvorfall melden, nichts verändern.', 'The logs show unknown sign-ins or processes: report a security incident at once, change nothing.'],
      ['Das Portal läuft auf dem Testserver nach dem Update nicht.', 'The portal does not run on the test server after the update.'],
    ],
    workNote: ['Kritische Kernel-Schwachstelle, Meldung Security Di 9:15, Frist Do 9:15. WEB01 und WEB02 betroffen, Versionen geprüft. Testserver aktualisiert, Portal ok. Notfall-Change freigegeben durch Hr. Steiner. Geplant Di 20:00: Backup prüfen, WEB01, Test, dann WEB02. Rückweg: alter Kernel im Bootmenü.', 'Critical kernel vulnerability, report from security Tue 9:15, deadline Thu 9:15. WEB01 and WEB02 affected, versions checked. Test server updated, portal ok. Emergency change approved by Mr Steiner. Planned Tue 20:00: check backup, WEB01, test, then WEB02. Way back: old kernel in boot menu.'],
    reply: ['Guten Tag, heute zwischen 20:00 und 20:45 Uhr installieren wir ein wichtiges Sicherheitsupdate. Das Kundenportal ist in dieser Zeit kurz nicht erreichbar. Bitte speichern Sie offene Eingaben vorher. Vielen Dank für Ihr Verständnis.', 'Hello, we will install an important security update today between 20:00 and 20:45. The customer portal will be unavailable for a short time during this period. Please save any open entries beforehand. Thank you for your understanding.'],
    verify: ['uname -r zeigt auf beiden Servern die neue Version, das Portal funktioniert, und die nächste Prüfung des Security-Teams findet die Lücke nicht mehr.', 'uname -r shows the new version on both servers, the portal works, and the security team’s next scan no longer finds the vulnerability.'],
    terms: ['vulnerability', 'patch-management', 'cve', 'linux-kernel', 'change-request', 'rollback-plan', 'system-environments'],
  },
  {
    id: 'planned-maintenance', area: 'itsm', level: 'beginner',
    title: ['Wartung am Dateiserver vorbereiten', 'Preparing maintenance on the file server'],
    problem: ['Ihre Teamleiterin schreibt im Chat: „Auf FILESERVER01 müssen diese Woche Updates installiert werden, mit Neustart. Übernimmst du die Vorbereitung? Letztes Mal waren die Leute sauer, weil mitten in der Arbeit das Laufwerk weg war.“', 'Your team lead writes in the chat: "FILESERVER01 needs updates this week, with a restart. Will you do the preparation? Last time people were annoyed because the drive disappeared in the middle of their work."'],
    known: [
      ['Rund 180 Personen nutzen den Server, meist zwischen 7 und 18 Uhr.', 'About 180 people use the server, mostly between 7:00 and 18:00.'],
      ['Die nächtliche Sicherung läuft ab 22 Uhr.', 'The nightly backup starts at 22:00.'],
      ['Updates und Neustart dauerten zuletzt 50 Minuten.', 'Last time, updates and restart took 50 minutes.'],
    ],
    ask: [
      ['Arbeitet diese Woche jemand abends, zum Beispiel für den Monatsabschluss?', 'Is anyone working in the evening this week, for example on month-end closing?'],
      ['Welche Anwendungen brauchen den Server?', 'Which applications need the server?'],
      ['Wer genehmigt den Change?', 'Who approves the change?'],
    ],
    tools: [
      ['Change-Kalender: zeigt andere Arbeiten zur selben Zeit', 'Change calendar: shows other work at the same time'],
      ['CMDB: zeigt, welche Dienste vom Server abhängen', 'CMDB: shows which services depend on the server'],
      ['Monitoring: geplante Downtime verhindert unnötige Alarme', 'Monitoring: a scheduled downtime prevents unnecessary alerts'],
    ],
    causes: [
      ['Häufigster Grund für Ärger: Benutzer wurden zu spät oder unverständlich informiert.', 'Most common reason for trouble: users were informed too late or unclearly.'],
      ['Das Fenster überschneidet sich mit Sicherung, Spätschicht oder Monatsabschluss.', 'The window overlaps with the backup, a late shift or month-end closing.'],
      ['Es ist keine Reserve eingeplant, falls ein Update hängt.', 'No reserve is planned in case an update gets stuck.'],
    ],
    decisions: [
      {
        question: ['Welches Wartungsfenster schlagen Sie vor?', 'Which maintenance window do you suggest?'],
        options: [
          { text: ['Donnerstag, 19:30 bis 21:30 Uhr, nach Rücksprache mit der Buchhaltung', 'Thursday, 19:30 to 21:30, after checking with accounting'], feedback: ['Richtig. Kaum jemand arbeitet, die Sicherung beginnt erst später, und es bleibt mehr als eine Stunde Reserve.', 'Correct. Hardly anyone is working, the backup starts later, and there is more than an hour in reserve.'] },
          { text: ['Donnerstag, 12 bis 13 Uhr, da sind viele in der Pause', 'Thursday, 12:00 to 13:00, when many are on their break'], feedback: ['Viele lassen in der Pause Dateien offen. Hängt ein Update, trifft es den ganzen Nachmittag.', 'Many people leave files open during their break. If an update gets stuck, it affects the whole afternoon.'] },
          { text: ['Donnerstag, 22 bis 23 Uhr, da arbeitet niemand mehr', 'Thursday, 22:00 to 23:00, when nobody is working any more'], feedback: ['Zu dieser Zeit läuft die Sicherung. Ein Neustart bricht sie ab, und Sie haben gerade dann kein frisches Backup.', 'The backup is running at that time. A restart would abort it, and you would have no fresh backup just when you may need it.'] },
        ],
      },
      {
        question: ['Donnerstag, 21:15 Uhr: Die Freigaben gehen wieder, aber der Virenschutz startet nicht. Was tun Sie?', 'Thursday, 21:15: the shares work again, but the antivirus does not start. What do you do?'],
        options: [
          { text: ['Change-Verantwortliche anrufen: Fenster verlängern oder Rollback nach Plan', 'Call the person responsible for the change: extend the window or roll back as planned'], feedback: ['Richtig. Sie halten sich an den vereinbarten Entscheidungspunkt. Niemand erfährt erst am Morgen von einem halb fertigen Server.', 'Correct. You keep to the agreed decision point. Nobody finds out only in the morning about a half-finished server.'] },
          { text: ['Allein weitersuchen, bis es läuft, auch nach 21:30 Uhr', 'Keep searching alone until it works, even after 21:30'], feedback: ['Gut gemeint, aber nach dem Fenster beginnt die Sicherung, und niemand weiß Bescheid. Informieren Sie vorher.', 'Well meant, but the backup starts after the window, and nobody knows about it. Inform people first.'] },
          { text: ['Den Change als erfolgreich schließen und morgen ein Ticket anlegen', 'Close the change as successful and create a ticket tomorrow'], feedback: ['Der Server wäre die ganze Nacht ohne Virenschutz, und der Bericht wäre falsch.', 'The server would be without antivirus all night, and the report would be wrong.'] },
        ],
      },
    ],
    steps: [
      { action: ['Abhängigkeiten, Sicherungszeiten und Termine der Abteilungen prüfen.', 'Check dependencies, backup times and department schedules.'], why: ['So finden Sie ein Fenster, das wirklich passt.', 'This is how you find a window that really fits.'] },
      { action: ['Change mit Ablauf, Reserve und Rollback-Plan beantragen.', 'Request the change with schedule, reserve and rollback plan.'], why: ['Die Genehmigung schützt auch Sie, falls etwas schiefgeht.', 'The approval also protects you if something goes wrong.'] },
      { action: ['Benutzer drei Tage vorher und am selben Tag informieren.', 'Inform users three days before and on the day itself.'], why: ['Eine einzelne E-Mail wird leicht übersehen.', 'A single email is easily missed.'] },
      { action: ['Downtime im Monitoring eintragen und letzte Sicherung prüfen.', 'Enter a downtime in monitoring and check the last backup.'], why: ['Die Rufbereitschaft bleibt ungestört, und der Rückweg ist sicher.', 'On-call staff are not disturbed, and the way back is safe.'] },
      { action: ['Updates installieren, neu starten, Dienste und Freigaben testen.', 'Install updates, restart, test services and shares.'], why: ['Ein gestarteter Server ist noch kein funktionierender Server.', 'A server that has started is not yet a server that works.'] },
      { action: ['Ende der Wartung melden und Change dokumentieren.', 'Announce the end of maintenance and document the change.'], why: ['Beim nächsten Mal kennt das Team Dauer und Stolpersteine.', 'Next time the team knows the duration and the pitfalls.'] },
    ],
    alternative: ['Auch Sonntagvormittag ist möglich, wenn Bereitschaft da ist und die Arbeitszeit geregelt ist.', 'Sunday morning is also possible if on-call staff are available and working time has been agreed.'],
    permissions: ['Planen, abstimmen und Texte entwerfen dürfen Sie selbst. Durchgeführt wird die Wartung erst nach genehmigtem Change, beim ersten Mal gemeinsam mit einer erfahrenen Person.', 'You may plan, coordinate and draft texts yourself. The maintenance is carried out only after the change has been approved, and the first time together with an experienced person.'],
    escalate: [
      ['Eine Abteilung lehnt das Fenster ab, und das Update duldet keinen Aufschub.', 'A department rejects the window and the update cannot wait.'],
      ['Um 21:15 Uhr laufen nicht alle Dienste.', 'Not all services are running by 21:15.'],
    ],
    workNote: ['Change FILESERVER01: Updates und Neustart, Do 19:30 bis 21:30, erwartete Dauer 50 min. Buchhaltung (Fr. Berger) einverstanden, Monatsabschluss erst nächste Woche. Sicherung ab 22:00 nicht betroffen. Entscheidungspunkt Rollback: 21:15. Ankündigung Mo und Do. Downtime im Monitoring eingetragen.', 'Change FILESERVER01: updates and restart, Thu 19:30 to 21:30, expected duration 50 min. Accounting (Ms Berger) agrees, month-end closing not until next week. Backup from 22:00 not affected. Rollback decision point: 21:15. Announcement Mon and Thu. Downtime entered in monitoring.'],
    reply: ['Guten Tag, am Donnerstag zwischen 19:30 und 21:30 Uhr führen wir Wartungsarbeiten am Dateiserver durch. Die Laufwerke P: und G: sind in dieser Zeit nicht verfügbar. Bitte speichern und schließen Sie Ihre Dateien bis 19:30 Uhr. E-Mail und Teams funktionieren weiter. Bei Fragen erreichen Sie uns unter Durchwahl 200.', 'Hello, on Thursday between 19:30 and 21:30 we will carry out maintenance on the file server. Drives P: and G: will be unavailable during this time. Please save and close your files by 19:30. Email and Teams will continue to work. If you have questions, you can reach us on extension 200.'],
    verify: ['Alle Dienste laufen, eine Testdatei lässt sich von einem Client öffnen und speichern, die Downtime ist beendet, und am Freitagmorgen gibt es keine Tickets dazu.', 'All services are running, a test file can be opened and saved from a client, the downtime has ended, and there are no related tickets on Friday morning.'],
    terms: ['maintenance-window', 'change-request', 'rollback-plan', 'checkmk-downtime', 'file-server', 'windows-update', 'cmdb'],
  },
  {
    id: 'unexpected-reboot', area: 'directory', level: 'intermediate',
    title: ['Server hat unerwartet neu gestartet', 'Server restarted unexpectedly'],
    problem: ['Monitoring, 10:42 Uhr: „FILESERVER01 wieder UP, Laufzeit 3 Minuten.“ Um 10:36 Uhr war der Server als DOWN gemeldet worden. Zwei Benutzer berichten, dass ihr Netzlaufwerk kurz weg war und Word eine Datei nicht speichern konnte.', 'Monitoring, 10:42: "FILESERVER01 UP again, uptime 3 minutes." At 10:36 the server had been reported as DOWN. Two users report that their network drive was briefly gone and Word could not save a file.'],
    known: [
      ['FILESERVER01 ist ein physischer Server mit zwei Netzteilen.', 'FILESERVER01 is a physical server with two power supplies.'],
      ['Im Change-Kalender steht für heute keine Arbeit.', 'No work is scheduled in the change calendar for today.'],
      ['Andere Server im selben Raum liefen weiter.', 'Other servers in the same room kept running.'],
    ],
    ask: [
      ['Hat jemand am Server oder im Serverraum gearbeitet?', 'Was anyone working on the server or in the server room?'],
      ['Ist das schon einmal passiert?', 'Has this happened before?'],
      ['Sind Dateien beschädigt oder verloren gegangen?', 'Have files been damaged or lost?'],
    ],
    tools: [
      ['Ereignisanzeige, Protokoll „System“: zeigt, was vor und nach dem Neustart geschah', 'Event Viewer, "System" log: shows what happened before and after the restart'],
      ['Verwaltungsoberfläche der Hardware (zum Beispiel iDRAC oder iLO): zeigt Strom, Temperatur und Defekte', 'Hardware management interface (for example iDRAC or iLO): shows power, temperature and faults'],
    ],
    causes: [
      ['Stromversorgung: Netzteil, Kabel oder USV.', 'Power: power supply unit, cable or UPS.'],
      ['Systemabsturz (Bluescreen), zum Beispiel durch einen Treiber.', 'System crash (blue screen), for example because of a driver.'],
      ['Defekte Hardware oder Überhitzung.', 'Faulty hardware or overheating.'],
      ['Ein Update oder eine Person hat den Neustart ausgelöst.', 'An update or a person triggered the restart.'],
    ],
    decisions: [
      {
        question: ['Der Server läuft wieder. Was tun Sie als Erstes?', 'The server is running again. What do you do first?'],
        options: [
          { text: ['Dienste und Freigaben prüfen, danach die Protokolle rund um 10:36 Uhr sichern', 'Check services and shares, then save the logs from around 10:36'], feedback: ['Richtig. Erst zählt, dass alle wieder arbeiten können. Die Protokolle brauchen Sie danach für die Ursache.', 'Correct. What matters first is that everyone can work again. After that you need the logs to find the cause.'] },
          { text: ['Ticket schließen, der Server ist ja wieder da', 'Close the ticket, as the server is back'], feedback: ['Die Störung ist vorbei, die Ursache ist unbekannt. Der nächste Ausfall kann länger dauern.', 'The incident is over, but the cause is unknown. The next outage may last longer.'] },
          { text: ['Den Server noch einmal sauber neu starten', 'Restart the server again cleanly'], feedback: ['Das unterbricht alle ein zweites Mal. Bei einem Hardwaredefekt kommt der Server vielleicht nicht mehr hoch.', 'This interrupts everyone a second time. If hardware is faulty, the server may not come back up.'] },
        ],
      },
      {
        question: ['Im Protokoll stehen die Ereignisse 41 und 6008, aber kein 1074. Was schließen Sie daraus?', 'The log contains events 41 and 6008, but no 1074. What do you conclude?'],
        options: [
          { text: ['Windows wurde nicht ordentlich heruntergefahren, die Ursache suche ich in den Hardware-Logs', 'Windows was not shut down properly, so I look for the cause in the hardware logs'], feedback: ['Richtig. 41 und 6008 beschreiben nur die Folge. Ein gewollter Neustart hätte normalerweise Ereignis 1074 hinterlassen.', 'Correct. 41 and 6008 only describe the consequence. An intended restart would normally have left event 1074.'] },
          { text: ['Das Netzteil ist defekt, ich bestelle Ersatz', 'The power supply is faulty, so I order a replacement'], feedback: ['Möglich, aber noch nicht bewiesen. Ereignis 41 erscheint auch nach einem Absturz oder wenn jemand den Einschaltknopf lange drückt.', 'Possible, but not proven yet. Event 41 also appears after a crash or when somebody holds the power button down.'] },
          { text: ['Ein Windows-Update war schuld, ich schalte automatische Updates ab', 'A Windows update was to blame, so I switch off automatic updates'], feedback: ['Ein Update startet geordnet neu und hinterlässt Ereignis 1074. Ohne Updates hätten Sie außerdem ein neues Sicherheitsproblem.', 'An update restarts in an orderly way and leaves event 1074. Without updates you would also have a new security problem.'] },
        ],
      },
    ],
    steps: [
      { action: ['Freigaben und Dienste testen, Benutzer informieren.', 'Test shares and services, inform users.'], why: ['Nach einem harten Neustart starten manche Dienste nicht von allein.', 'After a hard restart, some services do not start by themselves.'] },
      { action: ['Systemprotokoll von 10:30 bis 10:45 Uhr sichern.', 'Save the system log from 10:30 to 10:45.'], why: ['Neue Einträge können alte mit der Zeit überschreiben.', 'New entries can overwrite old ones over time.'] },
      { action: ['Hardware-Logs, Netzteile und USV prüfen lassen.', 'Have hardware logs, power supplies and UPS checked.'], why: ['Hier war Netzteil 2 seit Wochen defekt, und Netzteil 1 verlor kurz den Strom.', 'Here power supply 2 had been faulty for weeks, and power supply 1 briefly lost power.'] },
      { action: ['Defektes Netzteil über die Garantie tauschen lassen.', 'Have the faulty power supply replaced under warranty.'], why: ['Erst mit zwei Netzteilen verträgt der Server wieder einen Ausfall.', 'Only with two power supplies can the server cope with a failure again.'] },
      { action: ['Status der Netzteile ins Monitoring aufnehmen lassen.', 'Have the power supply status added to monitoring.'], why: ['Der erste Defekt blieb unbemerkt, das war die eigentliche Schwachstelle.', 'The first fault went unnoticed; that was the real weakness.'] },
    ],
    permissions: ['Protokolle lesen und Freigaben testen dürfen Sie selbst. Arbeiten im Serverraum, Hardwaretausch und weitere Neustarts nur mit dem Serverteam.', 'You may read logs and test shares yourself. Work in the server room, hardware replacement and further restarts only with the server team.'],
    escalate: [
      ['Der Server startet ein zweites Mal unerwartet neu.', 'The server restarts unexpectedly a second time.'],
      ['Die Hardware meldet einen Defekt an Festplatten, RAID oder Netzteil.', 'The hardware reports a fault in disks, RAID or power supply.'],
      ['Mehrere Personen melden beschädigte Dateien.', 'Several people report damaged files.'],
    ],
    workNote: ['FILESERVER01 10:36 bis 10:42 offline, ungeplant. Dienste und Freigaben ok. Ereignisse 41 und 6008, kein 1074, kein Bluescreen. Hardware-Log: Netzteil 1 kurz ohne Strom, Netzteil 2 seit drei Wochen Störung. Logs angehängt. An Serverteam (Hr. Brandl) übergeben. Offen: Steckdosenleiste prüfen, Netzteil tauschen.', 'FILESERVER01 offline 10:36 to 10:42, unplanned. Services and shares ok. Events 41 and 6008, no 1074, no blue screen. Hardware log: power supply 1 briefly without power, power supply 2 faulty for three weeks. Logs attached. Handed over to server team (Mr Brandl). Open: check power strip, replace power supply.'],
    reply: ['Guten Tag, der Dateiserver ist heute um 10:36 Uhr unerwartet neu gestartet und seit 10:42 Uhr wieder verfügbar. Bitte öffnen Sie Dateien, an denen Sie gerade gearbeitet haben, und prüfen Sie den Inhalt. Fehlt etwas, melden Sie sich bitte. Wir können ältere Stände wiederherstellen.', 'Hello, the file server restarted unexpectedly at 10:36 today and has been available again since 10:42. Please open the files you were working on and check their content. If anything is missing, please contact us. We can restore earlier versions.'],
    verify: ['Beide Netzteile sind grün, die Laufzeit steigt eine Woche lang ohne Unterbrechung, und ein Test mit nur einem Netzteil im Wartungsfenster gelingt.', 'Both power supplies are green, the uptime increases for a week without interruption, and a test with only one power supply succeeds in a maintenance window.'],
    terms: ['event-viewer', 'file-server', 'root-cause', 'ups', 'warranty-rma', 'windows-server', 'monitoring'],
  },
  {
    id: 'monitoring-alert-night', area: 'monitoring', level: 'intermediate',
    title: ['Vierzehn Alarme mitten in der Nacht', 'Fourteen alerts in the middle of the night'],
    problem: ['Sie haben Rufbereitschaft. Um 2:47 Uhr meldet die App: „CRITICAL: FW-LINZ, Host DOWN. CRITICAL: SW-LINZ-01, Host DOWN. CRITICAL: FILESERVER-LINZ, Host DOWN.“ Danach folgen elf weitere Meldungen aus Linz.', 'You are on call. At 2:47 the app reports: "CRITICAL: FW-LINZ, host DOWN. CRITICAL: SW-LINZ-01, host DOWN. CRITICAL: FILESERVER-LINZ, host DOWN." Eleven more messages from Linz follow.'],
    known: [
      ['Alle vierzehn Geräte stehen am Standort Linz, die Zentrale in Wien ist grün.', 'All fourteen devices are at the Linz site; headquarters in Vienna is green.'],
      ['Der erste Alarm kam von der Firewall FW-LINZ.', 'The first alert came from the firewall FW-LINZ.'],
      ['Im Lager Linz beginnt die Frühschicht um 5 Uhr.', 'The early shift at the Linz warehouse starts at 5:00.'],
    ],
    ask: [
      ['Was haben alle betroffenen Geräte gemeinsam?', 'What do all affected devices have in common?'],
      ['Gibt es heute Nacht geplante Arbeiten beim Provider oder im Gebäude?', 'Is there any work planned tonight by the provider or in the building?'],
      ['Wer ist nachts am Standort erreichbar?', 'Who can be reached at the site at night?'],
    ],
    tools: [
      ['Monitoring: zeigt Reihenfolge der Alarme und Abhängigkeiten', 'Monitoring: shows the order of alerts and dependencies'],
      ['Ping auf die öffentliche Adresse der Firewall: zeigt, ob der Standort von außen erreichbar ist', 'Ping to the firewall’s public address: shows whether the site can be reached from outside'],
      ['Runbook „Standort nicht erreichbar“: enthält Reihenfolge, Hotline und Kundennummer', 'Runbook "Site not reachable": contains the sequence, hotline and customer number'],
    ],
    causes: [
      ['Die Leitung des Providers nach Linz ist gestört.', 'The provider’s line to Linz is down.'],
      ['Am Standort ist der Strom ausgefallen.', 'There is a power cut at the site.'],
      ['Die Firewall in Linz ist abgestürzt oder defekt.', 'The firewall in Linz has crashed or is faulty.'],
    ],
    decisions: [
      {
        question: ['Vierzehn rote Meldungen. Womit beginnen Sie?', 'Fourteen red messages. Where do you start?'],
        options: [
          { text: ['Mit dem Gemeinsamen: Standort Linz, zuerst ausgefallen ist die Firewall', 'With what they share: the Linz site, where the firewall failed first'], feedback: ['Richtig. Hinter der Firewall ist alles unsichtbar, sobald sie nicht antwortet. Vermutlich haben Sie eine Störung und nicht vierzehn.', 'Correct. Everything behind the firewall is invisible as soon as it stops answering. You probably have one incident, not fourteen.'] },
          { text: ['Mit dem Dateiserver, weil dort die wichtigsten Daten liegen', 'With the file server, because it holds the most important data'], feedback: ['Der Gedanke an die Wichtigkeit ist gut. Solange der ganze Standort weg ist, sagt der rote Status aber nichts über den Server selbst.', 'Thinking about importance is good. But as long as the whole site is gone, the red status says nothing about the server itself.'] },
          { text: ['Alarme stumm schalten und um 8 Uhr nachsehen, nachts arbeitet dort niemand', 'Mute the alerts and check at 8:00, as nobody works there at night'], feedback: ['Die Frühschicht beginnt um 5 Uhr. Ohne Netz kann das Lager vermutlich nichts ausliefern.', 'The early shift starts at 5:00. Without a network, the warehouse probably cannot ship anything.'] },
        ],
      },
      {
        question: ['FW-LINZ antwortet auch von außen nicht. Wie geht es weiter?', 'FW-LINZ does not answer from outside either. What next?'],
        options: [
          { text: ['Alarm quittieren, Störung bei der Provider-Hotline melden, Kontakt in Linz nach dem Strom fragen', 'Acknowledge the alert, report the fault to the provider hotline, ask the Linz contact about the power'], feedback: ['Richtig. Beide Anrufe trennen die zwei wahrscheinlichsten Ursachen, und die Bearbeitung beim Provider läuft schon.', 'Correct. The two calls separate the two most likely causes, and the provider is already working on it.'] },
          { text: ['Sofort selbst nach Linz fahren', 'Drive to Linz yourself at once'], feedback: ['Verständlich, aber zu früh. Liegt es an der Leitung, können Sie vor Ort nichts tun und sind zwei Stunden lang schlecht erreichbar.', 'Understandable, but too early. If the line is the cause, you can do nothing on site and are hard to reach for two hours.'] },
          { text: ['In Wien die VPN-Verbindungen aller Standorte neu starten', 'Restart the VPN connections of all sites in Vienna'], feedback: ['Die anderen Standorte funktionieren. Sie würden aus einer Störung in Linz einen Ausfall für alle machen.', 'The other sites are working. You would turn a fault in Linz into an outage for everyone.'] },
        ],
      },
    ],
    steps: [
      { action: ['Alarme nach Uhrzeit und Standort ordnen.', 'Sort the alerts by time and site.'], why: ['Der erste Ausfall liegt oft am nächsten an der Ursache.', 'The first failure is often closest to the cause.'] },
      { action: ['Alarm mit kurzer Notiz quittieren.', 'Acknowledge the alert with a short note.'], why: ['Weitere Wiederholungen stören nicht, und Kollegen sehen den Stand.', 'No more repeats disturb you, and colleagues can see the status.'] },
      { action: ['Runbook öffnen und Schritt für Schritt abarbeiten.', 'Open the runbook and follow it step by step.'], why: ['Um 3 Uhr nachts ist eine Liste zuverlässiger als das Gedächtnis.', 'At 3 a.m. a list is more reliable than memory.'] },
      { action: ['Störung beim Provider melden und Ticketnummer notieren.', 'Report the fault to the provider and note the ticket number.'], why: ['Mit der Nummer können auch andere nachfragen.', 'With the number, others can follow up too.'] },
      { action: ['Lagerleitung vor Schichtbeginn informieren.', 'Inform warehouse management before the shift starts.'], why: ['Sie kann auf Lieferscheine in Papierform umstellen.', 'They can switch to paper delivery notes.'] },
      { action: ['Am Morgen an die Tagschicht übergeben.', 'Hand over to the day shift in the morning.'], why: ['Offene Punkte gehen nicht verloren, und Sie können sich ausruhen.', 'Open points are not lost, and you can rest.'] },
    ],
    permissions: ['Quittieren, Provider anrufen und Schritte aus dem Runbook dürfen Sie allein erledigen. Änderungen an Firewall oder VPN brauchen die zweite Bereitschaftsstufe.', 'You may acknowledge, call the provider and follow runbook steps on your own. Changes to the firewall or VPN need the second on-call level.'],
    escalate: [
      ['Der Provider nennt bis 4 Uhr keine Ursache oder keine Uhrzeit.', 'The provider gives no cause or time by 4:00.'],
      ['Weitere Standorte fallen aus.', 'Further sites go down.'],
      ['Strom und Leitung sind in Ordnung, die Firewall bleibt aber stumm.', 'Power and line are fine, but the firewall stays silent.'],
    ],
    workNote: ['2:47 Standort Linz komplett offline (14 Hosts), zuerst FW-LINZ um 2:46. Wien und andere Standorte ok. FW-LINZ von außen nicht erreichbar. 2:58 Wachdienst Linz: Strom vorhanden. 3:05 Provider-Hotline: Leitungsstörung bestätigt, Techniker unterwegs, Prognose 6:00. 3:15 Lagerleitung informiert. Nächste Abfrage 4:30.', '2:47 Linz site completely offline (14 hosts), first FW-LINZ at 2:46. Vienna and other sites ok. FW-LINZ not reachable from outside. 2:58 security guard Linz: power is on. 3:05 provider hotline: line fault confirmed, technician on the way, estimate 6:00. 3:15 warehouse management informed. Next check 4:30.'],
    reply: ['Guten Morgen Frau Schuster, der Standort Linz hat seit 2:46 Uhr keine Netzwerkverbindung. Ursache ist eine Störung beim Leitungsanbieter, die Behebung ist bis etwa 6 Uhr angekündigt. Bitte beginnen Sie die Frühschicht mit den Notfall-Lieferscheinen. Ich rufe Sie um 4:45 Uhr mit dem aktuellen Stand an.', 'Good morning Ms Schuster, the Linz site has had no network connection since 2:46. The cause is a fault at the line provider, and a fix is expected by about 6:00. Please start the early shift with the emergency delivery notes. I will call you at 4:45 with the latest status.'],
    verify: ['Alle vierzehn Hosts stehen wieder auf UP, die Lagerleitung kann Lieferscheine drucken, und der Provider bestätigt die Behebung unter der Ticketnummer.', 'All fourteen hosts are UP again, warehouse management can print delivery notes, and the provider confirms the fix under the ticket number.'],
    terms: ['on-call-duty', 'alert', 'acknowledgement', 'runbook', 'wan', 'monitoring-states', 'shift-handover'],
  },
  {
    id: 'phishing-report', area: 'security', level: 'beginner',
    title: ['Benutzer hat auf eine Phishing-Mail reagiert', 'User has responded to a phishing email'],
    problem: ['Herr Kovács ruft an: „Ich habe eine E-Mail bekommen, mein Postfach sei voll. Ich habe auf den Link geklickt, mich angemeldet und auf dem Handy bestätigt. Danach kam nur eine leere Seite. Jetzt habe ich ein ungutes Gefühl. Habe ich etwas falsch gemacht?“', 'Mr Kovács calls: "I got an email saying my mailbox was full. I clicked the link, signed in and confirmed on my phone. After that there was just a blank page. Now I have a bad feeling. Did I do something wrong?"'],
    known: [
      ['Die E-Mail kam um 8:52 Uhr, der Anruf um 9:20 Uhr.', 'The email arrived at 8:52, the call at 9:20.'],
      ['Der Link führt auf eine fremde Adresse, nicht zur Firma und nicht zu Microsoft.', 'The link leads to an unknown address, not to the company or Microsoft.'],
      ['Zwei weitere Personen haben dieselbe E-Mail gemeldet.', 'Two other people have reported the same email.'],
    ],
    ask: [
      ['Wann haben Sie den Link geöffnet, und was haben Sie dort eingegeben?', 'When did you open the link, and what did you enter there?'],
      ['Haben Sie eine MFA-Anfrage bestätigt oder einen Code eingegeben?', 'Did you approve an MFA request or enter a code?'],
      ['Haben Sie etwas heruntergeladen oder geöffnet?', 'Did you download or open anything?'],
      ['Nutzen Sie dasselbe Kennwort noch anderswo? (Das Kennwort selbst nie erfragen.)', 'Do you use the same password anywhere else? (Never ask for the password itself.)'],
    ],
    tools: [
      ['Meldeweg für Sicherheitsvorfälle: erreicht das Security-Team sofort', 'Reporting channel for security incidents: reaches the security team at once'],
      ['Anmeldeprotokoll in Microsoft Entra ID: zeigt fremde Orte und Geräte', 'Sign-in log in Microsoft Entra ID: shows unfamiliar places and devices'],
    ],
    causes: [
      ['Eine gefälschte Anmeldeseite hat Kennwort und bestätigte Sitzung abgefangen.', 'A fake sign-in page captured the password and the approved session.'],
      ['Nur das Kennwort wurde abgegriffen, die MFA-Anfrage kam von einer echten Anmeldung.', 'Only the password was stolen; the MFA request came from a genuine sign-in.'],
      ['Zusätzlich wurde Schadsoftware heruntergeladen.', 'Malware was downloaded as well.'],
    ],
    decisions: [
      {
        question: ['Was tun Sie sofort?', 'What do you do immediately?'],
        options: [
          { text: ['Vorfall an das Security-Team melden, damit es Sitzungen beendet und das Konto sichert', 'Report the incident to the security team so that they end sessions and secure the account'], feedback: ['Richtig. Bei einer bestätigten MFA-Anfrage kann der Angreifer schon angemeldet sein. Jede Minute zählt.', 'Correct. With an approved MFA request, the attacker may already be signed in. Every minute counts.'] },
          { text: ['Herrn Kovács bitten, sein Kennwort zu ändern und die E-Mail zu löschen', 'Ask Mr Kovács to change the password and delete the email'], feedback: ['Der Kennwortwechsel gehört dazu, reicht allein aber nicht: Offene Sitzungen können weiterlaufen. Und die E-Mail wird als Beweis gebraucht.', 'The password change is part of it but not enough on its own: open sessions may continue. And the email is needed as evidence.'] },
          { text: ['Den PC mit dem Virenschutz prüfen und bei sauberem Ergebnis abschließen', 'Scan the PC with antivirus and close the case if it is clean'], feedback: ['Der Scan ist sinnvoll, findet aber kein gestohlenes Kennwort. Der Schaden liegt im Konto, nicht auf dem PC.', 'The scan is useful, but it does not find a stolen password. The damage is in the account, not on the PC.'] },
          { text: ['Beruhigen: Mit MFA kann nichts passieren', 'Reassure them: nothing can happen with MFA'], feedback: ['MFA schützt sehr gut, aber nicht, wenn man die Anfrage des Angreifers bestätigt. Genau das ist hier wahrscheinlich geschehen.', 'MFA protects very well, but not if you approve the attacker’s request. That is probably what happened here.'] },
        ],
      },
      {
        question: ['Dieselbe E-Mail liegt in rund 40 Postfächern. Was ist jetzt richtig?', 'The same email is in about 40 mailboxes. What is the right move now?'],
        options: [
          { text: ['Security- und E-Mail-Team entfernen sie zentral, danach folgt eine kurze Warnung an alle', 'The security and email teams remove it centrally, followed by a short warning to everyone'], feedback: ['Richtig. Was nicht mehr im Postfach liegt, kann niemand anklicken. Die Warnung holt auch die ans Telefon, die schon geklickt haben.', 'Correct. Nobody can click what is no longer in the mailbox. The warning also gets those who have already clicked to call.'] },
          { text: ['Die E-Mail als Warnung an alle weiterleiten', 'Forward the email to everyone as a warning'], feedback: ['Damit verteilen Sie den gefährlichen Link selbst, und zwar von einer vertrauten Adresse. Besser ein Screenshot ohne Link.', 'You would spread the dangerous link yourself, from a trusted address. A screenshot without the link is better.'] },
          { text: ['Den Link am eigenen PC öffnen, um die Seite zu untersuchen', 'Open the link on your own PC to examine the page'], feedback: ['Neugier ist menschlich, aber riskant. Das Security-Team untersucht solche Seiten in einer abgeschotteten Umgebung.', 'Curiosity is human, but risky. The security team examines such pages in an isolated environment.'] },
        ],
      },
    ],
    steps: [
      { action: ['Danken, ruhig bleiben und den Ablauf mit Uhrzeiten notieren.', 'Say thank you, stay calm and note what happened with times.'], why: ['Wer Vorwürfe hört, meldet den nächsten Vorfall zu spät.', 'People who are blamed report the next incident too late.'] },
      { action: ['Sofort telefonisch an das Security-Team melden.', 'Report to the security team by phone at once.'], why: ['Eine E-Mail könnte der Angreifer im Postfach mitlesen.', 'The attacker could read an email in the mailbox.'] },
      { action: ['Nach Identitätsprüfung Sitzungen beenden und Kennwort zurücksetzen lassen.', 'After verifying identity, have sessions ended and the password reset.'], why: ['Beides zusammen sperrt den Angreifer aus.', 'Both together lock the attacker out.'] },
      { action: ['MFA-Methoden und Weiterleitungsregeln im Postfach prüfen lassen.', 'Have MFA methods and mailbox forwarding rules checked.'], why: ['Angreifer legen dort gern einen zweiten Zugang an.', 'Attackers like to set up a second way in there.'] },
      { action: ['E-Mail als Anhang sichern und zentral entfernen lassen.', 'Save the email as an attachment and have it removed centrally.'], why: ['Die technischen Kopfzeilen bleiben für die Untersuchung erhalten.', 'The technical headers are kept for the investigation.'] },
    ],
    permissions: ['Aufnehmen, melden und beruhigen ist Ihre Aufgabe. Konto sperren oder Kennwort zurücksetzen dürfen Sie, wenn der Notfallablauf es vorsieht. Untersuchung und Freigabe liegen beim Security-Team.', 'Your job is to record, report and reassure. You may block the account or reset the password if the emergency procedure provides for it. Investigation and release are up to the security team.'],
    escalate: [
      ['Immer: Eingegebene Zugangsdaten sind ein Sicherheitsvorfall, auch bei Zweifeln.', 'Always: entered credentials are a security incident, even if in doubt.'],
      ['Personenbezogene Daten könnten betroffen sein: Der Datenschutz muss sofort Bescheid wissen, weil Meldefristen laufen können.', 'Personal data may be affected: data protection must be told at once because reporting deadlines may apply.'],
    ],
    workNote: ['Hr. Kovács, Rückruf über hinterlegte Nummer, Identität geprüft. Phishing-Mail 8:52, Link geöffnet ca. 9:00, Kennwort eingegeben und MFA bestätigt. Kein Download. 9:24 Security-Team telefonisch informiert, Sitzungen 9:28 beendet, Kennwort zurückgesetzt. E-Mail als Anhang gesichert. Zwei weitere Meldungen verknüpft.', 'Mr Kovács, called back on the number on file, identity verified. Phishing email 8:52, link opened approx. 9:00, password entered and MFA approved. No download. Security team informed by phone 9:24, sessions ended 9:28, password reset. Email saved as attachment. Two further reports linked.'],
    reply: ['Guten Tag Herr Kovács, danke, dass Sie sich so schnell gemeldet haben. Damit haben Sie uns sehr geholfen. Ihr Konto ist gesichert, das Security-Team prüft gerade die Anmeldungen. Bitte bestätigen Sie keine MFA-Anfrage, die Sie nicht selbst ausgelöst haben. Ich melde mich heute bis 14 Uhr bei Ihnen.', 'Dear Mr Kovács, thank you for contacting us so quickly. That helped us a lot. Your account has been secured, and the security team is checking the sign-ins now. Please do not approve any MFA request that you did not start yourself. I will contact you by 14:00 today.'],
    verify: ['Das Security-Team bestätigt: keine fremden Anmeldungen mehr, keine unbekannten MFA-Methoden oder Regeln, die E-Mail ist aus allen Postfächern entfernt. Herr Kovács kann normal arbeiten.', 'The security team confirms: no more unfamiliar sign-ins, no unknown MFA methods or rules, the email has been removed from all mailboxes. Mr Kovács can work normally.'],
    terms: ['phishing', 'security-incident', 'mfa', 'social-engineering', 'identity-verification', 'audit-log', 'gdpr'],
  },
  {
    id: 'application-timeout', area: 'applications', level: 'intermediate',
    title: ['Anwendung reagiert zu langsam', 'Application responds too slowly'],
    problem: ['Frau Öztürk aus dem Verkauf schreibt um 9:25 Uhr: „Die Auftragsverwaltung ist seit etwa neun Uhr extrem langsam. Beim Speichern lädt die Seite endlos, dann kommt ‚504 Gateway Timeout‘. Bei den Kolleginnen ist es genauso.“', 'Ms Öztürk from sales writes at 9:25: "Order management has been extremely slow since about nine. When I save, it just keeps loading, and then I get \'504 Gateway Timeout\'. It is the same for my colleagues."'],
    known: [
      ['Anmeldung und Menüs funktionieren, nur Suchen und Speichern dauern lange.', 'Sign-in and menus work; only searching and saving take a long time.'],
      ['Anwendungsserver APP01: CPU 35 %, Arbeitsspeicher normal.', 'Application server APP01: CPU 35%, memory normal.'],
      ['Datenbankserver DB01: CPU seit 8:55 Uhr bei 96 %.', 'Database server DB01: CPU at 96% since 8:55.'],
    ],
    ask: [
      ['Welche Schritte sind langsam, welche nicht?', 'Which steps are slow and which are not?'],
      ['Sind auch andere Abteilungen oder Standorte betroffen?', 'Are other departments or sites affected too?'],
      ['Was hat sich kurz vor 9 Uhr geändert oder begonnen?', 'What changed or started shortly before 9:00?'],
    ],
    tools: [
      ['Monitoring: vergleicht die Auslastung aller beteiligten Server', 'Monitoring: compares the load on all servers involved'],
      ['Log der Anwendung: zeigt, worauf sie wartet', 'Application log: shows what the application is waiting for'],
    ],
    causes: [
      ['Eine große Abfrage oder ein Bericht belastet die Datenbank.', 'A large query or report is putting load on the database.'],
      ['Eine Abfrage blockiert andere, die auf dieselben Daten warten.', 'One query is blocking others that are waiting for the same data.'],
      ['Ein Update hat die Anwendung oder die Datenbank langsamer gemacht.', 'An update has made the application or the database slower.'],
      ['Die Verbindung zwischen den Servern ist gestört.', 'The connection between the servers is impaired.'],
    ],
    decisions: [
      {
        question: ['Wo suchen Sie weiter?', 'Where do you look next?'],
        options: [
          { text: ['Im Log von APP01 und bei der Auslastung von DB01', 'In the log on APP01 and at the load on DB01'], feedback: ['Richtig. Sie folgen dem Weg der Anfrage. Im Log steht „Warten auf Datenbank, 30 s überschritten“, das passt zur Last auf DB01.', 'Correct. You follow the path of the request. The log says "waiting for database, 30 s exceeded", which matches the load on DB01.'] },
          { text: ['APP01 neu starten, dort läuft schließlich die Anwendung', 'Restart APP01, as that is where the application runs'], feedback: ['APP01 hat kaum Last, er wartet nur. Ein Neustart wirft alle Benutzer hinaus, und danach ist es genauso langsam.', 'APP01 has little load; it is only waiting. A restart throws all users out, and afterwards it is just as slow.'] },
          { text: ['Alle Betroffenen den Browser-Cache löschen lassen', 'Have everyone affected clear the browser cache'], feedback: ['Bei einer einzelnen Person ein vernünftiger Versuch. Sind viele gleichzeitig betroffen, liegt die Ursache fast sicher auf der Serverseite.', 'A reasonable try for a single person. If many are affected at once, the cause is almost certainly on the server side.'] },
        ],
      },
      {
        question: ['Der Datenbankadministrator findet einen Jahresbericht des Controllings, der seit 8:55 Uhr läuft. Was nun?', 'The database administrator finds an annual report from the controlling department that has been running since 8:55. What now?'],
        options: [
          { text: ['Das Controlling anrufen und den Bericht nach Absprache beenden lassen', 'Call controlling and have the report ended by agreement'], feedback: ['Richtig. Ein Bericht liest meist nur Daten und lässt sich abends wiederholen. Mit der Absprache geht keine dringende Arbeit verloren.', 'Correct. A report usually only reads data and can be repeated in the evening. By agreeing first, no urgent work is lost.'] },
          { text: ['Den Datenbankdienst auf DB01 neu starten', 'Restart the database service on DB01'], feedback: ['Das beendet zwar den Bericht, aber auch alle anderen Verbindungen. Offene Vorgänge werden zurückgerollt, und das kann lange dauern.', 'This does end the report, but also all other connections. Open transactions are rolled back, which can take a long time.'] },
          { text: ['Das Zeitlimit der Anwendung auf fünf Minuten erhöhen', 'Raise the application’s time limit to five minutes'], feedback: ['Die Fehlermeldung verschwindet, die Wartezeit bleibt. Das Limit zeigt ein Problem an, es ist nicht das Problem.', 'The error message disappears, the waiting time stays. The limit points to a problem; it is not the problem.'] },
        ],
      },
    ],
    steps: [
      { action: ['Langsame Schritte und Beginn genau erfragen.', 'Ask exactly which steps are slow and when it began.'], why: ['„Langsam“ ist ein Gefühl, Uhrzeit und Schritt sind Hinweise.', '"Slow" is a feeling; time and step are clues.'] },
      { action: ['Den Engpass suchen: Auslastung von APP01 und DB01 vergleichen.', 'Look for the bottleneck: compare the load on APP01 and DB01.'], why: ['Der ausgelastete Server ist oft nicht der, der den Fehler meldet.', 'The overloaded server is often not the one reporting the error.'] },
      { action: ['Logauszug ab 8:50 Uhr sichern.', 'Save a log extract from 8:50 onwards.'], why: ['Das Datenbankteam sieht, welche Abfragen warten.', 'The database team can see which queries are waiting.'] },
      { action: ['Datenbankteam anrufen und Störung für alle melden.', 'Call the database team and publish the incident for everyone.'], why: ['Das erspart viele gleiche Tickets.', 'This avoids many identical tickets.'] },
      { action: ['Mit dem Controlling einen Termin am Abend vereinbaren.', 'Agree an evening slot with controlling.'], why: ['Sonst wiederholt sich die Störung beim nächsten Bericht.', 'Otherwise the incident is repeated with the next report.'] },
    ],
    permissions: ['Monitoring und Logs ansehen dürfen Sie selbst. Abfragen beenden darf nur das Datenbankteam, Dienste neu starten nur mit Freigabe.', 'You may look at monitoring and logs yourself. Only the database team may end queries, and services may be restarted only with approval.'],
    escalate: [
      ['Aufträge lassen sich gar nicht mehr speichern: als Major Incident prüfen lassen.', 'Orders can no longer be saved at all: have it assessed as a major incident.'],
      ['Die Last auf DB01 bleibt hoch, obwohl der Bericht beendet ist.', 'The load on DB01 stays high although the report has ended.'],
    ],
    workNote: ['Auftragsverwaltung seit ca. 9:00 langsam, 504 beim Speichern, ganzer Verkauf betroffen. APP01 unauffällig, Log: Wartezeit auf Datenbank über 30 s. DB01 CPU 96 % seit 8:55. 9:40 Fr. Novak (Datenbank): Jahresbericht Controlling als Ursache. 9:48 nach Absprache beendet, CPU 9:52 bei 28 %. Problem-Ticket für Berichtszeiten angelegt.', 'Order management slow since approx. 9:00, 504 when saving, all of sales affected. APP01 looks normal, log: waiting for database over 30 s. DB01 CPU 96% since 8:55. 9:40 Ms Novak (database): annual report from controlling is the cause. Ended by agreement 9:48, CPU at 28% by 9:52. Problem ticket created for report times.'],
    reply: ['Guten Tag Frau Öztürk, eine umfangreiche Auswertung hat die Datenbank ausgelastet. Sie wurde um 9:48 Uhr beendet, die Auftragsverwaltung sollte wieder normal reagieren. Bitte prüfen Sie Ihre letzten Aufträge: Was mit einer Fehlermeldung endete, wurde vielleicht nicht gespeichert.', 'Dear Ms Öztürk, a large report was overloading the database. It was ended at 9:48, and order management should respond normally again. Please check your latest orders: anything that ended with an error message may not have been saved.'],
    verify: ['Frau Öztürk speichert einen Auftrag in wenigen Sekunden. Im Log von APP01 stehen keine neuen Zeitüberschreitungen, und die CPU auf DB01 bleibt niedrig.', 'Ms Öztürk saves an order within a few seconds. The log on APP01 shows no new timeouts, and the CPU on DB01 stays low.'],
    terms: ['http-status-codes', 'database', 'log-file', 'latency', 'root-cause', 'monitoring', 'major-incident'],
  },
  {
    id: 'database-connection', area: 'applications', level: 'intermediate',
    title: ['Anwendung kann sich nicht mit der Datenbank verbinden', 'Application cannot connect to the database'],
    problem: ['Montag, 6:10 Uhr. Das Lager meldet: „Die Lagerverwaltung zeigt beim Start: Keine Verbindung zur Datenbank. Wir können keine Ware einbuchen.“ Am Freitag lief noch alles.', 'Monday, 6:10. The warehouse reports: "On starting, the warehouse system shows: No connection to the database. We cannot book in any goods." Everything was still working on Friday.'],
    known: [
      ['Alle Arbeitsplätze im Lager sind betroffen.', 'All workstations in the warehouse are affected.'],
      ['DB01 läuft, andere Anwendungen nutzen die Datenbank ohne Fehler.', 'DB01 is running, and other applications use the database without errors.'],
      ['Die Anwendung läuft auf APP02 mit dem Dienstkonto svc_lager.', 'The application runs on APP02 with the service account svc_lager.'],
    ],
    ask: [
      ['Welche Fehlermeldung steht im Log der Anwendung?', 'What error message is in the application log?'],
      ['Was wurde am Wochenende geändert: Kennwörter, Firewall, Updates?', 'What was changed at the weekend: passwords, firewall, updates?'],
      ['Wie arbeitet das Lager, solange das System fehlt?', 'How will the warehouse work while the system is down?'],
    ],
    tools: [
      ['Test-NetConnection DB01 -Port 1433: prüft von APP02 aus, ob der SQL-Server-Port erreichbar ist', 'Test-NetConnection DB01 -Port 1433: checks from APP02 whether the SQL Server port is reachable'],
      ['Log auf APP02: unterscheidet Netzwerkfehler und Anmeldefehler', 'Log on APP02: distinguishes network errors from sign-in errors'],
    ],
    causes: [
      ['Das Kennwort des Dienstkontos wurde geändert, aber nicht in der Anwendung eingetragen.', 'The service account’s password was changed but not entered in the application.'],
      ['Das Dienstkonto ist gesperrt oder abgelaufen.', 'The service account is locked or has expired.'],
      ['Eine neue Firewallregel blockiert den Port.', 'A new firewall rule is blocking the port.'],
    ],
    decisions: [
      {
        question: ['Wie grenzen Sie den Fehler ein?', 'How do you narrow down the fault?'],
        options: [
          { text: ['Fehlertext im Log lesen und von APP02 aus den Datenbankport testen', 'Read the error text in the log and test the database port from APP02'], feedback: ['Richtig. In zwei Minuten wissen Sie, ob der Weg gesperrt ist oder ob die Datenbank die Anmeldung ablehnt.', 'Correct. In two minutes you know whether the route is blocked or the database is rejecting the sign-in.'] },
          { text: ['DB01 anpingen, bei einer Antwort ist die Datenbank in Ordnung', 'Ping DB01; if it answers, the database is fine'], feedback: ['Der Ping zeigt nur, dass der Server erreichbar ist. Über Port, Dienst und Anmeldung sagt er nichts.', 'A ping only shows that the server is reachable. It says nothing about port, service or sign-in.'] },
          { text: ['DB01 neu starten', 'Restart DB01'], feedback: ['Andere Anwendungen arbeiten gerade ohne Fehler mit der Datenbank. Sie würden den Ausfall auf alle ausweiten.', 'Other applications are using the database without errors. You would spread the outage to everyone.'] },
        ],
      },
      {
        question: ['Der Port ist offen, aber die Anmeldung von svc_lager wird abgelehnt. Das Kennwort wurde am Sonntag planmäßig geändert. Was nun?', 'The port is open, but the sign-in by svc_lager is rejected. The password was changed on Sunday as scheduled. What now?'],
        options: [
          { text: ['Anwendungsteam holt das neue Kennwort aus dem Passwortmanager und trägt es ein', 'The application team takes the new password from the password manager and enters it'], feedback: ['Richtig. Die Berechtigten beheben die Ursache, und das Kennwort verlässt den geschützten Speicher nicht unnötig.', 'Correct. The authorised people fix the cause, and the password does not leave its protected store unnecessarily.'] },
          { text: ['Vorübergehend das Administratorkonto der Datenbank eintragen', 'Temporarily enter the database administrator account'], feedback: ['Das Lager könnte arbeiten, aber die Anwendung hätte volle Rechte auf alle Daten. Solche Provisorien bleiben oft jahrelang.', 'The warehouse could work, but the application would have full rights to all data. Temporary fixes like this often stay for years.'] },
          { text: ['Das alte Kennwort wieder setzen lassen', 'Have the old password set again'], feedback: ['Als dokumentierter Rückweg im Change denkbar, wenn das Security-Team zustimmt. Es verschiebt die Aufgabe aber nur und kann andere Stellen stören, die schon umgestellt sind.', 'Conceivable as a documented way back in the change if the security team agrees. But it only postpones the task and can break other places that have already switched.'] },
          { text: ['Einen Kollegen bitten, das neue Kennwort im Chat zu schicken', 'Ask a colleague to send the new password in the chat'], feedback: ['Es bleibt im Chatverlauf lesbar, auch für andere. Kennwörter gehören nur in den Passwortmanager.', 'It stays readable in the chat history, for others too. Passwords belong only in the password manager.'] },
        ],
      },
    ],
    steps: [
      { action: ['Hohe Priorität setzen und mit dem Lager einen Notbetrieb vereinbaren.', 'Set a high priority and agree emergency operation with the warehouse.'], why: ['Ware kommt an, auch wenn das System steht.', 'Goods arrive even when the system is down.'] },
      { action: ['Log auf APP02 sichern und Fehlertext lesen.', 'Save the log on APP02 and read the error text.'], why: ['Die Meldung am Bildschirm ist allgemein, das Log ist genau.', 'The on-screen message is general, the log is precise.'] },
      { action: ['Port 1433 von APP02 aus testen.', 'Test port 1433 from APP02.'], why: ['Vom eigenen PC aus gelten vielleicht andere Firewallregeln.', 'Different firewall rules may apply from your own PC.'] },
      { action: ['Änderungen vom Wochenende prüfen.', 'Check changes from the weekend.'], why: ['Freitag ging es noch, also liegt der Auslöser dazwischen.', 'It still worked on Friday, so the trigger lies in between.'] },
      { action: ['Anwendungsteam trägt das Kennwort ein und startet den Dienst auf APP02 neu.', 'The application team enters the password and restarts the service on APP02.'], why: ['Viele Dienste lesen gespeicherte Zugangsdaten nur beim Start.', 'Many services read stored credentials only when they start.'] },
      { action: ['APP02 in die Checkliste für den Kennwortwechsel aufnehmen.', 'Add APP02 to the checklist for password changes.'], why: ['Beim nächsten Wechsel wird die Anwendung nicht vergessen.', 'The application will not be forgotten at the next change.'] },
    ],
    permissions: ['Logs lesen und den Port testen dürfen Sie selbst. Dienstkonten, gespeicherte Kennwörter und Neustarts von Diensten liegen beim Anwendungsteam.', 'You may read logs and test the port yourself. Service accounts, stored passwords and service restarts are up to the application team.'],
    escalate: [
      ['Das Anwendungsteam ist nach 15 Minuten nicht erreichbar, das Lager steht.', 'The application team cannot be reached after 15 minutes and the warehouse is at a standstill.'],
      ['Niemand weiß, wer das Kennwort geändert hat: an das Security-Team melden.', 'Nobody knows who changed the password: report it to the security team.'],
    ],
    workNote: ['Lagerverwaltung ohne Datenbankverbindung, alle Lagerplätze betroffen, Priorität hoch. APP02 zu DB01 Port 1433 offen. Log ab So 22:05: Anmeldung svc_lager abgelehnt. Kennwort So 22:00 planmäßig geändert, APP02 nicht umgestellt. 6:25 Fr. Huber (Anwendungsteam): Kennwort eingetragen, Dienst 6:34 neu gestartet, Anmeldung ok. Checkliste ergänzen.', 'Warehouse system without database connection, all warehouse workstations affected, high priority. APP02 to DB01 port 1433 open. Log from Sun 22:05: sign-in svc_lager rejected. Password changed as scheduled Sun 22:00, APP02 not updated. 6:25 Ms Huber (application team): password entered, service restarted 6:34, sign-in ok. Update checklist.'],
    reply: ['Guten Morgen, die Lagerverwaltung funktioniert seit 6:34 Uhr wieder. Nach einer planmäßigen Änderung am Wochenende fehlte eine Einstellung auf dem Server. Bitte starten Sie das Programm neu und buchen Sie die notierte Ware nach. Wir passen den Ablauf an, damit das nicht wieder passiert.', 'Good morning, the warehouse system has been working again since 6:34. After a scheduled change at the weekend, a setting on the server was missing. Please restart the program and enter the goods you wrote down. We are adapting the procedure so that this does not happen again.'],
    verify: ['Das Lager bucht eine Lieferung erfolgreich ein, und im Log von APP02 stehen nur noch erfolgreiche Anmeldungen von svc_lager.', 'The warehouse books in a delivery successfully, and the log on APP02 shows only successful sign-ins by svc_lager.'],
    terms: ['service-account', 'database', 'microsoft-sql-server', 'network-port', 'password-manager', 'least-privilege', 'log-file'],
  },
  {
    id: 'deleted-folder', area: 'storage', level: 'beginner',
    title: ['Ordner auf dem Netzlaufwerk verschwunden', 'Folder on the network drive has disappeared'],
    problem: ['Frau Steiner aus dem Vertrieb ruft um 13:15 Uhr an: „Auf Laufwerk P: ist der Ordner Angebote weg! Heute Vormittag habe ich noch darin gearbeitet. Morgen früh muss ein Angebot zum Kunden. Können Sie ihn zurückholen?“', 'Ms Steiner from sales calls at 13:15: "The folder Angebote on drive P: is gone! I was still working in it this morning. A quotation has to go to the customer tomorrow morning. Can you get it back?"'],
    known: [
      ['Auch die Kolleginnen in der Abteilung sehen den Ordner nicht mehr.', 'Her colleagues in the department can no longer see the folder either.'],
      ['Der übrige Inhalt von P: ist vorhanden.', 'The rest of drive P: is there.'],
      ['Auf FILESERVER01 gibt es Schattenkopien von 7 und 12 Uhr und das Backup der letzten Nacht.', 'FILESERVER01 has shadow copies from 7:00 and 12:00 and last night’s backup.'],
    ],
    ask: [
      ['Wie heißt der genaue Pfad, und wann haben Sie den Ordner zuletzt gesehen?', 'What is the exact path, and when did you last see the folder?'],
      ['Wurden heute Ordner verschoben oder aufgeräumt?', 'Were any folders moved or tidied up today?'],
      ['Welche Dateien brauchen Sie zuerst?', 'Which files do you need first?'],
    ],
    tools: [
      ['Suche auf dem Netzlaufwerk: findet verschobene Ordner', 'Search on the network drive: finds folders that were moved'],
      ['Vorgängerversionen im Explorer: zeigen Schattenkopien früherer Zeitpunkte', 'Previous Versions in File Explorer: show shadow copies from earlier times'],
      ['Backup-Konsole: enthält ältere Stände, wenn die Schattenkopien nicht reichen', 'Backup console: contains older versions if the shadow copies are not enough'],
    ],
    causes: [
      ['Der Ordner wurde aus Versehen in einen Nachbarordner gezogen.', 'The folder was accidentally dragged into a neighbouring folder.'],
      ['Jemand hat ihn beim Aufräumen gelöscht.', 'Somebody deleted it while tidying up.'],
      ['Die Berechtigungen wurden geändert, der Ordner ist nur ausgeblendet.', 'The permissions were changed and the folder is only hidden.'],
    ],
    decisions: [
      {
        question: ['Was machen Sie zuerst?', 'What do you do first?'],
        options: [
          { text: ['Auf P: nach dem Ordner suchen, vor allem in den Nachbarordnern', 'Search P: for the folder, especially in neighbouring folders'], feedback: ['Richtig. Verschieben mit der Maus passiert ständig. Dann ist der Ordner samt allen Änderungen von heute in einer Minute zurück.', 'Correct. Moving folders by mouse happens all the time. In that case the folder is back within a minute, including all of today’s changes.'] },
          { text: ['Sofort das Backup der letzten Nacht zurückspielen', 'Restore last night’s backup at once'], feedback: ['Vielleicht nötig, aber nicht als Erstes. Wurde der Ordner nur verschoben, gibt es danach zwei verschiedene Stände.', 'Possibly necessary, but not first. If the folder was only moved, there will be two different versions afterwards.'] },
          { text: ['Frau Steiner bitten, im Papierkorb nachzusehen', 'Ask Ms Steiner to look in the recycle bin'], feedback: ['Bei lokalen Dateien eine gute Idee. Was auf einem Netzlaufwerk gelöscht wird, landet normalerweise nicht im Papierkorb des PCs.', 'A good idea for local files. Things deleted on a network drive normally do not go to the PC’s recycle bin.'] },
          { text: ['Eine E-Mail an alle schicken: Wer hat den Ordner gelöscht?', 'Send an email to everyone: who deleted the folder?'], feedback: ['Das klingt nach Vorwurf und kostet Zeit. Fragen Sie besser neutral in der Abteilung, ob heute etwas verschoben wurde.', 'This sounds like blame and costs time. It is better to ask neutrally in the department whether anything was moved today.'] },
        ],
      },
      {
        question: ['Eine Kollegin hat den Ordner um 11:20 Uhr versehentlich gelöscht. Wie stellen Sie ihn wieder her?', 'A colleague accidentally deleted the folder at 11:20. How do you restore it?'],
        options: [
          { text: ['Schattenkopie von 7 Uhr in einen neuen Ordner kopieren und Frau Steiner prüfen lassen', 'Copy the 7:00 shadow copy to a new folder and have Ms Steiner check it'], feedback: ['Richtig. Um 12 Uhr fehlte der Ordner schon, also ist 7 Uhr der neueste brauchbare Stand. Der eigene Ordner überschreibt nichts.', 'Correct. At 12:00 the folder was already missing, so 7:00 is the latest usable version. The separate folder overwrites nothing.'] },
          { text: ['Das ganze Laufwerk P: auf den Stand von 7 Uhr zurücksetzen', 'Revert the whole P: drive to its state at 7:00'], feedback: ['Damit verlieren alle Abteilungen ihre Arbeit von heute. Stellen Sie immer nur das wieder her, was fehlt.', 'All departments would lose today’s work. Always restore only what is missing.'] },
          { text: ['Das Backup der letzten Nacht verwenden, das ist am sichersten', 'Use last night’s backup, as that is the safest'], feedback: ['Auch das ist ein gangbarer Weg, wenn es keine Schattenkopien gibt. Beide Stände enthalten die Arbeit nach 7 Uhr nicht, die Schattenkopie ist aber neuer und schneller da.', 'This is also a workable way if there are no shadow copies. Neither version contains work done after 7:00, but the shadow copy is newer and quicker to get.'] },
        ],
      },
    ],
    steps: [
      { action: ['Pfad, Zeitpunkt und dringendste Dateien notieren.', 'Note the path, time and most urgent files.'], why: ['Daraus ergibt sich der richtige Wiederherstellungspunkt.', 'This determines the right restore point.'] },
      { action: ['Auf P: suchen und Berechtigungen prüfen.', 'Search P: and check the permissions.'], why: ['Verschoben oder ausgeblendet ist schneller gelöst als gelöscht.', 'Moved or hidden is solved faster than deleted.'] },
      { action: ['In der Abteilung neutral nachfragen.', 'Ask neutrally in the department.'], why: ['Der genaue Zeitpunkt entscheidet, welcher Stand passt.', 'The exact time decides which version fits.'] },
      { action: ['Passenden Stand in einen eigenen Ordner wiederherstellen.', 'Restore the matching version to a separate folder.'], why: ['Neue Dateien der Kolleginnen bleiben unberührt.', 'New files created by colleagues remain untouched.'] },
      { action: ['Frau Steiner Inhalt prüfen lassen, dann an den alten Ort verschieben.', 'Have Ms Steiner check the content, then move it to the old location.'], why: ['Nur sie erkennt, ob Dateien fehlen oder veraltet sind.', 'Only she can tell whether files are missing or outdated.'] },
      { action: ['Berechtigungen am Zielort kontrollieren.', 'Check permissions at the target location.'], why: ['Nach dem Kopieren oder Verschieben können sie anders sein als vorher.', 'After copying or moving they may differ from before.'] },
    ],
    permissions: ['Suchen und einzelne Ordner aus Vorgängerversionen kopieren darf der Service Desk oft selbst. Ein Restore aus dem Backup läuft über das Backup-Team. Protokolle darüber, wer was gelöscht hat, sehen nur Berechtigte ein.', 'The service desk may often search and copy single folders from previous versions itself. A restore from backup goes through the backup team. Only authorised people may view logs of who deleted what.'],
    escalate: [
      ['Viele Dateien haben neue Endungen oder lassen sich nicht öffnen: Verdacht auf Ransomware, sofort an das Security-Team.', 'Many files have new extensions or cannot be opened: suspected ransomware, report to the security team at once.'],
      ['Weder Schattenkopie noch Backup enthalten den Ordner.', 'Neither the shadow copy nor the backup contains the folder.'],
    ],
    workNote: ['P:\\Angebote um 11:20 versehentlich gelöscht, von der Abteilung bestätigt. Suche auf P: ohne Treffer. Schattenkopie 7:00 enthält 214 Dateien, 12:00 nicht mehr. Kopiert nach P:\\Angebote_Wiederherstellung, Fr. Steiner prüft. Arbeit zwischen 7:00 und 11:20 fehlt, mitgeteilt. Danach verschieben und Rechte prüfen.', 'P:\\Angebote accidentally deleted at 11:20, confirmed by the department. Search on P: without result. Shadow copy 7:00 contains 214 files, 12:00 no longer does. Copied to P:\\Angebote_Wiederherstellung, Ms Steiner is checking. Work between 7:00 and 11:20 is missing, user informed. Then move it and check permissions.'],
    reply: ['Guten Tag Frau Steiner, der Ordner ist wieder da, und zwar vorerst unter P:\\Angebote_Wiederherstellung. Er zeigt den Stand von heute, 7 Uhr. Änderungen vom Vormittag sind leider nicht enthalten. Bitte prüfen Sie zuerst das dringende Angebot. Wenn alles passt, verschiebe ich den Ordner an den gewohnten Ort.', 'Dear Ms Steiner, the folder is back, for now under P:\\Angebote_Wiederherstellung. It shows the state from 7:00 today. Unfortunately, changes made during the morning are not included. Please check the urgent quotation first. If everything is fine, I will move the folder back to its usual place.'],
    verify: ['Frau Steiner öffnet und speichert das Angebot am gewohnten Ort. Auch eine Kollegin hat wieder Zugriff.', 'Ms Steiner opens and saves the quotation in its usual place. A colleague has access again too.'],
    terms: ['restore', 'file-server', 'mapped-drive', 'ntfs-permissions', 'backup', 'ransomware'],
  },
]

import type { PromptExample } from '../../types/content'

/** Example prompts for approved AI tools. All names, devices and log lines are fictional. */
export const prompts: PromptExample[] = [
  {
    id: 'prompt-ticket-summary',
    title: ['Ticket zusammenfassen', 'Summarising a ticket'],
    use: ['Wenn ein Ticket viele Einträge hat und Sie es übernehmen oder weiterleiten.', 'When a ticket has many entries and you are taking it over or passing it on.'],
    prompt: [
      'Fasse den folgenden Ticketverlauf für [Zielgruppe, z. B. den Second Level] in höchstens fünf Stichpunkten zusammen: Problem, seit wann, wer ist betroffen, was wurde schon getestet, nächster Schritt. Verwende nur Angaben aus dem Text. Schreibe „unbekannt“, wenn etwas fehlt.\nTicketverlauf (anonymisiert): „8:10 Uhr: Outlook startet nicht, Benutzerin A, Notebook 1. 8:25 Uhr: Neustart ohne Erfolg. 8:40 Uhr: Webmail funktioniert. 9:05 Uhr: Outlook im abgesicherten Modus startet, Add-ins noch nicht geprüft.“',
      'Summarise the following ticket history for [audience, e.g. second level] in no more than five bullet points: problem, since when, who is affected, what has already been tested, next step. Only use information from the text. Write "unknown" if something is missing.\nTicket history (anonymised): "8:10: Outlook does not start, user A, laptop 1. 8:25: Restart without success. 8:40: Webmail works. 9:05: Outlook starts in safe mode, add-ins not checked yet."',
    ],
    check: ['Vergleichen Sie Uhrzeiten, Geräte und bereits getestete Schritte mit dem Originalticket. Hat die KI eine Ursache genannt, die dort nicht steht? Dann streichen.', 'Compare times, devices and steps already tested with the original ticket. Has the AI named a cause that is not in there? Then delete it.'],
    terms: ['ticket', 'escalation', 'second-level-support', 'ai-documentation'],
  },
  {
    id: 'prompt-log-excerpt',
    title: ['Protokollauszug verstehen', 'Understanding a log excerpt'],
    use: ['Wenn Sie einen kurzen, anonymisierten Auszug aus einem Protokoll einordnen möchten.', 'When you want to make sense of a short, anonymised log excerpt.'],
    prompt: [
      'Du hilfst mir, einen Protokollauszug zu verstehen. Erkläre jede Zeile in einfachem Deutsch. Trenne danach klar: Was steht sicher im Protokoll? Was ist nur eine Vermutung? Nenne zum Schluss zwei Prüfungen, die nichts am System verändern.\nSystem: [z. B. Linux-Server für Sicherungen]\nAuszug (erfunden): „03:12:04 server1 backup: Start nightly job / 03:12:09 server1 backup: ERROR: No space left on device: /backup / 03:12:10 server1 backup: Job failed“',
      'You are helping me to understand a log excerpt. Explain each line in simple English. Then clearly separate: what does the log state for certain? What is only an assumption? Finally, name two checks that do not change anything on the system.\nSystem: [e.g. Linux server for backups]\nExcerpt (fictional): "03:12:04 server1 backup: Start nightly job / 03:12:09 server1 backup: ERROR: No space left on device: /backup / 03:12:10 server1 backup: Job failed"',
    ],
    check: ['Stehen im Auszug wirklich keine echten Namen, IP-Adressen oder Schlüssel? Prüfen Sie dann am System selbst, ob die Vermutung stimmt, hier zum Beispiel den freien Speicherplatz.', 'Does the excerpt really contain no real names, IP addresses or keys? Then check on the system itself whether the assumption is correct, in this case for example the free disk space.'],
    terms: ['log-file', 'ai-troubleshooting', 'ai-data-protection', 'disk-usage'],
  },
  {
    id: 'prompt-narrow-down-fault',
    title: ['Störung eingrenzen, Fragen zuerst', 'Narrowing down a fault, questions first'],
    use: ['Wenn Sie noch zu wenig wissen und nicht sofort eine fertige Lösung raten lassen wollen.', 'When you do not know enough yet and do not want the AI to guess a finished solution straight away.'],
    prompt: [
      'Du bist ein erfahrener Kollege im IT-Support. Ich beschreibe dir eine Störung. Nenne noch keine Lösung. Stelle mir zuerst höchstens fünf Fragen, eine nach der anderen, und warte jeweils auf meine Antwort. Danach nennst du die drei wahrscheinlichsten Ursachen, die einfachste Prüfung zuerst. Schlage nichts vor, was Daten löscht oder Schutzfunktionen ausschaltet.\nStörung: [z. B. Das Netzlaufwerk fehlt seit heute Morgen]\nUmgebung: [z. B. Windows 11, Firmennotebook, Homeoffice mit VPN]',
      'You are an experienced colleague in IT support. I will describe a fault to you. Do not give a solution yet. First ask me no more than five questions, one at a time, and wait for my answer each time. Then name the three most likely causes, starting with the easiest check. Do not suggest anything that deletes data or switches off protection.\nFault: [e.g. the network drive has been missing since this morning]\nEnvironment: [e.g. Windows 11, company laptop, home office with VPN]',
    ],
    check: ['Passen die Ursachen zu Ihren Antworten und zur Firmenumgebung? Testen Sie immer nur einen Schritt und notieren Sie das Ergebnis im Ticket.', 'Do the causes fit your answers and the company environment? Test only one step at a time and note the result in the ticket.'],
    terms: ['troubleshooting', 'ai-troubleshooting', 'mapped-drive', 'vpn'],
  },
  {
    id: 'prompt-error-message',
    title: ['Fehlermeldung erklären', 'Explaining an error message'],
    use: ['Wenn Sie eine Meldung nicht kennen und die Wissensdatenbank nichts dazu enthält.', 'When you do not know a message and the knowledge base has nothing on it.'],
    prompt: [
      'Erkläre mir diese Fehlermeldung so, dass ich sie einem Benutzer weitergeben könnte.\nMeldung: [genauer Wortlaut, z. B. „Der Netzwerkpfad wurde nicht gefunden.“ 0x80070035]\nProgramm und System: [z. B. Datei-Explorer, Windows 11]\nWann sie erscheint: [z. B. beim Öffnen eines Netzlaufwerks]\nAntworte in dieser Reihenfolge: Bedeutung in zwei Sätzen, häufige Ursachen, erste ungefährliche Prüfung, passender Suchbegriff für die Herstellerdokumentation. Sage deutlich, wenn du dir nicht sicher bist.',
      'Explain this error message to me in such a way that I could pass it on to a user.\nMessage: [exact wording, e.g. "The network path was not found." 0x80070035]\nProgram and system: [e.g. File Explorer, Windows 11]\nWhen it appears: [e.g. when opening a network drive]\nAnswer in this order: meaning in two sentences, common causes, first safe check, suitable search term for the vendor documentation. Say clearly if you are not sure.',
    ],
    check: ['Suchen Sie den Fehlercode in der Dokumentation des Herstellers. Nummern und ihre Bedeutung verwechseln KI-Assistenten besonders leicht.', 'Look up the error code in the vendor’s documentation. AI assistants mix up numbers and their meanings particularly easily.'],
    terms: ['hallucination', 'output-verification', 'ai-troubleshooting', 'knowledge-base'],
  },
  {
    id: 'prompt-customer-reply',
    title: ['Höfliche Kundenantwort auf Deutsch', 'Polite customer reply in German'],
    use: ['Wenn der Inhalt klar ist, Sie aber beim deutschen Ton sicher sein möchten.', 'When the content is clear but you want to be sure of the German tone.'],
    prompt: [
      'Schreibe eine kurze E-Mail auf Deutsch an [Anrede und Platzhalter, z. B. Frau Name]. Per Sie, freundlich und sachlich, Sprachniveau B2, höchstens 90 Wörter. Keine Fachbegriffe ohne Erklärung und keine Versprechen, die nicht in meinen Stichpunkten stehen.\nInhalt:\n- Anliegen: [z. B. Drucker im 2. Stock druckte nicht]\n- Ursache: [z. B. Netzwerkkabel nach Umzug nicht angeschlossen]\n- Stand: [z. B. behoben, Testseite gedruckt]\n- Bitte: [z. B. kurz bestätigen, dass alles funktioniert]\nSchließe mit [Grußformel und Teamname].',
      'Write a short email in German to [form of address and placeholder, e.g. Frau Name]. Use the formal Sie, friendly and factual, language level B2, no more than 90 words. No technical terms without explanation and no promises that are not in my bullet points.\nContent:\n- Request: [e.g. printer on the 2nd floor did not print]\n- Cause: [e.g. network cable not connected after an office move]\n- Status: [e.g. fixed, test page printed]\n- Request to the user: [e.g. briefly confirm that everything works]\nEnd with [closing and team name].',
    ],
    check: ['Stimmen Anrede, Name und Sachverhalt? Lesen Sie den Text einmal laut: Klingt er nach Ihnen, und steht nichts Internes darin?', 'Are the form of address, name and facts correct? Read the text aloud once: does it sound like you, and does it contain nothing internal?'],
    terms: ['prompt', 'service-desk', 'output-verification', 'network-printer'],
  },
  {
    id: 'prompt-delay-message',
    title: ['Verzögerung mitteilen', 'Informing about a delay'],
    use: ['Wenn die Lösung länger dauert als zugesagt und der Benutzer wartet.', 'When a solution takes longer than promised and the user is waiting.'],
    prompt: [
      'Formuliere eine kurze Nachricht auf Deutsch, per Sie, höchstens 80 Wörter. Der Benutzer wartet auf [z. B. ein Ersatznotebook], zugesagt war [Termin]. Der Grund für die Verzögerung ist [z. B. eine verspätete Lieferung]. Der neue Termin ist [Datum oder „noch offen, nächste Information am …“]. Bis dahin hilft [Übergangslösung, z. B. ein Leihgerät]. Entschuldige dich einmal, ohne zu übertreiben. Gib niemandem die Schuld. Nenne keinen Termin, den ich nicht angegeben habe.',
      'Write a short message in German using the formal Sie, no more than 80 words. The user is waiting for [e.g. a replacement laptop], promised for [date]. The reason for the delay is [e.g. a late delivery]. The new date is [date or "still open, next update on …"]. Until then, [workaround, e.g. a loan device] will help. Apologise once without exaggerating. Do not blame anyone. Do not mention any date that I have not given.',
    ],
    check: ['Ist der neue Termin mit dem zuständigen Team abgestimmt? Prüfen Sie auch, ob die Übergangslösung wirklich verfügbar ist.', 'Has the new date been agreed with the responsible team? Also check that the workaround is really available.'],
    terms: ['workaround', 'sla', 'ticket', 'service-desk'],
  },
  {
    id: 'prompt-outage-notice',
    title: ['Störungsmeldung an alle Benutzer', 'Outage notice to all users'],
    use: ['Wenn viele betroffen sind und schnell eine klare Information hinaus muss.', 'When many people are affected and clear information has to go out quickly.'],
    prompt: [
      'Schreibe eine Störungsmeldung für das Intranet auf Deutsch, per Sie, höchstens 90 Wörter, mit einer Betreffzeile. Reihenfolge: Was funktioniert nicht? Wer ist betroffen? Seit wann? Was können Benutzer jetzt tun? Wann folgt die nächste Information?\nAngaben: Dienst [z. B. VPN], betroffen [z. B. alle im Homeoffice], Beginn [Uhrzeit], Übergangslösung [z. B. Webmail nutzen], nächste Information [Uhrzeit].\nNenne keine Ursache, solange sie nicht bestätigt ist, und keine Servernamen oder technischen Details.',
      'Write an outage notice for the intranet in German, using the formal Sie, no more than 90 words, with a subject line. Order: What is not working? Who is affected? Since when? What can users do now? When will the next update follow?\nDetails: service [e.g. VPN], affected [e.g. everyone working from home], start [time], workaround [e.g. use webmail], next update [time].\nDo not state a cause until it is confirmed, and no server names or technical details.',
    ],
    check: ['Uhrzeiten, betroffene Gruppe und Übergangslösung mit dem zuständigen Techniker abgleichen. Versand nur mit Freigabe der verantwortlichen Person.', 'Compare times, affected group and workaround with the technician in charge. Only send with the approval of the person responsible.'],
    terms: ['major-incident', 'incident', 'workaround', 'vpn'],
  },
  {
    id: 'prompt-kb-article',
    title: ['Artikel für die Wissensdatenbank', 'Knowledge base article'],
    use: ['Wenn Sie ein Problem gelöst haben und andere davon profitieren sollen.', 'When you have solved a problem and others should benefit from it.'],
    prompt: [
      'Erstelle aus meinen Stichpunkten einen Artikel für unsere Wissensdatenbank. Zielgruppe: [z. B. First Level]. Aufbau: Titel, Symptom, Ursache, Lösung in nummerierten Schritten, Prüfung, wann eskalieren. Ein Schritt pro Satz. Ergänze keine Schritte von dir aus, sondern markiere Lücken mit „BITTE ERGÄNZEN“.\nStichpunkte (Beispiel): „Teams findet Headset nicht. Tritt nach Wechsel der Dockingstation auf. In Teams unter Einstellungen, Geräte das Headset neu auswählen. Testanruf machen. Hilft das nicht: anderen USB-Anschluss probieren, sonst Second Level.“',
      'Create an article for our knowledge base from my bullet points. Audience: [e.g. first level]. Structure: title, symptom, cause, solution in numbered steps, check, when to escalate. One step per sentence. Do not add any steps of your own; mark gaps with "PLEASE COMPLETE".\nBullet points (example): "Teams does not find headset. Occurs after changing the docking station. In Teams under Settings, Devices, select the headset again. Make a test call. If that does not help: try another USB port, otherwise second level."',
    ],
    check: ['Gehen Sie jeden Schritt an einem Testgerät durch. Menünamen müssen genau so heißen wie im Programm, und interne Adressen dürfen nur in internen Artikeln stehen.', 'Go through every step on a test device. Menu names must match the program exactly, and internal addresses may only appear in internal articles.'],
    terms: ['knowledge-base', 'ai-documentation', 'microsoft-teams', 'escalation'],
  },
  {
    id: 'prompt-explain-powershell',
    title: ['PowerShell-Befehl erklären, ohne ihn auszuführen', 'Explaining a PowerShell command without running it'],
    use: ['Bevor Sie einen Befehl aus einem Ticket, einem Forum oder einem Skript verwenden.', 'Before you use a command from a ticket, a forum or a script.'],
    prompt: [
      'Erkläre mir den folgenden PowerShell-Befehl. Führe nichts aus und schreibe ihn nicht um. Gehe Teil für Teil vor: Cmdlet, Parameter, Pipeline. Beantworte danach: Liest der Befehl nur, oder ändert er etwas? Welche Rechte braucht er? Was könnte im schlimmsten Fall passieren? Wie kann ich die Wirkung vorher gefahrlos ansehen, zum Beispiel mit -WhatIf?\nBefehl: [eigener Befehl, z. B. Get-Service -Name Spooler | Restart-Service]\nIch bin [Kenntnisstand, z. B. Einsteigerin oder Einsteiger].',
      'Explain the following PowerShell command to me. Do not run anything and do not rewrite it. Go through it part by part: cmdlet, parameters, pipeline. Then answer: does the command only read, or does it change something? Which rights does it need? What could happen in the worst case? How can I safely preview the effect, for example with -WhatIf?\nCommand: [your own command, e.g. Get-Service -Name Spooler | Restart-Service]\nMy level is [level of knowledge, e.g. beginner].',
    ],
    check: ['Vergleichen Sie jeden Parameter mit Get-Help oder Microsoft Learn. Führen Sie den Befehl erst aus, wenn Sie ihn selbst erklären können und dazu berechtigt sind.', 'Compare every parameter with Get-Help or Microsoft Learn. Only run the command when you can explain it yourself and are authorised to do so.'],
    terms: ['powershell', 'output-verification', 'windows-services', 'print-spooler'],
  },
  {
    id: 'prompt-explain-linux',
    title: ['Linux-Befehl erklären', 'Explaining a Linux command'],
    use: ['Wenn in einer Anleitung ein Befehl steht, den Sie noch nicht vollständig verstehen.', 'When instructions contain a command that you do not fully understand yet.'],
    prompt: [
      'Erkläre mir diesen Linux-Befehl für Einsteiger: [eigener Befehl, z. B. sudo journalctl -u nginx --since today | tail -n 20]\nBitte in einer Liste: Was macht jeder Teil? Was bewirkt das Zeichen | ? Warum steht sudo davor, und geht es auch ohne? Verändert der Befehl etwas am System? Zeige danach eine erfundene Beispielausgabe mit drei Zeilen und erkläre, worauf ich achten soll. Falls eine Option je nach Distribution anders heißt, weise mich darauf hin.',
      'Explain this Linux command for beginners: [your own command, e.g. sudo journalctl -u nginx --since today | tail -n 20]\nPlease use a list: what does each part do? What does the | character do? Why is sudo in front, and does it work without it? Does the command change anything on the system? Then show a made-up sample output with three lines and explain what I should look for. If an option has a different name depending on the distribution, point this out.',
    ],
    check: ['Lesen Sie die Optionen in der Handbuchseite nach (man journalctl). Bei sudo gilt: Erst verstehen, dann ausführen, und zuerst auf einem Testsystem.', 'Look up the options in the manual page (man journalctl). With sudo the rule is: understand first, then run, and on a test system first.'],
    terms: ['linux', 'sudo', 'linux-journalctl', 'output-verification'],
  },
  {
    id: 'prompt-incident-report',
    title: ['Bericht nach einer Störung', 'Report after an incident'],
    use: ['Wenn eine größere Störung behoben ist und der Ablauf dokumentiert werden soll.', 'When a larger incident has been resolved and the course of events needs documenting.'],
    prompt: [
      'Schreibe aus den Angaben einen sachlichen Störungsbericht auf Deutsch, höchstens eine Seite. Abschnitte: Zusammenfassung, Zeitlicher Ablauf, Auswirkung, Ursache, Behebung, Offene Maßnahmen. Trenne bestätigte Ursache und Vermutung. Keine Schuldzuweisungen, keine Personennamen, nur Rollen.\nAngaben: Beginn [Uhrzeit], bemerkt durch [z. B. Monitoring], betroffen [z. B. 40 Benutzer am Standort Linz], Ursache [bestätigt oder vermutet], behoben um [Uhrzeit] durch [Maßnahme], offen [z. B. Schwellenwert anpassen].\nFehlt etwas, frage nach, statt zu ergänzen.',
      'Write a factual incident report in German from the details, no more than one page. Sections: summary, timeline, impact, cause, resolution, open actions. Separate confirmed cause and assumption. No blame, no personal names, only roles.\nDetails: start [time], noticed through [e.g. monitoring], affected [e.g. 40 users at the Linz site], cause [confirmed or suspected], resolved at [time] through [action], open [e.g. adjust threshold].\nIf something is missing, ask instead of adding it.',
    ],
    check: ['Gleichen Sie die Uhrzeiten mit Monitoring und Ticket ab. Lassen Sie den Abschnitt „Ursache“ vom zuständigen Techniker bestätigen, bevor der Bericht hinausgeht.', 'Compare the times with monitoring and the ticket. Have the technician in charge confirm the "Cause" section before the report goes out.'],
    terms: ['incident', 'root-cause', 'monitoring', 'ai-documentation'],
  },
  {
    id: 'prompt-handover-note',
    title: ['Übergabenotiz schreiben', 'Writing a handover note'],
    use: ['Am Ende einer Schicht oder vor dem Urlaub, wenn jemand Ihre offenen Tickets übernimmt.', 'At the end of a shift or before a holiday, when someone takes over your open tickets.'],
    prompt: [
      'Ordne meine Notizen zu einer Übergabe für die nächste Schicht. Internes Deutsch, per du, kurze Sätze. Pro Ticket genau vier Zeilen: Worum geht es? Was ist erledigt? Was ist der nächste Schritt? Bis wann? Setze Dringendes nach oben. Übernimm Ticketnummern unverändert und erfinde keine Termine.\nNotizen (Beispiel): „INC0010245 Konto wieder gesperrt, altes Kennwort evtl. am Handy, Rückruf 14 Uhr zugesagt. INC0010248 Drucker, Techniker kommt morgen. INC0010249 Speicherplatz Dateiserver 94 %, dringend, Serverteam informiert.“',
      'Arrange my notes into a handover for the next shift. Internal German, informal du, short sentences. Exactly four lines per ticket: What is it about? What has been done? What is the next step? By when? Put urgent items at the top. Keep ticket numbers unchanged and do not invent any dates.\nNotes (example): "INC0010245 account locked again, old password possibly on phone, callback promised for 2 p.m. INC0010248 printer, technician coming tomorrow. INC0010249 file server disk space 94%, urgent, server team informed."',
    ],
    check: ['Sind alle Ticketnummern richtig und keine vergessen? Zugesagte Rückrufe müssen mit genauer Uhrzeit in der Notiz stehen.', 'Are all ticket numbers correct and none missing? Promised callbacks must be in the note with the exact time.'],
    terms: ['shift-handover', 'ticket', 'ticket-priority', 'account-lockout'],
  },
  {
    id: 'prompt-translate-technical',
    title: ['Fachtext übersetzen', 'Translating a technical text'],
    use: ['Wenn eine Anleitung nur auf Englisch oder nur auf Deutsch vorliegt.', 'When instructions are only available in English or only in German.'],
    prompt: [
      'Übersetze den folgenden Text aus dem [Englischen] ins [Deutsche] für [Zielgruppe, z. B. Büroangestellte ohne IT-Kenntnisse]. Produktnamen, Befehle, Dateipfade und Fehlercodes bleiben unverändert. Für Menüpunkte schreibst du die übliche deutsche Bezeichnung und dahinter das Original in Klammern. Verwende „Kennwort“, nicht „Passwort“, und die Anrede Sie. Liste am Ende Begriffe auf, bei denen du unsicher warst.\nText (Beispiel): „Open Settings, select Accounts and sign out of OneDrive. Restart the device before you sign in again.“',
      'Translate the following text from [English] into [German] for [audience, e.g. office staff without IT knowledge]. Product names, commands, file paths and error codes stay unchanged. For menu items, write the usual German name followed by the original in brackets. Use "Kennwort", not "Passwort", and the formal Sie. At the end, list the terms you were not sure about.\nText (example): "Open Settings, select Accounts and sign out of OneDrive. Restart the device before you sign in again."',
    ],
    check: ['Vergleichen Sie Menünamen mit der deutschen Programmversion. Achten Sie auf Verneinungen und Reihenfolge, denn „bevor“ und „nachdem“ werden leicht vertauscht.', 'Compare menu names with the German version of the program. Watch out for negations and order, because "before" and "after" are easily swapped.'],
    terms: ['prompt', 'ai-documentation', 'onedrive', 'output-verification'],
  },
  {
    id: 'prompt-laptop-checklist',
    title: ['Checkliste für einen Laptop-Tausch', 'Checklist for a laptop replacement'],
    use: ['Wenn Sie ein Gerät tauschen und keinen Schritt vergessen möchten.', 'When you replace a device and do not want to forget a step.'],
    prompt: [
      'Erstelle eine Checkliste zum Abhaken für den Austausch eines Firmenlaptops. Umgebung: [z. B. Windows 11, Microsoft 365, Verwaltung mit Intune]. Gliedere in: Vor dem Termin, Beim Termin mit dem Benutzer, Nach der Übergabe. Höchstens sieben Punkte pro Teil. Denke an Datensicherung, Anmeldung und MFA, Drucker, Spezialsoftware, Docking Station, Inventar und das sichere Löschen des Altgeräts. Markiere Schritte, für die ich eine Genehmigung brauche. Besonderheiten bei uns: [z. B. Zeiterfassungsprogramm, Etikett mit Inventarnummer].',
      'Create a tick-off checklist for replacing a company laptop. Environment: [e.g. Windows 11, Microsoft 365, managed with Intune]. Divide it into: before the appointment, during the appointment with the user, after the handover. No more than seven items per part. Consider data backup, sign-in and MFA, printers, special software, docking station, inventory and securely wiping the old device. Mark steps for which I need approval. Special points in our company: [e.g. time recording program, label with inventory number].',
    ],
    check: ['Vergleichen Sie die Liste mit dem Standardablauf Ihrer Firma. Das Altgerät darf erst gelöscht werden, wenn der Benutzer seine Daten am neuen Gerät bestätigt hat.', 'Compare the list with your company’s standard procedure. The old device may only be wiped once the user has confirmed that their data is on the new one.'],
    terms: ['device-lifecycle', 'device-provisioning', 'microsoft-intune', 'mfa', 'it-asset-management'],
  },
  {
    id: 'prompt-interview-practice',
    title: ['Vorstellungsgespräch ehrlich üben', 'Practising a job interview honestly'],
    use: ['Wenn Sie Antworten auf Deutsch üben und dabei bei der Wahrheit bleiben möchten.', 'When you want to practise answers in German while sticking to the truth.'],
    prompt: [
      'Übe mit mir ein Vorstellungsgespräch auf Deutsch für die Stelle [z. B. IT Service Desk Agent]. Stelle eine Frage nach der anderen und warte auf meine Antwort. Gib mir danach Rückmeldung zu Inhalt, Fachbegriffen und Deutsch, und zeige eine verbesserte Fassung meiner eigenen Antwort. Erfinde keine Berufserfahrung für mich. Sage mir, wie ich fehlende Praxis ehrlich formuliere.\nMein Stand: [z. B. Studium, eigenes Testlabor mit virtuellen Maschinen, Deutsch B2]\nThemen: [z. B. Active Directory, DNS, Umgang mit verärgerten Benutzern]',
      'Practise a job interview in German with me for the position of [e.g. IT service desk agent]. Ask one question at a time and wait for my answer. Then give me feedback on content, technical terms and German, and show an improved version of my own answer. Do not invent any professional experience for me. Tell me how to phrase a lack of practice honestly.\nMy background: [e.g. degree, own test lab with virtual machines, German B2]\nTopics: [e.g. Active Directory, DNS, dealing with annoyed users]',
    ],
    check: ['Stimmt jeder Satz der verbesserten Antwort wirklich für Sie? Prüfen Sie Fachaussagen im Lexikon und lernen Sie nichts auswendig, was Sie nicht erklären können.', 'Is every sentence of the improved answer really true for you? Check technical statements in the dictionary, and do not memorise anything you cannot explain.'],
    terms: ['prompt', 'responsible-ai', 'skill-levels', 'active-directory'],
  },
  {
    id: 'prompt-simple-explanation',
    title: ['Technik einfach erklären', 'Explaining technology simply'],
    use: ['Wenn Benutzer nachfragen, warum etwas nötig ist, und Fachbegriffe nicht helfen.', 'When users ask why something is necessary and technical terms do not help.'],
    prompt: [
      'Erkläre [Thema, z. B. warum wir einen zweiten Faktor bei der Anmeldung verlangen] für jemanden ohne IT-Kenntnisse. Höchstens 70 Wörter, per Sie, ein Vergleich aus dem Alltag, keine Abkürzungen. Der Ton soll respektvoll sein und nicht belehrend. Schließe mit einem Satz, was die Person jetzt konkret tun soll: [z. B. die App auf dem Firmenhandy öffnen und die Anmeldung bestätigen]. Gib mir zwei Fassungen: eine zum Vorlesen am Telefon und eine für eine E-Mail.',
      'Explain [topic, e.g. why we require a second factor when signing in] for someone without IT knowledge. No more than 70 words, in German using the formal Sie, one comparison from everyday life, no abbreviations. The tone should be respectful and not patronising. End with one sentence on what the person should actually do now: [e.g. open the app on the company phone and confirm the sign-in]. Give me two versions: one to read out on the phone and one for an email.',
    ],
    check: ['Stimmt der Vergleich fachlich noch, oder ist er zu stark vereinfacht? Bei MFA muss klar bleiben: Nur Anmeldungen bestätigen, die man selbst gestartet hat.', 'Is the comparison still technically correct, or is it oversimplified? With MFA it must remain clear: only confirm sign-ins that you started yourself.'],
    terms: ['mfa', 'service-desk', 'prompt-engineering', 'phishing'],
  },
]

import type { Scenario } from '../../types/content'

/** Everyday support cases: accounts, Microsoft 365, workplace devices, joiners and leavers. */
export const casesWorkplace: Scenario[] = [
  {
    id: 'forgotten-password', title: ['Kennwort vergessen', 'Forgotten password'], area: 'directory', level: 'beginner',
    problem: ['Anruf: „Nowak aus der Buchhaltung, guten Morgen. Ich war drei Wochen im Urlaub und weiß mein Windows-Kennwort nicht mehr. Um neun muss ich Zahlungen freigeben. Können Sie mir schnell ein neues geben?“', 'Phone call: "Good morning, Nowak from accounting. I was on holiday for three weeks and cannot remember my Windows password. I have to approve payments at nine. Can you quickly give me a new one?"'],
    known: [
      ['Das Konto m.nowak ist aktiv und nicht gesperrt.', 'The account m.nowak is active and not locked.'],
      ['Die letzte Anmeldung war vor 23 Tagen.', 'The last sign-in was 23 days ago.'],
      ['Die Handynummer des Anrufs steht nicht im Verzeichnis.', 'The caller’s mobile number is not in the directory.'],
    ],
    ask: [
      ['Wie lauten Ihr voller Name und Ihre Personalnummer?', 'What are your full name and employee number?'],
      ['Erreiche ich Sie jetzt unter Ihrer hinterlegten Nummer?', 'Can I reach you now on the number we have on file?'],
      ['Welche Meldung sehen Sie bei der Anmeldung genau?', 'What exactly does the sign-in message say?'],
    ],
    tools: [
      ['Active Directory-Benutzer und -Computer: Status prüfen, Kennwort zurücksetzen', 'Active Directory Users and Computers: check status, reset password'],
      ['Mitarbeiterverzeichnis: hinterlegte Nummer und Führungskraft finden', 'Staff directory: find the number on file and the manager'],
    ],
    causes: [
      ['Kennwort im Urlaub vergessen', 'Password forgotten during the holiday'],
      ['Kennwort inzwischen abgelaufen', 'Password expired in the meantime'],
      ['Jemand gibt sich als Frau Nowak aus', 'Someone is pretending to be Ms Nowak'],
    ],
    decisions: [
      {
        question: ['Unbekannte Nummer, und es eilt. Wie prüfen Sie die Identität?', 'Unknown number, and it is urgent. How do you verify identity?'],
        options: [
          { text: ['Auflegen und die hinterlegte Nummer selbst wählen.', 'Hang up and dial the number on file yourself.'], feedback: ['So bestimmen Sie den Weg, nicht der Anrufer. Wer sich nur als Frau Nowak ausgibt, nimmt dort nicht ab.', 'This way you choose the channel, not the caller. Someone pretending to be Ms Nowak will not answer there.'] },
          { text: ['Geburtsdatum und Personalnummer vergleichen.', 'Compare date of birth and employee number.'], feedback: ['Das hilft beim Suchen, beweist aber wenig: Kollegen kennen solche Daten, und manches steht im Internet.', 'This helps you find the record but proves little: colleagues know such details, and some are online.'] },
          { text: ['Die angezeigte Handynummer zurückrufen.', 'Call back the mobile number on the display.'], feedback: ['Damit erreichen Sie nur dieselbe Person noch einmal. Ein Rückruf zählt erst mit der Nummer aus dem Verzeichnis.', 'That only gets you the same person again. A callback only counts with the number from the directory.'] },
        ],
      },
      {
        question: ['Die Identität ist bestätigt. Wie vergeben Sie das neue Kennwort?', 'Identity is confirmed. How do you issue the new password?'],
        options: [
          { text: ['Zufälliges Einmalkennwort im bestätigten Gespräch nennen und die Änderung erzwingen.', 'Give a random one-time password during the verified call and force a change.'], feedback: ['Niemand kann es erraten, nichts bleibt schriftlich liegen, und das endgültige Kennwort kennt nur Frau Nowak.', 'Nobody can guess it, nothing is left in writing, and only Ms Nowak knows the final password.'] },
          { text: ['Etwas Einfaches wie „Winter2026!“ setzen.', 'Set something simple such as "Winter2026!".'], feedback: ['Solche Muster probieren Angreifer zuerst.', 'Attackers try patterns like this first.'] },
          { text: ['Das Kennwort an die private E-Mail-Adresse schicken.', 'Send the password to the private email address.'], feedback: ['Private Postfächer kontrolliert die Firma nicht, und die Nachricht bleibt dort gespeichert.', 'The company does not control private mailboxes, and the message stays stored there.'] },
          { text: ['Das Einmalkennwort über die Führungskraft weitergeben.', 'Pass on the one-time password through the manager.'], feedback: ['Auch vertretbar, wenn der Rückruf scheitert und die Firmenregel es erlaubt. Kurz kennt es dann aber eine weitere Person.', 'Also acceptable if the callback fails and company rules allow it. But another person then briefly knows it.'] },
        ],
      },
    ],
    steps: [
      { action: ['Ticket öffnen und das Konto suchen.', 'Open a ticket and find the account.'], why: ['So ist alles von Anfang an nachvollziehbar.', 'Everything is traceable from the start.'] },
      { action: ['Unter der hinterlegten Nummer zurückrufen.', 'Call back on the number on file.'], why: ['Ohne bestätigte Identität ändern Sie nichts.', 'You change nothing without confirmed identity.'] },
      { action: ['Kontostatus prüfen.', 'Check the account status.'], why: ['Ein deaktiviertes Konto wurde bewusst abgeschaltet.', 'A disabled account was switched off on purpose.'] },
      { action: ['Einmalkennwort setzen, Änderung bei der nächsten Anmeldung erzwingen.', 'Set a one-time password and force a change at next sign-in.'], why: ['Der Support soll das endgültige Kennwort nie kennen.', 'Support should never know the final password.'] },
      { action: ['Anmeldung gemeinsam am Telefon testen.', 'Test the sign-in together on the phone.'], why: ['Tippfehler fallen sofort auf.', 'Typing errors show up immediately.'] },
      { action: ['Self-Service-Zurücksetzung erklären.', 'Explain self-service reset.'], why: ['Beim nächsten Mal geht es ohne Anruf.', 'Next time it works without a call.'] },
    ],
    alternative: ['Frau Nowak kann auch mit dem Firmenausweis persönlich vorbeikommen.', 'Ms Nowak can also come in person with her company ID card.'],
    permissions: ['Der Service Desk setzt nach der Identitätsprüfung nur Kennwörter normaler Benutzer zurück, nicht die von Administrator- oder Dienstkonten.', 'After verifying identity, the service desk resets passwords of standard users only, not of administrator or service accounts.'],
    escalate: [
      ['Identität nicht bestätigt: nichts ändern, Führungskraft und Sicherheitsteam informieren.', 'Identity not confirmed: change nothing, inform the manager and the security team.'],
      ['Mehrere ähnliche Anrufe am selben Tag: Verdacht auf Social Engineering melden.', 'Several similar calls on the same day: report suspected social engineering.'],
    ],
    workNote: ['8:05 Anruf von unbekannter Handynummer, Kennwort nach Urlaub vergessen. Rückruf unter hinterlegter Nummer, Identität bestätigt. Konto m.nowak aktiv, nicht gesperrt. Einmalkennwort mündlich übergeben, Änderung erzwungen. 8:14 Anmeldung ok. SSPR erklärt.', '8:05 call from unknown mobile number, password forgotten after holiday. Called back on number on file, identity confirmed. Account m.nowak active, not locked. One-time password given verbally, change enforced. 8:14 sign-in ok. SSPR explained.'],
    reply: ['Guten Morgen Frau Nowak, Ihre Anmeldung funktioniert wieder. Wenn Sie sich für die Self-Service-Zurücksetzung registrieren, können Sie Ihr Kennwort künftig selbst erneuern. Übrigens: Wir fragen Sie nie nach Ihrem Kennwort. Freundliche Grüße, Ihr Service Desk', 'Good morning Ms Nowak, you can sign in again. If you register for self-service reset, you can renew your password yourself in future. By the way: we will never ask you for your password. Kind regards, your service desk'],
    verify: ['Frau Nowak hat ein eigenes Kennwort gesetzt und öffnet Windows, Outlook und die Zahlungssoftware ohne Fehler.', 'Ms Nowak has set her own password and opens Windows, Outlook and the payment software without errors.'],
    terms: ['identity-verification', 'password-policy', 'aduc', 'sspr', 'social-engineering', 'service-desk'],
  },
  {
    id: 'locked-ad-account', title: ['Konto sperrt sich immer wieder', 'Account keeps locking'], area: 'directory', level: 'beginner',
    problem: ['Anruf: „Yilmaz, Vertrieb. Mein Konto ist schon wieder gesperrt, zum dritten Mal seit gestern! Ich tippe das Kennwort ganz sicher richtig ein. Gestern früh musste ich es ändern, seitdem geht das so.“', 'Phone call: "Yilmaz, sales. My account is locked again, for the third time since yesterday! I am definitely typing the password correctly. I had to change it yesterday morning, and it has been like this ever since."'],
    known: [
      ['Das Konto ist gesperrt, aber nicht deaktiviert.', 'The account is locked but not disabled.'],
      ['Zwei Kollegen haben es bereits entsperrt, ohne die Ursache zu suchen.', 'Two colleagues have already unlocked it without looking for the cause.'],
      ['Abends im Homeoffice gab es keine Sperre.', 'There was no lockout in the evening at home.'],
    ],
    ask: [
      ['Auf welchen Geräten nutzen Sie Ihr Firmenkonto?', 'On which devices do you use your company account?'],
      ['Ist Ihr Smartphone im Büro mit dem Firmen-WLAN verbunden?', 'Is your smartphone connected to the company Wi-Fi in the office?'],
      ['Sind Sie noch an einem anderen Rechner angemeldet?', 'Are you still signed in on another computer?'],
    ],
    tools: [
      ['Active Directory-Benutzer und -Computer: Sperre sehen und aufheben', 'Active Directory Users and Computers: see and remove the lock'],
      ['Sicherheitsprotokoll des Domain Controllers: Ereignis 4740 nennt den auslösenden Computer', 'Security log of the domain controller: event 4740 names the computer that caused the lockout'],
      ['Anmeldeinformationsverwaltung: alte gespeicherte Kennwörter finden', 'Credential Manager: find old saved passwords'],
    ],
    causes: [
      ['Altes Kennwort im WLAN-Profil des Smartphones', 'Old password in the smartphone’s Wi-Fi profile'],
      ['Altes Kennwort am PC gespeichert, etwa für ein Netzlaufwerk', 'Old password saved on the PC, for example for a network drive'],
      ['Vergessene Remotedesktop-Sitzung', 'Forgotten Remote Desktop session'],
      ['Fremde Anmeldeversuche', 'Sign-in attempts by someone else'],
    ],
    decisions: [
      {
        question: ['Die Identität ist per Rückruf geprüft. Was tun Sie?', 'Identity has been verified by callback. What do you do?'],
        options: [
          { text: ['Die Quelle der falschen Anmeldungen suchen, dann entsperren.', 'Find the source of the wrong sign-ins, then unlock.'], feedback: ['Nur so endet die Serie. Solange irgendwo das alte Kennwort gespeichert ist, sperrt sich das Konto erneut.', 'Only this ends the series. While the old password is stored somewhere, the account will lock again.'] },
          { text: ['Sofort entsperren und das Ticket schließen.', 'Unlock immediately and close the ticket.'], feedback: ['Entsperren ist als erste Hilfe in Ordnung, damit Herr Yilmaz arbeiten kann. Das Ticket muss aber offen bleiben.', 'Unlocking is fine as first aid so that Mr Yilmaz can work. But the ticket must stay open.'] },
          { text: ['Das Kennwort noch einmal zurücksetzen.', 'Reset the password once more.'], feedback: ['Das Kennwort stimmt ja. Nach einem weiteren Wechsel ist es auf noch mehr Geräten veraltet.', 'The password is correct. After another change it will be out of date on even more devices.'] },
        ],
      },
      {
        question: ['Angenommen, als Quelle erscheint ein Rechner, den Herr Yilmaz nicht kennt. Und dann?', 'Suppose the source is a computer Mr Yilmaz does not know. What then?'],
        options: [
          { text: ['Konto gesperrt lassen und sofort das Sicherheitsteam anrufen.', 'Leave the account locked and call the security team immediately.'], feedback: ['Es könnte ein Angriff aus dem eigenen Netz sein. Bis zur Klärung schützt die Sperre das Konto.', 'It could be an attack from inside the network. Until this is clear, the lock protects the account.'] },
          { text: ['Entsperren und Herrn Yilmaz um Aufmerksamkeit bitten.', 'Unlock and ask Mr Yilmaz to be careful.'], feedback: ['Er kann die Versuche weder sehen noch stoppen. Sie nehmen dem Konto nur den Schutz.', 'He can neither see nor stop the attempts. You only remove the protection.'] },
          { text: ['Den fremden Rechner per Fernwartung neu starten.', 'Restart the unknown computer remotely.'], feedback: ['Dabei gehen Spuren verloren. Notieren Sie Name und Uhrzeit und geben Sie beides weiter.', 'This destroys traces. Note the name and time and pass both on.'] },
        ],
      },
    ],
    steps: [
      { action: ['Unter der hinterlegten Nummer zurückrufen.', 'Call back on the number on file.'], why: ['Auch ein verärgerter Anrufer kann ein Betrüger sein.', 'An annoyed caller can be a fraudster too.'] },
      { action: ['Zeitpunkt der Kennwortänderung mit den Sperren vergleichen.', 'Compare the time of the password change with the lockouts.'], why: ['Der Zusammenhang deutet auf ein gespeichertes altes Kennwort.', 'The connection points to a saved old password.'] },
      { action: ['Ereignis 4740 ansehen oder den Second Level darum bitten.', 'Check event 4740 or ask second level to do so.'], why: ['Der Computername zeigt, wo Sie suchen müssen.', 'The computer name shows where to look.'] },
      { action: ['Firmen-WLAN am Smartphone entfernen und neu verbinden.', 'Remove the company Wi-Fi on the smartphone and reconnect.'], why: ['Sonst sendet es weiter das alte Kennwort.', 'Otherwise it keeps sending the old password.'] },
      { action: ['Entsperren, Anmeldung testen, nach einer Stunde nachsehen.', 'Unlock, test the sign-in, check again after an hour.'], why: ['Auch die früheren Sperren kamen erst später zurück.', 'The earlier lockouts also came back only later.'] },
    ],
    alternative: ['Ohne Zugriff auf das Protokoll: Geräte nacheinander in den Flugmodus schalten und beobachten, wann die Sperren aufhören.', 'Without access to the log: switch devices to flight mode one by one and watch when the lockouts stop.'],
    permissions: ['Entsperren darf der Service Desk nach der Identitätsprüfung. Protokolle der Domain Controller liest meist nur der Second Level.', 'The service desk may unlock after verifying identity. Domain controller logs are usually read only by second level.'],
    escalate: [
      ['Unbekanntes Gerät als Quelle: Sicherheitsteam.', 'Unknown device as the source: security team.'],
      ['Viele Konten sperren sich gleichzeitig: sofort telefonisch an das Sicherheitsteam melden.', 'Many accounts lock at the same time: report to the security team by phone immediately.'],
      ['Alle Geräte geprüft, Sperre kommt wieder: Second Level.', 'All devices checked, lockout returns: second level.'],
    ],
    workNote: ['Dritte Sperre seit Kennwortänderung am Vortag. Identität per Rückruf bestätigt. Second Level: Ereignis 4740 zeigt den Anmeldeserver des WLAN. Ursache: altes Kennwort im WLAN-Profil des Smartphones. Neu verbunden, Konto 8:41 entsperrt, Anmeldung ok. Kontrolle 9:45: nicht gesperrt.', 'Third lockout since password change the day before. Identity confirmed by callback. Second level: event 4740 shows the Wi-Fi sign-in server. Cause: old password in smartphone Wi-Fi profile. Reconnected, account unlocked 8:41, sign-in ok. Check at 9:45: not locked.'],
    reply: ['Guten Tag Herr Yilmaz, Ihr Smartphone hat sich im Firmen-WLAN noch mit dem alten Kennwort angemeldet. Das ist korrigiert, und Ihr Konto ist wieder frei. Denken Sie bei der nächsten Änderung bitte auch an das Telefon. Freundliche Grüße, Ihr Service Desk', 'Hello Mr Yilmaz, your smartphone was still signing in to the company Wi-Fi with the old password. This has been corrected and your account is unlocked. Please remember your phone next time you change your password. Kind regards, your service desk'],
    verify: ['Das Smartphone ist im Firmen-WLAN, und das Konto bleibt den ganzen Tag offen.', 'The smartphone is on the company Wi-Fi, and the account stays unlocked all day.'],
    terms: ['account-lockout', 'identity-verification', 'aduc', 'event-viewer', 'credential-manager', 'wlan', 'root-cause'],
  },
  {
    id: 'new-mfa-phone', title: ['Neues Handy, kein zweiter Faktor', 'New phone, no second factor'], area: 'security', level: 'intermediate',
    problem: ['Anruf: „Lindner, Einkauf. Ich habe ein neues Handy, das alte ist zurückgesetzt und verkauft. Jetzt will Outlook eine Bestätigung in der Authenticator-App, aber dort ist nichts eingerichtet. In einer Stunde halte ich eine Präsentation!“', 'Phone call: "Lindner, purchasing. I have a new mobile; the old one has been reset and sold. Now Outlook wants a confirmation in the Authenticator app, but nothing is set up there. I am giving a presentation in an hour!"'],
    known: [
      ['Einzige Anmeldemethode ist die App auf dem alten Gerät.', 'The only sign-in method is the app on the old device.'],
      ['Frau Lindner arbeitet heute zu Hause.', 'Ms Lindner is working from home today.'],
      ['Die Firmenregel verlangt für MFA-Änderungen zwei Bestätigungen.', 'Company rules require two confirmations for MFA changes.'],
    ],
    ask: [
      ['Erreiche ich Sie unter der Nummer, die bei uns hinterlegt ist?', 'Can I reach you on the number we have on file?'],
      ['Wer ist Ihre Führungskraft, und ist sie gerade erreichbar?', 'Who is your manager, and can they be reached right now?'],
      ['Haben Sie Anmeldeanfragen bekommen, die Sie nicht selbst ausgelöst haben?', 'Have you received sign-in prompts that you did not trigger yourself?'],
    ],
    tools: [
      ['Microsoft Entra Admin Center: Anmeldemethoden und Anmeldeprotokoll', 'Microsoft Entra Admin Center: sign-in methods and sign-in log'],
      ['Befristeter Zugriffspass (Temporary Access Pass): kurz gültiger Code für die neue Registrierung', 'Temporary Access Pass: short-lived code for the new registration'],
    ],
    causes: [
      ['App beim Handywechsel nicht übertragen', 'App not transferred when changing phones'],
      ['Keine zweite Methode als Reserve registriert', 'No second method registered as a backup'],
      ['Ein Angreifer kennt das Kennwort und will den zweiten Faktor übernehmen', 'An attacker knows the password and wants to take over the second factor'],
    ],
    decisions: [
      {
        question: ['Womit bestätigen Sie, dass wirklich Frau Lindner anruft?', 'How do you confirm that it really is Ms Lindner calling?'],
        options: [
          { text: ['Rückruf unter der hinterlegten Nummer plus Bestätigung der Führungskraft.', 'Callback on the number on file plus confirmation from the manager.'], feedback: ['Zwei unabhängige Wege sind angemessen: Wer den zweiten Faktor neu setzt, öffnet die letzte Tür zum Konto. Genau diese Geschichte erzählen auch Angreifer.', 'Two independent channels are appropriate: resetting the second factor opens the last door to the account. Attackers tell exactly this story.'] },
          { text: ['Nach dem Kennwort fragen, denn das kennt nur sie.', 'Ask for the password, because only she knows it.'], feedback: ['Danach fragt der Support nie. Außerdem hätte ein Angreifer es hier schon, ihm fehlt nur der zweite Faktor.', 'Support never asks for it. Besides, an attacker would already have it here; only the second factor is missing.'] },
          { text: ['Sich ein Foto des Personalausweises mailen lassen.', 'Have a photo of the identity card emailed.'], feedback: ['Bilder sind leicht zu fälschen, und Sie sammeln unnötig sensible Daten. Ein Videoanruf ist vertretbar, wenn die Firmenregel ihn vorsieht.', 'Images are easy to fake, and you collect sensitive data unnecessarily. A video call is acceptable if company rules provide for it.'] },
        ],
      },
      {
        question: ['Beide Bestätigungen liegen vor. Wie kommt sie wieder ins Konto?', 'Both confirmations are in place. How does she get back into the account?'],
        options: [
          { text: ['Alte Methode löschen und einen kurz gültigen Zugriffspass ausstellen.', 'Delete the old method and issue a short-lived access pass.'], feedback: ['Das Konto bleibt durchgehend geschützt, und der Code läuft bald von selbst ab.', 'The account stays protected throughout, and the code soon expires by itself.'] },
          { text: ['MFA für ihr Konto bis morgen abschalten.', 'Switch off MFA for her account until tomorrow.'], feedback: ['Dann schützt nur noch das Kennwort, und solche Ausnahmen werden gern vergessen.', 'Then only the password protects the account, and exceptions like this are easily forgotten.'] },
          { text: ['Erneute MFA-Registrierung verlangen und sie sofort am Telefon begleiten.', 'Require MFA re-registration and guide her on the phone straight away.'], feedback: ['Auch möglich, wenn es keinen Zugriffspass gibt. Bis dahin kann aber je nach Einstellung das Kennwort allein genügen, deshalb nicht warten.', 'Also possible if there is no access pass. Until then, depending on the settings, the password alone may be enough, so do not wait.'] },
        ],
      },
    ],
    steps: [
      { action: ['Anmeldeprotokoll auf Auffälligkeiten prüfen.', 'Check the sign-in log for anything unusual.'], why: ['Fremde Orte sprechen für einen Angriff.', 'Unknown locations suggest an attack.'] },
      { action: ['Zurückrufen und die Führungskraft fragen.', 'Call back and ask the manager.'], why: ['Bei MFA reicht eine einzelne Prüfung nicht.', 'A single check is not enough for MFA.'] },
      { action: ['Alte Registrierung löschen und Sitzungen widerrufen.', 'Delete the old registration and revoke sessions.'], why: ['Das verkaufte Gerät darf keinen Zugang behalten.', 'The sold device must not keep access.'] },
      { action: ['Zugriffspass nur im bestätigten Gespräch nennen.', 'Give the access pass only during the verified call.'], why: ['Er ist kurze Zeit so wertvoll wie ein Schlüssel.', 'For a short time it is as valuable as a key.'] },
      { action: ['Neue App und eine Reservemethode registrieren lassen, dann testen.', 'Have the new app and a backup method registered, then test.'], why: ['Der nächste Handywechsel klappt dann ohne Notfall.', 'The next change of phone will then not be an emergency.'] },
    ],
    alternative: ['Kommt Frau Lindner mit dem Firmenausweis ins Büro, ersetzt das den Rückruf.', 'If Ms Lindner comes to the office with her company ID card, this replaces the callback.'],
    permissions: ['Nötig ist eine Rolle wie Authentifizierungsadministrator, die oft nur der Second Level hat. Für Administratorkonten gelten strengere Regeln.', 'A role such as Authentication Administrator is needed, which often only second level has. Stricter rules apply to administrator accounts.'],
    escalate: [
      ['Eine Bestätigung fehlt oder Angaben widersprechen sich: nichts ändern, Sicherheitsteam einschalten.', 'A confirmation is missing or details do not match: change nothing, involve the security team.'],
      ['Fremde Anmeldungen im Protokoll: als Sicherheitsvorfall melden.', 'Unknown sign-ins in the log: report as a security incident.'],
    ],
    workNote: ['Neues privates Smartphone, Authenticator nicht übertragen, altes Gerät laut Benutzerin zurückgesetzt. Rückruf hinterlegte Nummer 10:06, Bestätigung Führungskraft Hr. Reiter 10:09. Protokoll unauffällig. Alte Methode gelöscht, Sitzungen widerrufen, Zugriffspass 60 Min. ausgestellt. App und Reservemethode registriert, Test ok.', 'New private smartphone, Authenticator not transferred, old device reset according to user. Callback to number on file 10:06, confirmation by manager Mr Reiter 10:09. Log shows nothing unusual. Old method deleted, sessions revoked, access pass issued for 60 min. App and backup method registered, test ok.'],
    reply: ['Guten Tag Frau Lindner, Ihre neue App ist eingerichtet, die alte Verbindung gelöscht. Danke für Ihre Geduld bei der Prüfung, sie schützt Ihr Konto. Melden Sie sich beim nächsten Wechsel bitte, bevor Sie das alte Gerät abgeben. Viel Erfolg bei der Präsentation! Ihr Service Desk', 'Hello Ms Lindner, your new app is set up and the old connection has been deleted. Thank you for your patience during the check; it protects your account. Next time, please contact us before you hand over the old device. Good luck with your presentation! Your service desk'],
    verify: ['Frau Lindner meldet sich neu an und bestätigt mit dem neuen Handy. In Entra stehen nur noch die neuen Methoden.', 'Ms Lindner signs in again and confirms with the new phone. Entra lists only the new methods.'],
    terms: ['mfa', 'identity-verification', 'microsoft-entra-id', 'social-engineering', 'authentication', 'security-incident'],
  },
  {
    id: 'outlook-no-connection', title: ['Outlook ohne Verbindung', 'Outlook without a connection'], area: 'm365', level: 'beginner',
    problem: ['Ticket: „Seit heute Morgen steht in Outlook unten rechts ‚Offline arbeiten‘. Neue Mails kommen nicht an, und meine Antworten bleiben im Postausgang liegen. Internetseiten kann ich normal öffnen. Viele Grüße, Jana Hoffmann, Marketing“', 'Ticket: "Since this morning Outlook has shown \'Working offline\' at the bottom right. New emails do not arrive, and my replies stay in the outbox. I can open websites as usual. Kind regards, Jana Hoffmann, marketing"'],
    known: [
      ['Der Microsoft-365-Dienststatus meldet keine Störung.', 'Microsoft 365 service health shows no incident.'],
      ['Es gibt keine ähnlichen Tickets.', 'There are no similar tickets.'],
      ['Frau Hoffmann nutzt das klassische Outlook auf ihrem Laptop im Büro.', 'Ms Hoffmann uses classic Outlook on her laptop in the office.'],
    ],
    ask: [
      ['Können Sie Ihr Postfach im Browser öffnen?', 'Can you open your mailbox in the browser?'],
      ['Haben Sie kürzlich Ihr Kennwort geändert?', 'Have you changed your password recently?'],
      ['Liegen im Postausgang Nachrichten, die noch wichtig sind?', 'Are there messages in the outbox that you still need?'],
    ],
    tools: [
      ['Outlook im Web: trennt Kontoproblem und Programmproblem', 'Outlook on the web: separates an account problem from a program problem'],
      ['Statusleiste in Outlook: zeigt den Verbindungszustand', 'Outlook status bar: shows the connection state'],
      ['Dienststatus im Microsoft 365 Admin Center: zeigt bekannte Störungen', 'Service health in the Microsoft 365 Admin Center: shows known incidents'],
    ],
    causes: [
      ['„Offline arbeiten“ versehentlich eingeschaltet', '"Work Offline" switched on by accident'],
      ['Anmeldung abgelaufen, Outlook wartet auf eine neue', 'Sign-in expired, Outlook is waiting for a new one'],
      ['Outlook-Profil beschädigt oder Add-In fehlerhaft', 'Damaged Outlook profile or faulty add-in'],
      ['Netzwerk, VPN oder Dienst gestört', 'Problem with network, VPN or service'],
    ],
    decisions: [
      {
        question: ['Was prüfen Sie zuerst?', 'What do you check first?'],
        options: [
          { text: ['Postfach im Browser öffnen und die Schaltfläche „Offline arbeiten“ ansehen.', 'Open the mailbox in the browser and look at the "Work Offline" button.'], feedback: ['Zwei schnelle Tests ohne Risiko. Danach wissen Sie, ob Konto und Dienst gesund sind und ob vielleicht ein Klick genügt.', 'Two quick tests without risk. Afterwards you know whether account and service are healthy and whether one click may be enough.'] },
          { text: ['Gleich ein neues Outlook-Profil anlegen.', 'Create a new Outlook profile straight away.'], feedback: ['Das hilft bei beschädigten Profilen, kostet aber Zeit. Ansichten und Signaturen müssen oft neu eingerichtet werden. Es gehört ans Ende der Prüfung.', 'This helps with damaged profiles but takes time. Views and signatures often have to be set up again. It belongs at the end of your checks.'] },
          { text: ['Das Kennwort zurücksetzen.', 'Reset the password.'], feedback: ['Dafür gibt es keinen Hinweis. Sie erzeugen eher neue Fehler, weil andere Geräte dann das alte Kennwort verwenden.', 'Nothing points to this. You are more likely to cause new errors because other devices will then use the old password.'] },
        ],
      },
      {
        question: ['„Offline arbeiten“ ist jetzt aus, der Browser funktioniert. Outlook zeigt nun „Kennwort erforderlich“. Und jetzt?', '"Work Offline" is now off and the browser works. Outlook now shows "Need Password". What next?'],
        options: [
          { text: ['Frau Hoffmann klickt auf die Meldung und meldet sich selbst neu an.', 'Ms Hoffmann clicks the message and signs in again herself.'], feedback: ['Outlook braucht nur eine frische Anmeldung. Kennwort und zweiter Faktor bleiben bei der Benutzerin, auch während der Fernwartung.', 'Outlook only needs a fresh sign-in. Password and second factor stay with the user, even during a remote session.'] },
          { text: ['Sich das Kennwort nennen lassen und es per Fernwartung eingeben.', 'Ask for the password and enter it during the remote session.'], feedback: ['Gut gemeint, aber nie erlaubt. Schauen Sie beim Tippen weg oder unterbrechen Sie die Ansicht.', 'Well meant but never allowed. Look away while the user types, or pause the screen view.'] },
          { text: ['Auf Outlook im Web verweisen und das Ticket schließen.', 'Point to Outlook on the web and close the ticket.'], feedback: ['Als Workaround ist das gut, damit sie weiterarbeiten kann. Gelöst ist die Störung damit nicht.', 'As a workaround this is good, because she can keep working. But the incident is not solved.'] },
        ],
      },
    ],
    steps: [
      { action: ['Dienststatus und andere Tickets ansehen.', 'Look at service health and other tickets.'], why: ['Bei einer großen Störung sparen Sie sich die Einzelsuche.', 'With a large outage there is no need to search on one PC.'] },
      { action: ['Postfach im Browser testen.', 'Test the mailbox in the browser.'], why: ['Damit grenzen Sie den Fehler auf das Programm ein.', 'This narrows the fault down to the program.'] },
      { action: ['Unter „Senden/Empfangen“ das Offline-Arbeiten ausschalten.', 'Switch off Work Offline under "Send/Receive".'], why: ['Häufigste Ursache, in Sekunden behoben.', 'Most common cause, fixed in seconds.'] },
      { action: ['Neu anmelden lassen und Outlook neu starten.', 'Have the user sign in again and restart Outlook.'], why: ['Abgelaufene Anmeldungen werden dabei erneuert.', 'Expired sign-ins are renewed this way.'] },
      { action: ['Falls nötig: mit outlook.exe /safe ohne Add-Ins starten.', 'If necessary: start without add-ins using outlook.exe /safe.'], why: ['So erkennen Sie ein fehlerhaftes Add-In.', 'This reveals a faulty add-in.'] },
      { action: ['Erst zuletzt ein neues Profil anlegen, Postausgang vorher sichern.', 'Create a new profile only as a last step; save the outbox first.'], why: ['Nicht gesendete Mails liegen nur lokal.', 'Unsent emails exist only locally.'] },
    ],
    alternative: ['Bis zur Lösung kann Frau Hoffmann im Browser oder am Diensthandy weiterarbeiten.', 'Until it is solved, Ms Hoffmann can keep working in the browser or on her work phone.'],
    permissions: ['Alle Schritte gehören zum First Level. Für die Fernwartung brauchen Sie jedes Mal die Zustimmung der Benutzerin.', 'All steps are first-level tasks. You need the user’s consent for every remote session.'],
    escalate: [
      ['Mehrere Benutzer betroffen: als größere Störung an das Exchange-Team melden.', 'Several users affected: report to the Exchange team as a larger incident.'],
      ['Auch der Browser zeigt einen Fehler: Konto und Lizenz durch den Second Level prüfen lassen.', 'The browser shows an error too: have second level check account and licence.'],
    ],
    workNote: ['Klassisches Outlook zeigte „Offline arbeiten“. Dienststatus ohne Störung, Outlook im Web ok. Offline-Modus ausgeschaltet, danach „Kennwort erforderlich“. Benutzerin hat sich selbst neu angemeldet, Outlook neu gestartet. 3 Mails aus Postausgang gesendet, Testmail in beide Richtungen ok.', 'Classic Outlook showed "Working offline". Service health without incidents, Outlook on the web ok. Offline mode switched off, then "Need Password". User signed in again herself, Outlook restarted. 3 emails sent from outbox, test email in both directions ok.'],
    reply: ['Guten Tag Frau Hoffmann, Outlook ist wieder verbunden, und Ihre drei wartenden Nachrichten sind verschickt. Der Offline-Modus war eingeschaltet, das passiert leicht durch einen Klick im Menü „Senden/Empfangen“. Falls es noch einmal vorkommt, antworten Sie einfach auf diese Nachricht. Freundliche Grüße, Ihr Service Desk', 'Hello Ms Hoffmann, Outlook is connected again, and your three waiting messages have been sent. Offline mode was switched on; this easily happens with one click in the "Send/Receive" menu. If it happens again, simply reply to this message. Kind regards, your service desk'],
    verify: ['Die Statusleiste zeigt „Verbunden“, der Postausgang ist leer, und eine Testmail kommt in beide Richtungen an.', 'The status bar shows "Connected", the outbox is empty, and a test email arrives in both directions.'],
    terms: ['outlook', 'exchange-online', 'service-health', 'troubleshooting', 'workaround', 'authentication'],
  },
  {
    id: 'shared-mailbox-access', title: ['Zugriff auf ein Funktionspostfach', 'Access to a shared mailbox'], area: 'm365', level: 'beginner',
    problem: ['Anfrage im Portal: „Ich vertrete ab Montag vier Wochen lang Frau Seidl. Bitte geben Sie mir Zugriff auf rechnung@firma.example, am besten gleich so, dass ich auch antworten kann. Meine Chefin weiß Bescheid. Karim Haddad, Vertriebsinnendienst“', 'Portal request: "From Monday I am covering for Ms Seidl for four weeks. Please give me access to rechnung@firma.example, ideally so that I can reply as well. My boss knows about it. Karim Haddad, sales support"'],
    known: [
      ['Verantwortlich für das Postfach ist Frau Brandl, Leiterin der Buchhaltung.', 'The person responsible for the mailbox is Ms Brandl, head of accounting.'],
      ['Eine Genehmigung liegt nicht bei.', 'No approval is attached.'],
      ['Herr Haddad arbeitet in einer anderen Abteilung.', 'Mr Haddad works in a different department.'],
    ],
    ask: [
      ['Ab wann und bis wann brauchen Sie den Zugriff?', 'From when until when do you need access?'],
      ['Möchten Sie nur lesen oder auch im Namen des Postfachs antworten?', 'Do you only want to read or also reply on behalf of the mailbox?'],
      ['Hat Frau Brandl der Vertretung schon zugestimmt?', 'Has Ms Brandl already agreed to the cover arrangement?'],
    ],
    tools: [
      ['Exchange Admin Center: Rechte am Postfach ansehen und vergeben', 'Exchange Admin Center: view and assign mailbox permissions'],
      ['Ticketsystem: Genehmigung einholen und Enddatum festhalten', 'Ticket system: obtain approval and record the end date'],
    ],
    causes: [
      ['Neue Aufgabe durch eine Vertretung', 'New task because of cover'],
      ['Zugriff wurde bei der Planung vergessen', 'Access was forgotten during planning'],
      ['Anfrage geht über den tatsächlichen Bedarf hinaus', 'The request goes beyond what is really needed'],
    ],
    decisions: [
      {
        question: ['„Meine Chefin weiß Bescheid.“ Reicht das?', '"My boss knows about it." Is that enough?'],
        options: [
          { text: ['Nein, Frau Brandl um eine schriftliche Genehmigung im Ticket bitten.', 'No, ask Ms Brandl for written approval in the ticket.'], feedback: ['Über den Zugriff entscheidet, wer für die Daten verantwortlich ist. Die Antwort im Ticket bleibt auch bei einer späteren Prüfung nachvollziehbar.', 'The person responsible for the data decides on access. The answer in the ticket remains traceable in a later audit.'] },
          { text: ['Die Vorgesetzte von Herrn Haddad fragen.', 'Ask Mr Haddad’s manager.'], feedback: ['Sie kann die Vertretung bestätigen, aber nicht über Daten der Buchhaltung entscheiden. Manche Firmen verlangen beide Zustimmungen.', 'She can confirm the cover arrangement but cannot decide on accounting data. Some companies require both approvals.'] },
          { text: ['Vorab schon Lesezugriff geben, weil Montag bald ist.', 'Give read access in advance because Monday is close.'], feedback: ['Auch Lesen ist Zugriff auf vertrauliche Rechnungen. Rufen Sie Frau Brandl lieber an, wenn es eilt.', 'Reading is also access to confidential invoices. If it is urgent, call Ms Brandl instead.'] },
        ],
      },
      {
        question: ['Frau Brandl genehmigt Lesen und Antworten für vier Wochen. Wie setzen Sie das um?', 'Ms Brandl approves reading and replying for four weeks. How do you implement it?'],
        options: [
          { text: ['Vollzugriff und „Senden als“ vergeben, Enddatum im Ticket festhalten.', 'Assign Full Access and Send As, record the end date in the ticket.'], feedback: ['Das eine Recht öffnet das Postfach, das andere erlaubt Antworten unter der gemeinsamen Adresse. Das Enddatum verhindert, dass der Zugriff für immer bleibt.', 'One permission opens the mailbox, the other allows replies from the common address. The end date prevents access from staying forever.'] },
          { text: ['Nur Vollzugriff vergeben.', 'Assign Full Access only.'], feedback: ['Lesen klappt dann, aber beim Antworten kommt eine Fehlermeldung. Das zweite Recht wird oft vergessen.', 'Reading then works, but replying produces an error. The second permission is often forgotten.'] },
          { text: ['Ein Kennwort für das Postfach setzen und weitergeben.', 'Set a password for the mailbox and pass it on.'], feedback: ['Freigegebene Postfächer sind nicht für die direkte Anmeldung gedacht. Außerdem sieht später niemand, wer was gelesen hat.', 'Shared mailboxes are not meant for direct sign-in. Also, nobody can later see who read what.'] },
          { text: ['Alle Mails automatisch an Herrn Haddad weiterleiten.', 'Forward all emails to Mr Haddad automatically.'], feedback: ['So entstehen Kopien außerhalb des Teams, und er antwortet von seiner eigenen Adresse.', 'This creates copies outside the team, and he replies from his own address.'] },
        ],
      },
    ],
    steps: [
      { action: ['Postfach und verantwortliche Person ermitteln.', 'Identify the mailbox and the person responsible.'], why: ['Nur sie kann genehmigen.', 'Only this person can approve.'] },
      { action: ['Genehmigung mit Zeitraum und Umfang einholen.', 'Obtain approval including period and scope.'], why: ['Sie vergeben nur, was wirklich nötig ist.', 'You grant only what is really needed.'] },
      { action: ['Beide Rechte im Exchange Admin Center vergeben.', 'Assign both permissions in the Exchange Admin Center.'], why: ['Zum Lesen und Antworten braucht man beide.', 'Reading and replying needs both.'] },
      { action: ['Outlook neu starten lassen.', 'Have Outlook restarted.'], why: ['Das Postfach erscheint dann meist von selbst, manchmal verzögert.', 'The mailbox then usually appears by itself, sometimes with a delay.'] },
      { action: ['Gemeinsam eine Testmail unter der Adresse senden.', 'Send a test email from the address together.'], why: ['Erst das beweist, dass „Senden als“ wirkt.', 'Only this proves that Send As works.'] },
      { action: ['Erinnerung zum Entfernen der Rechte anlegen.', 'Create a reminder to remove the permissions.'], why: ['Vergessene Rechte sammeln sich sonst an.', 'Otherwise forgotten permissions pile up.'] },
    ],
    alternative: ['Steuert die Firma den Zugriff über eine Gruppe, genügt die befristete Mitgliedschaft. Das Postfach muss man dann in Outlook eventuell selbst hinzufügen.', 'If the company controls access through a group, temporary membership is enough. The mailbox may then have to be added manually in Outlook.'],
    permissions: ['Rechte an Postfächern vergibt der Service Desk nur mit schriftlicher Genehmigung der verantwortlichen Person.', 'The service desk assigns mailbox permissions only with written approval from the person responsible.'],
    escalate: [
      ['Niemand ist als verantwortlich eingetragen: Teamleitung klären lassen, nicht selbst entscheiden.', 'Nobody is registered as responsible: let the team lead clarify, do not decide yourself.'],
      ['Gewünscht ist das persönliche Postfach eines Kollegen: Personalabteilung und Datenschutz einbeziehen.', 'The request is for a colleague’s personal mailbox: involve HR and data protection.'],
    ],
    workNote: ['K. Haddad vertritt Fr. Seidl, 4 Wochen. Schriftliche Genehmigung von Fr. Brandl (Postfachverantwortliche) liegt im Ticket, Umfang: lesen und antworten. Vollzugriff und „Senden als“ auf rechnung@ gesetzt. Testmail ok. Aufgabe zum Entfernen der Rechte zum Enddatum angelegt.', 'K. Haddad covering for Ms Seidl, 4 weeks. Written approval from Ms Brandl (mailbox owner) is in the ticket, scope: read and reply. Full Access and Send As set on rechnung@. Test email ok. Task created to remove permissions on the end date.'],
    reply: ['Guten Tag Herr Haddad, Frau Brandl hat zugestimmt, und Ihr Zugriff auf rechnung@firma.example ist eingerichtet. Bitte starten Sie Outlook neu und wählen Sie beim Antworten im Feld „Von“ die Rechnungsadresse. Der Zugriff endet nach vier Wochen. Freundliche Grüße, Ihr Service Desk', 'Hello Mr Haddad, Ms Brandl has agreed, and your access to rechnung@firma.example has been set up. Please restart Outlook and choose the invoice address in the "From" field when replying. Access ends after four weeks. Kind regards, your service desk'],
    verify: ['Herr Haddad sieht das Postfach in Outlook, und seine Testmail kommt mit der Adresse rechnung@firma.example an.', 'Mr Haddad sees the mailbox in Outlook, and his test email arrives with the address rechnung@firma.example.'],
    terms: ['shared-mailbox', 'exchange-online', 'service-request', 'least-privilege', 'authorisation', 'outlook'],
  },
  {
    id: 'teams-no-audio', title: ['Kein Ton im Teams-Meeting', 'No audio in a Teams meeting'], area: 'm365', level: 'beginner',
    problem: ['Anruf: „In Teams hört mich niemand, ich höre die anderen aber gut. Das Headset ist ganz neu. In fünf Minuten beginnt mein Termin mit einem Kunden, bitte helfen Sie mir! Petrovic, Beratung.“', 'Phone call: "Nobody can hear me in Teams, but I can hear the others well. The headset is brand new. My meeting with a customer starts in five minutes, please help me! Petrovic, consulting."'],
    known: [
      ['USB-Headset, angeschlossen an der Dockingstation.', 'USB headset, connected to the docking station.'],
      ['Windows 11, Teams als Desktop-App.', 'Windows 11, Teams desktop app.'],
      ['Keine Teams-Störung, keine weiteren Meldungen.', 'No Teams outage, no other reports.'],
    ],
    ask: [
      ['Ist das Mikrofonsymbol in Teams durchgestrichen?', 'Is the microphone icon in Teams crossed out?'],
      ['Hat Ihr Headset eine Stummtaste oder einen klappbaren Mikrofonarm?', 'Does your headset have a mute button or a folding microphone arm?'],
      ['Welches Mikrofon ist in den Teams-Einstellungen ausgewählt?', 'Which microphone is selected in the Teams settings?'],
    ],
    tools: [
      ['Teams-Einstellungen „Geräte“: Mikrofon wählen und Testanruf starten', 'Teams settings "Devices": choose the microphone and make a test call'],
      ['Windows-Einstellungen „Sound“: zeigt, ob das Mikrofon Ton empfängt', 'Windows settings "Sound": shows whether the microphone receives sound'],
    ],
    causes: [
      ['Stumm geschaltet, in Teams oder am Headset', 'Muted, in Teams or on the headset'],
      ['Teams nutzt ein anderes Mikrofon', 'Teams is using a different microphone'],
      ['Headset wird an der Dockingstation nicht richtig erkannt', 'Headset is not recognised properly at the docking station'],
      ['Windows erlaubt Apps keinen Mikrofonzugriff', 'Windows does not allow apps to use the microphone'],
    ],
    decisions: [
      {
        question: ['Fünf Minuten bis zum Kundentermin. Womit beginnen Sie?', 'Five minutes until the customer meeting. Where do you start?'],
        options: [
          { text: ['Stummschaltung und ausgewähltes Mikrofon in Teams prüfen.', 'Check mute and the selected microphone in Teams.'], feedback: ['Diese beiden Ursachen sind am häufigsten und in einer Minute geprüft. Dafür muss nichts neu starten.', 'These two causes are the most common and take one minute to check. Nothing has to restart.'] },
          { text: ['Den Audiotreiber aktualisieren und den Laptop neu starten.', 'Update the audio driver and restart the laptop.'], feedback: ['Vielleicht später nötig, aber jetzt zu riskant: Startet Windows mit Updates, ist der Termin verpasst.', 'It may be needed later but is too risky now: if Windows restarts with updates, the meeting is missed.'] },
          { text: ['Vorschlagen, dass Frau Petrovic per Telefon teilnimmt.', 'Suggest that Ms Petrovic joins by phone.'], feedback: ['Ein guter Plan B, wenn die schnelle Prüfung nicht hilft und die Einladung eine Einwahlnummer enthält. Die Ursache suchen Sie dann nach dem Termin.', 'A good plan B if the quick check does not help and the invitation includes a dial-in number. You then look for the cause after the meeting.'] },
        ],
      },
      {
        question: ['Teams zeigt nur das Laptop-Mikrofon, das Headset fehlt in der Liste. Was nun?', 'Teams shows only the laptop microphone; the headset is missing from the list. What now?'],
        options: [
          { text: ['Das Headset direkt am Laptop anstecken und erneut auswählen.', 'Plug the headset directly into the laptop and select it again.'], feedback: ['Damit umgehen Sie die Dockingstation. Funktioniert es, ist die Ursache eingegrenzt und der Termin gerettet.', 'This bypasses the docking station. If it works, you have narrowed down the cause and saved the meeting.'] },
          { text: ['Für den Termin das eingebaute Mikrofon verwenden.', 'Use the built-in microphone for the meeting.'], feedback: ['Ebenfalls in Ordnung, wenn sie allein im Raum sitzt. Im Großraumbüro hören Kunden dann aber auch vertrauliche Gespräche mit.', 'Also fine if she is alone in the room. In an open-plan office, however, customers may overhear confidential conversations.'] },
          { text: ['Sofort die Firmware der Dockingstation aktualisieren.', 'Update the docking station firmware immediately.'], feedback: ['Die Idee ist richtig, der Zeitpunkt falsch. Währenddessen fallen Bildschirm und Netzwerk aus.', 'The idea is right, the timing is wrong. Screen and network drop out during the update.'] },
        ],
      },
    ],
    steps: [
      { action: ['Klären, ob das Problem nur in Teams auftritt.', 'Clarify whether the problem occurs only in Teams.'], why: ['Sonst suchen Sie besser gleich in Windows.', 'If not, start looking in Windows.'] },
      { action: ['Stummschaltung in Teams und am Headset prüfen.', 'Check mute in Teams and on the headset.'], why: ['Beide Schalter arbeiten oft unabhängig voneinander.', 'The two switches often work independently.'] },
      { action: ['Headset direkt anstecken und in Teams auswählen.', 'Connect the headset directly and select it in Teams.'], why: ['So schließen Sie die Dockingstation aus.', 'This rules out the docking station.'] },
      { action: ['In Windows den Mikrofonzugriff für Desktop-Apps prüfen.', 'In Windows, check microphone access for desktop apps.'], why: ['Eine Datenschutzeinstellung kann das Mikrofon sperren.', 'A privacy setting can block the microphone.'] },
      { action: ['Testanruf in Teams machen.', 'Make a test call in Teams.'], why: ['Frau Petrovic hört sich selbst, bevor der Kunde sie hört.', 'Ms Petrovic hears herself before the customer does.'] },
      { action: ['Nach dem Termin die Dockingstation prüfen.', 'Check the docking station after the meeting.'], why: ['Der Anschluss soll dauerhaft funktionieren.', 'The connection should work permanently.'] },
    ],
    alternative: ['Frau Petrovic kann auch mit der Teams-App auf dem Diensthandy teilnehmen.', 'Ms Petrovic can also join with the Teams app on her work phone.'],
    permissions: ['Einstellungen ändern Sie gemeinsam mit der Benutzerin. Treiber und Firmware kommen nur aus der Softwareverteilung oder vom Hersteller.', 'You change settings together with the user. Drivers and firmware come only from software deployment or the manufacturer.'],
    escalate: [
      ['Mehrere Personen mit derselben Dockingstation betroffen: Workplace-Team.', 'Several people with the same docking station affected: workplace team.'],
      ['Headset wird an keinem Gerät erkannt: Austausch über die Garantie.', 'Headset is not recognised on any device: replacement under warranty.'],
    ],
    workNote: ['Benutzerin im Teams-Meeting nicht hörbar. Nicht stumm geschaltet. USB-Headset an Dockingstation wird nicht erkannt, direkt am Laptop ok. In Teams ausgewählt, Testanruf ok, Kundentermin pünktlich begonnen. Offen: Firmware der Dockingstation, Termin 14:00 vereinbart.', 'User cannot be heard in Teams meeting. Not muted. USB headset not recognised at docking station, ok when connected directly to laptop. Selected in Teams, test call ok, customer meeting started on time. Open: docking station firmware, appointment agreed for 14:00.'],
    reply: ['Guten Tag Frau Petrovic, schön, dass der Termin geklappt hat. Lassen Sie das Headset bitte vorerst direkt am Laptop angesteckt. Um 14 Uhr aktualisieren wir wie besprochen Ihre Dockingstation, das dauert etwa 20 Minuten. Freundliche Grüße, Ihr Service Desk', 'Hello Ms Petrovic, I am glad your meeting went well. For now, please leave the headset plugged directly into the laptop. As discussed, we will update your docking station at 2 p.m.; it takes about 20 minutes. Kind regards, your service desk'],
    verify: ['Der Testanruf gibt ihre Stimme klar wieder, nach dem Update auch mit dem Headset an der Dockingstation.', 'The test call plays back her voice clearly, after the update also with the headset at the docking station.'],
    terms: ['microsoft-teams', 'docking-station', 'peripherals', 'firmware', 'device-driver', 'workaround'],
  },
  {
    id: 'vpn-not-connecting', title: ['VPN verbindet nicht', 'VPN does not connect'], area: 'network', level: 'beginner',
    problem: ['Anruf: „Bauer, Außendienst. Ich sitze im Hotel, und das VPN bricht jedes Mal ab: ‚Der Server antwortet nicht.‘ Gestern zu Hause ging es noch. Ich brauche heute dringend die Angebote vom Laufwerk.“', 'Phone call: "Bauer, field sales. I am in a hotel, and the VPN fails every time: \'The server is not responding.\' At home it still worked yesterday. I urgently need the quotes from the network drive today."'],
    known: [
      ['Das VPN läuft, über 60 Kollegen sind verbunden.', 'The VPN is running; more than 60 colleagues are connected.'],
      ['Das Konto ist aktiv, das Kennwort gültig.', 'The account is active and the password valid.'],
      ['Im VPN-Protokoll steht heute kein Anmeldeversuch von Herrn Bauer.', 'The VPN log shows no sign-in attempt by Mr Bauer today.'],
    ],
    ask: [
      ['Öffnet sich im Browser eine normale Internetseite oder die Anmeldeseite des Hotels?', 'Does the browser open a normal website or the hotel’s sign-in page?'],
      ['Kommt die Meldung vor oder nach der Eingabe Ihrer Anmeldedaten?', 'Does the message appear before or after you enter your sign-in details?'],
      ['Haben Sie ein Diensthandy mit Datenvolumen dabei?', 'Do you have a work phone with mobile data with you?'],
    ],
    tools: [
      ['VPN-Protokoll oder Monitoring: zeigt, ob die Anfrage überhaupt ankommt', 'VPN log or monitoring: shows whether the request arrives at all'],
      ['Hotspot des Diensthandys: Test über ein anderes Netz', 'Hotspot of the work phone: test through a different network'],
    ],
    causes: [
      ['Anmeldung im Hotel-WLAN nicht abgeschlossen', 'Sign-in to the hotel Wi-Fi not completed'],
      ['Hotelnetz blockiert VPN-Verbindungen', 'Hotel network blocks VPN connections'],
      ['VPN-Client oder Zertifikat veraltet', 'VPN client or certificate out of date'],
      ['Störung am VPN-Server', 'Fault on the VPN server'],
    ],
    decisions: [
      {
        question: ['Was testen Sie zuerst?', 'What do you test first?'],
        options: [
          { text: ['Internetzugang im Browser prüfen, dann über den Handy-Hotspot verbinden.', 'Check internet access in the browser, then connect through the phone hotspot.'], feedback: ['Die Anfrage kommt bei uns nicht an, also liegt der Fehler wahrscheinlich im Netz dazwischen. Der Wechsel des Netzes zeigt das in zwei Minuten.', 'The request does not reach us, so the fault is probably in the network in between. Changing networks shows this in two minutes.'] },
          { text: ['Das Kennwort zurücksetzen.', 'Reset the password.'], feedback: ['So weit kommt die Verbindung gar nicht. Zudem kennt der Laptop das neue Kennwort ohne Firmennetz eventuell nicht, dann wird es noch schwieriger.', 'The connection does not even get that far. Without the company network, the laptop may also not know the new password, which makes things harder.'] },
          { text: ['Den VPN-Client neu installieren.', 'Reinstall the VPN client.'], feedback: ['Gestern lief derselbe Client noch. Geht unterwegs etwas schief, hat Herr Bauer gar keinen Zugang mehr.', 'The same client worked yesterday. If something goes wrong on the road, Mr Bauer has no access at all.'] },
          { text: ['Die Windows-Firewall zum Test ausschalten.', 'Switch off Windows Firewall as a test.'], feedback: ['Ausgerechnet in einem fremden WLAN wäre der Laptop dann ungeschützt.', 'The laptop would be unprotected, and in an unknown Wi-Fi of all places.'] },
        ],
      },
      {
        question: ['Über den Hotspot klappt das VPN sofort. Wie arbeitet Herr Bauer heute weiter?', 'The VPN works immediately through the hotspot. How does Mr Bauer continue working today?'],
        options: [
          { text: ['Über den Hotspot des Diensthandys mit VPN.', 'Through the work phone hotspot with VPN.'], feedback: ['Sicher, sofort verfügbar und ohne Eingriff in ein fremdes Netz. Im Ausland klären Sie vorher die Roamingkosten.', 'Secure, available immediately and without touching someone else’s network. Abroad, clarify roaming costs first.'] },
          { text: ['Die Dateien im Browser über Microsoft 365 öffnen.', 'Open the files in the browser through Microsoft 365.'], feedback: ['Auch gut, wenn die Angebote in SharePoint oder OneDrive liegen. Hier liegen sie nur auf dem Laufwerk.', 'Also good if the quotes are in SharePoint or OneDrive. Here they are only on the network drive.'] },
          { text: ['Eine Kollegin schickt die Angebote an seine private Adresse.', 'A colleague sends the quotes to his private address.'], feedback: ['Kundendaten landen dann außerhalb der Firma. Das verstößt gegen fast jede Richtlinie.', 'Customer data then ends up outside the company. This breaks almost every policy.'] },
        ],
      },
    ],
    steps: [
      { action: ['Status des VPN und andere Meldungen prüfen.', 'Check VPN status and other reports.'], why: ['So schließen Sie eine allgemeine Störung aus.', 'This rules out a general outage.'] },
      { action: ['Den Zeitpunkt der Fehlermeldung klären.', 'Clarify when the error appears.'], why: ['Vor der Anmeldung liegt es am Weg, danach eher am Konto.', 'Before sign-in the path is the problem, afterwards more likely the account.'] },
      { action: ['Hotel-Anmeldung im Browser abschließen lassen.', 'Have the hotel sign-in completed in the browser.'], why: ['Vorher lässt das WLAN nichts anderes durch.', 'Until then the Wi-Fi lets nothing else through.'] },
      { action: ['Über den Hotspot testen.', 'Test through the hotspot.'], why: ['Der Vergleich trennt Netzfehler und Gerätefehler.', 'The comparison separates network faults from device faults.'] },
      { action: ['Laufwerk öffnen lassen und dokumentieren.', 'Have the network drive opened and document it.'], why: ['„Verbunden“ heißt noch nicht, dass die Arbeit möglich ist.', '"Connected" does not yet mean that work is possible.'] },
    ],
    alternative: ['Manche Hotels haben ein zweites Netz für Geschäftsgäste. Eine Frage an der Rezeption lohnt sich.', 'Some hotels have a second network for business guests. It is worth asking at reception.'],
    permissions: ['Fehlersuche und Beratung macht der First Level. Regeln am VPN-Server ändert nur das Netzwerkteam über einen Change.', 'First level handles troubleshooting and advice. Only the network team changes rules on the VPN server, through a change.'],
    escalate: [
      ['Mehrere Benutzer in verschiedenen Netzen betroffen: Netzwerkteam sofort anrufen.', 'Several users in different networks affected: call the network team immediately.'],
      ['Auch der Hotspot hilft nicht, oder der Client meldet ein ungültiges Zertifikat: Second Level.', 'The hotspot does not help either, or the client reports an invalid certificate: second level.'],
    ],
    workNote: ['VPN aus Hotel-WLAN nicht möglich, Meldung vor der Anmeldung, kein Eintrag im VPN-Protokoll. Keine allgemeine Störung. Hotel-Anmeldung abgeschlossen, Fehler bleibt. Über Hotspot des Diensthandys sofort verbunden, Laufwerk geöffnet. Ursache: Hotelnetz blockiert VPN. Keine Änderung am Laptop.', 'VPN not possible from hotel Wi-Fi, message before sign-in, no entry in VPN log. No general outage. Hotel sign-in completed, error remains. Connected immediately through work phone hotspot, network drive opened. Cause: hotel network blocks VPN. No change to laptop.'],
    reply: ['Guten Tag Herr Bauer, Ihr Laptop ist in Ordnung, das WLAN im Hotel lässt VPN-Verbindungen nicht zu. Nutzen Sie dort bitte weiter den Hotspot Ihres Diensthandys. Zu Hause und im Büro ändert sich nichts. Gute Reise und freundliche Grüße, Ihr Service Desk', 'Hello Mr Bauer, your laptop is fine; the hotel Wi-Fi does not allow VPN connections. Please keep using your work phone hotspot there. Nothing changes at home or in the office. Have a good trip. Kind regards, your service desk'],
    verify: ['Das VPN bleibt über den Hotspot stabil, und Herr Bauer öffnet ein Angebot vom Laufwerk.', 'The VPN stays stable through the hotspot, and Mr Bauer opens a quote from the network drive.'],
    terms: ['vpn', 'wlan', 'troubleshooting', 'firewall', 'mapped-drive', 'digital-certificate'],
  },
  {
    id: 'printer-offline', title: ['Drucker offline', 'Printer offline'], area: 'infrastructure', level: 'beginner',
    problem: ['Ticket: „Der Drucker im 2. Stock druckt nicht. Am PC steht ‚Offline‘, ich habe die Dokumente schon fünfmal geschickt. Bei Herrn Maurer geht es auch nicht. Wir brauchen die Arbeitsverträge bis Mittag. Sabine Krüger, Personalabteilung“', 'Ticket: "The printer on the 2nd floor is not printing. My PC says \'Offline\', and I have already sent the documents five times. It does not work for Mr Maurer either. We need the employment contracts by noon. Sabine Krüger, HR"'],
    known: [
      ['Zwei Personen sind betroffen, beide drucken über den Druckserver PRINT01.', 'Two people are affected; both print through the print server PRINT01.'],
      ['Die anderen Drucker auf PRINT01 arbeiten normal.', 'The other printers on PRINT01 work normally.'],
      ['Der Drucker antwortet nicht auf einen Ping.', 'The printer does not respond to a ping.'],
    ],
    ask: [
      ['Leuchtet das Display, und welche Meldung steht dort?', 'Is the display lit, and what message does it show?'],
      ['Wurde das Gerät oder ein Möbelstück daneben bewegt?', 'Has the device or any furniture next to it been moved?'],
      ['Werden alle fünf Aufträge noch gebraucht?', 'Are all five print jobs still needed?'],
    ],
    tools: [
      ['Ping: zeigt, ob der Drucker im Netzwerk antwortet', 'Ping: shows whether the printer responds on the network'],
      ['Druckverwaltung auf PRINT01: Warteschlange und Druckaufträge ansehen', 'Print management on PRINT01: view the queue and print jobs'],
    ],
    causes: [
      ['Gerät aus, im Fehlerzustand oder Netzwerkkabel lose', 'Device off, in an error state or network cable loose'],
      ['Netzwerkdose oder Switch-Port ohne Verbindung', 'Network socket or switch port without a connection'],
      ['Neue IP-Adresse, der Druckserver kennt nur die alte', 'New IP address, the print server only knows the old one'],
      ['Fehlerhafter Auftrag blockiert die Warteschlange', 'A faulty job is blocking the queue'],
    ],
    decisions: [
      {
        question: ['Wo beginnen Sie mit der Fehlersuche?', 'Where do you start troubleshooting?'],
        options: [
          { text: ['Direkt am Gerät: Strom, Display und Netzwerkkabel prüfen lassen.', 'At the device itself: have power, display and network cable checked.'], feedback: ['Zwei Betroffene, die übrigen Drucker laufen, kein Ping: Alles spricht für das Gerät oder seine Leitung. Frau Krüger kann das am Telefon mit Ihnen ansehen.', 'Two people affected, the other printers work, no ping: everything points to the device or its cable. Ms Krüger can check this with you on the phone.'] },
          { text: ['Den Druckdienst auf PRINT01 neu starten.', 'Restart the print service on PRINT01.'], feedback: ['Das unterbricht den Druck für das ganze Haus und bringt ein Gerät ohne Netzwerk nicht zurück.', 'This interrupts printing for the whole building and does not bring back a device without a network connection.'] },
          { text: ['Den Drucker am PC von Frau Krüger löschen und neu hinzufügen.', 'Remove the printer from Ms Krüger’s PC and add it again.'], feedback: ['Sinnvoll, wenn nur ein Rechner betroffen ist. Hier druckt auch Herr Maurer nicht, der PC ist also kaum die Ursache.', 'Useful if only one computer is affected. Here Mr Maurer cannot print either, so the PC is hardly the cause.'] },
        ],
      },
      {
        question: ['Das Kabel war lose, der Drucker ist wieder online. In der Warteschlange liegen fünfmal dieselben Verträge. Was tun Sie?', 'The cable was loose, and the printer is online again. The same contracts are in the queue five times. What do you do?'],
        options: [
          { text: ['Doppelte Aufträge nach Rücksprache löschen und drucken, während Frau Krüger am Gerät steht.', 'After checking with her, delete the duplicates and print while Ms Krüger is at the device.'], feedback: ['Arbeitsverträge sind vertraulich. So liegt nichts offen im Flur, und niemand druckt fünf Stapel.', 'Employment contracts are confidential. This way nothing lies around in the corridor, and nobody prints five stacks.'] },
          { text: ['Alles einfach durchlaufen lassen.', 'Simply let everything print.'], feedback: ['Dann liegen vier Stapel Personaldaten unbeaufsichtigt im Ausgabefach.', 'Then four stacks of personnel data lie unattended in the output tray.'] },
          { text: ['Die ganze Warteschlange leeren.', 'Clear the whole queue.'], feedback: ['Damit verschwinden auch Aufträge anderer Benutzer. Vertretbar nur, wenn die Warteschlange festhängt und alle Bescheid wissen.', 'This also removes other users’ jobs. Acceptable only if the queue is stuck and everyone has been told.'] },
        ],
      },
    ],
    steps: [
      { action: ['Umfang klären: ein PC, ein Drucker oder alle?', 'Clarify the scope: one PC, one printer or all of them?'], why: ['Das entscheidet, wo Sie suchen.', 'This decides where you look.'] },
      { action: ['Drucker anpingen.', 'Ping the printer.'], why: ['Ohne Antwort fehlt meist Strom oder Netzwerk.', 'No answer usually means no power or no network.'] },
      { action: ['Strom, Display und Kabel am Gerät prüfen lassen.', 'Have power, display and cable checked at the device.'], why: ['Einfache Ursachen zuerst, ohne Eingriff am Server.', 'Simple causes first, without touching the server.'] },
      { action: ['IP-Adresse am Display mit dem Anschluss auf PRINT01 vergleichen.', 'Compare the IP address on the display with the port on PRINT01.'], why: ['Eine abweichende Adresse erklärt „Offline“.', 'A different address explains "Offline".'] },
      { action: ['Doppelte Aufträge löschen, dann drucken.', 'Delete duplicate jobs, then print.'], why: ['Vertrauliche Seiten sollen nicht mehrfach herumliegen.', 'Confidential pages should not lie around several times.'] },
    ],
    alternative: ['Eilt es, richten Sie vorübergehend den Drucker im 1. Stock ein, am besten mit Ausgabe per PIN oder Karte.', 'If it is urgent, set up the printer on the 1st floor temporarily, ideally with release by PIN or card.'],
    permissions: ['Einzelne Aufträge löscht der Service Desk nach Rücksprache mit dem Benutzer. Einen Neustart des Druckdienstes am Server stimmen Sie mit dem Serverteam ab.', 'The service desk deletes individual jobs after checking with the user. Coordinate a restart of the print service on the server with the server team.'],
    escalate: [
      ['Kabel und Strom sind in Ordnung, aber kein Ping: Netzwerkteam (Switch-Port).', 'Cable and power are fine but there is no ping: network team (switch port).'],
      ['Hardwarefehler am Display: Servicepartner für das Gerät beauftragen.', 'Hardware error on the display: contact the service partner for the device.'],
    ],
    workNote: ['PR-2OG-01 offline, 2 Benutzer betroffen, übrige Drucker auf PRINT01 ok. Kein Ping. Netzwerkkabel nach Umstellen eines Schranks lose, durch Benutzerin wieder eingesteckt. Ping ok. 4 doppelte Aufträge nach Rücksprache gelöscht, Ausdruck im Beisein der Benutzerin. Hausdienst wegen Kabelführung informiert.', 'PR-2OG-01 offline, 2 users affected, other printers on PRINT01 ok. No ping. Network cable loose after a cabinet was moved, plugged back in by user. Ping ok. 4 duplicate jobs deleted after checking with user, printed while user was present. Facility team informed about cable routing.'],
    reply: ['Guten Tag Frau Krüger, danke für Ihre Hilfe am Gerät. Das Netzwerkkabel hatte sich gelöst, jetzt druckt alles wieder. Die vier doppelten Aufträge haben wir wie besprochen gelöscht. Falls „Offline“ noch einmal erscheint, genügt ein Anruf, bevor Sie erneut drucken. Freundliche Grüße, Ihr Service Desk', 'Hello Ms Krüger, thank you for your help at the device. The network cable had come loose; everything is printing again. As discussed, we have deleted the four duplicate jobs. If you see "Offline" again, just call us before you print again. Kind regards, your service desk'],
    verify: ['Frau Krüger und Herr Maurer drucken je eine Seite, und die Warteschlange ist danach leer.', 'Ms Krüger and Mr Maurer each print one page, and the queue is empty afterwards.'],
    terms: ['network-printer', 'print-server', 'print-spooler', 'icmp-ping', 'ip-address', 'troubleshooting'],
  },
  {
    id: 'network-drive-missing', title: ['Netzlaufwerk nicht erreichbar', 'Network drive unavailable'], area: 'windows', level: 'beginner',
    problem: ['Anruf: „Aydin, Projektbüro. Mein Laufwerk P: hat ein rotes Kreuz. Beim Öffnen steht dort, der Netzwerkpfad wurde nicht gefunden. Die Kollegen neben mir kommen ohne Probleme hin, und mein Internet geht auch.“', 'Phone call: "Aydin, project office. My P: drive has a red cross. When I open it, it says the network path was not found. The colleagues next to me can access it without any problems, and my internet works too."'],
    known: [
      ['P: verweist auf \\\\FS01\\Projekte, der Server läuft.', 'P: points to \\\\FS01\\Projekte; the server is running.'],
      ['Herr Aydin ist Mitglied der richtigen Gruppe.', 'Mr Aydin is a member of the right group.'],
      ['Er sitzt heute an einem anderen Platz und nutzt WLAN statt Kabel.', 'He is at a different desk today and uses Wi-Fi instead of a cable.'],
    ],
    ask: [
      ['Mit welchem WLAN sind Sie gerade verbunden?', 'Which Wi-Fi are you connected to right now?'],
      ['Funktionieren andere interne Seiten, zum Beispiel das Intranet?', 'Do other internal pages work, for example the intranet?'],
      ['Wie lautet die Fehlermeldung genau?', 'What exactly does the error message say?'],
    ],
    tools: [
      ['ipconfig: zeigt, aus welchem Netz die IP-Adresse stammt', 'ipconfig: shows which network the IP address comes from'],
      ['nslookup und ping: prüfen, ob FS01 gefunden wird und antwortet', 'nslookup and ping: check whether FS01 is found and responds'],
    ],
    causes: [
      ['Laptop hängt im Gäste-WLAN oder ist nicht im Firmennetz', 'Laptop is on the guest Wi-Fi or not on the company network'],
      ['Laufwerk wurde vor der Netzwerkverbindung geladen', 'Drive was loaded before the network connection was ready'],
      ['Berechtigung fehlt, dann aber mit „Zugriff verweigert“', 'Permission missing, but then with "Access denied"'],
      ['Dateiserver gestört', 'Fault on the file server'],
    ],
    decisions: [
      {
        question: ['Nur Herr Aydin ist betroffen. Was prüfen Sie zuerst?', 'Only Mr Aydin is affected. What do you check first?'],
        options: [
          { text: ['In welchem Netz der Laptop ist und ob FS01 von dort antwortet.', 'Which network the laptop is on and whether FS01 responds from there.'], feedback: ['„Pfad nicht gefunden“ heißt: Der Weg zum Server fehlt. Da die Kollegen arbeiten können, liegt es an seiner Verbindung und nicht am Server.', '"Path not found" means the way to the server is missing. As his colleagues can work, the problem is his connection and not the server.'] },
          { text: ['Seine Berechtigungen auf den Ordner neu setzen.', 'Set his folder permissions again.'], feedback: ['Bei fehlenden Rechten käme „Zugriff verweigert“. Außerdem ändert man Rechte nie auf Verdacht.', 'Missing permissions would show "Access denied". Besides, you never change permissions on a guess.'] },
          { text: ['Das Laufwerk trennen und neu verbinden.', 'Disconnect the drive and map it again.'], feedback: ['Ein sinnvoller späterer Schritt. Solange der Server nicht erreichbar ist, schlägt auch die neue Verbindung fehl.', 'A sensible later step. As long as the server cannot be reached, the new mapping will fail too.'] },
          { text: ['Den Dateiserver neu starten lassen.', 'Have the file server restarted.'], feedback: ['Damit würden alle anderen ihre offenen Dateien verlieren, obwohl der Server fehlerfrei läuft.', 'Everyone else could lose their open files, although the server is running without faults.'] },
        ],
      },
      {
        question: ['Der Laptop hat sich mit „Firma-Gast“ verbunden. Wie lösen Sie das?', 'The laptop has connected to "Firma-Gast", the guest Wi-Fi. How do you solve it?'],
        options: [
          { text: ['Mit dem Firmen-WLAN verbinden und die automatische Verbindung zum Gästenetz ausschalten.', 'Connect to the company Wi-Fi and switch off automatic connection to the guest network.'], feedback: ['Das behebt die Ursache, und morgen passiert es nicht wieder. Gästenetze sind absichtlich von internen Servern getrennt.', 'This fixes the cause, and it will not happen again tomorrow. Guest networks are separated from internal servers on purpose.'] },
          { text: ['Im Gäste-WLAN bleiben und das VPN starten.', 'Stay on the guest Wi-Fi and start the VPN.'], feedback: ['Als Übergang vertretbar, falls das Firmen-WLAN streikt. Im Büro ist es ein unnötiger Umweg.', 'Acceptable as a stopgap if the company Wi-Fi fails. In the office it is an unnecessary detour.'] },
          { text: ['Beim Netzwerkteam den Zugriff vom Gästenetz auf FS01 beantragen.', 'Ask the network team to allow access from the guest network to FS01.'], feedback: ['Dann könnte jeder Besucher den Dateiserver erreichen. Die Trennung ist eine Schutzmaßnahme.', 'Then every visitor could reach the file server. The separation is a security measure.'] },
        ],
      },
    ],
    steps: [
      { action: ['Umfang klären: nur er oder das ganze Team?', 'Clarify the scope: only him or the whole team?'], why: ['Arbeiten die Kollegen, läuft der Server.', 'If colleagues can work, the server is running.'] },
      { action: ['WLAN-Namen und IP-Adresse ansehen.', 'Look at the Wi-Fi name and IP address.'], why: ['Beides verrät das falsche Netz sofort.', 'Both reveal the wrong network immediately.'] },
      { action: ['Mit dem Firmen-WLAN verbinden.', 'Connect to the company Wi-Fi.'], why: ['Nur von dort führt der Weg zu FS01.', 'Only this network leads to FS01.'] },
      { action: ['Laufwerk P: erneut öffnen, bei Bedarf neu anmelden.', 'Open drive P: again, sign in again if necessary.'], why: ['Windows stellt die Verbindung oft erst beim Zugriff her.', 'Windows often only restores the connection on access.'] },
      { action: ['Automatisches Verbinden mit „Firma-Gast“ ausschalten.', 'Switch off automatic connection to "Firma-Gast".'], why: ['Sonst kommt der Anruf morgen wieder.', 'Otherwise the same call comes tomorrow.'] },
    ],
    alternative: ['Ein Netzwerkkabel oder die Dockingstation am neuen Platz löst das Problem ebenso schnell.', 'A network cable or the docking station at the new desk solves the problem just as quickly.'],
    permissions: ['WLAN-Einstellungen am Gerät passt der First Level mit dem Benutzer an. Neue Ordnerrechte bräuchten die Genehmigung der verantwortlichen Person.', 'First level adjusts Wi-Fi settings on the device together with the user. New folder permissions would need approval from the person responsible.'],
    escalate: [
      ['FS01 antwortet auch aus dem Firmennetz nicht: Serverteam, möglicherweise große Störung.', 'FS01 does not respond from the company network either: server team, possibly a major incident.'],
      ['Mehrere Laptops wechseln von selbst ins Gästenetz: Netzwerkteam.', 'Several laptops switch to the guest network by themselves: network team.'],
    ],
    workNote: ['P: (\\\\FS01\\Projekte) nicht erreichbar, nur ein Benutzer. Meldung „Netzwerkpfad nicht gefunden“. Laptop nach Platzwechsel im WLAN Firma-Gast. Mit Firmen-WLAN verbunden, FS01 antwortet, P: geöffnet und Testdatei gespeichert. Automatisches Verbinden mit Gästenetz deaktiviert. Keine Rechte geändert.', 'P: (\\\\FS01\\Projekte) unavailable, one user only. Message "network path not found". Laptop on Firma-Gast Wi-Fi after change of desk. Connected to company Wi-Fi, FS01 responds, P: opened and test file saved. Automatic connection to guest network disabled. No permissions changed.'],
    reply: ['Guten Tag Herr Aydin, Ihr Laptop war mit dem Gäste-WLAN verbunden. Dort funktioniert das Internet, unsere Laufwerke sind aber absichtlich nicht erreichbar. Er verbindet sich jetzt wieder automatisch mit dem Firmennetz. Freundliche Grüße, Ihr Service Desk', 'Hello Mr Aydin, your laptop was connected to the guest Wi-Fi. The internet works there, but our network drives are deliberately not available from it. It now connects to the company network automatically again. Kind regards, your service desk'],
    verify: ['Herr Aydin öffnet und speichert eine Datei auf P:, auch nach einem Neustart.', 'Mr Aydin opens and saves a file on P:, also after a restart.'],
    terms: ['mapped-drive', 'file-server', 'wlan', 'ip-address', 'ntfs-permissions', 'icmp-ping', 'dns'],
  },
  {
    id: 'slow-computer', title: ['Der Rechner ist sehr langsam', 'The computer is very slow'], area: 'windows', level: 'beginner',
    problem: ['Ticket: „Mein Laptop braucht morgens zehn Minuten, bis ich arbeiten kann, und Excel bleibt ständig hängen. Seit etwa zwei Wochen ist es richtig schlimm. Ich glaube, ich brauche einen neuen. Bernd Schuster, Controlling“', 'Ticket: "In the morning my laptop takes ten minutes until I can work, and Excel keeps freezing. It has been really bad for about two weeks. I think I need a new one. Bernd Schuster, controlling"'],
    known: [
      ['Laptop drei Jahre alt, 16 GB Arbeitsspeicher, SSD mit 256 GB.', 'Laptop three years old, 16 GB of memory, 256 GB SSD.'],
      ['Auf Laufwerk C: sind nur noch 4 GB frei.', 'Only 4 GB are free on drive C:.'],
      ['Der letzte Neustart war vor 26 Tagen, Updates warten.', 'The last restart was 26 days ago; updates are waiting.'],
    ],
    ask: [
      ['Ist alles langsam oder nur ein bestimmtes Programm?', 'Is everything slow or only one particular program?'],
      ['Was hat sich vor zwei Wochen geändert?', 'What changed two weeks ago?'],
      ['Starten Sie den Rechner neu, oder klappen Sie ihn abends nur zu?', 'Do you restart the computer, or do you just close the lid in the evening?'],
    ],
    tools: [
      ['Task-Manager: zeigt die Auslastung von Prozessor, Arbeitsspeicher und Datenträger', 'Task Manager: shows the load on processor, memory and disk'],
      ['Windows-Einstellungen „Speicher“: zeigt, was den Platz belegt', 'Windows settings "Storage": shows what is taking up space'],
    ],
    causes: [
      ['Datenträger fast voll', 'Disk almost full'],
      ['Lange kein Neustart, Updates unvollständig', 'No restart for a long time, updates incomplete'],
      ['Zu viele Programme starten automatisch', 'Too many programs start automatically'],
      ['Schadsoftware oder defekte Hardware', 'Malware or faulty hardware'],
    ],
    decisions: [
      {
        question: ['Herr Schuster wünscht sich ein neues Gerät. Was tun Sie zuerst?', 'Mr Schuster would like a new device. What do you do first?'],
        options: [
          { text: ['Auslastung, freien Speicherplatz und letzten Neustart prüfen.', 'Check load, free disk space and last restart.'], feedback: ['Erst messen, dann entscheiden. Hier fallen gleich zwei Ursachen auf, die sich ohne neue Hardware beheben lassen.', 'Measure first, then decide. Two causes stand out here that can be fixed without new hardware.'] },
          { text: ['Einen neuen Laptop bestellen.', 'Order a new laptop.'], feedback: ['Das kostet Geld und Tage. Wenn die Daten einfach mit umziehen, ist das neue Gerät bald ebenso voll.', 'This costs money and days. If the data simply moves along, the new device will soon be just as full.'] },
          { text: ['Unbekannte Prozesse im Task-Manager beenden.', 'End unknown processes in Task Manager.'], feedback: ['Dabei erwischen Sie leicht Systemdienste oder den Virenschutz. Verdächtige Namen erst nachschlagen oder melden.', 'You can easily hit system services or the antivirus. Look up or report suspicious names first.'] },
          { text: ['Den Virenschutz testweise ausschalten.', 'Switch off the antivirus as a test.'], feedback: ['Ein Gerät im Firmennetz bleibt immer geschützt. Belastet der Scan den Rechner, passt das Sicherheitsteam den Zeitplan an.', 'A device on the company network always stays protected. If scans slow it down, the security team adjusts the schedule.'] },
        ],
      },
      {
        question: ['Im Ordner „Downloads“ liegen 90 GB. Wie schaffen Sie Platz?', 'There are 90 GB in the "Downloads" folder. How do you free up space?'],
        options: [
          { text: ['Gemeinsam durchgehen: Wichtiges nach OneDrive oder SharePoint, der Rest wird gelöscht.', 'Go through it together: important files to OneDrive or SharePoint, the rest is deleted.'], feedback: ['Nur Herr Schuster weiß, was wichtig ist. Nebenbei landen Firmendaten dort, wo sie gesichert werden.', 'Only Mr Schuster knows what matters. Company data also ends up where it is protected.'] },
          { text: ['Den Ordner selbst leeren, es sind ja nur Downloads.', 'Empty the folder yourself; they are only downloads.'], feedback: ['Viele Menschen speichern dort ihre einzige Kopie. Ohne Zustimmung löschen Sie keine Benutzerdaten.', 'Many people keep their only copy there. You never delete user data without consent.'] },
          { text: ['Eine größere SSD einbauen lassen.', 'Have a larger SSD installed.'], feedback: ['Ein guter zweiter Schritt, wenn der Platz nach dem Aufräumen immer noch knapp ist.', 'A good second step if space is still short after cleaning up.'] },
        ],
      },
    ],
    steps: [
      { action: ['Im Task-Manager nach Auslastung sortieren.', 'Sort by load in Task Manager.'], why: ['Sie sehen, welcher Bereich wirklich bremst.', 'You see which area is really slowing things down.'] },
      { action: ['Speicherplatz mit dem Benutzer aufräumen.', 'Clean up disk space with the user.'], why: ['Windows braucht freien Platz für Updates und die Auslagerungsdatei.', 'Windows needs free space for updates and the paging file.'] },
      { action: ['Offene Dateien speichern lassen, dann neu starten.', 'Have open files saved, then restart.'], why: ['Updates werden fertig, Arbeitsspeicher wird frei.', 'Updates finish and memory is released.'] },
      { action: ['Unnötige Autostart-Programme deaktivieren.', 'Disable unnecessary startup programs.'], why: ['Die Anmeldung wird spürbar schneller.', 'Sign-in becomes noticeably faster.'] },
      { action: ['Virenschutzstatus und Ereignisanzeige ansehen.', 'Check antivirus status and Event Viewer.'], why: ['So übersehen Sie weder Schadsoftware noch Datenträgerfehler.', 'You then miss neither malware nor disk errors.'] },
      { action: ['Startzeit vorher und nachher notieren.', 'Note the start time before and after.'], why: ['Zahlen überzeugen mehr als ein Gefühl.', 'Numbers are more convincing than a feeling.'] },
    ],
    alternative: ['Bleibt das Gerät langsam, kann eine Neuinstallation schneller zum Ziel führen als stundenlange Suche. Vorher die Daten sichern.', 'If the device stays slow, a reinstallation may be quicker than hours of searching. Secure the data first.'],
    permissions: ['Prüfen und Aufräumen darf der First Level gemeinsam mit dem Benutzer. Neue Hardware genehmigt die Führungskraft oder das Asset Management.', 'First level may check and clean up together with the user. New hardware is approved by the manager or asset management.'],
    escalate: [
      ['Datenträgerfehler in der Ereignisanzeige: Daten sofort sichern, Gerät tauschen.', 'Disk errors in Event Viewer: secure data immediately, replace the device.'],
      ['Unbekannter Prozess mit hoher Last oder Virenmeldung: Sicherheitsteam.', 'Unknown process with high load or a virus alert: security team.'],
      ['Viele Rechner seit demselben Update langsam: Second Level.', 'Many computers slow since the same update: second level.'],
    ],
    workNote: ['Laptop langsam. C: 4 GB frei, Laufzeit 26 Tage, Updates ausstehend. Datenträger im Task-Manager bei 100 %. Mit Benutzer 72 GB aus Downloads nach SharePoint verschoben oder gelöscht (Zustimmung mündlich, Fernwartung). Neustart, Updates installiert. 2 Autostart-Programme aus. Virenschutz aktuell, keine Datenträgerfehler. Startzeit von 10 auf 1,5 Min. gesunken.', 'Laptop slow. C: 4 GB free, uptime 26 days, updates pending. Disk at 100% in Task Manager. 72 GB from Downloads moved to SharePoint or deleted with user (verbal consent, remote session). Restarted, updates installed. 2 startup programs disabled. Antivirus up to date, no disk errors. Start time down from 10 to 1.5 min.'],
    reply: ['Guten Tag Herr Schuster, Ihr Laptop startet jetzt in unter zwei Minuten. Der Datenträger war fast voll, und mehrere Updates warteten auf einen Neustart. Bitte starten Sie einmal pro Woche neu und legen Sie große Dateien in SharePoint ab. Wird es wieder langsam, melden Sie sich gern. Ihr Service Desk', 'Hello Mr Schuster, your laptop now starts in under two minutes. The disk was almost full, and several updates were waiting for a restart. Please restart once a week and store large files in SharePoint. If it gets slow again, please let us know. Your service desk'],
    verify: ['Nach zwei Arbeitstagen nachfragen: Start und Excel laufen flüssig, und C: hat noch genügend Platz.', 'Ask again after two working days: start-up and Excel run smoothly, and C: still has enough space.'],
    terms: ['task-manager', 'ssd', 'ram', 'windows-update', 'event-viewer', 'onedrive', 'antivirus'],
  },
  {
    id: 'missing-software-rights', title: ['Installation verlangt Administratorrechte', 'Installation asks for administrator rights'], area: 'tools', level: 'beginner',
    problem: ['Ticket: „Ich soll ab morgen technische Zeichnungen prüfen und habe mir dafür einen CAD-Betrachter heruntergeladen. Bei der Installation will Windows Name und Kennwort eines Administrators. Können Sie mir bitte kurz Adminrechte geben, nur für heute? Elif Özdemir, Technik“', 'Ticket: "From tomorrow I have to check technical drawings, so I downloaded a CAD viewer. During installation Windows wants an administrator’s name and password. Could you please give me admin rights, just for today? Elif Özdemir, engineering"'],
    known: [
      ['Frau Özdemir arbeitet mit einem normalen Benutzerkonto.', 'Ms Özdemir works with a standard user account.'],
      ['Ein geprüfter CAD-Betrachter steht im Softwarekatalog, zwei Lizenzen sind frei.', 'An approved CAD viewer is in the software catalogue; two licences are available.'],
      ['Die heruntergeladene Datei stammt von einem Downloadportal, nicht vom Hersteller.', 'The downloaded file comes from a download portal, not from the vendor.'],
    ],
    ask: [
      ['Welche Dateiformate müssen Sie öffnen?', 'Which file formats do you need to open?'],
      ['Möchten Sie Zeichnungen nur ansehen oder auch ändern?', 'Do you only want to view drawings or also change them?'],
      ['Haben Sie die Datei schon gestartet?', 'Have you already run the file?'],
    ],
    tools: [
      ['Softwarekatalog: zeigt freigegebene Programme und Genehmigungsweg', 'Software catalogue: shows approved programs and the approval process'],
      ['Softwareverteilung, zum Beispiel mit Intune: installiert ohne Adminrechte für die Benutzerin', 'Software deployment, for example with Intune: installs without admin rights for the user'],
    ],
    causes: [
      ['Standardbenutzer dürfen bewusst keine Programme für alle installieren', 'Standard users are deliberately not allowed to install programs for everyone'],
      ['Der Softwarekatalog ist nicht bekannt', 'The software catalogue is not known'],
      ['Eine neue Aufgabe ohne passende Ausstattung', 'A new task without the right equipment'],
    ],
    decisions: [
      {
        question: ['„Nur für heute.“ Wie reagieren Sie auf den Wunsch nach Adminrechten?', '"Just for today." How do you respond to the request for admin rights?'],
        options: [
          { text: ['Freundlich ablehnen und stattdessen das Programm aus dem Katalog anbieten.', 'Decline kindly and offer the program from the catalogue instead.'], feedback: ['Frau Özdemir braucht das Programm, nicht die Rechte. So bekommt sie es schnell, und ihr Konto bleibt geschützt.', 'Ms Özdemir needs the program, not the rights. This way she gets it quickly, and her account stays protected.'] },
          { text: ['Sie bis morgen in die lokale Administratorgruppe aufnehmen.', 'Add her to the local administrators group until tomorrow.'], feedback: ['Schadsoftware hätte dann dieselben Rechte wie sie. Erfahrungsgemäß werden solche Ausnahmen selten rechtzeitig entfernt.', 'Malware would then have the same rights as she does. In practice such exceptions are rarely removed in time.'] },
          { text: ['Per Fernwartung das eigene Adminkennwort eingeben und ihre Datei installieren.', 'Enter your own admin password remotely and install her file.'], feedback: ['Damit starten Sie eine Datei unbekannter Herkunft mit vollen Rechten. Quelle und Lizenz sind ungeprüft.', 'You would run a file of unknown origin with full rights. Neither source nor licence has been checked.'] },
        ],
      },
      {
        question: ['Herr Lechner, der Teamleiter von Frau Özdemir, genehmigt die Lizenz. Wie installieren Sie das Programm?', 'Mr Lechner, Ms Özdemir’s team lead, approves the licence. How do you install the program?'],
        options: [
          { text: ['Das geprüfte Paket über die Softwareverteilung zuweisen.', 'Assign the tested package through software deployment.'], feedback: ['Richtige Version, automatische Updates, Lizenz korrekt gezählt. Niemand braucht dafür Adminrechte am Gerät.', 'Right version, automatic updates, licence counted correctly. Nobody needs admin rights on the device.'] },
          { text: ['Das Programm vom Rechner einer Kollegin kopieren, samt Lizenzschlüssel.', 'Copy the program from a colleague’s computer, including the licence key.'], feedback: ['Das verletzt die Lizenzbedingungen und läuft oft trotzdem nicht. Bei einer Prüfung zahlt die Firma.', 'This breaches the licence terms and often does not even work. In an audit the company pays.'] },
          { text: ['Von Hand mit dem Installationsprogramm von der Herstellerseite installieren.', 'Install manually with the installer from the vendor’s website.'], feedback: ['Vertretbar, wenn es kein Paket gibt und die Software freigegeben ist. Version und Quelle gehören dann ins Ticket.', 'Acceptable if there is no package and the software is approved. Version and source then belong in the ticket.'] },
        ],
      },
    ],
    steps: [
      { action: ['Den tatsächlichen Bedarf klären.', 'Clarify the actual need.'], why: ['Vielleicht genügt ein vorhandenes Programm.', 'An existing program may be enough.'] },
      { action: ['Heruntergeladene Datei nicht starten, löschen lassen.', 'Do not run the downloaded file; have it deleted.'], why: ['Downloadportale liefern oft unerwünschte Zusätze.', 'Download portals often add unwanted extras.'] },
      { action: ['Programm im Katalog suchen und Genehmigung einholen.', 'Find the program in the catalogue and obtain approval.'], why: ['Kosten trägt die Abteilung, sie muss zustimmen.', 'The department pays, so it has to agree.'] },
      { action: ['Paket zuweisen und Installation prüfen.', 'Assign the package and check the installation.'], why: ['Manchmal kommt es erst nach der nächsten Synchronisierung an.', 'Sometimes it only arrives after the next synchronisation.'] },
      { action: ['Eine echte Zeichnung öffnen lassen.', 'Have a real drawing opened.'], why: ['Installiert heißt nicht automatisch einsatzbereit.', 'Installed does not automatically mean ready for use.'] },
    ],
    alternative: ['Viele Firmen haben ein Werkzeug, das einzelne Installationen zeitlich begrenzt und protokolliert freigibt. Dann ist auch dieser Weg sauber.', 'Many companies have a tool that approves individual installations for a limited time and logs them. That is then a proper way too.'],
    permissions: ['Katalogsoftware installiert der Service Desk nach Genehmigung durch die verantwortliche Person der Kostenstelle. Neue Software prüfen vorher IT-Sicherheit und Lizenzmanagement.', 'The service desk installs catalogue software after approval by the person responsible for the cost centre. New software is first checked by IT security and licence management.'],
    escalate: [
      ['Die Datei wurde bereits gestartet und etwas wirkt auffällig: Sicherheitsteam.', 'The file has already been run and something looks suspicious: security team.'],
      ['Benötigtes Programm fehlt im Katalog: Antrag auf Prüfung und Aufnahme stellen.', 'The required program is not in the catalogue: request a review and its addition.'],
    ],
    workNote: ['Benutzerin wünscht lokale Adminrechte für CAD-Betrachter. Abgelehnt laut Richtlinie. Datei vom Downloadportal nicht ausgeführt, gelöscht, Virenscan ohne Fund. Katalogsoftware beantragt, Genehmigung Hr. Lechner im Ticket. Paket zugewiesen, Installation ok, Zeichnung geöffnet. 1 Lizenz belegt.', 'User requests local admin rights for CAD viewer. Declined according to policy. File from download portal not run, deleted, virus scan clean. Catalogue software requested, approval by Mr Lechner in ticket. Package assigned, installation ok, drawing opened. 1 licence used.'],
    reply: ['Guten Tag Frau Özdemir, der CAD-Betrachter ist auf Ihrem Laptop installiert und für morgen bereit. Adminrechte vergeben wir zum Schutz aller Geräte nicht, dafür finden Sie im Softwarekatalog viele geprüfte Programme. Fehlt dort etwas, schreiben Sie uns einfach. Freundliche Grüße, Ihr Service Desk', 'Hello Ms Özdemir, the CAD viewer is installed on your laptop and ready for tomorrow. To protect all devices we do not grant admin rights, but you will find many approved programs in the software catalogue. If something is missing, just write to us. Kind regards, your service desk'],
    verify: ['Frau Özdemir öffnet eine echte Zeichnung, und ihr Konto ist weiterhin ein normales Benutzerkonto.', 'Ms Özdemir opens a real drawing, and her account is still a standard user account.'],
    terms: ['user-account-control', 'least-privilege', 'software-deployment', 'service-catalogue', 'microsoft-intune', 'malware', 'local-account'],
  },
  {
    id: 'laptop-replacement', title: ['Laptop austauschen', 'Replacing a laptop'], area: 'infrastructure', level: 'beginner',
    problem: ['Anruf: „Berger, Außendienst. Mein Laptop ist vier Jahre alt, der Akku hält noch 40 Minuten. Laut Ihrer E-Mail bekomme ich diese Woche ein neues Gerät. Auf dem alten liegen aber alle meine Projekte. Am Donnerstag bin ich beim Kunden, bis dahin muss alles laufen.“', 'Phone call: "Berger, field sales. My laptop is four years old, and the battery lasts 40 minutes. According to your email I am getting a new device this week. But all my projects are on the old one. I am visiting a customer on Thursday; everything has to work by then."'],
    known: [
      ['Das neue Gerät ist genehmigt und für Windows Autopilot registriert.', 'The new device is approved and registered for Windows Autopilot.'],
      ['Desktop und Dokumente liegen in OneDrive.', 'Desktop and Documents are in OneDrive.'],
      ['Der Ordner C:\\Projekte mit 18 GB wird nicht synchronisiert.', 'The folder C:\\Projekte with 18 GB is not synchronised.'],
    ],
    ask: [
      ['Wo speichern Sie Dateien außer in „Dokumente“ und auf dem Desktop?', 'Where do you save files apart from Documents and the desktop?'],
      ['Welche Programme brauchen Sie am Donnerstag unbedingt?', 'Which programs do you absolutely need on Thursday?'],
      ['Wann haben Sie eine Stunde Zeit für die Übergabe?', 'When do you have an hour for the handover?'],
    ],
    tools: [
      ['OneDrive: zeigt, ob alles vollständig synchronisiert ist', 'OneDrive: shows whether everything has been fully synchronised'],
      ['Windows Autopilot und Intune: richten das neue Gerät automatisch ein', 'Windows Autopilot and Intune: set up the new device automatically'],
      ['Inventar: ordnet beide Geräte der richtigen Person zu', 'Inventory: assigns both devices to the right person'],
    ],
    causes: [
      ['Gerät hat das geplante Austauschalter erreicht', 'Device has reached its planned replacement age'],
      ['Akku ist verschlissen', 'Battery is worn out'],
      ['Daten liegen lokal, weil die Ablage nie erklärt wurde', 'Data is stored locally because nobody explained where to save it'],
    ],
    decisions: [
      {
        question: ['Was muss vor der Übergabe passieren?', 'What has to happen before the handover?'],
        options: [
          { text: ['Mit Herrn Berger alle lokalen Daten suchen, nach OneDrive oder SharePoint verschieben und prüfen.', 'Find all local data with Mr Berger, move it to OneDrive or SharePoint and check it.'], feedback: ['Datenverlust ist beim Gerätetausch das größte Risiko. Was in der Cloud liegt, ist nach der Anmeldung auch auf dem neuen Laptop erreichbar.', 'Data loss is the biggest risk when replacing a device. Whatever is in the cloud can also be reached from the new laptop after signing in.'] },
          { text: ['Davon ausgehen, dass OneDrive alles gesichert hat.', 'Assume that OneDrive has saved everything.'], feedback: ['OneDrive sichert nur ausgewählte Ordner. C:\\Projekte wäre verloren, und das fällt erst beim Kunden auf.', 'OneDrive only covers selected folders. C:\\Projekte would be lost, and nobody would notice until the customer visit.'] },
          { text: ['Alles auf eine private USB-Festplatte kopieren.', 'Copy everything to a private USB drive.'], feedback: ['Kundendaten lägen dann unverschlüsselt auf einem privaten Gerät. Ist die Leitung zu langsam, nehmen Sie einen verschlüsselten Datenträger der Firma.', 'Customer data would then be unencrypted on a private device. If the connection is too slow, use an encrypted company drive.'] },
        ],
      },
      {
        question: ['Das neue Gerät läuft. Was geschieht mit dem alten?', 'The new device is working. What happens to the old one?'],
        options: [
          { text: ['Zwei Wochen verschlossen aufbewahren, dann sicher löschen und im Inventar austragen.', 'Keep it locked away for two weeks, then wipe it securely and update the inventory.'], feedback: ['Fehlt doch noch eine Datei, ist sie in dieser Zeit erreichbar. Danach verlässt kein Gerät mit Daten das Haus.', 'If a file turns out to be missing, it can still be recovered in that time. After that, no device leaves the company with data on it.'] },
          { text: ['Sofort löschen, damit keine Daten herumliegen.', 'Wipe it immediately so that no data lies around.'], feedback: ['Der Gedanke ist richtig, der Zeitpunkt riskant. Durch BitLocker sind die Daten bis dahin geschützt.', 'The idea is right, the timing is risky. BitLocker protects the data in the meantime.'] },
          { text: ['Herrn Berger das alte Gerät als Reserve lassen.', 'Let Mr Berger keep the old device as a spare.'], feedback: ['Es bekommt bald keine Updates mehr, fehlt im Inventar und geht irgendwann verloren.', 'It will soon stop receiving updates, is missing from the inventory and gets lost at some point.'] },
        ],
      },
    ],
    steps: [
      { action: ['Termin mit Puffer vor der Kundenreise vereinbaren.', 'Agree a date with time to spare before the customer visit.'], why: ['Kleine Probleme zeigen sich oft erst am nächsten Tag.', 'Small problems often only show up the next day.'] },
      { action: ['Lokale Daten finden, verschieben und Synchronisierung abwarten.', 'Find and move local data and wait for synchronisation.'], why: ['18 GB brauchen je nach Leitung Stunden.', '18 GB can take hours depending on the connection.'] },
      { action: ['Neues Gerät mit Herrn Berger anmelden und einrichten lassen.', 'Have Mr Berger sign in to the new device and let it set itself up.'], why: ['Programme und Richtlinien hängen an seinem Konto.', 'Programs and policies are linked to his account.'] },
      { action: ['Programme, VPN, Drucken und Dockingstation testen.', 'Test programs, VPN, printing and docking station.'], why: ['Im Büro lässt sich ein Fehler leichter beheben als beim Kunden.', 'A fault is easier to fix in the office than at the customer’s site.'] },
      { action: ['Übergabe unterschreiben lassen, Inventar aktualisieren.', 'Have the handover signed and update the inventory.'], why: ['Jedes Gerät braucht eine verantwortliche Person.', 'Every device needs a responsible person.'] },
      { action: ['Altes Gerät nach Ablauf der Frist löschen.', 'Wipe the old device after the waiting period.'], why: ['Erst dann darf es zurück oder ins Recycling.', 'Only then may it be returned or recycled.'] },
    ],
    alternative: ['Arbeitet jemand nur außerhalb, kann das neue Gerät per Post kommen. Autopilot richtet es dann über das Internet ein, der Support begleitet per Telefon.', 'If someone only works off site, the new device can be sent by post. Autopilot then sets it up over the internet, with support on the phone.'],
    permissions: ['Den Austausch genehmigen Führungskraft oder Asset Management. Gelöscht wird erst, wenn der Benutzer die Vollständigkeit seiner Daten bestätigt hat.', 'The manager or asset management approves the replacement. Wiping takes place only after the user has confirmed that all data is there.'],
    escalate: [
      ['Das alte Gerät ist nicht auffindbar: als möglichen Datenverlust an das Sicherheitsteam melden.', 'The old device cannot be found: report to the security team as possible data loss.'],
      ['Autopilot bricht wiederholt ab: Endpoint-Team.', 'Autopilot fails repeatedly: endpoint team.'],
    ],
    workNote: ['Gerätetausch NB-1093 gegen NB-2417, Genehmigung im Ticket. C:\\Projekte (18 GB) nach SharePoint verschoben, Synchronisierung vollständig, durch Benutzer bestätigt. Neues Gerät über Autopilot eingerichtet, VPN, CRM, Druck ok. Übergabe unterschrieben, Inventar aktualisiert. NB-1093 im Schrank, Löschung in 14 Tagen geplant.', 'Device swap NB-1093 for NB-2417, approval in ticket. C:\\Projekte (18 GB) moved to SharePoint, synchronisation complete, confirmed by user. New device set up via Autopilot, VPN, CRM, printing ok. Handover signed, inventory updated. NB-1093 locked in cabinet, wipe planned in 14 days.'],
    reply: ['Guten Tag Herr Berger, Ihr neuer Laptop ist startklar, und Ihre Projekte liegen jetzt sicher in SharePoint. Das alte Gerät bewahren wir noch zwei Wochen auf. Falls Ihnen etwas fehlt, melden Sie sich bitte in dieser Zeit. Viel Erfolg am Donnerstag! Ihr Service Desk', 'Hello Mr Berger, your new laptop is ready, and your projects are now safely stored in SharePoint. We will keep the old device for another two weeks. If anything is missing, please contact us during this time. Good luck on Thursday! Your service desk'],
    verify: ['Herr Berger öffnet auf dem neuen Gerät eine Projektdatei und verbindet sich von zu Hause mit dem VPN.', 'Mr Berger opens a project file on the new device and connects to the VPN from home.'],
    terms: ['device-lifecycle', 'windows-autopilot', 'onedrive', 'bitlocker', 'it-asset-management', 'device-provisioning'],
  },
  {
    id: 'new-employee', title: ['Neue Mitarbeiterin einrichten', 'Setting up a new employee'], area: 'support', level: 'beginner',
    problem: ['E-Mail: „Am Monatsersten startet Leonie Wagner in der Buchhaltung in Salzburg. Bitte richten Sie alles für sie ein. Sie bekommt dieselben Rechte wie Frau Pichler. Vielen Dank, Miriam Köhler, Personalabteilung“', 'Email: "Leonie Wagner joins accounting in Salzburg on the first of the month. Please set everything up for her. She gets the same rights as Ms Pichler. Many thanks, Miriam Köhler, HR"'],
    known: [
      ['Bis zum Start sind es noch zehn Arbeitstage.', 'There are ten working days left until the start date.'],
      ['Für die Buchhaltung gibt es ein Standardpaket mit Gruppen und Programmen.', 'There is a standard package of groups and programs for accounting.'],
      ['Frau Pichler ist seit neun Jahren im Haus und in 31 Gruppen, auch aus früheren Aufgaben.', 'Ms Pichler has been with the company for nine years and is in 31 groups, some from previous roles.'],
    ],
    ask: [
      ['Wer ist die Führungskraft und genehmigt zusätzliche Zugriffe?', 'Who is the manager and approves additional access?'],
      ['Braucht Frau Wagner einen Laptop, ein Diensthandy oder beides?', 'Does Ms Wagner need a laptop, a work phone or both?'],
      ['Wie heißt sie laut Vertrag, und ist die Stelle befristet?', 'What is her name according to the contract, and is the position fixed-term?'],
    ],
    tools: [
      ['Checkliste für neue Mitarbeiter: damit kein Schritt vergessen wird', 'Checklist for new employees: so that no step is forgotten'],
      ['Active Directory: Konto in der richtigen OU anlegen, Gruppen zuweisen', 'Active Directory: create the account in the right OU, assign groups'],
      ['Microsoft 365 Admin Center: Lizenz und Postfach prüfen', 'Microsoft 365 Admin Center: check licence and mailbox'],
    ],
    causes: [
      ['Angaben fehlen, weil das Formular nicht verwendet wurde', 'Details are missing because the form was not used'],
      ['Rechte werden aus Gewohnheit von Kollegen kopiert', 'Rights are copied from colleagues out of habit'],
      ['Die Meldung kommt zu spät für die Hardwarebestellung', 'The request comes too late to order hardware'],
    ],
    decisions: [
      {
        question: ['„Dieselben Rechte wie Frau Pichler.“ Was richten Sie ein?', '"The same rights as Ms Pichler." What do you set up?'],
        options: [
          { text: ['Das Standardpaket Buchhaltung, alles Weitere nach Genehmigung der Führungskraft.', 'The standard accounting package; anything else after approval by the manager.'], feedback: ['So bekommt Frau Wagner genau das, was ihre Stelle braucht. Alte Rechte aus neun Jahren wandern nicht mit.', 'Ms Wagner then gets exactly what her job needs. Nine years of old permissions do not come along.'] },
          { text: ['Das Konto von Frau Pichler kopieren.', 'Copy Ms Pichler’s account.'], feedback: ['Schnell, aber riskant: Die neue Kollegin sähe vielleicht Projekte oder Gehaltsdaten, die sie nichts angehen.', 'Quick but risky: the new colleague might see projects or salary data that are none of her business.'] },
          { text: ['Zunächst nur ein Konto ohne Gruppen anlegen und abwarten, was fehlt.', 'At first create only an account without groups and wait to see what is missing.'], feedback: ['Vorsichtig gedacht. Am ersten Tag kann sie dann aber nicht arbeiten und meldet jeden Ordner einzeln.', 'A cautious idea. But then she cannot work on her first day and has to report every folder separately.'] },
        ],
      },
      {
        question: ['Wie erhält Frau Wagner ihre ersten Anmeldedaten?', 'How does Ms Wagner receive her first sign-in details?'],
        options: [
          { text: ['Persönlich am ersten Tag nach Blick auf den Ausweis, mit erzwungener Änderung und MFA-Einrichtung.', 'In person on the first day after checking her ID, with a forced change and MFA setup.'], feedback: ['Sie wissen, wer vor Ihnen steht, und das Startkennwort gilt nur wenige Minuten. Fragen klären Sie gleich mit.', 'You know who is standing in front of you, and the starting password is valid for only a few minutes. You can answer questions right away.'] },
          { text: ['Eine Woche vorher an ihre private E-Mail-Adresse.', 'A week in advance to her private email address.'], feedback: ['Name und Kennwort zusammen in einer unverschlüsselten Mail, dazu ein Konto, das noch niemand beobachtet: ideal für Angreifer.', 'Name and password together in an unencrypted email, plus an account nobody is watching yet: ideal for attackers.'] },
          { text: ['Als Zettel am Laptop auf ihrem Schreibtisch.', 'As a note on the laptop on her desk.'], feedback: ['Jeder, der vorbeigeht, könnte sich in ihrem Namen anmelden.', 'Anyone walking past could sign in under her name.'] },
          { text: ['Im verschlossenen Umschlag über die Führungskraft.', 'In a sealed envelope through the manager.'], feedback: ['Vertretbar für Standorte ohne IT, sofern die Firmenregel es erlaubt. Die Änderung bei der ersten Anmeldung ist dann Pflicht.', 'Acceptable for locations without IT if company rules allow it. A change at first sign-in is then mandatory.'] },
        ],
      },
    ],
    steps: [
      { action: ['Fehlende Angaben bei der Personalabteilung einholen.', 'Get the missing details from HR.'], why: ['Startdatum, Name und Standort bestimmen alles Weitere.', 'Start date, name and location determine everything else.'] },
      { action: ['Laptop und Zubehör sofort reservieren.', 'Reserve laptop and accessories immediately.'], why: ['Hardware hat die längste Lieferzeit.', 'Hardware has the longest delivery time.'] },
      { action: ['Konto anlegen, bis zum Start deaktiviert lassen.', 'Create the account and keep it disabled until the start date.'], why: ['Ein ungenutztes aktives Konto ist ein unnötiges Risiko.', 'An unused active account is an unnecessary risk.'] },
      { action: ['Gruppen und Lizenz nach Standardpaket zuweisen.', 'Assign groups and licence according to the standard package.'], why: ['Rechte bleiben einheitlich und nachvollziehbar.', 'Permissions stay consistent and traceable.'] },
      { action: ['Einen Tag vorher Gerät, Postfach und Zugriffe prüfen.', 'Check device, mailbox and access one day in advance.'], why: ['Dann bleibt noch Zeit für Korrekturen.', 'There is still time for corrections.'] },
      { action: ['Am ersten Tag übergeben, MFA einrichten, Hilfe erklären.', 'Hand over on the first day, set up MFA, explain how to get help.'], why: ['Ein guter Start spart viele spätere Tickets.', 'A good start saves many later tickets.'] },
    ],
    alternative: ['In größeren Firmen legt eine Schnittstelle zum Personalsystem das Konto automatisch an. Der Support prüft dann nur Ausnahmen und Geräte.', 'In larger companies a connection to the HR system creates the account automatically. Support then only checks exceptions and devices.'],
    permissions: ['Auslöser ist immer die Personalabteilung. Rechte außerhalb des Standardpakets genehmigt die verantwortliche Person der jeweiligen Daten.', 'HR always starts the process. Access outside the standard package is approved by the person responsible for the data.'],
    escalate: [
      ['Kein Gerät bis zum Start lieferbar: Teamleitung wegen Leihgerät einschalten.', 'No device available by the start date: involve the team lead about a loan device.'],
      ['Verlangt werden Adminrechte oder Zugriff auf Gehaltsdaten: Genehmigung durch Fachteam und Datenverantwortliche.', 'Admin rights or access to salary data are requested: approval by the specialist team and data owner.'],
    ],
    workNote: ['Eintritt L. Wagner, Buchhaltung Salzburg, laut Personalabteilung. Führungskraft: Fr. Brandl. Konto l.wagner in OU Salzburg angelegt, deaktiviert bis Startdatum. Standardpaket Buchhaltung zugewiesen, keine Kopie von Pichler. Lizenz und Postfach ok. NB-2431, Headset, Monitor reserviert. Übergabe erster Tag 9:00, MFA vor Ort.', 'New starter L. Wagner, accounting Salzburg, according to HR. Manager: Ms Brandl. Account l.wagner created in Salzburg OU, disabled until start date. Standard accounting package assigned, no copy of Pichler. Licence and mailbox ok. NB-2431, headset, monitor reserved. Handover first day 9:00, MFA on site.'],
    reply: ['Guten Tag Frau Köhler, für Frau Wagner ist alles vorbereitet. Wir übergeben ihr Laptop und Zugangsdaten am ersten Tag um 9 Uhr und richten die Anmeldung gemeinsam ein. Sie erhält das Standardpaket der Buchhaltung, weitere Zugriffe kann Frau Brandl jederzeit beantragen. Freundliche Grüße, Ihr Service Desk', 'Hello Ms Köhler, everything is ready for Ms Wagner. We will hand over her laptop and sign-in details at 9 a.m. on her first day and set up the sign-in together. She receives the standard accounting package; Ms Brandl can request further access at any time. Kind regards, your service desk'],
    verify: ['Frau Wagner meldet sich mit eigenem Kennwort und MFA an, sendet eine Mail, öffnet den Abteilungsordner und druckt.', 'Ms Wagner signs in with her own password and MFA, sends an email, opens the department folder and prints.'],
    terms: ['active-directory', 'role-based-access-control', 'least-privilege', 'm365-licensing', 'device-provisioning', 'mfa', 'organisational-unit'],
  },
  {
    id: 'employee-leaving', title: ['Mitarbeiter verlässt die Firma', 'Employee leaves the company'], area: 'security', level: 'intermediate',
    problem: ['Anruf der Vertriebsleiterin, Frau Kaya: „Daniel Fuchs verlässt uns, am Freitag ist sein letzter Tag. Bitte löschen Sie das Konto am besten gleich, und leiten Sie alle seine Mails an mich weiter. Sonst gehen uns Kundenanfragen verloren.“', 'Phone call from the head of sales, Ms Kaya: "Daniel Fuchs is leaving us; Friday is his last day. Please delete the account, ideally right now, and forward all his emails to me. Otherwise we will lose customer enquiries."'],
    known: [
      ['Die Personalabteilung hat den Austritt für Freitag, 16 Uhr, bestätigt.', 'HR has confirmed the departure for Friday, 4 p.m.'],
      ['Herr Fuchs hat Laptop, Diensthandy und VPN-Zugang.', 'Mr Fuchs has a laptop, a work phone and VPN access.'],
      ['Er kennt das gemeinsame Kennwort für ein Messeportal.', 'He knows the shared password for a trade fair portal.'],
    ],
    ask: [
      ['Wer übernimmt die Kunden, und welche Dateien werden dafür gebraucht?', 'Who is taking over the customers, and which files are needed for this?'],
      ['Kennt Herr Fuchs Kennwörter von gemeinsamen Zugängen?', 'Does Mr Fuchs know passwords for shared accounts?'],
      ['Wann und wo gibt er seine Geräte zurück?', 'When and where will he return his devices?'],
    ],
    tools: [
      ['Austritts-Checkliste: hält Konten, Geräte und Zeitpunkte fest', 'Leaver checklist: records accounts, devices and times'],
      ['Active Directory und Entra Admin Center: Konto deaktivieren, Sitzungen widerrufen', 'Active Directory and Entra Admin Center: disable the account, revoke sessions'],
      ['Intune: Firmendaten vom Diensthandy entfernen', 'Intune: remove company data from the work phone'],
    ],
    causes: [
      ['Geplanter Austritt mit normaler Übergabe', 'Planned departure with a normal handover'],
      ['Sorge, dass Kundenanfragen liegen bleiben', 'Worry that customer enquiries will go unanswered'],
      ['Seltener: Konflikt, bei dem Daten in Gefahr sind', 'Less often: a conflict in which data is at risk'],
    ],
    decisions: [
      {
        question: ['Was geschieht wann mit dem Konto?', 'What happens to the account, and when?'],
        options: [
          { text: ['Am Freitag um 16 Uhr deaktivieren und Sitzungen widerrufen, erst nach der festgelegten Frist löschen.', 'Disable it and revoke sessions on Friday at 4 p.m.; delete it only after the defined period.'], feedback: ['Der Zugang endet pünktlich, und Daten bleiben für die Übergabe erhalten. Eine Deaktivierung lässt sich rückgängig machen, falls sich etwas ändert.', 'Access ends on time, and data remains available for the handover. Disabling can be undone if something changes.'] },
          { text: ['Das Konto sofort löschen, wie Frau Kaya es wünscht.', 'Delete the account immediately, as Ms Kaya wishes.'], feedback: ['Herr Fuchs arbeitet noch bis Freitag. Nach dem Löschen sind Postfach und Dateien nur noch begrenzte Zeit wiederherstellbar.', 'Mr Fuchs is still working until Friday. After deletion, mailbox and files can only be restored for a limited time.'] },
          { text: ['Am Freitag nur das Kennwort ändern.', 'Only change the password on Friday.'], feedback: ['Angemeldete Geräte können noch eine Zeit lang Zugriff behalten. Außerdem sieht das Konto weiter wie ein aktives aus.', 'Devices that are signed in may keep access for some time. The account also still looks like an active one.'] },
          { text: ['Das Konto für den Nachfolger aktiv lassen.', 'Leave the account active for the successor.'], feedback: ['Dann handelt jemand unter fremdem Namen, und niemand kann später sagen, wer was getan hat. Der Nachfolger bekommt ein eigenes Konto.', 'Someone would then act under another person’s name, and nobody could later say who did what. The successor gets their own account.'] },
        ],
      },
      {
        question: ['Frau Kaya möchte alle Mails erhalten. Wie gehen Sie damit um?', 'Ms Kaya wants to receive all emails. How do you handle this?'],
        options: [
          { text: ['Mit Personalabteilung und Datenschutz klären, zunächst eine automatische Antwort mit neuem Kontakt einrichten.', 'Clarify with HR and data protection; first set up an automatic reply with a new contact.'], feedback: ['Kunden wissen sofort, an wen sie sich wenden, und niemand liest ungeprüft fremde Post. Im Postfach können private Nachrichten liegen.', 'Customers know immediately whom to contact, and nobody reads someone else’s mail without a check. The mailbox may contain private messages.'] },
          { text: ['Die Weiterleitung einrichten, sie ist ja die Vorgesetzte.', 'Set up forwarding; she is the manager after all.'], feedback: ['Technisch dauert das eine Minute, rechtlich ist es heikel. Persönliche Postfächer sind geschützt, die Entscheidung liegt nicht beim Support.', 'Technically this takes a minute, but legally it is delicate. Personal mailboxes are protected, and the decision is not up to support.'] },
          { text: ['Das Postfach in ein freigegebenes umwandeln und das Team berechtigen.', 'Convert the mailbox to a shared one and give the team access.'], feedback: ['Ein üblicher technischer Weg, aber erst nach der Freigabe durch Personalabteilung und Datenschutz. Inhaltlich ist es derselbe Zugriff.', 'A common technical method, but only after approval by HR and data protection. In terms of content it is the same access.'] },
        ],
      },
    ],
    steps: [
      { action: ['Austritt und Uhrzeit bei der Personalabteilung bestätigen lassen.', 'Have HR confirm the departure and the time.'], why: ['Ein Anruf allein ist kein Auftrag zum Sperren.', 'A phone call alone is not enough to block an account.'] },
      { action: ['Geschäftliche Dateien vor dem letzten Tag an das Team übergeben lassen.', 'Have business files handed over to the team before the last day.'], why: ['Herr Fuchs weiß am besten, was wichtig ist.', 'Mr Fuchs knows best what is important.'] },
      { action: ['Zum vereinbarten Zeitpunkt Konto deaktivieren, Sitzungen und VPN beenden.', 'At the agreed time disable the account and end sessions and VPN.'], why: ['Alle Wege müssen gleichzeitig zu sein.', 'All routes have to be closed at the same time.'] },
      { action: ['Gemeinsame Kennwörter ändern.', 'Change shared passwords.'], why: ['Sie funktionieren auch ohne sein Konto.', 'They work even without his account.'] },
      { action: ['Geräte zurücknehmen und Inventar aktualisieren.', 'Collect devices and update the inventory.'], why: ['Auf ihnen liegen Firmendaten.', 'They contain company data.'] },
      { action: ['Automatische Antwort setzen, Lizenz erst nach Klärung entfernen.', 'Set the automatic reply; remove the licence only after clarification.'], why: ['Ohne Lizenz löscht Microsoft 365 ein persönliches Postfach nach 30 Tagen.', 'Without a licence, Microsoft 365 deletes a personal mailbox after 30 days.'] },
      { action: ['Löschtermin nach Firmenregel eintragen.', 'Enter the deletion date according to company rules.'], why: ['Daten bleiben so lange wie nötig, nicht für immer.', 'Data is kept as long as necessary, not forever.'] },
    ],
    alternative: ['Manche Firmen setzen im Active Directory vorab ein Ablaufdatum. Sitzungen in der Cloud beendet das allein nicht, sie werden zusätzlich widerrufen.', 'Some companies set an expiry date in Active Directory in advance. That alone does not end cloud sessions; they are revoked as well.'],
    permissions: ['Auftraggeber ist die Personalabteilung. Zugriff auf Postfach oder OneDrive gibt es nur mit Freigabe nach Firmenregel, in der Regel mit dem Datenschutz.', 'The request comes from HR. Access to mailbox or OneDrive is granted only with approval under company rules, usually involving data protection.'],
    escalate: [
      ['Fristlose Kündigung oder Streit: sofortige Sperre mit Personalabteilung und Sicherheitsteam abstimmen.', 'Dismissal without notice or a dispute: coordinate immediate blocking with HR and the security team.'],
      ['Auffällig große Downloads vor dem Austritt: Sicherheitsteam, nicht selbst nachforschen.', 'Unusually large downloads before departure: security team, do not investigate yourself.'],
      ['Herr Fuchs hatte Adminrechte: Fachteam prüft alle privilegierten Zugänge.', 'Mr Fuchs had admin rights: specialist team checks all privileged access.'],
    ],
    workNote: ['Austritt D. Fuchs, bestätigt durch Personalabteilung. Fr 16:00 Konto deaktiviert, Sitzungen widerrufen, VPN entzogen. Laptop, Handy zurück, Inventar aktualisiert. Kennwort Messeportal geändert (Fr. Kaya informiert). Autom. Antwort mit Kontakt vertrieb@ aktiv. Mailweiterleitung nicht eingerichtet, Klärung Personal/Datenschutz läuft. Lizenz bleibt bis dahin. Löschung laut Regel in 90 Tagen.', 'Departure of D. Fuchs, confirmed by HR. Fri 16:00 account disabled, sessions revoked, VPN removed. Laptop, phone returned, inventory updated. Trade fair portal password changed (Ms Kaya informed). Automatic reply with contact vertrieb@ active. Mail forwarding not set up, being clarified with HR/data protection. Licence stays until then. Deletion according to policy in 90 days.'],
    reply: ['Guten Tag Frau Kaya, der Zugang von Herrn Fuchs endet am Freitag um 16 Uhr. Kunden erhalten dann automatisch die Adresse Ihres Teams, damit keine Anfrage liegen bleibt. Eine Weiterleitung seines persönlichen Postfachs dürfen wir nur mit Freigabe einrichten, die Klärung mit Personalabteilung und Datenschutz läuft bereits. Freundliche Grüße, Ihr Service Desk', 'Hello Ms Kaya, Mr Fuchs’s access ends on Friday at 4 p.m. Customers will then automatically receive your team’s address so that no enquiry is left unanswered. We may only forward his personal mailbox with approval; this is already being clarified with HR and data protection. Kind regards, your service desk'],
    verify: ['Anmeldung, VPN und Handyzugriff schlagen fehl, eine Testmail bekommt die automatische Antwort, und alle Punkte der Checkliste sind abgehakt.', 'Sign-in, VPN and phone access fail, a test email receives the automatic reply, and every item on the checklist is ticked.'],
    terms: ['identity-access-management', 'microsoft-entra-id', 'gdpr', 'm365-licensing', 'mobile-device-management', 'it-asset-management', 'active-directory'],
  },
]

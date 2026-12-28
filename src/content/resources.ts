import type { Resource } from '../types/content'

/** Shared, checked links. `npm run links` tests every address again. */
const r = (label: string, url: string, lang: 'de' | 'en' = 'en'): Resource => ({ label, url, lang })
const learn = 'https://learn.microsoft.com/en-us/'
const support = 'https://support.microsoft.com/en-us/'
const cf = 'https://www.cloudflare.com/en-gb/learning/network-layer/'
const bsi = 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/'

export const links = {
  adModel: r('Microsoft Learn: Active Directory logical model', learn + 'windows-server/identity/ad-ds/plan/understanding-the-active-directory-logical-model'),
  adTraining: r('Microsoft Learn Training: Deploy and manage AD DS', learn + 'training/paths/deploy-manage-active-directory-domain-services/'),
  adGroups: r('Microsoft Learn: Active Directory security groups', learn + 'windows-server/identity/ad-ds/manage/understand-security-groups'),
  ouDesign: r('Microsoft Learn: Creating an OU design', learn + 'windows-server/identity/ad-ds/plan/creating-an-organizational-unit-design'),
  gpo: r('Microsoft Learn: Group Policy overview', learn + 'windows-server/identity/ad-ds/manage/group-policy/group-policy-overview'),
  gpoOrder: r('Microsoft Learn: Group Policy processing', learn + 'windows-server/identity/ad-ds/manage/group-policy/group-policy-processing'),
  lockout: r('Microsoft Learn: Account lockout policy', learn + 'windows/security/identity-protection/account-lockout-policy'),
  entraName: r('Microsoft Learn: New name for Azure Active Directory', learn + 'entra/fundamentals/new-name'),
  entraDocs: r('Microsoft Learn: Microsoft Entra ID documentation', learn + 'entra/identity/'),
  condAccess: r('Microsoft Learn: What is Conditional Access?', learn + 'entra/identity/conditional-access/overview'),
  mfa: r('Microsoft Learn: How multifactor authentication works', learn + 'entra/identity/authentication/concept-mfa-howitworks'),
  identity: r('Microsoft Learn: Identity management overview', learn + 'azure/security/fundamentals/identity-management-overview'),
  m365: r('Microsoft Learn: Microsoft 365 platform overview', learn + 'microsoft-365/foundations/microsoft-365-platform-overview?view=o365-worldwide'),
  sharedMailbox: r('Microsoft Learn: Shared mailboxes in Exchange Online', learn + 'exchange/collaboration-exo/shared-mailboxes'),
  exchangeRole: r('Microsoft Learn: About the Exchange Administrator role', learn + 'microsoft-365/admin/add-users/about-exchange-online-admin-role?view=o365-worldwide'),
  teams: r('Microsoft Learn: Introduction to Teams for admins', learn + 'microsoftteams/teams-overview'),
  intune: r('Microsoft Learn: What is Microsoft Intune?', learn + 'intune/fundamentals/what-is-intune'),
  dhcp: r('Microsoft Learn: What is DHCP?', learn + 'windows-server/networking/technologies/dhcp/dhcp-top'),
  bitlocker: r('Microsoft Support: BitLocker overview', support + 'windows/security/encryption/bitlocker-overview'),
  bitlockerRecovery: r('Microsoft Learn: BitLocker recovery screen', learn + 'windows/security/operating-system-security/data-protection/bitlocker/preboot-recovery-screen'),
  deviceErrors: r('Microsoft Support: Error codes in Device Manager', support + 'windows/hardware/drivers/error-codes-in-device-manager-in-windows'),
  printer: r('Microsoft Support: Fix printer problems in Windows', support + 'windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows'),
  win10End: r('Microsoft Support: Windows 10 support has ended', support + 'windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025'),
  winVersions: r('Microsoft Learn: Supported versions of Windows client', learn + 'windows/release-health/supported-versions-windows-client'),
  rds: r('Microsoft Learn: Access problems with Remote Desktop', learn + 'troubleshoot/windows-server/remote/troubleshooting-access-denied-and-user-not-authorized-rds-issues'),
  hypervRdp: r('Microsoft Learn: Hyper-V virtual machines and devices', learn + 'windows-server/virtualization/hyper-v/enhanced-session-mode'),
  request: r('Atlassian: Service request management', 'https://www.atlassian.com/itsm/service-request-management'),
  incident: r('Atlassian: Incident management process', 'https://www.atlassian.com/incident-management/itsm'),
  problem: r('Atlassian: Problem management', 'https://www.atlassian.com/itsm/problem-management'),
  jsm: r('Atlassian: Guide to IT service management', 'https://www.atlassian.com/collections/service/guides/it-service-management'),
  jsmDocs: r('Atlassian Support: Discover ITSM', 'https://support.atlassian.com/jira-service-management-cloud/docs/discover-it-service-management-itsm/'),
  servicenow: r('ServiceNow: Incident Management', 'https://www.servicenow.com/products/incident-management.html'),
  ip: r('Cloudflare Learning: What is the Internet Protocol?', 'https://www.cloudflare.com/en-in/learning/network-layer/internet-protocol/'),
  subnet: r('Cloudflare Learning: What is a subnet?', 'https://www.cloudflare.com/learning/network-layer/what-is-a-subnet/'),
  routing: r('Cloudflare Learning: What is routing?', cf + 'what-is-routing/'),
  router: r('Cloudflare Learning: What is a router?', 'https://www.cloudflare.com/en-in/learning/network-layer/what-is-a-router/'),
  switch: r('Cloudflare Learning: What is a network switch?', cf + 'what-is-a-network-switch/'),
  networking: r('Cloudflare Learning: Enterprise networking', 'https://www.cloudflare.com/learning/network-layer/enterprise-networking/'),
  phishing: r('BSI: Phishing-E-Mails erkennen', bsi + 'Wie-geht-Internet/E-Mail-Phishing-Bankbetrug/email-phishing-bankbetrug_node.html', 'de'),
  twoFactor: r('BSI: Verfahren der Zwei-Faktor-Authentisierung', bsi + 'Cyber-Sicherheitsempfehlungen/Accountschutz/Zwei-Faktor-Authentisierung/Bewertung-2FA-Verfahren/bewertung-2fa-verfahren_node.html', 'de'),
  backup: r('BSI: Datensicherung – wie geht das?', bsi + 'Cyber-Sicherheitsempfehlungen/Daten-sichern-verschluesseln-und-loeschen/Datensicherung-und-Datenverlust/Datensicherung-wie-geht-das/datensicherung-wie-geht-das_node.html', 'de'),
}

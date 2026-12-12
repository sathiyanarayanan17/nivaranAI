/**
 * Notification service
 * Sends SMS/WhatsApp alerts to citizens and officers
 * Currently stubs — integrate MSG91 or Twilio for production
 */

export interface NotificationPayload {
  phone?: string
  email?: string
  language?: string
  message: string
  templateData?: Record<string, string>
}

// Status update messages in Indian languages
const STATUS_MESSAGES: Record<string, Record<string, string>> = {
  IN_PROGRESS: {
    en: 'Your complaint about {issue} has been accepted by {department}. We are working on it.',
    hi: 'आपकी {issue} की शिकायत {department} ने स्वीकार कर ली है। हम इस पर काम कर रहे हैं।',
    or: 'ଆପଣଙ୍କ {issue} ଅଭିଯୋଗ {department} ଗ୍ରହଣ କରିଛନ୍ତି। ଆମେ ଏଥିରେ କାମ କରୁଛୁ।',
  },
  RESOLVED: {
    en: 'Your complaint about {issue} has been resolved. Please verify by visiting the site and confirm in the Nivaran app.',
    hi: 'आपकी {issue} की शिकायत हल हो गई है। कृपया साइट पर जाकर पुष्टि करें।',
    or: 'ଆପଣଙ୍କ {issue} ଅଭିଯୋଗ ସମାଧାନ ହୋଇଛି। ଦୟାକରି ଯାଞ୍ଚ କରନ୍ତୁ।',
  },
  DISPUTED: {
    en: 'Your dispute on incident #{id} has been filed. An officer will review within 48 hours.',
    hi: 'घटना #{id} पर आपका विवाद दर्ज हो गया है। 48 घंटे में अधिकारी समीक्षा करेगा।',
    or: 'ଘଟଣା #{id} ରେ ଆପଣଙ୍କ ବିବାଦ ଦାଖଲ ହୋଇଛି। 48 ଘଣ୍ଟା ମଧ୍ୟରେ ଅଧିକାରୀ ସମୀକ୍ଷା କରିବେ।',
  },
}

function buildMessage(
  templateKey: string,
  language: string,
  data: Record<string, string>
): string {
  const templates = STATUS_MESSAGES[templateKey]
  if (!templates) return data.message ?? ''

  const lang = templates[language] ? language : 'en'
  let message = templates[lang]

  for (const [key, value] of Object.entries(data)) {
    message = message.replace(`{${key}}`, value)
  }

  return message
}

/**
 * Notify a citizen about their complaint status update.
 * TODO: Replace console.log with actual MSG91 / Twilio SMS call.
 */
export async function notifyCitizen(
  phone: string,
  statusKey: string,
  language: string,
  templateData: Record<string, string>
): Promise<void> {
  const message = buildMessage(statusKey, language, templateData)

  // TODO: MSG91 integration
  // await msg91.sendSMS({ phone, message, templateId: process.env.MSG91_TEMPLATE_ID })

  console.log(`[NOTIFICATION → Citizen ${phone}]: ${message}`)
}

/**
 * Notify an officer of a new or escalated incident.
 * TODO: Replace with email (Nodemailer / Resend) for production.
 */
export async function notifyOfficer(
  email: string,
  incident: {
    id: string
    title: string
    category: string
    severity: string
    reportCount: number
    address: string
  }
): Promise<void> {
  const message = `
New incident requiring attention:
ID: ${incident.id}
Title: ${incident.title}
Category: ${incident.category}
Severity: ${incident.severity}
Reports: ${incident.reportCount}
Location: ${incident.address}
View: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard/incidents/${incident.id}
  `.trim()

  // TODO: Send real email
  // await sendEmail({ to: email, subject: `[Nivaran] New ${incident.severity} incident`, text: message })

  console.log(`[NOTIFICATION → Officer ${email}]:\n${message}`)
}

/**
 * Notify officer of a disputed closure.
 */
export async function notifyDisputeFiled(
  officerEmail: string,
  incidentId: string,
  reason: string
): Promise<void> {
  console.log(
    `[DISPUTE NOTIFICATION → ${officerEmail}]: Incident ${incidentId} disputed. Reason: ${reason}`
  )
}

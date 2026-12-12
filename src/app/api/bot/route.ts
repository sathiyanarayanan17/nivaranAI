import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { translateToEnglish, detectLanguage } from '@/lib/ai/bhashini'
import { classifyComplaint } from '@/lib/ai/classifier'

/**
 * POST /api/bot
 *
 * Simulates a WhatsApp/SMS webhook for basic-phone accessibility.
 * A citizen sends a text message → bot responds with incident status or creates a report.
 *
 * Message formats handled:
 * - "STATUS <incident-id>" → returns status in citizen's language
 * - "VERIFY <incident-id>" → marks resolved as confirmed
 * - "DISPUTE <incident-id> <reason>" → files a dispute
 * - Anything else → treated as a new complaint (creates incident)
 *
 * In production: integrate with Twilio WhatsApp API or MSG91 Smart Messaging.
 * This endpoint is the webhook target.
 */

const STATUS_RESPONSES: Record<string, Record<string, string>> = {
  OPEN: {
    en: 'Your complaint is registered and open. Ref: #{id}. We will update you when work begins.',
    hi: 'आपकी शिकायत दर्ज है। संदर्भ: #{id}। काम शुरू होने पर सूचित किया जाएगा।',
    or: 'ଆପଣଙ୍କ ଅଭିଯୋଗ ପଞ୍ଜୀଭୁକ୍ତ ଅଛି। ରେଫ: #{id}',
  },
  IN_PROGRESS: {
    en: 'Work is in progress on your complaint #{id}. Expected completion within 48-72 hours.',
    hi: 'आपकी शिकायत #{id} पर काम हो रहा है। 48-72 घंटे में पूरा होगा।',
    or: 'ଆପଣଙ୍କ ଅଭିଯୋଗ #{id} ରେ କାମ ଚାଲୁ ଅଛି।',
  },
  RESOLVED: {
    en: 'Complaint #{id} is marked resolved. Reply VERIFY #{id} if fixed, or DISPUTE #{id} <reason> if not.',
    hi: 'शिकायत #{id} हल हो गई है। ठीक होने पर VERIFY #{id} या नहीं हुआ तो DISPUTE #{id} <कारण> भेजें।',
    or: 'ଅଭିଯୋଗ #{id} ସମାଧାନ ହୋଇଛି। ଠିକ ହେଲେ VERIFY #{id} ପଠାନ୍ତୁ।',
  },
  DISPUTED: {
    en: 'Your dispute on #{id} is under review. An officer will respond within 48 hours.',
    hi: 'शिकायत #{id} पर आपका विवाद समीक्षा में है। 48 घंटे में जवाब मिलेगा।',
    or: 'ଅଭିଯୋଗ #{id} ର ବିବାଦ ସମୀକ୍ଷାଧୀନ ଅଛି।',
  },
  ESCALATED: {
    en: 'Complaint #{id} has been escalated to senior authorities due to no response. Priority: CRITICAL.',
    hi: 'शिकायत #{id} वरिष्ठ अधिकारियों को भेज दी गई है। प्राथमिकता: अत्यावश्यक।',
    or: 'ଅଭିଯୋଗ #{id} ଉଚ୍ଚ ଅଧିକାରୀଙ୍କ ନିକଟ ପ୍ରେରଣ ହୋଇଛି।',
  },
  CLOSED: {
    en: 'Complaint #{id} is closed. Thank you for helping improve your community.',
    hi: 'शिकायत #{id} बंद हो गई है। अपने समुदाय को बेहतर बनाने में मदद के लिए धन्यवाद।',
    or: 'ଅଭିଯୋଗ #{id} ବନ୍ଦ ହୋଇଛି। ଧନ୍ୟବାଦ।',
  },
}

function formatResponse(template: string, id: string): string {
  return template.replace(/#{id}/g, id.slice(-6).toUpperCase())
}

function getResponse(status: string, lang: string, id: string): string {
  const templates = STATUS_RESPONSES[status]
  if (!templates) return `Status: ${status}. Ref: ${id.slice(-6).toUpperCase()}`
  const template = templates[lang] ?? templates['en']
  return formatResponse(template, id)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    // Twilio format: { From, Body } | MSG91 format: { sender, message }
    const phone = body.From ?? body.sender ?? body.phone ?? 'unknown'
    const message = (body.Body ?? body.message ?? body.text ?? '').trim()

    if (!message) {
      return NextResponse.json({ reply: 'Please send a message.' })
    }

    const upper = message.toUpperCase()

    // STATUS <id>
    if (upper.startsWith('STATUS ')) {
      const shortId = message.split(' ')[1]?.trim()
      if (!shortId) return NextResponse.json({ reply: 'Send: STATUS followed by your 6-digit reference number.' })

      const incident = await prisma.incident.findFirst({
        where: { id: { endsWith: shortId.toLowerCase() } },
      })

      if (!incident) {
        return NextResponse.json({ reply: `No incident found with reference ${shortId}. Check your reference number.` })
      }

      const user = await prisma.user.findFirst({ where: { phone: phone.replace(/\D/g, '') } })
      const lang = user?.language ?? 'en'
      const reply = getResponse(incident.status, lang, incident.id)

      return NextResponse.json({ reply, incidentId: incident.id })
    }

    // VERIFY <id>
    if (upper.startsWith('VERIFY ')) {
      const shortId = message.split(' ')[1]?.trim()
      const incident = await prisma.incident.findFirst({
        where: { id: { endsWith: shortId?.toLowerCase() ?? '' } },
      })

      if (!incident || incident.status !== 'RESOLVED') {
        return NextResponse.json({ reply: 'Incident not found or not in RESOLVED status.' })
      }

      const user = await prisma.user.findFirst({ where: { phone: phone.replace(/\D/g, '') } })
      if (user) {
        await prisma.auditLog.create({
          data: {
            incidentId: incident.id,
            action: 'CITIZEN_VERIFIED_RESOLUTION',
            actorId: user.id,
            actorRole: 'CITIZEN',
            metadata: { channel: 'SMS/WhatsApp' },
          },
        })
      }

      const lang = user?.language ?? 'en'
      return NextResponse.json({
        reply: lang === 'hi'
          ? `धन्यवाद! आपकी पुष्टि दर्ज हो गई। संदर्भ: ${shortId}`
          : `Thank you for verifying. Your confirmation has been recorded. Ref: ${shortId}`,
      })
    }

    // DISPUTE <id> <reason>
    if (upper.startsWith('DISPUTE ')) {
      const parts = message.split(' ')
      const shortId = parts[1]?.trim()
      const reason = parts.slice(2).join(' ')

      const incident = await prisma.incident.findFirst({
        where: { id: { endsWith: shortId?.toLowerCase() ?? '' } },
      })

      if (!incident) return NextResponse.json({ reply: 'Incident not found.' })

      const user = await prisma.user.findFirst({ where: { phone: phone.replace(/\D/g, '') } })
      if (user) {
        await prisma.dispute.create({
          data: {
            incidentId: incident.id,
            reportedById: user.id,
            reason: reason || 'Issue not resolved (reported via SMS)',
            status: 'PENDING',
          },
        })
        await prisma.incident.update({
          where: { id: incident.id },
          data: { status: 'DISPUTED' },
        })
      }

      return NextResponse.json({
        reply: `Your dispute on ${shortId} has been filed. An officer will respond within 48 hours.`,
      })
    }

    // Any other text → treat as a new complaint
    // Find or create user by phone
    const cleanPhone = phone.replace(/\D/g, '').slice(-10)
    let user = await prisma.user.findFirst({ where: { phone: cleanPhone } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: `Citizen ${cleanPhone.slice(-4)}`,
          phone: cleanPhone,
          language: 'hi', // default; will be overridden by detection
          role: 'CITIZEN',
        },
      })
    }

    // Detect language
    const lang = await detectLanguage(message)
    if (lang !== user.language) {
      await prisma.user.update({ where: { id: user.id }, data: { language: lang } })
    }

    // Quick classification (no geolocation from SMS, so no clustering)
    const classification = await classifyComplaint(message)

    // Create incident without GPS (officer will geolocate)
    const dept = await prisma.department.findUnique({
      where: { code: classification.department },
    })

    const incident = await prisma.incident.create({
      data: {
        title: classification.summary,
        category: classification.category,
        severity: classification.severity,
        lat: 20.2961, // Default Bhubaneswar center — officer must update
        lng: 85.8245,
        address: 'Location not specified (reported via SMS)',
        city: 'Bhubaneswar',
        state: 'Odisha',
        departmentId: dept?.id,
        reportCount: 1,
      },
    })

    await prisma.report.create({
      data: {
        incidentId: incident.id,
        userId: user.id,
        description: message,
        language: lang,
        originalText: message,
        translatedText: message,
      },
    })

    const shortRef = incident.id.slice(-6).toUpperCase()
    const reply = lang === 'hi'
      ? `आपकी शिकायत दर्ज हो गई। संदर्भ संख्या: ${shortRef}। स्थिति जानने के लिए STATUS ${shortRef} भेजें।`
      : lang === 'or'
        ? `ଆପଣଙ୍କ ଅଭିଯୋଗ ପଞ୍ଜୀଭୁକ୍ତ ହୋଇଛି। ରେଫ: ${shortRef}। ସ୍ଥିତି ଜାଣିବାକୁ STATUS ${shortRef} ପଠାନ୍ତୁ।`
        : `Your complaint has been registered. Reference: ${shortRef}. Send STATUS ${shortRef} anytime to check progress.`

    return NextResponse.json({ reply, incidentId: incident.id, reference: shortRef })
  } catch (error) {
    console.error('Bot error:', error)
    return NextResponse.json(
      { reply: 'Service temporarily unavailable. Please try again.' },
      { status: 500 }
    )
  }
}

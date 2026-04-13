import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import nodemailer from 'nodemailer'

type RouteContext = {
  params: Promise<{ userHash: string }>
}

const MEAL_LABELS: Record<string, string> = {
  classic: 'Classique',
  vegetarian: 'Végétarien',
  allergies: 'Allergies',
}

/**
 * POST /api/guests/send-recap/:userHash
 * Envoie un email récapitulatif des réponses RSVP à l'adresse du guest.
 * Variables d'environnement : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM (ex: contact@r-v-mariage.digibuddy.fr)
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { userHash } = await context.params
    if (!userHash) {
      return NextResponse.json({ success: false, error: 'userHash requis' }, { status: 400 })
    }

    console.log('send-recap route called with userHash:', userHash)

    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'guests',
      where: { userHash: { equals: userHash } },
      limit: 1,
    })

    const guest = result.docs[0]
    if (!guest) {
      return NextResponse.json({ success: false, error: 'Invitation non trouvée' }, { status: 404 })
    }

    const email = typeof guest.email === 'string' ? guest.email?.trim() : null
    if (!email) {
      return NextResponse.json({
        success: false,
        error: "Aucune adresse email renseignée pour cette invitation.",
      }, { status: 400 })
    }

    const participants = (guest.participants || []) as Array<{
      name: string
      attendance?: boolean | null
      fridayPresence?: boolean | null
      brunchPresence?: boolean | null
      meal?: string | null
      allergiesText?: string | null
      transport?: boolean | null
      songForDJ?: string | null
    }>

    const lines: string[] = []
    lines.push(`Récapitulatif de votre réponse - ${guest.name}`)
    lines.push('')
    lines.push('---')
    lines.push('')

    for (const p of participants) {
      const present = p.attendance === true
      lines.push(`${p.name} : ${present ? 'Présent(e)' : 'Absent(e)'}`)
      if (present) {
        if (p.fridayPresence !== null && p.fridayPresence !== undefined) {
          lines.push(`  - Vendredi soir : ${p.fridayPresence ? 'Oui' : 'Non'}`)
        }
        if (p.brunchPresence !== null && p.brunchPresence !== undefined) {
          lines.push(`  - Brunch dimanche : ${p.brunchPresence ? 'Oui' : 'Non'}`)
        }
        if (p.meal) {
          lines.push(`  - Repas : ${MEAL_LABELS[p.meal] || p.meal}`)
          if (p.meal === 'allergies' && p.allergiesText) {
            lines.push(`    Allergies : ${p.allergiesText}`)
          }
        }
        if (p.transport !== null && p.transport !== undefined) {
          lines.push(`  - Voiture : ${p.transport ? 'Oui' : 'Non'}`)
        }
        if (p.songForDJ) {
          lines.push(`  - Chanson pour le DJ : ${p.songForDJ}`)
        }
      }
      lines.push('')
    }

    if (guest.sleepOnSite !== null && guest.sleepOnSite !== undefined) {
      lines.push('Logement sur place (Beyssac) : ' + (guest.sleepOnSite ? 'Oui' : 'Non'))
      lines.push('')
    }

    if (guest.plusOneName) {
      lines.push('Accompagnant (+1) : ' + guest.plusOneName)
      if (guest.plusOneMeal) {
        lines.push(`  Repas : ${MEAL_LABELS[guest.plusOneMeal] || guest.plusOneMeal}`)
        if (guest.plusOneMeal === 'allergies' && guest.plusOneAllergiesText) {
          lines.push(`  Allergies : ${guest.plusOneAllergiesText}`)
        }
      }
      if (guest.plusOneSongForDJ) {
        lines.push(`  Chanson DJ : ${guest.plusOneSongForDJ}`)
      }
      lines.push('')
    }

    lines.push('---')
    lines.push('')
    lines.push('Pour toute modification, contactez directement les mariés.')

    const htmlContent = lines
      .map((line) => {
        if (line.startsWith('  ')) return `<p style="margin:4px 0 4px 20px;color:#555;">${escapeHtml(line.trim())}</p>`
        if (line.startsWith('-')) return `<hr style="margin:16px 0;" />`
        if (line === '') return ''
        return `<p style="margin:8px 0;font-weight:600;">${escapeHtml(line)}</p>`
      })
      .filter(Boolean)
      .join('')

    const mailFrom = process.env.MAIL_FROM || 'contact@r-v-mariage.digibuddy.fr'
    const smtpHost = process.env.SMTP_HOST || 'localhost'
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10)
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS

    const prevReject = process.env.NODE_TLS_REJECT_UNAUTHORIZED
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      tls: { rejectUnauthorized: false },
      ...(smtpUser && smtpPass
        ? { auth: { user: smtpUser, pass: smtpPass } }
        : {}),
    })

    try {
      await transporter.sendMail({
      from: `"Rodolphe & Vincent" <${mailFrom}>`,
      to: email,
      subject: `Récapitulatif de votre réponse - Mariage Rodolphe & Vincent`,
      text: lines.join('\n'),
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;">
          <h2 style="color:#1D3763;">Récapitulatif de votre réponse</h2>
          <p style="color:#667089;">Invitation : <strong>${escapeHtml(guest.name)}</strong></p>
          ${htmlContent}
        </div>
      `,
      })
    } finally {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = prevReject ?? '1'
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erreur envoi email récap:', error)
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de l'envoi de l'email.",
      },
      { status: 500 }
    )
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

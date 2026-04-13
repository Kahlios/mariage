import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import nodemailer from 'nodemailer'

type RouteContext = {
  params: Promise<{ userHash: string }>
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const TOKEN_REGEX =
  /(https?:\/\/[^\s]+|www\.[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\b0\d(?:[\s.-]?\d{2}){4}\b)/gi

function toUrlHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

function toPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

function getUrlLabel(url: string): string {
  try {
    const parsed = new URL(toUrlHref(url))
    const host = parsed.hostname.replace(/^www\./i, '')
    return `Voir la réservation (${host})`
  } catch {
    return 'Voir le lien'
  }
}

function isCustomTitleLine(line: string): boolean {
  const trimmed = line.trim()
  return /^##\s+/.test(trimmed) || /^\*\*.+\*\*$/.test(trimmed)
}

function isSemanticSectionTitle(line: string): boolean {
  const trimmed = line.trim()
  return /^(les mariés|les témoins)\b/i.test(trimmed)
}

function normalizeTitleLine(line: string): string {
  const trimmed = line.trim()
  if (/^##\s+/.test(trimmed)) return trimmed.replace(/^##\s+/, '')
  if (/^\*\*.+\*\*$/.test(trimmed)) return trimmed.replace(/^\*\*(.+)\*\*$/, '$1')
  return trimmed
}

function renderLinkedLineHtml(line: string): string {
  const parts = line.split(TOKEN_REGEX)
  return parts
    .map((part) => {
      if (!part) return ''
      if (/^https?:\/\//i.test(part) || /^www\./i.test(part)) {
        return `<a href="${escapeHtml(toUrlHref(part))}" target="_blank" rel="noopener noreferrer" style="color:#1a365d;font-weight:600;text-decoration:none;">${escapeHtml(getUrlLabel(part))}</a>`
      }
      if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(part)) {
        return `<a href="mailto:${escapeHtml(part)}" style="color:#1a365d;font-weight:600;text-decoration:none;">${escapeHtml(part)}</a>`
      }
      if (/^0\d(?:[\s.-]?\d{2}){4}$/.test(part)) {
        return `<a href="${escapeHtml(toPhoneHref(part))}" style="color:#1a365d;font-weight:600;text-decoration:none;">${escapeHtml(part)}</a>`
      }
      return escapeHtml(part)
    })
    .join('')
}

function formatStructuredContent(text: string): string {
  const lines = (text || '').split('\n')
  let inBulletBlock = false

  return lines
    .map((rawLine, index) => {
      const line = rawLine.trim()
      if (!line) {
        inBulletBlock = false
        return ''
      }
      const isBullet = /^[-•]\s*/.test(line)
      const cleanLine = line.replace(/^[-•]\s*/, '')
      const isSectionTitle =
        (/^[🌿🚗🔍]/.test(cleanLine) && !/^📞/.test(cleanLine) && !/^📧/.test(cleanLine)) ||
        isSemanticSectionTitle(cleanLine)
      const isSectionSubtitle = isCustomTitleLine(cleanLine)
      const isSectionHighlight = /[:：]$/.test(cleanLine)
      const isTelOrEmail =
        /^📞/.test(cleanLine) ||
        /^[📧]/.test(cleanLine) ||
        /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(cleanLine) ||
        /^0\d(?:[\s.-]?\d{2}){4}$/.test(cleanLine)

      if (isSectionTitle) {
        inBulletBlock = false
        return `<p style="margin:${index === 0 ? '0' : '18px'} 0 2px 0;color:#1d3763;font-weight:700;font-size:17px;line-height:1.35;text-transform:uppercase;">${renderLinkedLineHtml(normalizeTitleLine(cleanLine))}</p>`
      }
      if (isTelOrEmail) {
        return `<p style="margin:2px 0;color:#667089;font-weight:600;line-height:1.1;${inBulletBlock ? 'padding-left:34px;' : ''}">${renderLinkedLineHtml(cleanLine)}</p>`
      }
      if (isSectionHighlight) {
        inBulletBlock = false
        return `<p style="margin:6px 0 2px 0;color:rgba(29,55,99,0.8);font-weight:600;font-size:15px;line-height:1.4;text-transform:uppercase;">${renderLinkedLineHtml(cleanLine)}</p>`
      }
      if (isSectionSubtitle) {
        inBulletBlock = false
        return `<p style="margin:14px 0 2px 0;color:#c9a227;font-weight:600;font-size:17px;line-height:1.35;">${renderLinkedLineHtml(normalizeTitleLine(cleanLine))}</p>`
      }
      if (isBullet) {
        inBulletBlock = true
        return `<p style="margin:4px 0;color:#667089;line-height:1.7;padding-left:14px;">• ${renderLinkedLineHtml(cleanLine)}</p>`
      }
      const isSubItem = inBulletBlock
      return `<p style="margin:4px 0;color:#667089;line-height:1.7;${isSubItem ? 'padding-left:34px;' : ''}">${renderLinkedLineHtml(cleanLine)}</p>`
    })
    .join('')
}

interface GuestParticipant {
  name?: string
  attendance?: boolean | null
  fridayPresence?: boolean | null
  brunchPresence?: boolean | null
  meal?: string | null
  allergiesText?: string | null
  transport?: boolean | null
  songForDJ?: string | null
}

interface TimelineEntry {
  day?: string
  date?: string
  time?: string
  visibilityTarget?: 'all' | 'friday' | 'potos_toulouse' | 'others'
  visibilityTargets?: ('all' | 'friday' | 'potos_toulouse' | 'others')[]
  title: string
  description?: string
}

interface SettingsData {
  coupleNames?: string
  weddingDate?: string
  accommodationAddresses?: string
  importantContacts?: string
  timeline?: TimelineEntry[]
}

function buildEmailHtml(
  guest: {
    name: string
    participants?: GuestParticipant[]
    sleepOnSite?: boolean | null
    plusOneName?: string | null
    askFridayPresence?: boolean | null
    offerAccommodationOnSite?: boolean | null
    allowPlusOne?: boolean | null
    isPotosToulouse?: boolean | null
  },
  settings: SettingsData,
  options: { userHash: string; mode?: 'default' | 'sendUpdate' }
): string {
  const coupleNames = settings?.coupleNames || 'Rodolphe & Vincent'
  const weddingDate = settings?.weddingDate || '19 septembre 2026'

  const participants = (guest.participants || []) as GuestParticipant[]
  const fridayPresent = participants.some((p) => p.fridayPresence === true)
  const brunchPresent = participants.some((p) => p.brunchPresence === true)
  const saturdayPresent = participants.some((p) => p.attendance === true)
  const hasFridayOption = guest.askFridayPresence === true
  const isPotosToulouse = guest.isPotosToulouse === true
  const practicalSections: { title: string; content: string | null | undefined }[] = [
    { title: "Suggestions d'hébergements", content: settings?.accommodationAddresses },
    { title: 'Contacts importants', content: settings?.importantContacts },
  ]
  const visibleSections = practicalSections.filter((s) => s.content?.trim())

  // Timeline filtrée selon les présences (vendredi, samedi, dimanche)
  const rawTimeline = settings?.timeline || []
  const effectiveTimeline = rawTimeline.length
    ? rawTimeline.filter((item) => {
        const targets =
          item.visibilityTargets && item.visibilityTargets.length > 0
            ? item.visibilityTargets
            : [item.visibilityTarget ?? 'all']
        const matchesTarget = targets.some(
          (target) =>
            target === 'all' ||
            (target === 'friday' && hasFridayOption) ||
            (target === 'potos_toulouse' && isPotosToulouse) ||
            (target === 'others' && !hasFridayOption && !isPotosToulouse)
        )
        if (!matchesTarget) return false

        const d = (item.day || '').toLowerCase()
        if (d.includes('vendredi')) return hasFridayOption
        if (d.includes('samedi')) return saturdayPresent
        if (d.includes('dimanche')) return brunchPresent
        return true
      })
    : (() => {
        const items: TimelineEntry[] = []
        if (hasFridayOption) {
          items.push({ day: 'Vendredi', time: '17h30', title: 'Arrivée au domaine', description: 'Accueil au Domaine du Beyssac et installation.' })
          items.push({ day: 'Vendredi', time: '19h30', title: 'Dîner au domaine', description: 'Dîner convivial avec les invités présents la veille.' })
        }
        items.push({ day: 'Samedi', time: '16h00', title: 'Cérémonie', description: 'Cérémonie au Domaine du Beyssac.' })
        items.push({ day: 'Samedi', time: '17h15', title: "Vin d'honneur", description: 'Cocktail et photos dans le parc.' })
        items.push({ day: 'Samedi', time: '19h45', title: 'Dîner & soirée', description: 'Dîner, animations et soirée dansante.' })
        if (brunchPresent) {
          items.push({ day: 'Dimanche', time: '11h00', title: 'Brunch', description: 'Brunch de lendemain au domaine.' })
        }
        return items
      })()

  const timelineHtml =
    effectiveTimeline.length > 0
      ? `
      <div style="margin:16px 0;padding:12px 14px;background:linear-gradient(135deg,#1a365d 0%,#0f2744 100%);border-radius:6px;">
        <p style="margin:0 0 8px 0;color:#f7f3ec;font-size:13px;font-weight:600;">Le planning</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:12px;">
          ${effectiveTimeline
            .map(
              (item, idx) => {
                const isLast = idx === effectiveTimeline.length - 1
                const border = isLast ? 'none' : '1px solid rgba(247,243,236,0.15)'
                return `
          <tr>
            <td style="padding:3px 0;border-bottom:${border};vertical-align:top;width:72px;color:white;font-weight:600;">${escapeHtml(item.day || '')}</td>
            <td style="padding:3px 0;border-bottom:${border};vertical-align:top;width:72px;color:#c9a227;font-weight:600;">${escapeHtml(item.time || '')}</td>
            <td style="padding:3px 0 3px 10px;border-bottom:${border};color:#f7f3ec;font-weight:500;">${escapeHtml(item.title)}${item.description ? ` <span style="color:rgba(247,243,236,0.75);font-weight:400;">— ${escapeHtml(item.description)}</span>` : ''}</td>
          </tr>`
              }
            )
            .join('')}
        </table>
      </div>`
      : ''

  const frontendUrl = (process.env.FRONTEND_URL || 'https://r-v-mariage.digibuddy.fr').replace(/\/$/, '')
  const spaceLink = `${frontendUrl}/${options.userHash}/accueil`
  const isUpdateMode = options.mode === 'sendUpdate'
  const updateNoticeHtml = isUpdateMode
    ? `<div style="margin:0 0 16px 0;padding:10px 12px;background:#fff8e8;border-radius:8px;border:1px solid rgba(201,162,39,0.45);color:#4a5568;font-size:13px;line-height:1.5;">
        Mise à jour : voici la dernière version de votre récapitulatif (programme et informations pratiques).
      </div>`
    : ''
  const reconnectionHtml = `
      <div style="margin:24px 0;padding:16px;background:#f7f3ec;border-radius:8px;border:1px solid rgba(201,162,39,0.3);">
        <p style="margin:0 0 8px 0;font-weight:600;color:#1a365d;font-size:14px;">Accéder à votre espace invité</p>
        <p style="margin:0 0 12px 0;color:#4a5568;font-size:13px;">Pour retrouver toutes les infos et modifier votre RSVP :</p>
        <a href="${spaceLink}" style="display:inline-block;padding:10px 20px;background:#c9a227;color:#1a365d;text-decoration:none;font-weight:600;border-radius:8px;">Accéder à mon espace</a>
      </div>`

  const weekendIntroHtml = hasFridayOption
    ? `
      <p style="margin:0 0 20px 0;color:#4a5568;line-height:1.6;">
        Nous avons envie de profiter au maximum de ce week-end avec vous.
        <br />
        Vous êtes donc attendus au Domaine du Beyssac dès le vendredi après-midi (horaire d’arrivée libre).
        <br />
        Nous passerons ensuite ensemble les journées du samedi et du dimanche, avant un départ en fin d’après-midi le dimanche.
      </p>`
    : isPotosToulouse
      ? `
      <p style="margin:0 0 20px 0;color:#4a5568;line-height:1.6;">
        Nous vous attendons au Domaine du Beyssac dès le samedi matin (horaire d’arrivée libre).
        <br />
        Idéalement, nous aimerions vous avoir avec nous pour le déjeuner du samedi afin de commencer ce week-end tous ensemble.
        <br />
        Nous partagerons ensuite le reste de la journée du samedi ainsi que le dimanche, avant un départ en fin d’après-midi.
      </p>`
      : `
      <p style="margin:0 0 20px 0;color:#4a5568;line-height:1.6;">
        Nous vous donnons rendez-vous au Domaine du Beyssac à 15h30 pour la cérémonie laïque.
        <br />
        Nous passerons ensuite ensemble l’après-midi et la soirée du samedi, ainsi que la journée du dimanche.
        <br />
        Le départ pourra se faire en fin d’après-midi le dimanche.
      </p>`

  let rsvpRecapHtml = ''
  if (saturdayPresent) {
    const presentNames = participants.filter((p) => p.attendance === true).map((p) => p.name || '').filter(Boolean)
    const fridayPresentNames = participants
      .filter((p) => p.attendance === true && p.fridayPresence === true)
      .map((p) => p.name || '')
      .filter(Boolean)
    const fridayAnswer = hasFridayOption
      ? fridayPresentNames.length > 0
        ? `Oui (${escapeHtml(fridayPresentNames.join(', '))})`
        : 'Non'
      : null
    const sleepOnSiteAnswer = guest.offerAccommodationOnSite
      ? guest.sleepOnSite === true
        ? 'Oui'
        : guest.sleepOnSite === false
          ? 'Non'
          : 'Non renseigné'
      : null
    const plusOneAnswer = guest.allowPlusOne
      ? guest.plusOneName
        ? `Oui (${escapeHtml(guest.plusOneName)})`
        : 'Non'
      : null

    rsvpRecapHtml = `
      <div style="margin:20px 0;padding:16px;background:#f7f3ec;border-radius:8px;border:1px solid rgba(201,162,39,0.3);">
        <p style="margin:0 0 8px 0;font-weight:600;color:#1a365d;font-size:14px;">Rappel de votre réponse</p>
        <p style="margin:0;color:#4a5568;font-size:13px;line-height:1.5;">
          Présents : ${escapeHtml(presentNames.join(', '))}
          ${guest.plusOneName ? `, ${escapeHtml(guest.plusOneName)} (+1)` : ''}
        </p>
        ${fridayAnswer ? `<p style="margin:4px 0 0 0;color:#4a5568;font-size:13px;">Présence vendredi : ${fridayAnswer}</p>` : ''}
        ${sleepOnSiteAnswer ? `<p style="margin:4px 0 0 0;color:#4a5568;font-size:13px;">Logement sur place : ${sleepOnSiteAnswer}</p>` : ''}
        ${plusOneAnswer ? `<p style="margin:4px 0 0 0;color:#4a5568;font-size:13px;">+1 : ${plusOneAnswer}</p>` : ''}
      </div>`
  }

  const practicalInfoHtml =
    visibleSections.length > 0
      ? visibleSections
          .map(
            (s) => `
      <div style="margin:14px 0;padding:16px;background:rgba(247,243,236,0.9);border-radius:8px;border:1px solid rgba(201,162,74,0.5);box-shadow:0 10px 30px rgba(0,0,0,0.08);">
        <p style="margin:0 0 12px 0;font-weight:700;letter-spacing:0.01em;color:#1d3763;font-size:16px;">${escapeHtml(s.title)}</p>
        ${formatStructuredContent(s.content || '')}
      </div>`
          )
          .join('')
      : '<p style="color:#4a5568;">Les informations pratiques seront bientôt disponibles.</p>'

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Récapitulatif - ${escapeHtml(coupleNames)}</title>
</head>
<body style="margin:0;padding:0;background:#f5f2ed;font-family:'Georgia','Times New Roman',serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f2ed;">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;">
          <!-- En-tête -->
          <tr>
            <td style="background:linear-gradient(160deg,#0f2744 0%,#1a365d 58%,#143152 100%);padding:32px 24px;border-radius:12px 12px 0 0;text-align:center;border:1px solid rgba(201,162,74,0.4);">
              <p style="margin:0;font-family:'Georgia',serif;font-size:32px;font-weight:500;letter-spacing:0.12em;color:#1a365d;">
                <span style="color:#f7f3ec;">R</span><span style="color:#c9a227;">&amp;</span><span style="color:#f7f3ec;">V</span>
              </p>
              <p style="margin:12px 0 0 0;font-size:14px;letter-spacing:0.16em;text-transform:uppercase;color:#c9a227;">${escapeHtml(coupleNames)}</p>
              <p style="margin:8px 0 0 0;font-size:13px;color:rgba(247,243,236,0.9);">${escapeHtml(weddingDate)}</p>
            </td>
          </tr>
          <!-- Corps -->
          <tr>
            <td style="background:#faf8f5;padding:28px 24px;border-left:1px solid rgba(201,162,74,0.3);border-right:1px solid rgba(201,162,74,0.3);">
              <p style="margin:0 0 16px 0;font-size:18px;color:#1a365d;font-weight:500;">Bonjour ${escapeHtml(guest.name)},</p>
              ${updateNoticeHtml}
              ${weekendIntroHtml}
              ${rsvpRecapHtml}
              ${timelineHtml}
              <p style="margin:24px 0 12px 0;font-weight:600;color:#1a365d;font-size:16px;">Infos pratiques</p>
              ${practicalInfoHtml}
              ${reconnectionHtml}
              <p style="margin:28px 0 0 0;color:#4a5568;line-height:1.6;">
                À très bientôt !<br/>
                <strong style="color:#1a365d;">${escapeHtml(coupleNames)}</strong>
              </p>
            </td>
          </tr>
          <!-- Pied de page -->
          <tr>
            <td style="background:#162C4F;padding:24px;border-radius:0 0 12px 12px;text-align:center;border:1px solid rgba(201,162,74,0.5);border-top:none;">
              <p style="margin:0;font-size:18px;font-weight:500;color:#f7f3ec;">
                <span style="color:#c9a227;">${escapeHtml((weddingDate || '').split(' ')[0] || '')}</span> ${escapeHtml((weddingDate || '').split(' ').slice(1).join(' ') || '')}
              </p>
              <p style="margin:12px 0 0 0;font-size:12px;color:rgba(247,243,236,0.75);letter-spacing:0.04em;">
                Réalisé avec ❤️ par DigiBuddy
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function buildEmailText(
  guest: {
    name: string
    participants?: GuestParticipant[]
    askFridayPresence?: boolean | null
    isPotosToulouse?: boolean | null
  },
  settings: SettingsData,
  options: { userHash: string; mode?: 'default' | 'sendUpdate' }
): string {
  const coupleNames = settings?.coupleNames || 'Rodolphe & Vincent'
  const participants = (guest.participants || []) as GuestParticipant[]
  const hasFridayOption = guest.askFridayPresence === true
  const isPotosToulouse = guest.isPotosToulouse === true
  const saturdayPresent = participants.some((p) => p.attendance === true)
  const brunchPresent = participants.some((p) => p.brunchPresence === true)
  const frontendUrl = (process.env.FRONTEND_URL || 'https://r-v-mariage.digibuddy.fr').replace(/\/$/, '')
  const spaceLink = `${frontendUrl}/${options.userHash}/accueil`
  const updateLine =
    options.mode === 'sendUpdate'
      ? ['Mise à jour : voici la dernière version de votre récapitulatif (programme et informations pratiques).', '']
      : []

  const intro = hasFridayOption
    ? [
        'Nous avons envie de profiter au maximum de ce week-end avec vous.',
        'Vous êtes donc attendus au Domaine du Beyssac dès le vendredi après-midi (horaire d’arrivée libre).',
        'Nous passerons ensuite ensemble les journées du samedi et du dimanche, avant un départ en fin d’après-midi le dimanche.',
      ]
    : isPotosToulouse
      ? [
          'Nous vous attendons au Domaine du Beyssac dès le samedi matin (horaire d’arrivée libre).',
          'Idéalement, nous aimerions vous avoir avec nous pour le déjeuner du samedi afin de commencer ce week-end tous ensemble.',
          'Nous partagerons ensuite le reste de la journée du samedi ainsi que le dimanche, avant un départ en fin d’après-midi.',
        ]
      : [
          'Nous vous donnons rendez-vous au Domaine du Beyssac à 15h30 pour la cérémonie laïque.',
          'Nous passerons ensuite ensemble l’après-midi et la soirée du samedi, ainsi que la journée du dimanche.',
          'Le départ pourra se faire en fin d’après-midi le dimanche.',
        ]

  const timeline = (settings?.timeline || []).filter((item) => {
    const targets =
      item.visibilityTargets && item.visibilityTargets.length > 0
        ? item.visibilityTargets
        : [item.visibilityTarget ?? 'all']
    const matchesTarget = targets.some(
      (target) =>
        target === 'all' ||
        (target === 'friday' && hasFridayOption) ||
        (target === 'potos_toulouse' && isPotosToulouse) ||
        (target === 'others' && !hasFridayOption && !isPotosToulouse)
    )
    if (!matchesTarget) return false
    const d = (item.day || '').toLowerCase()
    if (d.includes('vendredi')) return hasFridayOption
    if (d.includes('samedi')) return saturdayPresent
    if (d.includes('dimanche')) return brunchPresent
    return true
  })

  const timelineText = timeline.length
    ? [
        'Le planning :',
        ...timeline.map(
          (i) =>
            `- ${i.day || ''} ${i.time || ''} — ${i.title}${i.description ? ` (${i.description})` : ''}`
        ),
      ]
    : []

  const practical = [
    settings?.accommodationAddresses?.trim()
      ? ["Suggestions d'hébergements :", settings.accommodationAddresses]
      : [],
    settings?.importantContacts?.trim()
      ? ['Contacts importants :', settings.importantContacts]
      : [],
  ].flat()

  return [
    `Bonjour ${guest.name},`,
    '',
    ...updateLine,
    ...intro,
    '',
    ...timelineText,
    '',
    ...practical,
    '',
    'Retrouvez aussi votre espace invité ici :',
    spaceLink,
    '',
    'À très bientôt !',
    coupleNames,
  ].join('\n')
}

/**
 * POST /api/guests/send-program/:userHash
 * Body: { email?: string, mode?: "default" | "sendUpdate" }
 * Envoie le programme + infos pratiques (filtrées selon RSVP) par email.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { userHash } = await context.params
    if (!userHash) {
      return NextResponse.json({ success: false, error: 'userHash requis' }, { status: 400 })
    }

    const body = await request.json()
    const mode = body?.mode === 'sendUpdate' ? 'sendUpdate' : 'default'
    const bodyEmail = typeof body?.email === 'string' ? body.email.trim() : ''

    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'guests',
      where: { userHash: { equals: userHash } },
      limit: 1,
    })

    const guest = result.docs[0]
    const email = bodyEmail || (typeof guest.email === 'string' ? guest.email.trim() : '')
    if (!email) {
      return NextResponse.json({
        success: false,
        error: "Veuillez saisir une adresse email.",
      }, { status: 400 })
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({
        success: false,
        error: "Adresse email invalide.",
      }, { status: 400 })
    }

    if (!guest) {
      return NextResponse.json({ success: false, error: 'Invitation non trouvée' }, { status: 404 })
    }

    const settingsRes = (await payload.findGlobal({
      slug: 'settings',
      depth: 2,
    })) as SettingsData | null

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

    const html = buildEmailHtml(
      guest as { name: string; participants?: GuestParticipant[]; sleepOnSite?: boolean | null; plusOneName?: string | null },
      settingsRes || {},
      { userHash, mode }
    )

    try {
      await transporter.sendMail({
        from: `"${(settingsRes?.coupleNames || 'Rodolphe & Vincent').replace(/"/g, '')}" <${mailFrom}>`,
        to: email,
        subject:
          mode === 'sendUpdate'
            ? `Mise à jour de votre récapitulatif - ${settingsRes?.coupleNames || 'Rodolphe & Vincent'}`
            : `Récapitulatif du mariage - ${settingsRes?.coupleNames || 'Rodolphe & Vincent'}`,
        text: buildEmailText(
          guest as {
            name: string
            participants?: GuestParticipant[]
            askFridayPresence?: boolean | null
            isPotosToulouse?: boolean | null
          },
          settingsRes || {},
          { userHash, mode }
        ),
        html,
      })
    } finally {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = prevReject ?? '1'
    }

    await payload.update({
      collection: 'guests',
      id: guest.id,
      data: { email },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erreur envoi programme par email:', error)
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

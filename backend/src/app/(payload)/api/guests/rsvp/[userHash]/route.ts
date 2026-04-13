import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

type ParticipantInput = {
  name: string
  attendance: boolean
  fridayPresence?: boolean
  brunchPresence?: boolean
  meal?: 'classic' | 'vegetarian' | 'allergies'
  allergiesText?: string
  transport?: boolean
  songForDJ?: string
}

type RouteContext = {
  params: Promise<{ userHash: string }>
}

/**
 * Endpoint pour soumettre le RSVP par userHash.
 * PATCH /api/guests/rsvp/:userHash
 * Les participants contiennent désormais toutes les infos par personne.
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { userHash } = await context.params
    if (!userHash) {
      return NextResponse.json({ error: 'userHash requis' }, { status: 400 })
    }

    const body = await request.json()
    const {
      participants,
      sleepOnSite,
      plusOneName,
      plusOneMeal,
      plusOneAllergiesText,
      plusOneSongForDJ,
    } = body

    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'guests',
      where: { userHash: { equals: userHash } },
      limit: 1,
    })

    const guest = result.docs[0]
    if (!guest) {
      return NextResponse.json({ error: 'Invitation non trouvée' }, { status: 404 })
    }

    const hasPlusOne = typeof plusOneName === 'string' && plusOneName.trim().length > 0

    // Fusionner les participants existants avec les données RSVP par nom
    const existingParticipants = (guest.participants || []) as { id?: string; name: string }[]
    const submittedParticipants = (participants || []) as ParticipantInput[]

    const mergedParticipants = existingParticipants.map((existing) => {
      const submitted = submittedParticipants.find(
        (p) => p.name?.trim().toLowerCase() === existing.name?.trim().toLowerCase()
      )
      if (!submitted) return existing
      return {
        ...existing,
        name: existing.name,
        attendance: submitted.attendance,
        fridayPresence: submitted.attendance ? submitted.fridayPresence : null,
        brunchPresence: submitted.attendance ? submitted.brunchPresence : null,
        meal: submitted.attendance ? submitted.meal : null,
        allergiesText: submitted.attendance ? submitted.allergiesText : null,
        transport: submitted.attendance ? submitted.transport : null,
        songForDJ: submitted.attendance ? submitted.songForDJ : null,
      }
    })

    await payload.update({
      collection: 'guests',
      id: guest.id,
      data: {
        participants: mergedParticipants,
        sleepOnSite:
          typeof sleepOnSite === 'boolean' ? sleepOnSite : guest.sleepOnSite,
        plusOneName: hasPlusOne ? plusOneName.trim() : null,
        plusOneMeal: hasPlusOne ? (plusOneMeal ?? guest.plusOneMeal) : null,
        plusOneAllergiesText: hasPlusOne
          ? (plusOneAllergiesText ?? guest.plusOneAllergiesText)
          : null,
        plusOneSongForDJ: hasPlusOne ? (plusOneSongForDJ ?? guest.plusOneSongForDJ) : null,
        rsvpCompleted: true,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erreur API RSVP:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

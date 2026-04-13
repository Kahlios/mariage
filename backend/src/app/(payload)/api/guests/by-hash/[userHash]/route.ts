import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

type RouteContext = {
  params: Promise<{ userHash: string }>
}

/**
 * Endpoint public pour récupérer le profil invité par userHash.
 * GET /api/guests/by-hash/:userHash
 * CORS géré par src/middleware.ts
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { userHash } = await context.params
    if (!userHash) {
      return NextResponse.json({ error: 'userHash requis' }, { status: 400 })
    }

    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'guests',
      where: {
        userHash: { equals: userHash },
      },
      limit: 1,
    })

    const guest = result.docs[0]
    if (!guest) {
      return NextResponse.json({ error: 'Invitation non trouvée' }, { status: 404 })
    }

    type ParticipantData = {
      name: string
      attendance?: boolean | null
      fridayPresence?: boolean | null
      brunchPresence?: boolean | null
      meal?: string | null
      allergiesText?: string | null
      transport?: boolean | null
      songForDJ?: string | null
    }

    const response = {
      name: guest.name,
      email: guest.email ?? null,
      isPotosToulouse: guest.isPotosToulouse ?? false,
      participants: (guest.participants || []).map((p: ParticipantData) => ({
        name: p.name,
        attendance: p.attendance ?? null,
        fridayPresence: p.fridayPresence ?? null,
        brunchPresence: p.brunchPresence ?? null,
        meal: p.meal ?? null,
        allergiesText: p.allergiesText ?? null,
        transport: p.transport ?? null,
        songForDJ: p.songForDJ ?? null,
      })),
      askFridayPresence: guest.askFridayPresence ?? false,
      offerAccommodationOnSite: guest.offerAccommodationOnSite ?? false,
      allowPlusOne: guest.allowPlusOne ?? false,
      rsvpCompleted: guest.rsvpCompleted ?? false,
      sleepOnSite: guest.sleepOnSite ?? null,
      plusOneName: guest.plusOneName ?? null,
      plusOneMeal: guest.plusOneMeal ?? null,
      plusOneAllergiesText: guest.plusOneAllergiesText ?? null,
      plusOneSongForDJ: guest.plusOneSongForDJ ?? null,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Erreur API guest by-hash:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

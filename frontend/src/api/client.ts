import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || ''

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface ParticipantData {
  name: string
  attendance: boolean | null
  fridayPresence?: boolean | null
  brunchPresence?: boolean | null
  meal?: 'classic' | 'vegetarian' | 'allergies' | null
  allergiesText?: string | null
  transport?: boolean | null
  songForDJ?: string | null
}

export interface GuestProfile {
  name: string
  email?: string | null
  isPotosToulouse?: boolean
  participants: ParticipantData[]
  askFridayPresence: boolean
  offerAccommodationOnSite: boolean
  allowPlusOne: boolean
  rsvpCompleted: boolean
  sleepOnSite?: boolean | null
  plusOneName: string | null
  plusOneMeal?: 'classic' | 'vegetarian' | 'allergies' | null
  plusOneAllergiesText?: string | null
  plusOneSongForDJ?: string | null
}

export interface ParticipantInput {
  name: string
  attendance: boolean
  fridayPresence?: boolean
  brunchPresence?: boolean
  meal?: 'classic' | 'vegetarian' | 'allergies'
  allergiesText?: string
  transport?: boolean
  songForDJ?: string
}

export interface RSVPPayload {
  participants: ParticipantInput[]
  sleepOnSite?: boolean
  plusOneName?: string
  plusOneMeal?: 'classic' | 'vegetarian' | 'allergies'
  plusOneAllergiesText?: string
  plusOneSongForDJ?: string
}

function isValidGuestProfile(data: unknown): data is GuestProfile {
  return (
    typeof data === 'object' &&
    data !== null &&
    'name' in data &&
    typeof (data as GuestProfile).name === 'string'
  )
}

export const fetchGuestByHash = async (userHash: string): Promise<GuestProfile> => {
  const { data } = await apiClient.get<unknown>(`/api/guests/by-hash/${userHash}`)
  if (!isValidGuestProfile(data)) {
    throw new Error('Invalid guest response')
  }
  return data
}

export const submitRSVP = async (userHash: string, payload: RSVPPayload) => {
  await apiClient.patch(`/api/guests/rsvp/${userHash}`, {
    participants: payload.participants,
    sleepOnSite: payload.sleepOnSite ?? null,
    plusOneName: payload.plusOneName ?? null,
    plusOneMeal: payload.plusOneMeal ?? null,
    plusOneAllergiesText: payload.plusOneAllergiesText ?? null,
    plusOneSongForDJ: payload.plusOneSongForDJ ?? null,
  })
}

export const sendRecapEmail = async (userHash: string): Promise<{ success: boolean; error?: string }> => {
  const { data } = await apiClient.post<{ success: boolean; error?: string }>(
    `/api/guests/send-recap/${userHash}`
  )
  return data
}

export const sendProgramEmail = async (
  userHash: string,
  email: string,
  mode?: 'default' | 'sendUpdate'
): Promise<{ success: boolean; error?: string }> => {
  const { data } = await apiClient.post<{ success: boolean; error?: string }>(
    `/api/guests/send-program/${userHash}`,
    { email, mode }
  )
  return data
}

export const uploadPhoto = async (userHash: string, file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  // Payload attend les champs additionnels dans _payload (JSON stringifié)
  formData.append('_payload', JSON.stringify({ alt: `Photo de ${userHash}` }))

  const apiBase = import.meta.env.VITE_API_URL || ''
  const mediaRes = await fetch(`${apiBase}/api/media`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  })
  if (!mediaRes.ok) {
    const err = await mediaRes.json().catch(() => ({}))
    throw new Error(err?.errors?.[0]?.message || `Upload échoué (${mediaRes.status})`)
  }
  const mediaData = await mediaRes.json()
  const mediaId = mediaData.doc?.id
  if (!mediaId) throw new Error('Échec de l\'upload')

  await apiClient.post('/api/photos', {
    uploadedBy: userHash,
    image: mediaId,
    approved: true,
  })
}

export const fetchPhotos = async (approvedOnly = true) => {
  const params: Record<string, unknown> = { depth: 1 }
  if (approvedOnly) {
    params.where = { approved: { equals: true } }
  }
  const { data } = await apiClient.get('/api/photos', { params })
  return data
}

export const fetchSettings = async () => {
  const { data } = await apiClient.get('/api/globals/settings', { params: { depth: 2 } })
  return data
}

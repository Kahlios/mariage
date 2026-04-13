import type { CollectionConfig } from 'payload'
import crypto from 'crypto'

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789'

function normalizeName(name?: string): string {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // retire les accents
    .replace(/[^a-z0-9]+/g, '-') // espaces/punctuations → tirets
    .replace(/^-+|-+$/g, '')
}

function hashToBase36(hash: Buffer, length = 8): string {
  let result = ''
  for (let i = 0; i < length; i++) {
    result += ALPHABET[hash[i]! % ALPHABET.length]
  }
  return result
}

/**
 * Génération déterministe:
 * - même "name" → même hash
 * - ajoute un salt serveur (HASH_SALT) pour éviter qu'on puisse deviner les hashes
 * - en cas de collision (très rare), on dérive de manière déterministe via suffixe
 */
function generateUserHashDeterministic(name?: string, suffix = '', length = 8): string {
  const salt = process.env.HASH_SALT || process.env.PAYLOAD_SECRET || ''
  const n = normalizeName(name)
  const input = `${salt}|${n}|${suffix}`
  const digest = crypto.createHash('sha256').update(input).digest()
  return hashToBase36(digest, length)
}

export const Guests: CollectionConfig = {
  slug: 'guests',
  admin: {
    useAsTitle: 'name',
      defaultColumns: [
      'name',
      'email',
      'userHash',
      'askFridayPresence',
      'offerAccommodationOnSite',
      'allowPlusOne',
      'rsvpCompleted',
    ],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        const incoming = typeof data?.userHash === 'string' ? data.userHash.trim() : ''
        const existingHash =
          typeof (originalDoc as any)?.userHash === 'string'
            ? String((originalDoc as any).userHash).trim()
            : ''
        const nameForHash =
          (typeof (data as any)?.name === 'string' && String((data as any).name).trim()) ||
          (typeof (originalDoc as any)?.name === 'string' && String((originalDoc as any).name).trim()) ||
          ''
        const originalId =
          typeof (originalDoc as any)?.id === 'string' || typeof (originalDoc as any)?.id === 'number'
            ? (originalDoc as any).id
            : undefined

        const isExplicitEmptyOnUpdate =
          operation === 'update' &&
          !!data &&
          Object.prototype.hasOwnProperty.call(data, 'userHash') &&
          !incoming

        const shouldGenerate =
          !incoming &&
          (operation === 'create' ||
            isExplicitEmptyOnUpdate ||
            (operation === 'update' && !existingHash))

        if (shouldGenerate) {
          let hash = generateUserHashDeterministic(nameForHash)
          for (let attempt = 0; attempt < 40; attempt++) {
            const where: any = originalId
              ? {
                  and: [
                    { userHash: { equals: hash } },
                    { id: { not_equals: originalId } },
                  ],
                }
              : { userHash: { equals: hash } }

            const existing = await req.payload.find({
              collection: 'guests',
              where,
              limit: 1,
            })
            if (existing.docs.length === 0) break
            hash = generateUserHashDeterministic(nameForHash, String(attempt))
          }
          data.userHash = hash
        }

        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Nom (ex: Julie & Marc)',
      admin: {
        description: 'Libellé de l\'invitation',
      },
    },
    {
      name: 'email',
      type: 'email',
      label: 'Email',
    },
    {
      name: 'userHash',
      type: 'text',
      required: false,
      unique: true,
      label: 'Hash unique (pour URL)',
      admin: {
        description: 'Laissé vide = généré automatiquement (8 caractères alphanumériques). Sinon, ex: a8f7k3x2',
      },
    },
    {
      name: 'participants',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 2,
      label: 'Invités (1 ou 2)',
      admin: {
        description: 'Saisir le prénom de chaque invité principal',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Prénom',
        },
        {
          name: 'attendance',
          type: 'checkbox',
          label: 'Présence samedi',
          admin: {
            description: 'Rempli lors du RSVP',
            readOnly: true,
          },
        },
        {
          name: 'fridayPresence',
          type: 'checkbox',
          label: 'Présent vendredi',
          admin: { readOnly: true },
        },
        {
          name: 'brunchPresence',
          type: 'checkbox',
          label: 'Présent au brunch',
          admin: { readOnly: true },
        },
        {
          name: 'meal',
          type: 'select',
          label: 'Type de repas',
          options: [
            { label: 'Classique', value: 'classic' },
            { label: 'Végétarien', value: 'vegetarian' },
            { label: 'Allergies', value: 'allergies' },
          ],
          admin: { readOnly: true },
        },
        {
          name: 'allergiesText',
          type: 'text',
          label: 'Allergies (détails)',
          admin: { readOnly: true },
        },
        {
          name: 'transport',
          type: 'checkbox',
          label: 'Vient en voiture',
          admin: { readOnly: true },
        },
        {
          name: 'songForDJ',
          type: 'text',
          label: 'Chanson pour le DJ',
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'askFridayPresence',
          type: 'checkbox',
          defaultValue: false,
          label: 'Demander la présence vendredi',
          admin: {
            description: 'Si oui, on demandera s\'il souhaite être présent le vendredi',
          },
        },
        {
          name: 'offerAccommodationOnSite',
          type: 'checkbox',
           defaultValue: false,
          label: 'Propose le logement sur place (Beyssac)',
          admin: {
            description: 'Si oui, on demandera s\'il souhaite se loger sur place pour tout le séjour',
          },
        },
        {
          name: 'allowPlusOne',
          type: 'checkbox',
         defaultValue: false,
          label: 'Autoriser un +1',
          admin: {
            description: 'Permet à l\'invité d\'ajouter un accompagnant',
          },
        },
        {
          name: 'isPotosToulouse',
          type: 'checkbox',
          defaultValue: false,
          label: 'Invité type "Potos Toulouse"',
          admin: {
            description: 'Paramètre d’affichage pour adapter certains visuels/textes.',
          },
        },
      ],
    },
    // --- Données RSVP ---
    {
      name: 'rsvpCompleted',
      type: 'checkbox',
      defaultValue: false,
      label: 'RSVP complété',
    },
    {
      type: 'collapsible',
      label: 'Présences',
      admin: {
        condition: (_, siblingData) => siblingData?.rsvpCompleted === true,
      },
      fields: [
        {
          name: 'fridayPresence',
          type: 'checkbox',
          label: 'Présent vendredi',
          admin: {
            description: 'Rempli si on a demandé la présence vendredi',
          },
        },
        {
          name: 'sleepOnSite',
          type: 'checkbox',
          label: 'Se loge sur place (Beyssac)',
          admin: {
            description: 'Uniquement si logement sur place proposé',
          },
        },
        {
          name: 'brunchPresence',
          type: 'checkbox',
          label: 'Présent au brunch dimanche',
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Repas & Préférences (samedi)',
      admin: {
        condition: (_, siblingData) => siblingData?.rsvpCompleted === true,
      },
      fields: [
        {
          name: 'meal',
          type: 'select',
          label: 'Type de repas',
          options: [
            { label: 'Classique', value: 'classic' },
            { label: 'Végétarien', value: 'vegetarian' },
            { label: 'Allergies', value: 'allergies' },
          ],
        },
        {
          name: 'allergiesText',
          type: 'text',
          label: 'Allergies (détails)',
          admin: { condition: (_, siblingData) => siblingData?.meal === 'allergies' },
        },
        {
          name: 'transport',
          type: 'checkbox',
          label: 'Vient en voiture',
        },
        {
          name: 'songForDJ',
          type: 'text',
          label: 'Chanson pour le DJ',
        },
      ],
    },
    {
      type: 'collapsible',
      label: '+1 (si autorisé et ajouté)',
      admin: {
        condition: (_, siblingData) =>
          siblingData?.allowPlusOne === true &&
          siblingData?.rsvpCompleted === true &&
          !!siblingData?.plusOneName,
      },
      fields: [
        {
          name: 'plusOneName',
          type: 'text',
          label: 'Nom & Prénom du +1',
        },
        {
          name: 'plusOneMeal',
          type: 'select',
          label: 'Type de repas du +1',
          options: [
            { label: 'Classique', value: 'classic' },
            { label: 'Végétarien', value: 'vegetarian' },
            { label: 'Allergies', value: 'allergies' },
          ],
        },
        {
          name: 'plusOneAllergiesText',
          type: 'text',
          label: 'Allergies du +1 (détails)',
          admin: {
            condition: (_, siblingData) => siblingData?.plusOneMeal === 'allergies',
          },
        },
        {
          name: 'plusOneSongForDJ',
          type: 'text',
          label: 'Chanson pour le DJ (+1)',
        },
      ],
    },
  ],
}

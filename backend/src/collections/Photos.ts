import type { CollectionConfig } from 'payload'

export const Photos: CollectionConfig = {
  slug: 'photos',
  admin: {
    useAsTitle: 'uploadedBy',
    defaultColumns: ['uploadedBy', 'approved', 'createdAt'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'uploadedBy',
      type: 'text',
      required: true,
      label: 'Hash invité',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Image',
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: true,
      label: 'Approuvé (modération)',
    },
  ],
}

import type { GlobalConfig } from 'payload'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Paramètres',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'saveTheDateVideo',
      type: 'upload',
      relationTo: 'media',
      label: 'Vidéo Save the Date',
    },
    {
      name: 'saveTheDateImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Image Save the Date',
      admin: {
        description:
          'Laisser vide pour utiliser l’image de fond par défaut côté site.',
      },
    },
    {
      name: 'coverLeftImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Faire-part - Volet gauche',
      admin: {
        description:
          'Optionnel. Si vide, le fond éditorial par défaut sera utilisé.',
      },
    },
    {
      name: 'coverRightImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Faire-part - Volet droit',
      admin: {
        description:
          'Optionnel. Si vide, le fond éditorial par défaut sera utilisé.',
      },
    },
    {
      name: 'coverCenterImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Faire-part - Intérieur (visible quand les volets s\'ouvrent)',
      admin: {
        description:
          'Optionnel. Si vide, la photo par défaut du Domaine du Beyssac sera utilisée.',
      },
    },
    {
      name: 'weddingProgram',
      type: 'upload',
      relationTo: 'media',
      label: 'Programme du mariage (PDF)',
    },
    {
      name: 'cashGiftLink',
      type: 'text',
      label: 'Lien cagnotte',
    },
    {
      name: 'coupleNames',
      type: 'text',
      label: 'Noms des mariés',
      defaultValue: 'Rodolphe et Vincent',
      admin: { description: 'Ex: Rodolphe et Vincent' },
    },
    {
      name: 'weddingDate',
      type: 'text',
      label: 'Date du mariage',
      defaultValue: '19 septembre 2026',
    },
    {
      name: 'weddingVenue',
      type: 'text',
      label: 'Lieu du mariage',
      defaultValue: 'Au Domaine du Beyssac',
    },
    {
      name: 'showWelcomeScreen',
      type: 'checkbox',
      label: 'Afficher l\'écran de bienvenue',
      defaultValue: false,
      admin: {
        description: 'Si désactivé : les volets s\'ouvrent puis zoom direct vers l\'accueil. Si activé : écran "Bienvenue" avec bouton Commencer.',
      },
    },
    {
      name: 'welcomeMessage',
      type: 'textarea',
      label: 'Message de bienvenue (page d\'accueil)',
      defaultValue:
      "Après plus de 11 ans à deux, il était temps d’officialiser tout ça.\n\n" +
      "Nous nous sommes dit “oui” le 28 mars 2026 à la mairie de Ramonville, et nous avons maintenant envie\n" +
      "de célébrer cette belle aventure avec vous.\n" +
      "Rendez-vous au Domaine du Beyssac pour une cérémonie laïque, une soirée mémorable... et surtout\n" +
      "beaucoup de moments partagés.\n" +
      "Nous sommes très heureux de vous avoir à nos côtés pour cette fête. ",
      admin: { description: 'Texte affiché en haut de la page d\'accueil' },
    },
    {
      name: 'welcomeImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Image de bienvenue (page d\'accueil)',
    },
    {
      name: 'timeline',
      type: 'array',
      label: 'Chronologie (timeline)',
      admin: {
        description: 'Jours, dates, heures, titres et descriptions affichés dans l\'ordre',
      },
      fields: [
        { name: 'day', type: 'text', label: 'Jour', required: true, admin: { description: 'Ex: Vendredi, Samedi, Dimanche' } },
        { name: 'date', type: 'text', label: 'Date', admin: { description: 'Ex: 19 septembre 2026' } },
        { name: 'time', type: 'text', label: 'Heure', required: true, admin: { description: 'Ex: 16h00, 17h15' } },
        {
          name: 'visibilityTargets',
          type: 'select',
          hasMany: true,
          label: 'Afficher pour',
          defaultValue: ['all'],
          options: [
            { label: 'Tout le monde', value: 'all' },
            { label: 'Invités avec présence vendredi', value: 'friday' },
            { label: 'Potos Toulouse', value: 'potos_toulouse' },
            { label: 'Autres invités', value: 'others' },
          ],
          admin: {
            description: 'Sélection multiple possible pour cibler cet item de timeline.',
          },
        },
        { name: 'title', type: 'text', label: 'Titre', required: true },
        { name: 'description', type: 'textarea', label: 'Description' },
      ],
      defaultValue: [
        { day: 'Vendredi', date: '18 septembre 2026', time: '17h30', title: 'Arrivée au domaine', description: 'Accueil au Domaine du Beyssac et installation.' },
        { day: 'Vendredi', date: '18 septembre 2026', time: '19h30', title: 'Dîner au domaine', description: 'Dîner convivial avec les invités présents la veille.' },
        { day: 'Samedi', date: '19 septembre 2026', time: '16h00', title: 'Cérémonie', description: 'Cérémonie au Domaine du Beyssac.' },
        { day: 'Samedi', date: '19 septembre 2026', time: '17h15', title: 'Vin d\'honneur', description: 'Cocktail et photos dans le parc du domaine.' },
        { day: 'Samedi', date: '19 septembre 2026', time: '19h45', title: 'Dîner & soirée', description: 'Dîner, animations et soirée dansante.' },
        { day: 'Dimanche', date: '20 septembre 2026', time: '11h00', title: 'Brunch', description: 'Brunch de lendemain au domaine.' },
      ],
    },
    {
      name: 'teamMembers',
      type: 'array',
      label: 'Équipe (témoins, responsables)',
      fields: [
        { name: 'name', type: 'text', label: 'Nom', required: true },
        { name: 'role', type: 'text', label: 'Rôle (ex: Témoin)' },
        { name: 'photo', type: 'upload', relationTo: 'media', label: 'Photo' },
        { name: 'phone', type: 'text', label: 'Téléphone' },
        { name: 'email', type: 'email', label: 'Email' },
      ],
    },
    {
      name: 'accommodationAddresses',
      type: 'textarea',
      label: 'Adresses d\'hébergement',
      admin: { description: 'Liste des adresses (une par ligne)' },
      defaultValue:
        "Domaine du Beyssac — Chambres sur place (sur invitation)\n" +
        "Hôtel / Gîte à proximité — suggestions à venir.\n",
    },
    {
      name: 'importantContacts',
      type: 'textarea',
      label: 'Contacts importants (adresses, téléphones)',
      admin: { description: 'Format libre : nom, adresse, tél...' },
      defaultValue:
        "Mariés — pour toute question liée au séjour ou à votre venue.\n" +
        "En cas d\'urgence le jour J, merci de privilégier les témoins.",
    },
    {
      name: 'faq',
      type: 'array',
      label: 'FAQ',
      admin: {
        description:
          'Une entrée par question. Réponse : texte sur plusieurs lignes (puces • ou -, sous-titres **Texte** ou ligne se terminant par :). Même mise en forme que les infos pratiques.',
      },
      fields: [
        {
          name: 'question',
          type: 'text',
          label: 'Question',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          label: 'Réponse',
          required: true,
          admin: { rows: 12 },
        },
      ],
    },
  ],
}

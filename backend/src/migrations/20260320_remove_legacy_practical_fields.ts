import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Nettoyage: suppression des anciens champs d'infos pratiques
 * désormais remplacés par :
 * - accommodation_addresses
 * - important_contacts
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "settings"
      DROP COLUMN IF EXISTS "general_info",
      DROP COLUMN IF EXISTS "friday_arrival_info",
      DROP COLUMN IF EXISTS "friday_planning_info",
      DROP COLUMN IF EXISTS "saturday_morning_info",
      DROP COLUMN IF EXISTS "saturday_general_info",
      DROP COLUMN IF EXISTS "ceremony_info",
      DROP COLUMN IF EXISTS "vin_honneur_info",
      DROP COLUMN IF EXISTS "dinner_info",
      DROP COLUMN IF EXISTS "evening_info",
      DROP COLUMN IF EXISTS "end_of_evening_info",
      DROP COLUMN IF EXISTS "brunch_info",
      DROP COLUMN IF EXISTS "parking_info",
      DROP COLUMN IF EXISTS "children_info",
      DROP COLUMN IF EXISTS "contact_email";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "settings"
      ADD COLUMN IF NOT EXISTS "general_info" varchar,
      ADD COLUMN IF NOT EXISTS "friday_arrival_info" varchar,
      ADD COLUMN IF NOT EXISTS "friday_planning_info" varchar,
      ADD COLUMN IF NOT EXISTS "saturday_morning_info" varchar,
      ADD COLUMN IF NOT EXISTS "saturday_general_info" varchar,
      ADD COLUMN IF NOT EXISTS "ceremony_info" varchar,
      ADD COLUMN IF NOT EXISTS "vin_honneur_info" varchar,
      ADD COLUMN IF NOT EXISTS "dinner_info" varchar,
      ADD COLUMN IF NOT EXISTS "evening_info" varchar,
      ADD COLUMN IF NOT EXISTS "end_of_evening_info" varchar,
      ADD COLUMN IF NOT EXISTS "brunch_info" varchar,
      ADD COLUMN IF NOT EXISTS "parking_info" varchar,
      ADD COLUMN IF NOT EXISTS "children_info" varchar,
      ADD COLUMN IF NOT EXISTS "contact_email" varchar;
  `)
}

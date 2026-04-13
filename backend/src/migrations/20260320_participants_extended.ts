import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: étendre guests_participants pour stocker par participant :
 * présence vendredi, brunch, repas, allergies, transport, chanson DJ.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "guests_participants"
      ADD COLUMN IF NOT EXISTS "friday_presence" boolean,
      ADD COLUMN IF NOT EXISTS "brunch_presence" boolean,
      ADD COLUMN IF NOT EXISTS "meal" "enum_guests_meal",
      ADD COLUMN IF NOT EXISTS "allergies_text" varchar,
      ADD COLUMN IF NOT EXISTS "transport" boolean,
      ADD COLUMN IF NOT EXISTS "song_for_d_j" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "guests_participants"
      DROP COLUMN IF EXISTS "friday_presence",
      DROP COLUMN IF EXISTS "brunch_presence",
      DROP COLUMN IF EXISTS "meal",
      DROP COLUMN IF EXISTS "allergies_text",
      DROP COLUMN IF EXISTS "transport",
      DROP COLUMN IF EXISTS "song_for_d_j";
  `)
}

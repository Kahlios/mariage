import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: ajouter le flag invité "is_potos_toulouse"
 * pour différencier un segment d'invités côté front.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "guests"
      ADD COLUMN IF NOT EXISTS "is_potos_toulouse" boolean DEFAULT false;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "guests"
      DROP COLUMN IF EXISTS "is_potos_toulouse";
  `)
}

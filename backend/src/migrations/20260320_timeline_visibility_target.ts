import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: ciblage des items de timeline selon type d'invité.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "settings_timeline"
      ADD COLUMN IF NOT EXISTS "visibility_target" varchar DEFAULT 'all';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "settings_timeline"
      DROP COLUMN IF EXISTS "visibility_target";
  `)
}

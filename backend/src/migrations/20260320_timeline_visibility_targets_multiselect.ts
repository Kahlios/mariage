import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: passer le ciblage timeline en multi-sélection.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "settings_timeline"
      ADD COLUMN IF NOT EXISTS "visibility_targets" varchar[];

    UPDATE "settings_timeline"
    SET "visibility_targets" = ARRAY[COALESCE("visibility_target", 'all')]
    WHERE "visibility_targets" IS NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "settings_timeline"
      DROP COLUMN IF EXISTS "visibility_targets";
  `)
}

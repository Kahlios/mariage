import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration unique - schéma aligné au code actuel (Guests + Settings).
 * Pour repartir de zéro : migrate:fresh
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_guests_meal" AS ENUM('classic', 'vegetarian', 'allergies');

    CREATE TABLE "users_sessions" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "created_at" timestamp(3) with time zone,
      "expires_at" timestamp(3) with time zone NOT NULL
    );

    CREATE TABLE "users" (
      "id" serial PRIMARY KEY NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "email" varchar NOT NULL,
      "reset_password_token" varchar,
      "reset_password_expiration" timestamp(3) with time zone,
      "salt" varchar,
      "hash" varchar,
      "login_attempts" numeric DEFAULT 0,
      "lock_until" timestamp(3) with time zone
    );

    CREATE TABLE "media" (
      "id" serial PRIMARY KEY NOT NULL,
      "alt" varchar NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "url" varchar,
      "thumbnail_u_r_l" varchar,
      "filename" varchar,
      "mime_type" varchar,
      "filesize" numeric,
      "width" numeric,
      "height" numeric,
      "focal_x" numeric,
      "focal_y" numeric
    );

    CREATE TABLE "guests_participants" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "attendance" boolean
    );

    CREATE TABLE "guests" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "email" varchar,
      "user_hash" varchar NOT NULL,
      "ask_friday_presence" boolean DEFAULT false,
      "offer_accommodation_on_site" boolean DEFAULT false,
      "allow_plus_one" boolean DEFAULT false,
      "rsvp_completed" boolean DEFAULT false,
      "friday_presence" boolean,
      "sleep_on_site" boolean,
      "brunch_presence" boolean,
      "meal" "enum_guests_meal",
      "allergies_text" varchar,
      "transport" boolean,
      "song_for_d_j" varchar,
      "plus_one_name" varchar,
      "plus_one_meal" "enum_guests_meal",
      "plus_one_allergies_text" varchar,
      "plus_one_song_for_d_j" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE "photos" (
      "id" serial PRIMARY KEY NOT NULL,
      "uploaded_by" varchar NOT NULL,
      "image_id" integer NOT NULL,
      "approved" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE "payload_kv" (
      "id" serial PRIMARY KEY NOT NULL,
      "key" varchar NOT NULL,
      "data" jsonb NOT NULL
    );

    CREATE TABLE "payload_locked_documents" (
      "id" serial PRIMARY KEY NOT NULL,
      "global_slug" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE "payload_locked_documents_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "users_id" integer,
      "media_id" integer,
      "guests_id" integer,
      "photos_id" integer
    );

    CREATE TABLE "payload_preferences" (
      "id" serial PRIMARY KEY NOT NULL,
      "key" varchar,
      "value" jsonb,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE "payload_preferences_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "users_id" integer
    );

    CREATE TABLE "payload_migrations" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" varchar,
      "batch" numeric,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE "settings_timeline" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "day" varchar NOT NULL,
      "date" varchar,
      "time" varchar NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar
    );

    CREATE TABLE "settings_team_members" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "role" varchar,
      "photo_id" integer
    );

    CREATE TABLE "settings" (
      "id" serial PRIMARY KEY NOT NULL,
      "save_the_date_video_id" integer,
      "save_the_date_image_id" integer,
      "cover_left_image_id" integer,
      "cover_right_image_id" integer,
      "cover_center_image_id" integer,
      "wedding_program_id" integer,
      "general_info" varchar,
      "friday_arrival_info" varchar,
      "friday_planning_info" varchar,
      "saturday_morning_info" varchar,
      "saturday_general_info" varchar,
      "ceremony_info" varchar,
      "vin_honneur_info" varchar,
      "dinner_info" varchar,
      "evening_info" varchar,
      "end_of_evening_info" varchar,
      "brunch_info" varchar,
      "parking_info" varchar,
      "children_info" varchar,
      "cash_gift_link" varchar,
      "couple_names" varchar DEFAULT 'Rodolphe et Vincent',
      "wedding_date" varchar DEFAULT '19 septembre 2026',
      "wedding_venue" varchar DEFAULT 'Au Domaine du Beyssac',
      "show_welcome_screen" boolean DEFAULT false,
      "welcome_message" varchar,
      "welcome_image_id" integer,
      "accommodation_addresses" varchar,
      "important_contacts" varchar,
      "contact_email" varchar,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );

    ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "guests_participants" ADD CONSTRAINT "guests_participants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guests"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "photos" ADD CONSTRAINT "photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guests_fk" FOREIGN KEY ("guests_id") REFERENCES "public"."guests"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_photos_fk" FOREIGN KEY ("photos_id") REFERENCES "public"."photos"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "settings_timeline" ADD CONSTRAINT "settings_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "settings_team_members" ADD CONSTRAINT "settings_team_members_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings_team_members" ADD CONSTRAINT "settings_team_members_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_save_the_date_video_id_media_id_fk" FOREIGN KEY ("save_the_date_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_save_the_date_image_id_media_id_fk" FOREIGN KEY ("save_the_date_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_cover_left_image_id_media_id_fk" FOREIGN KEY ("cover_left_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_cover_right_image_id_media_id_fk" FOREIGN KEY ("cover_right_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_cover_center_image_id_media_id_fk" FOREIGN KEY ("cover_center_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_wedding_program_id_media_id_fk" FOREIGN KEY ("wedding_program_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "settings" ADD CONSTRAINT "settings_welcome_image_id_media_id_fk" FOREIGN KEY ("welcome_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
    CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
    CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
    CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
    CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
    CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
    CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
    CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
    CREATE INDEX "guests_participants_order_idx" ON "guests_participants" USING btree ("_order");
    CREATE INDEX "guests_participants_parent_id_idx" ON "guests_participants" USING btree ("_parent_id");
    CREATE UNIQUE INDEX "guests_user_hash_idx" ON "guests" USING btree ("user_hash");
    CREATE INDEX "guests_updated_at_idx" ON "guests" USING btree ("updated_at");
    CREATE INDEX "guests_created_at_idx" ON "guests" USING btree ("created_at");
    CREATE INDEX "photos_image_idx" ON "photos" USING btree ("image_id");
    CREATE INDEX "photos_updated_at_idx" ON "photos" USING btree ("updated_at");
    CREATE INDEX "photos_created_at_idx" ON "photos" USING btree ("created_at");
    CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
    CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
    CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
    CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
    CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
    CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
    CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
    CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
    CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
    CREATE INDEX "payload_locked_documents_rels_guests_id_idx" ON "payload_locked_documents_rels" USING btree ("guests_id");
    CREATE INDEX "payload_locked_documents_rels_photos_id_idx" ON "payload_locked_documents_rels" USING btree ("photos_id");
    CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
    CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
    CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
    CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
    CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
    CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
    CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
    CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
    CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
    CREATE INDEX "settings_timeline_order_idx" ON "settings_timeline" USING btree ("_order");
    CREATE INDEX "settings_timeline_parent_id_idx" ON "settings_timeline" USING btree ("_parent_id");
    CREATE INDEX "settings_team_members_order_idx" ON "settings_team_members" USING btree ("_order");
    CREATE INDEX "settings_team_members_parent_id_idx" ON "settings_team_members" USING btree ("_parent_id");
    CREATE INDEX "settings_team_members_photo_idx" ON "settings_team_members" USING btree ("photo_id");
    CREATE INDEX "settings_save_the_date_video_idx" ON "settings" USING btree ("save_the_date_video_id");
    CREATE INDEX "settings_save_the_date_image_idx" ON "settings" USING btree ("save_the_date_image_id");
    CREATE INDEX "settings_cover_left_image_idx" ON "settings" USING btree ("cover_left_image_id");
    CREATE INDEX "settings_cover_right_image_idx" ON "settings" USING btree ("cover_right_image_id");
    CREATE INDEX "settings_cover_center_image_idx" ON "settings" USING btree ("cover_center_image_id");
    CREATE INDEX "settings_wedding_program_idx" ON "settings" USING btree ("wedding_program_id");
    CREATE INDEX "settings_welcome_image_idx" ON "settings" USING btree ("welcome_image_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "users_sessions" CASCADE;
    DROP TABLE IF EXISTS "users" CASCADE;
    DROP TABLE IF EXISTS "media" CASCADE;
    DROP TABLE IF EXISTS "guests_participants" CASCADE;
    DROP TABLE IF EXISTS "guests" CASCADE;
    DROP TABLE IF EXISTS "photos" CASCADE;
    DROP TABLE IF EXISTS "payload_kv" CASCADE;
    DROP TABLE IF EXISTS "payload_locked_documents" CASCADE;
    DROP TABLE IF EXISTS "payload_locked_documents_rels" CASCADE;
    DROP TABLE IF EXISTS "payload_preferences" CASCADE;
    DROP TABLE IF EXISTS "payload_preferences_rels" CASCADE;
    DROP TABLE IF EXISTS "payload_migrations" CASCADE;
    DROP TABLE IF EXISTS "settings_timeline" CASCADE;
    DROP TABLE IF EXISTS "settings_team_members" CASCADE;
    DROP TABLE IF EXISTS "settings" CASCADE;
    DROP TYPE IF EXISTS "public"."enum_guests_meal";
  `)
}

import * as migration_20260320_131929 from './20260320_131929';
import * as migration_20260320_guests_is_potos_toulouse from './20260320_guests_is_potos_toulouse';
import * as migration_20260320_participants_extended from './20260320_participants_extended';
import * as migration_20260320_remove_legacy_practical_fields from './20260320_remove_legacy_practical_fields';
import * as migration_20260320_team_members_contact from './20260320_team_members_contact';
import * as migration_20260320_timeline_visibility_target from './20260320_timeline_visibility_target';
import * as migration_20260320_timeline_visibility_targets_multiselect from './20260320_timeline_visibility_targets_multiselect';
import * as migration_20260407_164535_faq_settings from './20260407_164535_faq_settings';

export const migrations = [
  {
    up: migration_20260320_131929.up,
    down: migration_20260320_131929.down,
    name: '20260320_131929',
  },
  {
    up: migration_20260320_guests_is_potos_toulouse.up,
    down: migration_20260320_guests_is_potos_toulouse.down,
    name: '20260320_guests_is_potos_toulouse',
  },
  {
    up: migration_20260320_participants_extended.up,
    down: migration_20260320_participants_extended.down,
    name: '20260320_participants_extended',
  },
  {
    up: migration_20260320_remove_legacy_practical_fields.up,
    down: migration_20260320_remove_legacy_practical_fields.down,
    name: '20260320_remove_legacy_practical_fields',
  },
  {
    up: migration_20260320_team_members_contact.up,
    down: migration_20260320_team_members_contact.down,
    name: '20260320_team_members_contact',
  },
  {
    up: migration_20260320_timeline_visibility_target.up,
    down: migration_20260320_timeline_visibility_target.down,
    name: '20260320_timeline_visibility_target',
  },
  {
    up: migration_20260320_timeline_visibility_targets_multiselect.up,
    down: migration_20260320_timeline_visibility_targets_multiselect.down,
    name: '20260320_timeline_visibility_targets_multiselect',
  },
  {
    up: migration_20260407_164535_faq_settings.up,
    down: migration_20260407_164535_faq_settings.down,
    name: '20260407_164535_faq_settings',
  },
];

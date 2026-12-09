import * as migration_20261208_213234_initial from './20261208_213234_initial';
import * as migration_20261209_062554_permissions from './20261209_062554_permissions';

export const migrations = [
  {
    up: migration_20261208_213234_initial.up,
    down: migration_20261208_213234_initial.down,
    name: '20261208_213234_initial',
  },
  {
    up: migration_20261209_062554_permissions.up,
    down: migration_20261209_062554_permissions.down,
    name: '20261209_062554_permissions'
  },
];

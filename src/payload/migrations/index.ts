import * as migration_20261208_213234_initial from './20261208_213234_initial';
import * as migration_20261209_062554_permissions from './20261209_062554_permissions';
import * as migration_20261210_162949_accounts from './20261210_162949_accounts';

export const migrations = [
  {
    up: migration_20261208_213234_initial.up,
    down: migration_20261208_213234_initial.down,
    name: '20261208_213234_initial',
  },
  {
    up: migration_20261209_062554_permissions.up,
    down: migration_20261209_062554_permissions.down,
    name: '20261209_062554_permissions',
  },
  {
    up: migration_20261210_162949_accounts.up,
    down: migration_20261210_162949_accounts.down,
    name: '20261210_162949_accounts'
  },
];

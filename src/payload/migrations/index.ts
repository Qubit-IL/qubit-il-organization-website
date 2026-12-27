import * as migration_20261208_213234_initial from './20261208_213234_initial';
import * as migration_20261209_062554_permissions from './20261209_062554_permissions';
import * as migration_20261210_162949_accounts from './20261210_162949_accounts';
import * as migration_20261214_200055_scheduler from './20261214_200055_scheduler';
import * as migration_20261214_202816_events from './20261214_202816_events';
import * as migration_20261216_064136_scheduled_publish from './20261216_064136_scheduled_publish';
import * as migration_20261216_173059_event_web_address from './20261216_173059_event_web_address';
import * as migration_20261216_182205_companies from './20261216_182205_companies';
import * as migration_20261223_154809_leap_graduates from './20261223_154809_leap_graduates';
import * as migration_20261223_160000_add_members_and_leap_graduates from './20261223_160000_add_members_and_leap_graduates';
import * as migration_20261227_204006_jobs from './20261227_204006_jobs';
import * as migration_20261227_210000_quantum_pulse from './20261227_210000_quantum_pulse';
import * as migration_20261227_211227_company_rep_links from './20261227_211227_company_rep_links';
import * as migration_20261227_213000_qlerate_technology from './20261227_213000_qlerate_technology';
import * as migration_20261227_220000_qarakal_device_engineer from './20261227_220000_qarakal_device_engineer';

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
    name: '20261210_162949_accounts',
  },
  {
    up: migration_20261214_200055_scheduler.up,
    down: migration_20261214_200055_scheduler.down,
    name: '20261214_200055_scheduler',
  },
  {
    up: migration_20261214_202816_events.up,
    down: migration_20261214_202816_events.down,
    name: '20261214_202816_events',
  },
  {
    up: migration_20261216_064136_scheduled_publish.up,
    down: migration_20261216_064136_scheduled_publish.down,
    name: '20261216_064136_scheduled_publish',
  },
  {
    up: migration_20261216_173059_event_web_address.up,
    down: migration_20261216_173059_event_web_address.down,
    name: '20261216_173059_event_web_address',
  },
  {
    up: migration_20261216_182205_companies.up,
    down: migration_20261216_182205_companies.down,
    name: '20261216_182205_companies',
  },
  {
    up: migration_20261223_154809_leap_graduates.up,
    down: migration_20261223_154809_leap_graduates.down,
    name: '20261223_154809_leap_graduates',
  },
  {
    up: migration_20261223_160000_add_members_and_leap_graduates.up,
    down: migration_20261223_160000_add_members_and_leap_graduates.down,
    name: '20261223_160000_add_members_and_leap_graduates',
  },
  {
    up: migration_20261227_204006_jobs.up,
    down: migration_20261227_204006_jobs.down,
    name: '20261227_204006_jobs',
  },
  {
    up: migration_20261227_210000_quantum_pulse.up,
    down: migration_20261227_210000_quantum_pulse.down,
    name: '20261227_210000_quantum_pulse',
  },
  {
    up: migration_20261227_211227_company_rep_links.up,
    down: migration_20261227_211227_company_rep_links.down,
    name: '20261227_211227_company_rep_links',
  },
  {
    up: migration_20261227_213000_qlerate_technology.up,
    down: migration_20261227_213000_qlerate_technology.down,
    name: '20261227_213000_qlerate_technology',
  },
  {
    up: migration_20261227_220000_qarakal_device_engineer.up,
    down: migration_20261227_220000_qarakal_device_engineer.down,
    name: '20261227_220000_qarakal_device_engineer'
  },
];

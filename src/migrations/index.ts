import * as migration_20261201_062152_initial from './20261201_062152_initial';

export const migrations = [
  {
    up: migration_20261201_062152_initial.up,
    down: migration_20261201_062152_initial.down,
    name: '20261201_062152_initial'
  },
];

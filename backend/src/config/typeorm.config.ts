import { DataSourceOptions } from 'typeorm';
import { join } from 'path';

export function buildTypeOrmOptions(): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'school_library',
    entities: [join(__dirname, '../entities/*.entity{.ts,.js}')],
    migrations: [join(__dirname, '../migrations/*{.ts,.js}')],
    synchronize: false,
    migrationsRun: process.env.RUN_MIGRATIONS === 'true',
    logging: process.env.DB_LOGGING === 'true',
  };
}

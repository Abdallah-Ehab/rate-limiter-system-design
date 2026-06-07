import 'dotenv/config';
import { Redis, type RedisOptions } from 'ioredis';

const options: RedisOptions = {
  host: process.env['REDIS_HOST'] || 'localhost',
  port: Number(process.env['REDIS_PORT']) || 6379,
  db: Number(process.env['REDIS_DB']) || 0,
};

if (process.env['REDIS_PASSWORD']) {
  options.password = process.env['REDIS_PASSWORD'];
}

const redis = new Redis(options);

export default redis;

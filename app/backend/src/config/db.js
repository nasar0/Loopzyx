const { Pool } = require('pg');
const path = require('path');

// Cargar variables de entorno
const dotenv = require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

if (dotenv.error) {
  console.error('Error loading .env file:', dotenv.error);
  process.exit(1);
}

// Depuración
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_PORT:', process.env.DB_PORT);

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'tu_password_segura',
  database: process.env.DB_NAME || 'loopzyx_db',
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl: false,
});

pool.on('connect', () => {
  console.log('Conectado a la base de datos PostgreSQL');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = pool;

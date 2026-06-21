const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');
require('dotenv').config();

const missingEnv = [];
['DB_HOST', 'DB_USER', 'DB_NAME'].forEach((key) => {
  if (!process.env[key]) {
    missingEnv.push(key);
  }
});

if (missingEnv.length) {
  console.error(`FATAL: Missing required environment variables: ${missingEnv.join(', ')}`);
  console.error('Please add them to backend/.env or to your environment before starting the app.');
  process.exit(1);
}

const dbPassword = process.env.DB_PASSWORD || '';
if (process.env.DB_PASSWORD && ['your_password', 'your_mysql_password'].includes(process.env.DB_PASSWORD)) {
  console.error('FATAL: DB_PASSWORD in backend/.env is still a placeholder.');
  console.error('Set DB_PASSWORD to your MySQL credential, or leave it blank if root has no password.');
  process.exit(1);
}

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  dbPassword,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const createDatabaseIfNotExists = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: dbPassword,
      port: process.env.DB_PORT || 3306,
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
    console.log(`Database '${process.env.DB_NAME}' verified or created.`);
    await connection.end();
  } catch (error) {
    console.error('Unable to verify or create database:', error.message);
    process.exit(1);
  }
};

const connectDB = async () => {
  try {
    if (process.env.NODE_ENV !== 'production') {
      await createDatabaseIfNotExists();
    }
    await sequelize.authenticate();
    console.log('MySQL connected via Sequelize');
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync();
      console.log('Database synced (dev mode)');
    } else {
      console.log('Production mode - run migrations via: npx sequelize-cli db:migrate');
    }
  } catch (error) {
    console.error('DB Connection Error:', error.original?.sqlMessage || error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };

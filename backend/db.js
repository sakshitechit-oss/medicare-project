const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 3306,
  ssl: false,
  authPlugins: {
    mysql_clear_password: undefined
  },
  enableKeepAlive: true,
  allowPublicKeyRetrieval: true
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection failed:', err.message);
    return;
  }

  console.log('MediCare MySQL Database Connected!');
});

module.exports = db;
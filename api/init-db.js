const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDb() {
    console.log('Initializing database...');

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
            multipleStatements: true
        });

        console.log('Connected to MySQL server');

        // Read schema file
        const schemaPath = path.join(__dirname, '../database_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema...');
        await connection.query(schema);

        console.log('✅ Database initialized successfully with schema and sample data');
        await connection.end();
    } catch (err) {
        console.error('❌ Database initialization failed:', err.message);
    }
}

initDb();

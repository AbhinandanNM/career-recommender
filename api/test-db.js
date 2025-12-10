const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
    console.log('Testing database connection...');
    console.log(`Host: ${process.env.DB_HOST}`);
    console.log(`User: ${process.env.DB_USER}`);
    console.log(`Database: ${process.env.DB_NAME}`);

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
        });
        console.log('✅ Connected to MySQL server');

        try {
            await connection.query(`USE ${process.env.DB_NAME || 'career_recommender'}`);
            console.log(`✅ Database '${process.env.DB_NAME || 'career_recommender'}' exists`);
        } catch (err) {
            console.error(`❌ Database '${process.env.DB_NAME || 'career_recommender'}' does not exist`);
            console.error('Error:', err.message);

            // Try to create it
            console.log('Attempting to create database...');
            await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'career_recommender'}`);
            console.log('✅ Database created successfully');
        }

        await connection.end();
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
    }
}

testConnection();

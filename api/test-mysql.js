const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Try empty or typical defaults
});

connection.connect((err) => {
    if (err) {
        console.error('MySQL Connection Error:', err.message);
        process.exit(1);
    }
    console.log('MySQL Connected Successfully');
    process.exit(0);
});

const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        // Use environment variable or fallback to local default
        const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/career_recommender';

        console.log(`Connecting to MongoDB at: ${connStr.split('@').pop()}`); // Log safe part of URI

        await mongoose.connect(connStr);
        console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
    } catch (err) {
        console.error(`❌ Standard MongoDB Connection Failed: ${err.message}`);

        try {
            console.log('⚠️ Attempting to start in-memory MongoDB server...');
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongod = await MongoMemoryServer.create();
            const uri = mongod.getUri();

            console.log(`🧠 In-Memory MongoDB starting at: ${uri}`);

            await mongoose.connect(uri);
            console.log(`✅ Connected to In-Memory MongoDB`);
            console.log(`⚠️ NOTE: Data will not persist after server restart unless you fix your local MongoDB connection.`);
        } catch (memErr) {
            console.error(`❌ In-Memory Fallback Failed: ${memErr.message}`);
            process.exit(1);
        }
    }
};

module.exports = connectDB;

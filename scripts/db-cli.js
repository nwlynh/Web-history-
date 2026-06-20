#!/usr/bin/env node
/**
 * CLI quản lý database: schema | sample | seed
 * Usage: node scripts/db-cli.js schema
 */
const { all, db } = require('../config/database');
const { initializeDatabase } = require('../models/SchemaModel');
const EventModel = require('../models/EventModel');
const { seedSampleData } = require('../models/SeedModel');

async function showSchema() {
    await initializeDatabase();
    const tables = await all(
        `SELECT TABLE_NAME AS name
         FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = DATABASE()
         ORDER BY TABLE_NAME`
    );

    for (const table of tables) {
        console.log(`\n=== ${table.name} ===`);
        const columns = await all(
            `SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, IS_NULLABLE AS nullable,
                    COLUMN_KEY AS column_key, COLUMN_DEFAULT AS default_value
             FROM INFORMATION_SCHEMA.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
             ORDER BY ORDINAL_POSITION`,
            [table.name]
        );
        console.table(columns);
    }
}

async function showSample() {
    await initializeDatabase();
    const events = await EventModel.getAll({ publishedOnly: false });
    console.log(JSON.stringify(events.slice(0, 5), null, 2));
}

async function runSeed() {
    await initializeDatabase();
    await seedSampleData();
    console.log('Hoan tat nap du lieu mau.');
}

const command = process.argv[2] || 'schema';

async function main() {
    switch (command) {
        case 'schema':
            await showSchema();
            break;
        case 'sample':
            await showSample();
            break;
        case 'seed':
            await runSeed();
            break;
        default:
            console.log('Lenh: schema | sample | seed');
            process.exitCode = 1;
    }
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (db.getPool()) await db.getPool().end();
    });

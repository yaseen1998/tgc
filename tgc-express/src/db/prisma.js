const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const path = require('path');

// Prefer DATABASE_URL if provided; otherwise use the root dev.db
const defaultUrl = `file:${path.resolve(__dirname, '../../prisma/dev.db')}`;
const adapter = new PrismaBetterSqlite3({ url: defaultUrl });


prisma = new PrismaClient({ adapter });


module.exports = prisma;

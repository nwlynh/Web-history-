#!/usr/bin/env node
/** @deprecated Dung: npm run db:schema */
process.argv[2] = process.argv[2] || 'schema';
require('./scripts/db-cli.js');

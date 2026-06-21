#!/usr/bin/env node
/** @deprecated Dung: npm run db:sample */
process.argv[2] = 'sample';
require('./scripts/db-cli.js');

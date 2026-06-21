#!/usr/bin/env node
/**
 * Gop 20 cap su kien trung ten (do merge nhanh test2 chen lai du lieu cu).
 * Voi moi cap: giu ban (keeper) day du hon, chuyen lien ket nhan vat /
 * dien bien / gop-y tu ban con lai (loser) sang keeper, roi xoa loser.
 */
const { run, db } = require('../config/database');

const PAIRS = [
    { keeper: 6, loser: 28 },
    { keeper: 7, loser: 29 },
    { keeper: 8, loser: 30 },
    { keeper: 31, loser: 9 },
    { keeper: 10, loser: 32 },
    { keeper: 11, loser: 33 },
    { keeper: 34, loser: 12 },
    { keeper: 15, loser: 37 },
    { keeper: 16, loser: 38 },
    { keeper: 39, loser: 17 },
    { keeper: 18, loser: 40 },
    { keeper: 19, loser: 41 },
    { keeper: 20, loser: 42 },
    { keeper: 21, loser: 43 },
    { keeper: 22, loser: 44 },
    { keeper: 23, loser: 45 },
    { keeper: 24, loser: 46 },
    { keeper: 25, loser: 47 },
    { keeper: 26, loser: 48 },
    { keeper: 27, loser: 49 },
];

async function mergePair(keeper, loser) {
    await run(
        `INSERT IGNORE INTO sk_nv (sk_id, nv_id, vai_tro)
         SELECT ?, nv_id, vai_tro FROM sk_nv WHERE sk_id = ?`,
        [keeper, loser]
    );
    await run('UPDATE dien_bien_su_kien SET sk_id = ? WHERE sk_id = ?', [keeper, loser]);
    await run('UPDATE gop_y SET sk_id = ? WHERE sk_id = ?', [keeper, loser]);
    await run('DELETE FROM su_kien WHERE id = ?', [loser]);
}

async function main() {
    const { initializeDatabaseConnection } = require('../config/database');
    await initializeDatabaseConnection();

    for (const { keeper, loser } of PAIRS) {
        await mergePair(keeper, loser);
        console.log(`Da gop: giu #${keeper}, xoa #${loser}`);
    }

    console.log(`Hoan tat. Da gop ${PAIRS.length} cap su kien trung.`);
}

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(async () => { if (db.getPool()) await db.getPool().end(); });

// Förkoll före inskick med få anrop (Apples timkvot delas av alla spel): node asc/forkoll.mjs 1.3 8
// Kina av, rätt bygge VALID, släpps efter godkännande, Game Center på versionen (slås på om det saknas), inga gamla bilagor.
import fs from 'node:fs'; import crypto from 'node:crypto';
const s = fs.readFileSync(new URL('./asc-gamecenter.mjs', import.meta.url), 'utf8'), tag = (n) => s.match(new RegExp(`${n} = '([^']+)`))[1];
const ISS = tag('ISS'), KID = tag('KID'), APP = tag('APP'), key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), [, , VER, BYGGE] = process.argv;
function jwt() { const n = Math.floor(Date.now() / 1000), t = `${b64({ alg: 'ES256', kid: KID, typ: 'JWT' })}.${b64({ iss: ISS, iat: n - 60, exp: n + 1140, aud: 'appstoreconnect-v1' })}`; return `${t}.${crypto.sign('sha256', Buffer.from(t), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; }
async function call(m, p, body) {
  for (let i = 0; i < 40; i++) {
    const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method: m, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    if (r.status === 429) { const v = Math.min(900, +(r.headers.get('retry-after') || 120) + 5); console.log(`  429 – väntar ${v} s`); await new Promise((k) => setTimeout(k, v * 1000)); continue; }
    if (r.status === 404) return null;
    const t = await r.text(); if (!r.ok) throw new Error(`${m} ${p} ${r.status} ${t.slice(0, 400)}`); return t ? JSON.parse(t) : null;
  }
  throw new Error('kvoten öppnade aldrig');
}
const fel = [], ok = (v, t) => { console.log(v ? '✓' : '✗', t); if (!v) fel.push(t); };
const v = (await call('GET', `/v1/apps/${APP}/appStoreVersions?filter[versionString]=${VER}&filter[platform]=IOS&include=build`)), ver = v.data[0], bygge = v.included?.find((x) => x.type === 'builds');
ok(ver?.attributes.appStoreState === 'PREPARE_FOR_SUBMISSION', `version ${VER}: ${ver?.attributes.appStoreState}`);
ok(ver?.attributes.releaseType === 'AFTER_APPROVAL', `släpps: ${ver?.attributes.releaseType}`);
ok(bygge?.attributes.version === BYGGE && bygge.attributes.processingState === 'VALID', `bygge ${bygge?.attributes.version} ${bygge?.attributes.processingState}`);
const av = (await call('GET', `/v1/apps/${APP}/appAvailabilityV2`))?.data;
const lander = (await call('GET', `/v2/appAvailabilities/${av.id}/territoryAvailabilities?limit=200&include=territory`)).data;
const kina = lander.find((x) => x.relationships?.territory?.data?.id === 'CHN');
ok(kina && kina.attributes.available === false, `Kina: ${kina ? kina.attributes.available : 'hittas inte'}, ${lander.filter((x) => x.attributes.available).length} länder på`);
let gc = (await call('GET', `/v1/appStoreVersions/${ver.id}/gameCenterAppVersion`))?.data;
if (!gc) gc = (await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } })).data;
ok(gc && gc.attributes?.enabled !== false, `Game Center på versionen: ${gc?.id} ${JSON.stringify(gc?.attributes)}`);
const rd = (await call('GET', `/v1/appStoreVersions/${ver.id}/appStoreReviewDetail?include=appStoreReviewAttachments`));
const bil = (rd?.included || []).filter((x) => x.type === 'appStoreReviewAttachments').map((x) => x.attributes.fileName);
ok(!bil.length, `bilagor till granskaren: ${bil.join(', ') || 'inga'}`);
if (fel.length) { console.log('STOPP'); process.exit(1); } console.log('ALLT KLART FÖR INSKICK');

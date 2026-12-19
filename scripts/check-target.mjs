import {loadEnvFile} from 'node:process';
import {existsSync} from 'node:fs';
if (existsSync('.env.local') || existsSync('prisma/.env')) throw Error("Check conflicting env files first.");
if (process.env.DATABASE_URL || process.env.DIRECT_URL) throw Error("Use a clean shell without inherited database variables.");
loadEnvFile('.env');
const read=key=>{
 let url;
 try {url=new URL(process.env[key])} catch {throw Error("Missing or invalid "+key)}
 if(!['postgres:','postgresql:'].includes(url.protocol)||!url.hostname.endsWith('.neon.tech')||url.pathname!='/portfolio_cms'||!['require','verify-full'].includes(url.searchParams.get('sslmode'))) throw Error("Expected separate Neon portfolio_cms database over SSL.");
 return url;
};
const pooled=read('DATABASE_URL'),direct=read('DIRECT_URL');
if(!pooled.hostname.includes('-pooler.')||pooled.hostname.replace('-pooler.','.')!==direct.hostname||pooled.username!==direct.username)throw Error("Pooled and direct connections do not match.");
console.log("Verify this host belongs to your NEW CMS project in Neon before migrating:",direct.hostname,direct.pathname);

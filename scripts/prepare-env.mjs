import { readFileSync,writeFileSync,existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (existsSync(".env")) {
  console.log("Existing .env left unchanged.");
} else {
  const template=readFileSync(".env.example","utf8");
  const value=template.replace(/^(AUTH_SECRET|CRON_SECRET|ANALYTICS_SALT)=$/gm,(_,key)=>key+"="+randomBytes(32).toString("hex"));
  writeFileSync(".env",value,{flag:"wx",mode:0o600});
  console.log("Created private .env with three random secrets. Fill in provider settings.");
}

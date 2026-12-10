// `npm run local` – database, migrations, seed, production build, API and website.
import { execSync, spawn } from "node:child_process";
import { startDb } from "./backend/scripts/db.mjs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
await startDb();
run("npm run db:deploy");
run("npm run db:seed");
run("npm run build");
for (const s of ["start:backend", "start:frontend"]) spawn(`npm run ${s}`, { stdio: "inherit", shell: true });

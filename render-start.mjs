// Production start on one host: migrate, seed (never overwrites), then API + website.
import { execSync, spawn } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("npm run db:deploy");
run("npm run db:seed");
for (const script of ["start:backend", "start:frontend"]) {
  // If either process stops, stop the service so the host restarts both.
  spawn(`npm run ${script}`, { stdio: "inherit", shell: true }).on("exit", (code) => process.exit(code ?? 1));
}

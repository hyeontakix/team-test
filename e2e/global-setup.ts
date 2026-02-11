import { execSync } from "child_process";

export default function globalSetup() {
  console.log("[global-setup] Running database migration...");
  execSync("npm run db:migrate", { stdio: "inherit", cwd: process.cwd() });

  console.log("[global-setup] Seeding database...");
  execSync("npm run db:seed", { stdio: "inherit", cwd: process.cwd() });

  console.log("[global-setup] Database ready.");
}

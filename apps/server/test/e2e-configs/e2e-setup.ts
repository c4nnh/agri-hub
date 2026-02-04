import { execSync } from "child_process";

export default async function () {
  console.log("🔧 Setup e2e");
  execSync("bash ./test/e2e-configs/e2e-setup.sh", { stdio: "inherit" });
  console.log("🔄 Starting E2E tests...");
}

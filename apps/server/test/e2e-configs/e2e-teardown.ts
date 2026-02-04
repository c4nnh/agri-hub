import { execSync } from "child_process";

export default async function () {
  console.log("🧹 Teardown e2e");
  execSync("bash ./test/e2e-configs/e2e-teardown.sh", { stdio: "inherit" });
}

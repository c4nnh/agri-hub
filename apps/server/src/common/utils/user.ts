import { createHash } from "crypto";

export function hashPassword(pass: string) {
  const firstHash = createHash("md5").update(pass).digest("hex");
  return createHash("md5").update(firstHash).digest("hex");
}

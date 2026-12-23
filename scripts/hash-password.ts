/** Prints a bcrypt hash for ADMIN_PASSWORD_HASH. Usage: npx tsx scripts/hash-password.ts "<password>" */
import bcrypt from "bcryptjs";

const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error("Şifrə ən azı 10 simvol olmalıdır.");
  process.exit(1);
}
const hash = bcrypt.hashSync(pw, 12);
console.log(`Vercel üçün (olduğu kimi):\n${hash}\n`);
// Next expands "$name" inside .env values, so the dollars must be escaped there.
console.log(`.env üçün:\nADMIN_PASSWORD_HASH="${hash.replaceAll("$", "\\$")}"`);

/** Prints a bcrypt hash for ADMIN_PASSWORD_HASH. Usage: npx tsx scripts/hash-password.ts "<password>" */
import bcrypt from "bcryptjs";

const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error("Şifrə ən azı 10 simvol olmalıdır.");
  process.exit(1);
}
console.log(bcrypt.hashSync(pw, 12));

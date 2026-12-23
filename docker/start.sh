#!/bin/sh
# Container start: bring the database up to date, then serve.
set -e
npx prisma migrate deploy
npx tsx docker/seed-if-empty.ts
if [ -n "$ADMIN_PASSWORD" ] && [ -z "$ADMIN_PASSWORD_HASH" ]; then
  ADMIN_PASSWORD_HASH="$(node -e 'process.stdout.write(require("bcryptjs").hashSync(process.env.ADMIN_PASSWORD, 12))')"
  export ADMIN_PASSWORD_HASH
fi
unset ADMIN_PASSWORD
exec node_modules/.bin/next start -p 3000

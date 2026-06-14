#!/usr/bin/env bash
set -euo pipefail
cd /opt/united-epc
set -a
. /opt/united-epc/.env.production
set +a
exec pnpm --filter @repo/web exec next start -p 3026 -H 127.0.0.1

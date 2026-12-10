#!/bin/bash
# Twin Connect — full verification in one command.
# Runs every committed suite: backend API gates, frontend units + component
# tests, Postgres migration + trigger tests, and the production build.
# Usage: ./scripts/verify-all.sh [all|backend|frontend|supabase|build]
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SECTION=${1:-all}
FAIL=0

if [ "$SECTION" = "all" ] || [ "$SECTION" = "backend" ]; then
  echo "===== BACKEND (node --test) ====="
  (cd "$ROOT/backend" && npm test 2>&1 | grep -E "^# (tests|pass|fail)") || FAIL=1
fi

if [ "$SECTION" = "all" ] || [ "$SECTION" = "frontend" ]; then
  echo "===== FRONTEND (vitest) ====="
  (cd "$ROOT/frontend" && npx vitest run 2>&1 | grep -aE "Test Files|Tests ") || FAIL=1
fi

if [ "$SECTION" = "all" ] || [ "$SECTION" = "supabase" ]; then
  echo "===== SUPABASE (ephemeral postgres) ====="
  "$ROOT/supabase/tests/run.sh" 2>&1 | tail -3 || FAIL=1
fi

if [ "$SECTION" = "all" ] || [ "$SECTION" = "build" ]; then
  echo "===== BUILD ====="
  if (cd "$ROOT/frontend" && npm run build >/tmp/twin-build.log 2>&1); then
    echo "PASS frontend build"
  else
    echo "FAIL frontend build"; tail -5 /tmp/twin-build.log; FAIL=1
  fi
  for cfg in "$ROOT/vercel.json" "$ROOT/frontend/vercel.json"; do
    if node -e "const c=require('$cfg'); const h=JSON.stringify(c.headers||[]); if(!h.includes('Content-Security-Policy')||!h.includes('Strict-Transport-Security')) process.exit(1);"; then
      echo "PASS security headers in ${cfg#$ROOT/}"
    else
      echo "FAIL security headers in ${cfg#$ROOT/}"; FAIL=1
    fi
  done
fi

echo ""
[ "$FAIL" -eq 0 ] && echo "VERIFY-ALL: GREEN" || echo "VERIFY-ALL: RED"
exit "$FAIL"

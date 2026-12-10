#!/bin/bash
# Supabase migration + trigger test suite.
# Spins up an ephemeral local Postgres, applies the full migration chain,
# re-applies for idempotency, runs the 008 tamper matrix (22 checks), and
# verifies the 009/010/011 schema additions. Tears everything down after.
#
# Prerequisite: local PostgreSQL binaries (initdb, pg_ctl, psql).
# Usage: ./run.sh   (from this directory)
set -u

PASS=0
FAIL=0
DIR="$(cd "$(dirname "$0")" && pwd)"
SUPA="$(dirname "$DIR")"
PORT=5548

for bin in initdb pg_ctl psql; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "SKIP supabase suite: '$bin' not found (install PostgreSQL to run DB tests)"
    exit 0
  fi
done

DATA=$(mktemp -d /tmp/twin-pg-test.XXXXXX)
trap 'pg_ctl -D "$DATA" stop >/dev/null 2>&1 || true; rm -rf "$DATA"' EXIT

initdb -D "$DATA" -U postgres --auth=trust >/dev/null 2>&1
pg_ctl -D "$DATA" -o "-k /tmp -p $PORT" -l "$DATA.log" start >/dev/null 2>&1
sleep 1
psql -h /tmp -p $PORT -U postgres -q -c "create database t;" >/dev/null
PSQL="psql -h /tmp -p $PORT -U postgres -d t -v ON_ERROR_STOP=1 -q"

$PSQL -f "$DIR/auth-stub.sql" >/dev/null 2>&1
chain_ok=1
for mig in 001_schema 002_rls 007_fix 008_hardening 009_notifications 010_messages 011_profile_fields; do
  $PSQL -f "$SUPA/$mig.sql" >/dev/null 2>&1 || {
    echo "FAIL migration $mig applies"; FAIL=$((FAIL+1)); chain_ok=0
  }
done
if [ "$chain_ok" = 1 ]; then echo "PASS migration chain 001/002/007-011 applies"; PASS=$((PASS+1)); fi

idem_ok=1
for mig in 007_fix 008_hardening 009_notifications 010_messages 011_profile_fields; do
  $PSQL -f "$SUPA/$mig.sql" >/dev/null 2>&1 || {
    echo "FAIL idempotent re-run $mig"; idem_ok=0; FAIL=$((FAIL+1))
  }
done
if [ "$idem_ok" = 1 ]; then echo "PASS migrations 007-011 idempotent"; PASS=$((PASS+1)); fi

out=$(psql -h /tmp -p $PORT -U postgres -d t -q -f "$DIR/tamper-matrix.sql" 2>&1)
echo "$out" | grep -E "PASS|FAIL" | sed 's/psql:[^:]*:[0-9]*: NOTICE:  //'
mpass=$(echo "$out" | grep -c "PASS "); mfail=$(echo "$out" | grep -c "FAIL ")
PASS=$((PASS + mpass)); FAIL=$((FAIL + mfail))
if [ "$mpass" -eq 22 ] && [ "$mfail" -eq 0 ]; then
  : # counted above
else
  echo "FAIL tamper matrix count: $mpass/22 PASS, $mfail FAIL"; FAIL=$((FAIL+1))
fi

for spec in "notifications:id,user_id,type,title,message,link,read,created_at" "messages:id,mentorship_id,sender_id,body,read,created_at"; do
  tbl="${spec%%:*}"; want="${spec##*:}"
  got=$(psql -h /tmp -p $PORT -U postgres -d t -q -t -c "select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns where table_schema='public' and table_name='$tbl';" | tr -d ' ')
  if [ "$got" = "$want" ]; then echo "PASS $tbl columns exact"; PASS=$((PASS+1)); else echo "FAIL $tbl columns: $got"; FAIL=$((FAIL+1)); fi
done

for spec in "student_profiles:avatar_url,location,github_url,portfolio_url" "mentor_profiles:avatar_url,location,linkedin_url,availability_hours" "business_profiles:avatar_url,location,company_size,gstin"; do
  tbl="${spec%%:*}"; want="${spec##*:}"
  ok=1
  for col in $(echo "$want" | tr ',' ' '); do
    n=$(psql -h /tmp -p $PORT -U postgres -d t -q -t -c "select count(*) from information_schema.columns where table_schema='public' and table_name='$tbl' and column_name='$col';")
    [ "$n" -eq 1 ] || ok=0
  done
  if [ "$ok" = 1 ]; then echo "PASS 011 columns on $tbl"; PASS=$((PASS+1)); else echo "FAIL 011 columns on $tbl"; FAIL=$((FAIL+1)); fi
done

echo ""
echo "SUPABASE TOTAL: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]

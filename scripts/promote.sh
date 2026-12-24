# shellcheck shell=bash
# promote <deployment-url>: make it the live site. Needed because Vercel stops moving the
# domain to new deployments after a rollback. "Already current" counts as success.
promote() {
  local out
  if out=$(vercel promote "$1" --yes --token="$VERCEL_TOKEN" 2>&1) || grep -q "already the current production deployment" <<<"$out"; then
    echo "Live: $1"
  else
    echo "$out"; return 1
  fi
}

#!/bin/bash
# Publică pe Railway commit-ul curent al ramurii tekton-3d (folosit de owner după fiecare push,
# cât timp publicarea automată nu e activă). Tokenul Railway NU e în repository: în sesiunile Claude
# îl adaugă proxy-ul mediului cloud; altfel se setează RAILWAY_TOKEN în terminal.
set -e
SHA=${1:-$(git rev-parse HEAD)}
SERVICE=5b54ff3b-45bb-4170-b76c-1de84f4be929   # serviciul tekton-3d
ENVIRONMENT=58d2f000-8932-429a-b005-3ca9cecc2d93  # mediul production
curl -s https://backboard.railway.com/graphql/v2 -H 'Content-Type: application/json' \
  -H "Authorization: Bearer ${RAILWAY_TOKEN:-proxy-injected}" \
  --data "{\"query\":\"mutation { serviceInstanceDeployV2(serviceId: \\\"$SERVICE\\\", environmentId: \\\"$ENVIRONMENT\\\", commitSha: \\\"$SHA\\\") }\"}"
echo

#!/usr/bin/env bash
# relais.sh : attend le temps qui reste, puis lance le passage suivant du robot. Appelé par .github/workflows/robot.yml
reste=$(( ${FIN:-$(date +%s)} + ${ATTENTE:-1800} - $(date +%s) ))
if [ "$reste" -gt 0 ]; then echo "Attente de $reste secondes"; sleep "$reste"; fi

# Un seul enchaînement à la fois : si un passage plus récent existe, c'est lui qui continue
debut=$(gh api "repos/$GH_REPO/actions/runs/$GITHUB_RUN_ID" --jq .created_at)
suivants=$(gh api "repos/$GH_REPO/actions/workflows/robot.yml/runs?per_page=20" --jq "[.workflow_runs[] | select(.created_at > \"$debut\" and .conclusion != \"cancelled\")] | length")
if [ "${suivants:-0}" -gt 0 ]; then echo "Un passage plus récent a pris la suite."; exit 0; fi

for essai in 1 2 3; do gh workflow run robot.yml --ref "$BRANCHE" && echo "Passage suivant lancé." && exit 0; sleep 20; done
exit 1

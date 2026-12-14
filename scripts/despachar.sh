#!/bin/bash
# Lanza una acción de GitHub y espera su resultado. Uso:
#   scripts/despachar.sh subir-youtube.yml carpeta=videos/x video_url=https://...
#   scripts/despachar.sh estado-video.yml video_id=XXXX estado=public
R=josemaa123456789/cartografia-del-poder; WF=$1; shift
ARGS=(); for kv in "$@"; do ARGS+=(-f "inputs[${kv%%=*}]=${kv#*=}"); done
ANTES=$(gh api "repos/$R/actions/workflows/$WF/runs?per_page=1" --jq '.workflow_runs[0].id // 0')
gh api -X POST "repos/$R/actions/workflows/$WF/dispatches" -f ref=main "${ARGS[@]}" || exit 1
for i in $(seq 1 60); do
  sleep 8
  read ID ST CO < <(gh api "repos/$R/actions/workflows/$WF/runs?per_page=1" --jq '.workflow_runs[0] | "\(.id) \(.status) \(.conclusion)"')
  [ "$ID" != "$ANTES" ] && [ "$ST" = completed ] && break
done
J=$(gh api "repos/$R/actions/runs/$ID/jobs" --jq '.jobs[0].id')
gh api "repos/$R/actions/jobs/$J/logs" 2>/dev/null | grep -E "Vídeo subido|Estado pedido|Programado|ya han pasado|Lista|Canal:|Monetización|Error|error:" | sed 's/^[^ ]* //' | head -12
echo "resultado: $CO"

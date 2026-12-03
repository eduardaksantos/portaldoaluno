#!/bin/bash
# [FLUXO] Consome o endpoint analítico da API
DADOS=$(curl -s http://localhost:4000/api/v1/dashboard)

# [ERRO] API offline
if [ -z "$DADOS" ]; then
  echo "[ERRO] API offline."
  exit 1
fi

# [TRANSF] Resumo em texto
echo "$DADOS" | jq -r '.resumo | "Cursos: \(.totalCursos) | Ativos: \(.cursosAtivos) | Encerrados: \(.cursosEncerrados) | Carga média: \(.cargaHorariaMedia)h"'

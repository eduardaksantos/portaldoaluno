#!/bin/bash

# [FLUXO] Definindo a origem dos dados
BASE="http://localhost:4000"

echo "[FLUXO] Extraindo cursos e matrículas da API..."
CURSOS=$(curl -s "$BASE/cursos")
MATRICULAS=$(curl -s "$BASE/matriculas")

# [ERRO] Verificando se a API respondeu com conteúdo válido
if [ -z "$CURSOS" ] || [ "$CURSOS" == "[]" ]; then
  echo "[ERRO] Falha na extração: API offline ou sem cursos cadastrados."
  exit 1
fi
[ -z "$MATRICULAS" ] && MATRICULAS="[]"

# [TRANSF] Cruzando cursos com matrículas e montando a tabela
echo "[TRANSF] Montando tabela..."
echo ""
echo "$CURSOS" | jq -r --argjson m "$MATRICULAS" '
  (["ID","CURSO","CARGA_H","STATUS","MATRICULAS"] | @tsv),
  (.[] | . as $c | [$c.id, $c.nome, $c.cargaHoraria, $c.status,
    ($m | map(select(.cursoId == $c.id)) | length)] | @tsv)
' | column -t -s $'\t' | awk 'NR==1{print; gsub(/./,"-"); print; next} 1'

echo ""
echo "[SUCESSO] Total: $(echo "$CURSOS" | jq length) cursos | $(echo "$MATRICULAS" | jq length) matrículas"

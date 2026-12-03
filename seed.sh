#!/bin/bash

# [FLUXO] Popula a API com dados de demonstração
BASE="http://localhost:4000"

# [ERRO] Evita duplicar dados se a API já tiver cursos
TOTAL=$(curl -s "$BASE/cursos" | jq length 2>/dev/null)
if [ -z "$TOTAL" ]; then
  echo "[ERRO] API offline. Rode 'npm start' primeiro."
  exit 1
fi
if [ "$TOTAL" -gt 0 ]; then
  echo "[ERRO] A API já tem $TOTAL cursos. Reinicie a API para popular de novo."
  exit 1
fi

post() { curl -s -X POST "$BASE/$1" -H "Content-Type: application/json" -d "$2" > /dev/null; }

# [TRANSF] Cadastrando os 5 cursos
post cursos '{"nome":"DEV","descricao":"Desenvolvimento de Sistemas","cargaHoraria":400,"status":"ATIVO"}'
post cursos '{"nome":"Instrumentação","descricao":"Instrumentação Industrial","cargaHoraria":380,"status":"ATIVO"}'
post cursos '{"nome":"Petroquímica","descricao":"Processos Petroquímicos","cargaHoraria":360,"status":"ATIVO"}'
post cursos '{"nome":"Química","descricao":"Química Industrial","cargaHoraria":420,"status":"ATIVO"}'
post cursos '{"nome":"Eletroeletrônica","descricao":"Eletroeletrônica Industrial","cargaHoraria":440,"status":"ATIVO"}'

# [TRANSF] Cadastrando matrículas em cursos diferentes
post matriculas '{"cursoId":1,"aluno":"Maria Silva","email":"maria@email.com","status":"ATIVA"}'
post matriculas '{"cursoId":1,"aluno":"João Souza","email":"joao@email.com","status":"ATIVA"}'
post matriculas '{"cursoId":1,"aluno":"Ana Lima","email":"ana@email.com","status":"ATIVA"}'
post matriculas '{"cursoId":2,"aluno":"Carlos Dias","email":"carlos@email.com","status":"ATIVA"}'
post matriculas '{"cursoId":3,"aluno":"Bia Rocha","email":"bia@email.com","status":"ATIVA"}'
post matriculas '{"cursoId":3,"aluno":"Leo Alves","email":"leo@email.com","status":"CANCELADA"}'
post matriculas '{"cursoId":4,"aluno":"Duda Costa","email":"duda@email.com","status":"CONCLUIDA"}'
post matriculas '{"cursoId":5,"aluno":"Rafa Gomes","email":"rafa@email.com","status":"ATIVA"}'

echo "[SUCESSO] Dados cadastrados."

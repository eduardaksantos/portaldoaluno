#!/bin/bash

# Paleta de cores ANSI vibrantes
VERMELHO='\033[1;31m'
VERDE='\033[1;32m'
AMARELO='\033[1;33m'
AZUL='\033[1;34m'
MAGENTA='\033[1;35m'
CIANO='\033[1;36m'
CINZA='\033[0;90m'
BRANCO='\033[1;37m'
RESET='\033[0m'

# Array para alternar as cores das barras
CORES=("$CIANO" "$VERDE" "$AMARELO" "$MAGENTA" "$AZUL" "$VERMELHO")

API_URL="http://localhost:4000/cursos"

clear
echo -e "${CIANO}╔════════════════════════════════════════════════════════════╗${RESET}"
echo -e "${CIANO}║        ${BRANCO}DASHBOARD ANALÍTICO - CARGA HORÁRIA POR CURSO${CIANO}       ║${RESET}"
echo -e "${CIANO}╚════════════════════════════════════════════════════════════╝${RESET}\n"

INDEX=0
curl -s "$API_URL" | jq -r '.[] | "\(.nome)|\(.cargaHoraria)"' | while IFS="|" read -r CURSO HORAS; do
    # Seleciona uma cor diferente da lista a cada curso
    COR_ATUAL=${CORES[$((INDEX % ${#CORES[@]}))]}
    
    QTD_BLOCOS=$((HORAS / 15))
    BARRA=""
    for ((i=0; i<QTD_BLOCOS; i++)); do
        BARRA="${BARRA}█"
    done

    # Nome e barra pintados com a cor da rodada
    printf "${COR_ATUAL}%-18s${RESET} ${CINZA}│${RESET} ${COR_ATUAL}%-30s${RESET} ${BRANCO}%sh${RESET}\n" "$CURSO" "$BARRA" "$HORAS"
    
    INDEX=$((INDEX + 1))
done

echo -e "\n${CINZA}Legenda: Cada bloco (█) representa 15h de carga horária.${RESET}\n"

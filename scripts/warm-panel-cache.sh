#!/usr/bin/env bash
# Aquece o cache das consultas dos painéis logo depois de subir um container.
#
# PERF: o `queryDataDb` guarda cada consulta por 24 h, mas o cache mora dentro
# do container (.next/cache): cada deploy começa vazio, e o primeiro visitante
# de cada painel esperava as consultas frias (12 s no CAGED, 05/12/2026). Este
# script faz essa primeira visita no lugar dele, na versão padrão de cada
# painel (sem filtros).
#
# As rotas saem do código: toda `page.tsx` em src/app que usa `queryDataDb`,
# menos as de segmento dinâmico ([id]). Painel novo entra sozinho.
#
# INTENTIONAL: sempre termina com 0. Cache frio é lentidão, não quebra; o
# deploy não pode falhar por causa disto.
#
# Uso: scripts/warm-panel-cache.sh http://localhost:9000 [src/app]
set -u

BASE_URL="${1:?uso: scripts/warm-panel-cache.sh <url-base> [src/app]}"
APP_DIR="${2:-src/app}"
READY_TRIES="${READY_TRIES:-60}"
# WARNING: um painel por vez. Cada painel já dispara ~14 consultas no pool de
# 4 conexões (src/lib/dataDb.ts), e quem espera mais de 20 s na fila do pool
# falha com "timeout exceeded when trying to connect". Com 3 em paralelo e a
# fila ainda em 5 s, o PIB falhou assim no gamma (05/12/2026).
PARALLEL="${PARALLEL:-1}"

wait_until_ready() {
  local try code
  for try in $(seq 1 "$READY_TRIES"); do
    code=$(curl -s -o /dev/null --max-time 5 -w "%{http_code}" "$BASE_URL/")
    [ "$code" != "000" ] && return 0
    sleep 2
  done
  echo "warm-panel-cache: $BASE_URL não respondeu após $READY_TRIES tentativas; cache fica frio."

  return 1
}

list_panel_routes() {
  grep -rl --include=page.tsx "queryDataDb" "$APP_DIR" |
    grep -v '\[' |
    sed -E "s#^$APP_DIR##; s#/page\.tsx\$##" |
    sort
}

wait_until_ready || exit 0

routes=$(list_panel_routes)
echo "warm-panel-cache: $(echo "$routes" | grep -c .) rotas em $BASE_URL"
# 90 s: a Exportação fria leva ~45 s (consultas de até 40 s, ver
# exportacaoPanel.ts), e o script fala direto com o container, sem o Nginx.
echo "$routes" |
  xargs -P "$PARALLEL" -I{} \
    curl -s -o /dev/null --max-time 90 -w "%{http_code} %{time_total}s {}\n" "$BASE_URL{}"

exit 0

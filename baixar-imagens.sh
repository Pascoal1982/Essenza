#!/usr/bin/env bash
# Baixa as fotos da Essenza Presentes listadas em lista-imagens.txt
# Uso: bash baixar-imagens.sh [lista-imagens.txt] [pasta-de-destino]
# A lista vem do gerar-lista.js. Os links expiram: gere a lista e rode logo em seguida.
set -u

LISTA="${1:-lista-imagens.txt}"
DESTINO="${2:-img}"

command -v curl >/dev/null || { echo "Instale o curl primeiro." >&2; exit 1; }
[ -f "$LISTA" ] || { echo "Não achei $LISTA. Gere a lista com o gerar-lista.js." >&2; exit 1; }
mkdir -p "$DESTINO" || exit 1

ok=0; falhas=0; puladas=0
while IFS=$'\t' read -r nome url || [ -n "${nome:-}" ]; do
  url="${url%$'\r'}"
  [ -z "$nome" ] && continue

  # Só aceita nomes simples e links do Instagram
  if ! [[ "$nome" =~ ^[A-Za-z0-9_-]+\.jpg$ && "$url" =~ ^https://[A-Za-z0-9.-]+\.(cdninstagram\.com|fbcdn\.net)/ ]]; then
    echo "Linha inválida: $nome" >&2; falhas=$((falhas+1)); continue
  fi
  if [ -s "$DESTINO/$nome" ]; then
    echo "Já existe: $nome"; puladas=$((puladas+1)); continue
  fi

  if curl -fsSL --retry 2 --max-time 60 -A "Mozilla/5.0" -o "$DESTINO/$nome.parte" "$url" </dev/null \
     && [ -s "$DESTINO/$nome.parte" ]; then
    mv "$DESTINO/$nome.parte" "$DESTINO/$nome"
    echo "OK: $nome"; ok=$((ok+1))
  else
    rm -f "$DESTINO/$nome.parte"
    echo "Falhou: $nome" >&2; falhas=$((falhas+1))
  fi
  sleep 1
done < "$LISTA"

echo "Baixadas: $ok | Já existiam: $puladas | Falhas: $falhas"
[ "$falhas" -eq 0 ]

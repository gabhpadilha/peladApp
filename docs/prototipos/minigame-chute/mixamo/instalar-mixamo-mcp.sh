#!/usr/bin/env bash
# Instala o mixamo-mcp (github.com/V1xel/mixamo-mcp) no PC do dono, fora do repositório.
# Revisado em 2026-12-19 na versão 8bdb0a3: só abre o site do Mixamo num Chromium do Playwright,
# não manda dados para outro lugar e não roda comandos do sistema.
# O login da Adobe fica salvo em ~/ferramentas/mixamo-mcp/browser_profile (fora do git do Cancha).
set -euo pipefail

DIR="$HOME/ferramentas/mixamo-mcp"
COMMIT="8bdb0a3ed91fdc1fadc469701e09ecb0bdb7aefd"

if [ ! -d "$DIR/.git" ]; then
  mkdir -p "$(dirname "$DIR")"
  git clone https://github.com/V1xel/mixamo-mcp "$DIR"
fi
cd "$DIR"
git fetch -q origin
git checkout -q "$COMMIT"
[ "$(git rev-parse HEAD)" = "$COMMIT" ] || { echo "Versão diferente da revisada. Parei."; exit 1; }

# Travas extras: os valores que o Claude passa às ferramentas não viram código dentro da página
python3 - <<'EOF'
from pathlib import Path
p = Path("mcp_server.py"); s = p.read_text()
if "# trava-cancha" not in s:
    s = s.replace('    """Select an animation by its numeric ID (must be visible on the current page)."""\n',
                  '    """Select an animation by its numeric ID (must be visible on the current page)."""\n'
                  '    if not animation_id.isdigit():  # trava-cancha\n'
                  '        return "animation_id must be digits only."\n', 1)
    s = s.replace('    page = await _get_page()\n    html = await page.content()\n    if "asset-download-modal" not in html:',
                  '    if format not in FORMAT_MAP:  # trava-cancha\n'
                  '        return f"Unknown format \'{format}\'. Use: {\', \'.join(FORMAT_MAP)}"\n'
                  '    fps = int(fps)\n'
                  '    page = await _get_page()\n    html = await page.content()\n    if "asset-download-modal" not in html:', 1)
    assert s.count("# trava-cancha") == 2, "o arquivo mudou; confira antes de usar"
    p.write_text(s)
EOF

python3 -m venv .venv
# o requirements.txt não trava versão; o mcp 2 quebra este servidor
.venv/bin/pip install -q "playwright>=1.44,<2" "beautifulsoup4>=4.12,<5" "mcp>=1.0,<2"
.venv/bin/python -m playwright install chromium

if command -v claude >/dev/null; then
  claude mcp remove -s user mixamo >/dev/null 2>&1 || true
  claude mcp add -s user mixamo -- "$DIR/.venv/bin/python" "$DIR/mcp_server.py"
fi

cat <<'MSG'

Pronto. Falta só entrar na sua conta da Adobe uma vez:
  cd ~/ferramentas/mixamo-mcp && .venv/bin/python main.py
Vai abrir um navegador: entre no Mixamo com a sua conta, espere aparecer "done." no terminal
e digite quit. Depois abra uma sessão nova do Claude Code: o servidor "mixamo" já aparece.
MSG

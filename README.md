# Vexa MCP

Servidor + site do Vexa.ai: serve a página em `/` e o conector MCP em `/mcp`.

    node server.mjs        # precisa de Node 18+, sobe em http://localhost:8787/mcp

Variáveis: `PORT`, `VEXA_CAP` (teto de Nexus por chamada, padrão 600), `VEXA_DEFAULT_PLAN` (free, mid ou pro),
`VEXA_ORIGINS` (origens de navegador permitidas, separadas por vírgula; vazio = só clientes sem Origin), `VEXA_DATA` (arquivo de estado).

Chave: `Authorization: Bearer vx_` + 24 hex, o mesmo formato que o botão "Gerar chave" da página cria. A conta nasce no primeiro uso.
Para mudar o plano de uma chave, edite o campo `plan` (e `bal`) dela em `vexa-data.json` com o servidor parado.

Ferramentas: `list_templates`, `estimate_cost`, `preview_clip`, `create_video`, `get_balance`.

Proteções: máx. 5 chamadas cobradas por minuto, 6 prévias por hora, chamada idêntica bloqueada por 10 s, `confirm=true` acima de 120 s,
teto de Nexus por chamada, limite do plano (Free 60 s/dia, Intermediário 1200 s/semana).

O render é simulado (`status: "simulated"`): ligue seu gerador de vídeo dentro de `preview_clip` e `create_video`.
Em produção, ponha atrás de HTTPS (proxy reverso) e troque a validação de chave por uma checagem no seu banco.

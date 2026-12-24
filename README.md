# Pulsavante

Plataforma visual de gestão de campanhas, conteúdo e mídia. Interface estática na Netlify, API em Cloudflare Workers, dados em D1 e arquivos privados em R2.

## Executar e verificar

Requer Node.js 24. Execute `npm run build`, `npm run check`, `npm test`, `npm run test:visual` e `npm run test:distribution`. Os testes de API usam SQLite em memória. O teste de navegador opcional requer Playwright e Chromium.

## Acesso

Na tela de acesso, selecione um perfil para preencher as credenciais demonstrativas. O acesso rápido cria um espaço isolado com duração de oito horas. Dentro dele é possível trocar de perfil. Para contas individuais, selecione “Entrar com conta individual”. A senha demonstrativa é `Pulsavante#2026` e não concede acesso ao banco operacional.

## Infraestrutura

A configuração está em `backend/wrangler.toml`. `DB` contém o modelo demonstrativo e os espaços temporários. `PROD_DB` contém contas e dados operacionais. O acesso a cada banco é definido pela sessão emitida pela API. Arquivos enviados ficam privados no R2 e exigem autorização para download. O cron executa a cada cinco minutos e remove espaços demonstrativos expirados.

Para uma instalação nova, aplique `schema.sql` e `isolation.sql` aos dois bancos. No banco demonstrativo, aplique também os arquivos `seed.sql`, `history.sql`, `cms.sql`, `operations.sql`, `demo-adjustments.sql`, `seed-reports.sql`, `visual-assets.sql` e `visual-distribution.sql` nessa ordem. Crie a primeira conta operacional com senha aleatória e hash PBKDF2 SHA-256 de 100.000 iterações. Nunca versione senhas reais. A criação da conta inicial é uma operação administrativa.

Na Netlify, a configuração de build está em `netlify.toml`. O build gera hashes de integridade e a política CSP em `dist/_headers`. A origem permitida pela API é `https://pulsavante.netlify.app`. Para testes locais, configure `DEV_ORIGIN` explicitamente com uma origem HTTP de localhost.

## Integrações

Publicações em redes sociais, mensagens e compras são simuladas. Integrações reais com redes e mídia exigem autorização e credenciais dos respectivos provedores. Workers AI tem limite de cinco tentativas por dia por banco, com resposta local quando indisponível.

## Créditos

Desenvolvido por LMX Soluções Digitais/Segundo Almeida.

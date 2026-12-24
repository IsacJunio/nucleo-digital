# Núcleo Digital

Portal editorial de tecnologia automatizado com **Antigravity + GitHub + Vercel**.

## Como adicionar um novo tema (página)

Edite o arquivo `content/topics.json` (pelo Antigravity ou direto no GitHub Web) e adicione um objeto no array:

```json
{
  "slug": "seguranca-em-nuvem",
  "title": "Segurança em Nuvem",
  "shortTitle": "Cloud Security",
  "description": "Boas práticas de IAM, criptografia e arquitetura segura em nuvem.",
  "accentColor": "#7c3aed",
  "active": true,
  "generateImages": "auto",
  "maxPostsPerRun": 2,
  "allowedDomains": [],
  "keywords": ["cloud security", "IAM", "zero trust"]
}
```

Na próxima execução diária da automação, o Antigravity lê os temas ativos, busca fontes confiáveis, valida os links HTTPS + HTTP 200, roda os testes e publica automaticamente.

## Comandos

```bash
npm run dev              # Servidor local de desenvolvimento
npm run validate:content # Valida schema, deduplicação e regras de segurança
npm run validate:links   # Valida schema + testa HTTP 200 real de cada fonte
npm test                 # Executa testes automatizados (Vitest)
npm run build            # Typecheck + build de produção
npm run check:all        # Pipeline completo (links + testes + build)
```

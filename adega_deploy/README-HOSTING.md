# Adega do Teu Pai — publicação

Projeto Next.js com PostgreSQL e Drizzle ORM.

## Variáveis de ambiente necessárias
- DATABASE_URL: URL de conexão PostgreSQL usada pela aplicação.
- ADMIN_PASSWORD: senha forte do painel administrativo.
- ADMIN_SESSION_SECRET: segredo aleatório forte para assinar sessões.

Não envie arquivos `.env` ou senhas para o GitHub. Configure os valores em Settings > Environment Variables na plataforma de hospedagem.

## Hospedagem sugerida
- Aplicação: Vercel (Next.js)
- Banco de dados: Neon PostgreSQL

O banco precisa ser criado e o schema aplicado antes de testar o painel e o catálogo.

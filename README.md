# Forzara — versão web reformulada

Aplicação React + Vite + Tailwind + Supabase para estoque e operações de negócios alimentícios. Este pacote substitui o frontend anterior e integra as 20 views definitivas do projeto Forzara (migration 26) e as RPCs complementares de catálogo e validação (migrations 27 e 28).

## Executar no Windows

Requisitos: Node.js 22.12 ou superior (recomenda-se uma versão LTS atual), npm, conexão à internet para instalar as dependências e acessar o Supabase.

1. Extraia este ZIP em uma pasta nova. Preserve o ZIP antigo como cópia de segurança.
2. Abra a pasta que contém `package.json` no VS Code ou no terminal.
3. Execute no PowerShell:

```powershell
Copy-Item .env.example .env.local
npm ci
```

4. Abra `.env.local`. O URL do projeto está preenchido no exemplo; obtenha a chave **Publishable key** nas configurações de API Keys do projeto no painel Supabase e complete a segunda linha:

```dotenv
VITE_SUPABASE_URL=https://bbqrdefsytvjdsgvkvki.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_SUA_CHAVE
```

O valor acima é um marcador, não uma chave válida. Uma chave pública `anon` legada também é aceita. Nunca coloque `service_role`, `sb_secret_`, senhas ou tokens de administração no arquivo de ambiente do frontend. O ZIP não contém credenciais.

5. Inicie o servidor:

```powershell
npm run dev
```

Abra o endereço exibido pelo Vite, normalmente `http://localhost:5173`. Entre com uma das contas Auth existentes. A empresa e o perfil são obtidos do banco, não de valores editáveis no navegador.

## Verificações e build

```powershell
npm test
npm run check:contracts
npm run build
npm run preview
```

`npm ci` usa o `package-lock.json` recebido no projeto original. Não é necessário trocar as versões de dependências para rodar os testes. O ambiente em que o projeto foi reformulado não conseguiu acessar o npm e não continha os pacotes em cache; o build e o teste de navegação real permanecem pendentes. Veja `docs/RELATORIO_TESTES.md` e `docs/HOMOLOGACAO.md`.

## Funcionalidades

- Login Supabase Auth, recuperação/alteração de senha, validação de perfil ativo e proteção de rotas.
- Dashboard com indicadores, item crítico, validade, histórico recente, gráficos gerenciais e modo TV com atualização a cada 30 segundos.
- Estoque com saldos físico, reservado, disponível e consumível; categorias, detalhes do ingrediente, lotes e alertas de vencimento.
- Movimentações e histórico paginado, FEFO, perdas e ajustes por contagem, recuperação de operação incerta por UUID.
- Cardápio, fichas técnicas transacionais e capacidade individual por produto.
- Vendas pagas com baixa transacional, CMV, estorno com/sem devolução física.
- Aprovações gerenciais por UUID de operação.
- Fornecedores, documentos, vínculos de ingredientes e fotos privadas com URL assinada.
- Relatórios financeiros, movimentos mensais, rankings, canais e CMV histórico. CSV e impressão pelo navegador.
- Agenda semanal/mensal e configuração de preferências, tema, equipe e senha.

## Estrutura

- `src/app/`: serviços de leitura/escrita, validação de domínio, registro de operações, componentes e shell.
- `src/pages/Operacional/`: telas do sistema.
- `src/pages/Login`, `EsqueceuSenha`, `AtualizarSenha`: fluxo de autenticação, preservando os recursos visuais originais.
- `src/contexts/`: identidade validada, empresa e tema.
- `tests/`: testes Node nativos e verificação do contrato de integração.
- `docs/`: esquema de referência, decisões, relatório de testes e roteiro de homologação.
- `public/`: logotipos, fundo de login e ícones originais.

O servidor de produção deve servir `index.html` para rotas de SPA que não sejam arquivos estáticos. Incluí `public/_redirects` para Netlify e `vercel.json` para Vercel; ajuste conforme a hospedagem escolhida. Configure a URL de redirecionamento `/atualizar-senha` no Supabase Auth para o domínio em que a aplicação for hospedada.

Não foi realizado deploy automático nem qualquer alteração de senhas. O aplicativo FlutterFlow não faz parte deste ZIP.

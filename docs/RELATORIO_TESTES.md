# Relatório de implementação e testes — 05/12/2026

## Mudanças de arquitetura

O ZIP enviado pelo proprietário foi extraído em uma pasta de trabalho separada. O arquivo original não foi sobrescrito. O frontend chamava várias views e RPCs removidas nas migrations anteriores, além de utilizar metadados editáveis para a exibição do perfil. As páginas operacionais e os serviços foram substituídos por código integrado ao contrato atual, mantendo o React/Vite/Tailwind, o Supabase Auth, logotipos, fundo de login, ícones e identidade roxa. Foi criada uma interface responsiva com modo claro e escuro. Os componentes e serviços antigos que não fazem mais parte das rotas foram removidos do pacote.

## Resultados obtidos no ambiente de trabalho

| Verificação | Resultado |
| --- | --- |
| Testes de domínio (Node test) | 12 aprovados |
| Testes de UUID / recuperação de operação (Node test) | 10 aprovados |
| Total de testes unitários | 22/22 aprovados |
| Contratos de views | 20/20 referenciadas; nomes obsoletos ausentes |
| Importações locais e assets literais | Checagem estática aprovada |
| Transpilação sintática JS/JSX | 29 arquivos, 0 erros de sintaxe |
| Referências locais selecionadas pelo compilador TypeScript | 0 diagnósticos das classes verificadas (não é uma checagem completa de tipos) |
| Package.json / lock | Dependências e devDependencies coincidentes |
| RPCs de catálogo | Criação e edição de fornecedor, ingrediente e ficha de produto validadas no banco; rejeição de ingrediente cross-tenant e de funcionário; rollback dos testes |
| Fornecedor vinculado | Teste de entrada permitida e rejeição de fornecedor sem vínculo, como authenticated, com rollback |
| Disponibilidade delivery | Bloqueio de canal não presencial e venda presencial permitida, como authenticated, com rollback |
| Pós-migrations | 28 migrations, 20 views, 2 empresas, 7 perfis, 7 Auth, 2.884 vendas e 22.724 movimentos |
| Instalação real de dependências | Não concluída: rede npm indisponível, cache offline incompleto (ENOTCACHED) |
| Build Vite | Não executado com dependências instaladas; tentativa retornou `vite: not found` |
| Lint com ESLint | Não executado: dependências não instaladas |
| Navegação real / login por HTTP | Não homologados neste ambiente |
| Upload/URL assinada pelo Storage API | Implementado no código; não homologado com arquivo real |

O teste SQL anterior à reformulação web já consultou as 20 views com os sete perfis (140 consultas, sem falhas), e reconciliou saldos e CMV. Os testes atuais do banco usaram role PostgreSQL `authenticated` e identidade simulada, não login real por HTTP. Não foram gravadas vendas de teste definitivas nem alteradas senhas.

## Decisões e limitações abertas

- Interface das páginas operacionais foi refeita, não é uma simples troca de nomes de views. Alguns detalhes da interface antiga foram substituídos por telas, modais e filtros novos.
- Não foi incluída criação de conta Auth de outro usuário no navegador: exige operação administrativa de servidor ou painel Supabase. A tela de equipe ativa/desativa perfis existentes. O perfil pessoal é somente leitura (nome oficial vindo do banco); a senha pode ser alterada pelo Auth.
- Preferências exibidas: dias de alerta de validade e meta de CMV. Configurações legadas de aprovação/perda e notificações não são apresentadas como controles ativos, pois as regras atuais são obrigatórias no servidor ou o backend não usa todas as chaves antigas. A recorrência da agenda é um campo de planejamento, não gera eventos automaticamente.
- O cadastro de produtos e fichas, fornecedores e documentos e ingredientes/preferencial usa novas RPCs transacionais; operações de catálogo não possuem o mesmo diário idempotente de vendas/movimentos. Em falha incerta de criação, conferir se o cadastro foi gravado antes de repetir.
- Campos de custo são ocultados pelo frontend e pelas views operacionais para funcionários, mas algumas tabelas de origem ainda têm leitura de custos dentro da mesma empresa. Ocultar na interface não constitui isolamento de coluna contra cliente malicioso. Se sigilo financeiro absoluto entre perfis for requisito, é necessária revisão adicional das grants e arquitetura das leituras. As regras RLS entre empresas permanecem.
- O linter do Supabase ainda aponta proteção de senha vazada desativada e RPCs SECURITY DEFINER intencionalmente expostas a autenticados. A verificação não retornou avisos adicionais nas três novas funções invoker. Não equivale a auditoria de segurança final.
- A sessão de demonstração não deve ser usada em produção com senhas compartilhadas; use senhas individuais e proteção de senha vazada quando disponível.
- Ainda falta homologar concorrência simultânea real, navegador, REST, Storage, recarga de sessão, mensagens de falha, dados grandes e o aplicativo FlutterFlow. Não foi feito deploy.

## Passos seguintes

Preencher `.env.local` apenas com a URL e chave publicável; executar `npm ci`, `npm test`, `npm run check:contracts`, `npm run build`, `npm run dev` e seguir `HOMOLOGACAO.md`. Se o npm local reportar incompatibilidade de dependências, preserve o log e não troque versões aleatoriamente; o lock é o do projeto original.

# Checklist de homologação no navegador

Execute em ambiente de demonstração (as operações gravam registros reais se feitas pelo site conectado). Não reutilize as senhas de teste em produção. Para testar sem mudar a população demonstrativa, use um projeto de homologação ou registre os dados de teste e faça estornos/desativações conforme necessário. Não apague histórico para corrigir testes.

## Instalação

- [ ] Node 22.12+, `npm ci`, `npm run test`, `npm run check:contracts`, `npm run build` passam localmente.
- [ ] `.env.local` preenchido com URL e publishable key; nenhuma chave administrativa no bundle.
- [ ] `npm run dev` abre e nenhuma rota apresenta erro no console.
- [ ] Login gerente da Sabores da Vila retorna empresa correta e dashboard populado; funcionário da mesma empresa abre estoque e não abre relatórios/CMV.
- [ ] Login Fogão Caseiro não retorna dados Sabores da Vila. Sessão persistente e sessão sem lembrar-me funcionam após recarregar; logout e troca de usuário não exibem dados anteriores.
- [ ] Perfil desativado perde acesso operacional após revalidação. Nenhum perfil pode ser alterado para gerente pelo cliente.

## Estoque e operações

- [ ] Estoque com físico, reservado, disponível e consumível; crítico ordenado por cobertura; lotes próximos do vencimento e vencidos em abas distintas.
- [ ] Criar/editar ingrediente com categoria, unidade, mínimo e fornecedor preferencial; custo inicial controlado no banco; alterar unidade com histórico é rejeitado.
- [ ] Entrada com preço zero e seis casas decimais, preço normal, fornecedor vinculado e validade. Fornecedor de outra empresa ou não vinculado é rejeitado.
- [ ] Saída FEFO com lote específico ou automático; lotes vencidos excluídos; tentativa maior que o consumível não muda estoque.
- [ ] Funcionário solicita perda e ajuste; físico não muda até aprovação e redução é reservada. Gerente aprova/rejeita com justificativa; mudança de estoque após contagem impede aprovação desatualizada.
- [ ] Duplo clique ou perda de resposta de rede preserva UUID. Consultar/reenviar na mesma aba sem duplicar. Simular concorrência com duas sessões para último saldo.
- [ ] Histórico filtra por data, ingrediente, natureza, status e pagina mais de 1.000 linhas corretamente.

## Produtos, vendas e relatórios

- [ ] Criar produto/ficha de vários ingredientes; tentar ficha inválida, item duplicado e ingrediente de outra empresa. Confirmar rollback sem alteração parcial.
- [ ] Alterar receita e preço; venda anterior mantém CMV e preço históricos.
- [ ] Venda de vários produtos com ingrediente compartilhado é atômica; se saldo insuficiente, nenhuma baixa permanece.
- [ ] Produto com delivery desativado não pode ser vendido em canal não presencial.
- [ ] Estorno com devolução física repõe estoque, estorno sem devolução não repõe e mantém CMV. Repetição não duplica estorno.
- [ ] Relatórios conciliam o período, inclusive estornos em outro dia; CMV ausente é tratado como indisponível. CSV contém todos os registros do filtro; impressão funciona.
- [ ] Valide ranking e canal somente com vendas pagas, distinguindo da receita financeira líquida por data de estorno.

## Fornecedores e administração

- [ ] Novo fornecedor salva documento e fornecedor juntos; vínculo adicional e preferencial operam corretamente.
- [ ] Enviar JPEG/PNG/WebP até 5 MB, abrir URL assinada, remover/recarregar; arquivo inválido e outra empresa bloqueados; bucket permanece privado.
- [ ] Agenda em semana, mês e lista; criar evento, alterar responsável, concluir/cancelar; funcionário consulta mas não edita.
- [ ] Notificações não lidas e marcação somente do destinatário; após atualizar contador é coerente.
- [ ] Preferência de alerta de validade muda as views e a meta do CMV muda a análise. Tema e layout funcionam no desktop e celular; modais aceitam Tab/Escape.
- [ ] Fluxo de recuperação de senha no domínio homologado, com redirect permitido no Supabase Auth; não use endereços fictícios como destinatários reais de e-mail.

Somente após as verificações reais considerar a publicação. O FlutterFlow é um cliente separado e deve trocar as chamadas antigas pelas mesmas views/RPCs.

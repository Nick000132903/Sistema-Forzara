# Contrato de integração — Forzara

Referência: projeto Supabase `bbqrdefsytvjdsgvkvki`, 28 migrations confirmadas em 05/12/2026. As views da migration 26 são o contrato definitivo de leitura. `contrato-banco.json` contém os nomes e as colunas consultados no banco.

## Views por funcionalidade

| Tela | Fontes |
| --- | --- |
| Dashboard | `vw_dashboard`, `vw_item_mais_critico`, `vw_estoque_critico`, `vw_produtos_proximos_vencimento`, `vw_lotes_vencidos`, `vw_historico_movimentacoes`, `vw_financeiro_mensal`, `vw_produtos_mais_vendidos` |
| Estoque | `vw_estoque`, `vw_estoque_critico`, `vw_lotes`, `vw_produtos_proximos_vencimento`, `vw_lotes_vencidos` |
| Movimentações | `vw_historico_movimentacoes`, `vw_estoque`, `vw_lotes`, `vw_fornecedores` |
| Produtos | `vw_produtos_disponibilidade`, `vw_estoque`, `ficha`, `categoria_produto` |
| Vendas | `vw_vendas_detalhadas`, `vw_produtos_disponibilidade` |
| Aprovações | `vw_aprovacoes` |
| Fornecedores | `vw_fornecedores`, `vw_lotes`, `fornecedor_ingrediente`, `vw_estoque` |
| Relatórios e CMV | `vw_financeiro_diario`, `vw_financeiro_mensal`, `vw_movimentacoes_mensais`, `vw_produtos_mais_vendidos`, `vw_vendas_por_canal`, `vw_vendas_detalhadas` |
| Agenda | `vw_agenda`, `vw_estoque`, `vw_fornecedores`, `vw_usuarios` |
| Configurações | `vw_usuarios`, `get_configuracoes` |
| Notificações | `vw_notificacoes` |

As consultas às views sem sessão autenticada retornam vazias ou são rejeitadas. Não simular `auth.uid()` no frontend. Não utilizar dados de empresas enviados pelo usuário como autorização.

## Operações e parâmetros

- `vincular_auth_usuario()` → perfil JSON validado; `id_usuario`, `id_empresa`, `auth_id`, `tipo_perfil`, `ativo` e campos cadastrais. Nunca buscar todos os campos da tabela `usuario`.
- `registrar_movimentacao_v2(p_id_operacao UUID, p_id_ingrediente int, p_tipo text, p_motivo text, p_quantidade numeric, p_id_lote int|null, p_vl_unitario numeric|null, p_dt_validade date|null, p_id_fornecedor int|null)` → JSON com UUID, IDs de movimentações e status. Quantidades de até seis casas decimais. Entrada exige fornecedor ativo vinculado e validade não anterior ao dia. Saída normal exclui lotes vencidos. Ajuste informa saldo físico absoluto de um lote. Perda e ajuste de funcionário aguardam aprovação. O banco calcula custo e reserva.
- `aprovar_operacao_estoque(p_id_operacao UUID, p_aprovado boolean, p_justificativa text)` → decisão de uma operação inteira; somente gerente. Repetir a mesma decisão e justificativa é seguro quando o servidor aceita a repetição. Se a contagem ficou desatualizada, rejeitar e solicitar nova contagem.
- `consultar_operacao_estoque(p_id_operacao UUID)` → consulta idempotente do resultado, respeitando o ator ou gerente.
- `registrar_venda_v2(p_id_operacao UUID, p_itens JSON [{id_produto, quantidade}], p_canal enum, p_taxa_entrega numeric, p_mesa text|null)` → JSON com ID, total, CMV e status. Quantidade inteira positiva; a venda nasce paga e usa os preços do servidor. Canais: presencial, delivery_proprio, ifood, whatsapp, app. Nesta versão, canais não presenciais exigem `disponivel_delivery=true`.
- `estornar_venda_v2(p_id_operacao UUID, p_id_venda int, p_motivo text, p_devolver_estoque boolean)` → estorno gerencial. Sempre fornecer o booleano para usar o contrato de quatro argumentos. Com devolução física, o estoque volta aos lotes originais; sem devolução, CMV permanece e receita é estornada.
- `consultar_operacao_venda(p_id_operacao UUID)` → resultado e estado atual da venda.
- `definir_funcionario_ativo(p_id_usuario int, p_ativo boolean)` → ativa/desativa perfil funcionário da empresa, sem apagar o Auth.
- `get_configuracoes(p_id_empresa int)` e `set_configuracao(p_id_empresa int,p_chave text,p_valor text)` → preferências; escrita gerencial.
- `salvar_produto_com_ficha(p_id_produto int|null,p_produto jsonb,p_ficha jsonb)` → ID do produto. Produto e ficha atualizados atomicamente. `p_produto`: nm_produto, id_categoria_produto, vl_venda_produto, ds_produto, tempo_preparo, alergenicos, disponivel_delivery, ic_ativo. `p_ficha`: array de `{id_ingrediente,qt_utilizada}`; ingredientes distintos, quantidade positiva, precisão de seis casas. Ativo exige ficha não vazia.
- `salvar_fornecedor_com_documento(p_id_fornecedor int|null,p_dados jsonb)` → ID do fornecedor. Dados: nm_fornecedor, tipo_documento, numero_documento, cd_telefone, nm_email, contato_principal, prazo_entrega_padrao, condicao_pagamento, ic_status. Documento e fornecedor na mesma transação.
- `salvar_ingrediente_com_fornecedor(p_id_ingrediente int|null,p_dados jsonb,p_id_fornecedor int|null)` → ID do ingrediente. Dados: nm_ingrediente, id_categoria, id_unidade, qt_minima, localizacao_fisica, bar_code, ds_descricao, nm_marca, ic_ativo. Gerente não envia custo. Unidade não pode mudar com lotes ou fichas existentes. Fornecedor preferencial atualizado atomicamente; demais vínculos preservados.

## Escritas diretas permitidas pelo frontend

Categorias e categorias de produtos, agenda, vínculos adicionais fornecedor/ingrediente, leitura de referência (unidades/ficha), `fornecedor.url_foto` e `notificacao.ic_lida`. As permissões reais são as políticas RLS do Supabase. Não há escrita direta em lote, movimentação, venda, produto_venda ou usuário, e não há login por senha da tabela de usuários.

## Storage

Bucket `fornecedores` privado. Caminho de novos arquivos: `empresa_<id>/fornecedor_<id>/<uuid>.<ext>`. Aceita JPEG, PNG ou WebP de até 5 MB. `fornecedor.url_foto` armazena o caminho, não a URL assinada. URLs têm 900 segundos de validade; reabrir/atualizar para gerar nova. Upload e atualização do registro não são uma transação distribuída: em falha de rede, conferir o vínculo antes de reenviar. Arquivos órfãos eventualmente precisam de limpeza administrativa pelo Storage API. O cliente não tenta apagar arquivos de outra empresa.

## Idempotência e limites

UUID das operações de estoque, venda e estorno é salvo no sessionStorage por usuário e tipo de operação antes do envio. O mesmo UUID e payload são reutilizados após timeout ou recarregamento da mesma aba. Uma consulta vazia não apaga o identificador. Não é uma fila offline ou garantia de deduplicação entre dispositivos/abas diferentes. Evite apagar a sessão local após resposta incerta, consulte o histórico antes de repetir manualmente.

O histórico de quatro meses é demonstrativo e não deve ser usado como dado real de contabilidade. Quantidades de unidades diferentes não são somadas como se fossem a mesma grandeza. CMV ausente não vira zero. Lucro bruto não é lucro líquido.

## Migrations complementares aplicadas

27. `forzara_catalogos_transacionais_web`: três RPCs de catálogo, SECURITY INVOKER, `search_path=''`, checagem explícita de gerente e empresa, sem EXECUTE para anon/PUBLIC. Testadas com role authenticated e rollback.
28. `forzara_validacoes_web_operacionais`: entrada exige vínculo ativo do fornecedor com o ingrediente (além de fornecedor ativo da empresa); produtos indisponíveis para delivery são bloqueados em todos os canais não presenciais. Testadas com role authenticated e rollback. As tabelas e as 20 views permanecem; 7 usuários e 2 empresas preservados.

Essas migrations estão registradas no projeto conectado e não precisam ser executadas manualmente novamente. Este ZIP é do frontend; não é uma exportação SQL completa para criar outro projeto Supabase do zero.

# Homologação 0.5.0 — Foundry VTT 14.365

Estado desta versão: testes automatizados de lógica e registro em API simulada executados. Não equivale a uma execução real do Foundry. Use um mundo exclusivamente de teste.

## Cenários essenciais

- [ ] Iniciar um mundo novo; verificar o console do navegador (F12) e se não há erros referentes ao sistema.
- [ ] Criar um ator de cada tipo. Editar campos, alternar abas, redimensionar as janelas e reabrir o ator para verificar persistência.
- [ ] Criar itens de cada tipo, arrastar da barra lateral, equipar, editar e excluir. Conferir carga, armadura, munição, atributos derivados, Corpo/Mente, talento, recursos de token.
- [ ] Rolar atributo e perícia, com pool de zero, um ou vários dados; conferir seis como sucesso e dificuldade/oposição.
- [ ] Forçar uma seleção de dados que não sejam seis, manter sucessos, conferir Perdição, Foco, Sorte e limite de novas tentativas; finalizar a mensagem.
- [ ] Em duas sessões de navegador (Mestre e Jogador), testar pedido de teste e gasto de recurso compartilhado. Conferir mensagens públicas, privadas e cegas; jogador não deve acessar dados do mestre.
- [ ] Combate com pelo menos três atores: rolar D66, ordenar ascendente, testar nova iniciativa em empate; em configuração alternativa, conferir valores únicos de 1–10, troca no início de combate, ações por rodada.
- [ ] Rolar ataque e defesa; testar alcance, cobertura, armadura, dano, horror, quebra de Corpo/Mente, recuperação, munição, condições, D66, magia, rituais e custos.
- [ ] Testar Central do Mestre: Perdição, dados de equipe, progressos, contagem regressiva, trevas, solicitação de teste, reset de sessão e compêndios preenchidos.
- [ ] Ativar Dice So Nice em versão compatível com Foundry 14.365; visualizar os três estilos e conferir a face de sucesso. Rolar novamente sem o módulo.
- [ ] Ativar Tokenizer; clicar no retrato de ator e confirmar a abertura e gravação de retrato/token. Desativar e verificar fallback do seletor nativo.
- [ ] Ativar Quick Upload; confirmar upload de retrato e textura de token na ficha. Conferir permissões/pastas de upload e as versões dos módulos.
- [ ] Alterar o idioma de Português para English; conferir campos, diálogos e cartões. Rever traduções conforme a terminologia escolhida para a mesa.

## Limites atuais

As regras de resolução mais frequentes têm suporte por código, mas determinadas consequências narrativas, tabelas e exceções exigem adjudicação manual. O mestre deve conferir os resultados com o livro, especialmente regras opcionais, ferimentos complexos, efeitos de feitiços e artefatos. As tabelas de referência não são reproduções integrais do livro.

Não foram verificadas as versões atuais dos três módulos mediante instalação real. Não publique como estável antes de concluir a homologação. Durante a validação, faça backup do mundo antes de cada atualização.

## Publicação

1. Usar o repositório público `presuntjnho/eldritch-otherworldly`.
2. Enviar o conteúdo deste diretório para a branch principal, inclusive a pasta oculta `.github`.
3. Conferir todos os links do manifesto e conceder ao GitHub Actions a permissão de escrita necessária para criação de releases.
4. Atualizar o manifesto e o ZIP versionado no repositório, criar tag correspondente à versão ou acionar o workflow **Release Foundry package**.
5. Confirmar que o manifesto bruto e o ZIP versionado são acessíveis publicamente e que o campo Manifest URL permite instalar o sistema em um Foundry limpo. Se o workflow executar, conferir os assets da GitHub Release.


## Regressões 0.2.0
- [ ] Verificar checkboxes lado a lado, incluindo ficha de item, diálogo de Horror e criatura.
- [ ] Clicar com esquerdo/direito e dar duplo clique, com limites min/max e número fracionário (peso); confirmar a gravação.
- [ ] Verificar os ícones de controle e fechamento de todas as janelas.
- [ ] Abrir o mundo como GM; conferir os 16 compêndios e pasta de macros; repetir a macro e confirmar que não duplica dados.
- [ ] Arrastar uma criatura do bestiário para o mundo; conferir ataques, atributos, Corpo e habilidades de Perdição. Repetir com NPC humano.
- [ ] Verificar que fichas não oferecem atalhos do mestre; conferir que macros do mestre não ficam disponíveis a jogadores.
- [ ] Conferir o contador separado de Perdição e Central sincronizados com rolagens e uso de poderes.
- [ ] Testar com e sem Dice So Nice, Quick Upload, DFreds Droppables e Tokenizer, individualmente.

## Regressões 0.3.0
- [ ] Abrir as três fichas e conferir abas laterais, quatro colunas humanas, três colunas de criaturas e rolagem horizontal em janela estreita, sem quebra em outra linha.
- [ ] Abrir Ataques e conferir armas, ataques desarmados, ações, defesa, armadura e cobertura; Equipamentos não deve repetir armas.
- [ ] Na Central do Mestre, percorrer as quatro abas, selecionar um ator e verificar todas as ações de macros.
- [ ] Gerar um investigador de cada faixa etária, usando distribuição sugerida, aleatória e manual; testar rejeição de distribuição inválida, seleção de talento/contato, propriedade do jogador, Corpo e Mente. Cancelar antes da última confirmação deve deixar o mundo inalterado.
- [ ] Atualizar um mundo 0.2.0 e verificar a nova macro sem duplicação dos compêndios ou perda de atores.

## Regressões 0.4.0
- [ ] Conferir os 17 compêndios, descrições, campos de arma/serviço/artefato e 72 efeitos.
- [ ] Atualizar mundo 0.3.0; verificar enriquecimento de registros já existentes, sem substituir descrições próprias.
- [ ] Confirmar migração de contato/dívida antigos para itens na Identidade, sem duplicação.
- [ ] Arrastar efeito para ficha, testar ativação/desativação e escopo de atributo/perícia. Conferir efeitos narrativos manualmente.
- [ ] Verificar Riqueza em Equipamentos, Armaduras em Ataques e nomes das abas.

## Regressões 0.5.0
- [ ] Abrir as 50 entradas de magia e ritual, conferir fórmula, modificador, ação, limiar/custo, resistência e efeito bônus.
- [ ] Conjurar Banir, Alterar Destino, Comunhão (Vontade), Pacto de Conhecimento (Aprendizado) e Invocação em outro mundo; testar Saber Sobrenatural, Afinidade Mágica e combustível.
- [ ] Conferir resistência de alvo, sucesso com/sem custo ritual integral, bônus, falha específica e consequência D66.
- [ ] Aplicar efeitos de cura, dano, proteção, bônus temporário, lâmina sobrenatural, reserva de Foco e Perdição; verificar permissões de alvos, desativar efeitos no fim de cena.
- [ ] Atualizar mundo 0.4.0 e verificar configuração automática dos itens reconhecidos.

## 0.6.0 — Distribuição e avanço

- Em um investigador novo, trocar a faixa etária, o atributo-chave e a perícia-chave deve recalcular os respectivos pontos; conferir limites, estrelas e subtotais, inclusive no assistente do mestre. Alterar manualmente uma perícia deve atualizar o saldo.
- Após concluir, conferir a permanência das duas cartas e os valores iniciais. Conceder XP e comprar uma perícia de nível 3 para 4: devem ser subtraídos 20 XP, adicionados 1 ponto de perícia e registrado o gasto.
- Comprar um talento no painel Talentos e Habilidades: selecionar o nome e verificar descrição e regra preenchidas e débito de XP. Criar um item de talento novo, selecionar Empático, verificar nome, Empatia, descrição e referência; escolher Socorrista e verificar Medicina, bônus +2 e uma vez por sessão.
- Abrir um mundo anterior e conferir que os pontos de todos os atores existentes permanecem intactos e o histórico de gastos anteriores não é presumido.

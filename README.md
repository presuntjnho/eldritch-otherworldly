# Eldritch | An Otherworldly VTT

Implementação comunitária **não oficial**, gratuita, de Eldritch: An Otherworldly RPG para Foundry VTT. Desenvolvida para as regras essenciais da edição Core Rules v1.2. Projeto de Mestre Presuntjnho.

**0.6.0 — versão experimental.** Alvo: Foundry VTT 14.365. O código e as mecânicas isoladas foram verificados automaticamente; a execução no Foundry e os módulos opcionais ainda precisam de homologação em uma mesa de teste.

## Instalação local

1. Faça backup dos seus mundos e desligue o Foundry.
2. Extraia o conteúdo do ZIP de instalação em `Data/systems/eldritch-otherworldly/`. O arquivo `system.json` deve estar diretamente nessa pasta (sem outra pasta intermediária).
3. Reinicie o Foundry. Em **Game Systems**, encontre **Eldritch | An Otherworldly VTT**. Crie um mundo de teste com esse sistema.
4. Escolha Português (Brasil) ou English nas configurações do cliente. Crie um ator Investigador, NPC ou Criatura/Entidade.

Para instalar pela URL do manifesto no Foundry ou The Forge, use:

`https://raw.githubusercontent.com/presuntjnho/eldritch-otherworldly/main/system.json`

O manifesto está na branch principal; ele aponta para o pacote ZIP versionado em `releases/`. A publicação automática também prepara uma GitHub Release quando disponível.

## Uso

- **Navegação**: as fichas e a Central do Mestre usam abas laterais. Os quatro atributos humanos (com suas perícias) e os três atributos de criaturas permanecem em uma única linha; em janelas muito estreitas há rolagem horizontal. Armas, armaduras e controles de combate ficam em Ataques; Riqueza e Capital em Equipamentos; Contatos e Dívidas são itens em Identidade. Talentos e Habilidades, Magias, Rituais e Artefatos e Efeitos têm abas próprias.
- **Investigadores**: atributos e perícias clicáveis, Corpo, Mente, Sorte, Foco, identidade, talentos, contatos, equipamento, magia, condições e anotações.
- **Distribuição e evolução (0.6.0)**: os dois orçamentos de criação são exibidos separadamente, com pontos atuais, restantes, limites, barras de distribuição e subtotal de perícias por atributo. Na criação, alterar a faixa etária, atributo-chave ou perícia-chave recalcula a distribuição correspondente; ainda é possível ajustar manualmente. Após concluir a criação, os orçamentos originais ficam fixos e o painel acompanha a variação dos pontos, XP disponível, XP gasto nas compras de perícias, talentos, recuperação e Riqueza, e quantidade de talentos. Não há nível geral de personagem nas regras. Personagens antigos mantêm os valores atuais e registram apenas gastos futuros.
- **Talentos (0.6.0)**: selecione uma regra automatizada na ficha para aplicar o nome, descrição, referência, bônus, escopo, perícia/atributo pertinente e uso por sessão, quando indicado, a partir dos 56 talentos do catálogo; campos dependentes são preenchidos automaticamente. Comprar talento com XP abre a lista preconfigurada. Bônus condicionais e efeitos interpretativos continuam sujeitos às condições descritas na ficha.
- **NPCs**: atributos e perícias, capacidades, equipamento, magia, condições e anotações.
- **Criaturas/entidades**: Potência, Mobilidade e Observação, Corpo, ataques, poderes de Perdição, características, magia e condições.
- **Testes**: escolha modificadores e oposição; o cartão do chat apresenta os dados, sinaliza sucessos e permite selecionar os dados que serão forçados. Finalize a rolagem para resolver seus efeitos. O teste sem dados falha automaticamente, salvo sucessos automáticos aplicáveis.
- **Mestre**: abra a Central do Mestre pela pasta de macros Eldritch · Mestre ou por macro: `game.eldritch.openGM()`. Gerencie Perdição, dados de trabalho em equipe, contadores, pedidos de teste, dano/horror, trevas e referências D66. Todas as macros têm acesso pela Central, agrupadas em Visão geral, Atores, Contadores e Ferramentas. A pasta de macros Eldritch · Mestre continua disponível para atalhos existentes. O sistema provisiona os 17 compêndios do mundo sem substituir documentos existentes.
- **Gerar investigador**: na Central do Mestre, clique em Gerar investigador. Escolha nome, idade, atributo/perícia-chave, Riqueza e jogador proprietário (opcional). Ajuste a distribuição sugerida ou aleatória; o assistente valida os limites e os pontos por faixa etária. Complete a identidade, selecione um talento e um contato. A ficha é criada apenas ao confirmar a terceira etapa, com Corpo, Mente, Sorte e Capital inicializados. Os campos narrativos podem ser completados depois.
- **Combate**: use o rastreador nativo com D66 ascendente (empates rerrolados). Configure a alternativa de cartas de 1–10, ações rápidas/lentas, munição, condições e opções de campanha nas configurações do sistema.
- **Itens**: crie armas, armaduras, equipamentos, talentos, feitiços, rituais, artefatos, contatos, capacidades, ferimentos, traumas, dádivas, dívidas e medos. As fichas aceitam valores e descrições próprias. Efeitos são itens ativáveis, com duração, modificador e escopo de teste. Descrições e campos de referência são resumos independentes e dados mecânicos das tabelas do livro; formas de artefatos não possuem poder, maldição ou limitação predeterminados. Escolha essas opções na ficha do artefato. A atualização preenche descrições ausentes dos registros conhecidos, sem apagar textos personalizados; contato e dívida legados são preservados como itens em Identidade.
- **Imagens**: clique no retrato para abrir o Tokenizer quando disponível. A seleção de imagem nativa é o fallback. As imagens de retrato/item/token possuem os atributos usuais de edição para integração com Quick Upload.
- **Magias e rituais:** 50 entradas preconfiguradas, 42 magias com Astúcia + Empatia (Aprendizado com Saber Sobrenatural), 8 rituais com perícia sugerida conforme a origem, modificador, limiar, custo, duração, ação, resistência com Vontade, efeito, bônus e falha. A ficha e o cartão exibem esses campos. O bônus é preselecionado quando há sucessos excedentes ao custo integral; pode ser desmarcado. Efeitos numéricos implementados têm Aplicar efeito após finalizar; selecione os tokens-alvo antes da conjuração. A expiração de efeitos de duração narrativa e os efeitos que exigem interpretação são administrados pelo mestre.
- **Dados 3D**: com Dice So Nice ativo, procure os conjuntos Eldritch Bone/Osso, Veil/Véu e Abyss/Abismo nas configurações do módulo. Os testes usam dados d6 nativos; o seis é a face de sucesso.

O sistema é uma ferramenta de mesa, não um livro de regras digital. Não inclui o PDF, ilustrações, fichas gráficas oficiais, bestiário, textos de aventuras ou compêndios comerciais. Efeitos narrativos e exceções específicas de talentos, ferimentos, magias e artefatos podem exigir decisão e aplicação manual do mestre. Consulte seu exemplar do livro.

## Desenvolvimento e publicação

Node.js 22+; sem dependências npm de execução.

```sh
npm run check
npm test
```

O workflow `.github/workflows/release.yml` valida o código e publica o ZIP e o manifesto como assets de uma GitHub Release ao alterar o manifesto na branch principal, enviar uma tag `vX.Y.Z` ou acioná-lo manualmente. Para novas versões, atualize `system.json` e `package.json`, gere o pacote em `releases/X.Y.Z/eldritch-otherworldly.zip` e inclua-o no mesmo commit. O manifesto sempre aponta para o pacote versionado. O nome do ZIP da release é `eldritch-otherworldly.zip`.

Consulte [o roteiro de homologação](docs/VALIDACAO.md) antes de publicar ou usar em uma sessão importante.

---

## English

Free, unofficial community Foundry VTT system targeting 14.365, based on Core Rules v1.2. Experimental 0.6.0 build. Native Investigator, NPC and Creature actor sheets, dice-pool rolls, selectable push dice, combat and GM tools. Portuguese and English interfaces. Optional Dice So Nice presets, Tokenizer and Quick Upload integration require live validation. No official book assets or published adventures are distributed. For a local installation, extract the installation ZIP directly into Foundry's `Data/systems/eldritch-otherworldly/` directory and restart Foundry. See the validation checklist and project notice.

## Atualização 0.2.0

- Controles numéricos: clique esquerdo +1, direito −1, duplo clique para selecionar/digitar; respeitam limites HTML. Tooltip em PT-BR/EN.
- Checkboxes com um único indicador alinhado. Botões nativos de janela mantêm fonte e estilo Foundry.
- Retrato com marcação padrão `data-edit="img"` e ação de edição; Tokenizer opcional, seletor nativo como fallback. Quick Upload e DFreds Droppables opcionais. Sem Dice So Nice, a rolagem usa `foundry.dice.Roll` nativa.
- As ações do mestre não aparecem mais na ficha. Pasta de macros exclusivamente do mestre, incluindo contador de Perdição, Central, pedidos de testes, dano/Horror, tabelas, perigos, Escuridão, iniciativa e instalação dos compêndios.
- 17 compêndios do mundo são instalados automaticamente pelo GM ativo na primeira entrada, com flag de versão e uma macro de reinstalação idempotente. Não sobrescrevem documentos já existentes.
- Bestiário: 23 perfis mecânicos de criaturas e 15 tipos de adversários humanos das páginas 45–54, com valores, habilidades, ataques e custos de Perdição; sem ilustrações ou prosa oficial. Algumas categorias de criaturas recebem nomes descritivos independentes. Os efeitos de narrativa e exceções específicas continuam sujeitos à adjudicação do mestre.
- A categoria Artefatos oferece formas editáveis (p. 38–39). Determine poder, maldição e limite conforme o livro; os itens não são artefatos oficiais completos.

**A primeira entrada pode levar alguns instantes para criar os registros.** Se aparecer aviso de falha parcial, execute a macro Eldritch · Instalar compêndios (ou `await game.eldritch.gmAction("catalog")`).

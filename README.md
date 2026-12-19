# Eldritch | An Otherworldly VTT

Implementação comunitária **não oficial**, gratuita, de Eldritch: An Otherworldly RPG para Foundry VTT. Desenvolvida para as regras essenciais da edição Core Rules v1.2. Projeto de Mestre Presuntjnho.

**0.1.0 — versão experimental.** Alvo: Foundry VTT 14.365. O código e as mecânicas isoladas foram verificados automaticamente; a execução no Foundry e os módulos opcionais ainda precisam de homologação em uma mesa de teste.

## Instalação local

1. Faça backup dos seus mundos e desligue o Foundry.
2. Extraia o conteúdo do ZIP de instalação em `Data/systems/eldritch-otherworldly/`. O arquivo `system.json` deve estar diretamente nessa pasta (sem outra pasta intermediária).
3. Reinicie o Foundry. Em **Game Systems**, encontre **Eldritch | An Otherworldly VTT**. Crie um mundo de teste com esse sistema.
4. Escolha Português (Brasil) ou English nas configurações do cliente. Crie um ator Investigador, NPC ou Criatura/Entidade.

Para instalar pela URL do manifesto no Foundry ou The Forge, use:

`https://raw.githubusercontent.com/presuntjnho/eldritch-otherworldly/main/system.json`

O manifesto está na branch principal; ele aponta para o pacote ZIP versionado em `releases/`. A publicação automática também prepara uma GitHub Release quando disponível.

## Uso

- **Investigadores**: atributos e perícias clicáveis, Corpo, Mente, Sorte, Foco, identidade, talentos, contatos, equipamento, magia, condições e anotações.
- **NPCs**: atributos e perícias, capacidades, equipamento, magia, condições e anotações.
- **Criaturas/entidades**: Potência, Mobilidade e Observação, Corpo, ataques, poderes de Perdição, características, magia e condições.
- **Testes**: escolha modificadores e oposição; o cartão do chat apresenta os dados, sinaliza sucessos e permite selecionar os dados que serão forçados. Finalize a rolagem para resolver seus efeitos. O teste sem dados falha automaticamente, salvo sucessos automáticos aplicáveis.
- **Mestre**: abra a Central do Mestre no controle de cena (ícone de olho) ou por macro: `game.eldritch.openGM()`. Gerencie Perdição, dados de trabalho em equipe, contadores, pedidos de teste, dano/horror, trevas e referências D66. O botão de compêndios cria modelos editáveis no mundo.
- **Combate**: use o rastreador nativo com D66 ascendente (empates rerrolados). Configure a alternativa de cartas de 1–10, ações rápidas/lentas, munição, condições e opções de campanha nas configurações do sistema.
- **Itens**: crie armas, armaduras, equipamentos, talentos, feitiços, rituais, artefatos, contatos, capacidades, ferimentos, traumas, dádivas, dívidas e medos. As fichas aceitam valores e descrições próprias.
- **Imagens**: clique no retrato para abrir o Tokenizer quando disponível. A seleção de imagem nativa é o fallback. As imagens de retrato/item/token possuem os atributos usuais de edição para integração com Quick Upload.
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

Free, unofficial community Foundry VTT system targeting 14.365, based on Core Rules v1.2. Experimental 0.1.0 build. Native Investigator, NPC and Creature actor sheets, dice-pool rolls, selectable push dice, combat and GM tools. Portuguese and English interfaces. Optional Dice So Nice presets, Tokenizer and Quick Upload integration require live validation. No official book assets or published adventures are distributed. For a local installation, extract the installation ZIP directly into Foundry's `Data/systems/eldritch-otherworldly/` directory and restart Foundry. See the validation checklist and project notice.

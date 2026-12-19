// Original concise functional annotations, keyed to Core Rules v1.2 tables.
// The mechanical figures and conditions are transcribed as data; prose is independently summarized.
export const details=(s)=>s.trim().split("\n").map(x=>x.split("|"));
export const TALENT_DETAILS=details(`
+2 Mobility for acrobatics.|Mobilidade +2 em acrobacias.
Two pushes on Agility-based tests.|Pode forçar duas vezes testes de Agilidade.
+2 Learning when interpreting archaic or occult languages.|Aprendizado +2 para interpretar idiomas antigos ou esotéricos.
Choose a craft or art; ordinary creations in that specialty need no test.|Escolha uma arte ou ofício: criações da especialidade dispensam teste.
Read the sky with Learning; +2 Learning/Observation about celestial signs.|Aprendizado para interpretar o céu; +2 em Aprendizado/Observação sobre sinais celestes.
Once per session, +2 on Strength-based or Mobility test.|Uma vez por sessão, +2 em teste de Força ou Mobilidade.
Draw initiative twice and keep the preferable result.|Sorteie iniciativa duas vezes e fique com o melhor resultado.
+2 Agility for opening locks.|Agilidade +2 para abrir fechaduras.
Two pushes on Wits-based tests.|Pode forçar duas vezes testes de Astúcia.
+1 when dodging or parrying.|Esquiva ou aparo +1.
Convert a failed test into success by becoming Corrupted; unavailable if already Corrupted.|Transforme falha em sucesso adquirindo Corrupção; indisponível se já estiver Corrompido.
Cast using Learning instead of the combined mental attributes.|Conjure com Aprendizado em vez da soma dos atributos mentais.
Two pushes on Empathy-based tests.|Pode forçar duas vezes testes de Empatia.
Machinery may use Wits rather than Strength.|Maquinário pode usar Astúcia em vez de Força.
Perform a chosen artistic specialty without a test.|Realize apresentações da especialidade sem teste.
+2 Mobility for evasion or escape.|Mobilidade +2 para esquivar ou fugir.
Once per session, +2 to a Wits-based or Will test.|Uma vez por sessão, +2 em Astúcia ou Vontade.
Once per session, automatically overcome fear or resist Horror.|Uma vez por sessão, sucesso automático contra medo ou Horror.
Once per session, add lost Mind to Fight, Shoot, Mobility or Will.|Uma vez por sessão, some a Mente perdida a Luta, Tiro, Mobilidade ou Vontade.
Movement within your current combat zone takes no action.|Mover-se dentro da zona durante combate não consome ação.
Once per session, accept Horror to gain +3 on a Wits test.|Uma vez por sessão, aceite Horror para obter +3 em Astúcia.
After a failed Horror resistance, may reverse the digits of the fear roll.|Após falhar contra Horror, pode inverter os algarismos da rolagem de medo.
Medicine may use Empathy instead of Wits.|Medicina pode usar Empatia em vez de Astúcia.
Wild herbs replace medical supplies for Medicine tests.|Ervas disponíveis substituem suprimentos em testes de Medicina.
Once per session, +2 to an Agility-based or Will test.|Uma vez por sessão, +2 em Agilidade ou Vontade.
+2 Learning about history.|Aprendizado +2 sobre história.
Use Strength for Influence when intimidating.|Use Força com Influência para intimidar.
Know three languages; +2 Learning for interpretation; repeat for another language.|Conheça três idiomas; Aprendizado +2 para interpretação; repita o talento para mais um idioma.
Luck tests can be pushed.|Testes de Sorte podem ser forçados.
Acquire one spell; may select repeatedly.|Aprenda uma magia; pode adquirir novamente.
+1 on spellcasting tests.|Conjuração +1.
+1 Will when resisting magic.|Vontade +1 contra magia.
Aiming grants +3 to Shoot instead of +2.|Mirar concede +3 em Tiro em vez de +2.
Fight or Force in combat may use Agility.|Luta ou Esforço em combate podem usar Agilidade.
+2 to tests involving mechanical understanding or repairs.|+2 em testes para entender, consertar ou modificar máquinas.
Once per session, +2 Medicine.|Uma vez por sessão, Medicina +2.
Will to receive a spirit clue; failure costs 2 Horror. A séance occupies a scene.|Vontade para obter pista espiritual; falha causa 2 Horror. Sessão mediúnica dura uma cena.
Reverse the fear table digits at a cost of 1 Doom.|Inverta os dígitos do medo ao custo de 1 Perdição.
Once per session, +2 Observation.|Uma vez por sessão, Observação +2.
Once per session, +2 Strength-based or Will test.|Uma vez por sessão, +2 em Força ou Vontade.
Use Driving to operate a trained modern vehicle, including aircraft or boats.|Use Condução para pilotar veículo moderno treinado, inclusive aeronave ou barco.
Spend a scene; Influence or Medicine restores 1 Mind per success; Medicine treats trauma.|Dedique uma cena: Influência ou Medicina recupera 1 Mente por sucesso; Medicina trata traumas.
Unarmed attacks cause 1 extra Harm.|Ataques desarmados causam +1 Dano.
Draw a weapon without spending an action.|Sacar arma não consome ação.
+1 Will to resist Horror.|Vontade +1 contra Horror.
+2 to research books and locate volumes.|+2 para pesquisar livros ou localizar volumes.
+2 Learning on scientific topics.|Aprendizado +2 em temas científicos.
+1 Influence and Wealth when acquiring assets.|Influência e Riqueza +1 ao obter recursos.
Insight at a location; each success provides an impression of its past.|Intuição no local: cada sucesso permite sentir algo sobre seu passado.
Two pushes on Strength-based tests.|Pode forçar duas vezes testes de Força.
Increase maximum Mind by 2.|Mente máxima +2.
Spend an extra Shoot success to give an order; allies who follow it gain +2 next test.|Gaste sucesso extra em Tiro para ordenar; quem seguir a ordem ganha +2 no próximo teste.
+2 Fight when unarmed.|Luta +2 desarmado.
Increase maximum Body by 2.|Corpo máximo +2.
+1 Observation when following traces of a person or creature.|Observação +1 ao seguir rastros de pessoa ou criatura.
Choose a weapon category: +1 when using it; repeat for other categories.|Escolha uma categoria de arma: +1 ao usá-la; pode repetir para outras.
`);
export const GEAR_DETAILS=details(`
Container for carrying supplies.|Recipiente para transportar equipamento.
Carries spare ammunition.|Transporta munição de reserva.
Observation +2 when inspecting distant objects.|Observação +2 à distância.
Source of information and research.|Fonte de pesquisa e conhecimento.
Recover 1 Mind daily; failed Stamina causes Inebriated.|Recupere 1 Mente por dia; falha em Resistência causa Embriaguez.
Records images.|Registra fotografias.
Camping equipment; no fixed numerical bonus listed.|Material de acampamento; sem bônus fixo indicado.
Small-area illumination; supply 6.|Ilumina área pequena; suprimento 6.
Ordinary playing cards.|Cartas de jogo comuns.
Cards for divination.|Cartas para práticas divinatórias.
Learning to examine substances; supply 3.|Aprendizado para analisar materiais; suprimento 3.
+2 Force when climbing.|Esforço +2 para escalar.
Everyday clothing.|Vestuário cotidiano.
+1 Influence in high society.|Influência +1 em círculos da alta sociedade.
+2 Stamina against extreme cold.|Resistência +2 contra frio intenso.
Learning to navigate.|Aprendizado para orientação.
+1 Force for breaking locks.|Esforço +1 para arrombar fechaduras.
Portable illumination; supply 6.|Iluminação portátil; suprimento 6.
Fishing equipment.|Equipamento de pesca.
Animal for protection or warning.|Animal para guarda ou alerta.
Trap for hunting.|Armadilha de caça.
Burn a source of fear to regain 2 Mind.|Queime uma fonte de medo para recuperar 2 Mente.
Portable illumination; supply 6.|Iluminação portátil; suprimento 6.
Stealth to open locks.|Furtividade para abrir fechaduras.
+1 Observation to find clues.|Observação +1 para encontrar pistas.
+1 Medicine.|Medicina +1.
+1 Medicine for healing.|Medicina +1 para tratar personagens.
Force to climb otherwise inaccessible surfaces.|Esforço para escalar superfícies inacessíveis.
Tool for digging.|Ferramenta para escavação.
Optical instrument for distant observation.|Instrumento óptico para observar à distância.
+1 on suitable tests.|+1 em testes adequados à ferramenta.
+1 when resisting fear.|+1 contra medo.
Writing materials; supply 6.|Material de escrita; suprimento 6.
`);
export const SERVICE_DETAILS=details(`
Treat mental break and mental conditions.|Trata ruptura mental e condições mentais.
Transport between locations.|Transporte entre locais.
Treat physical break and one critical injury.|Trata ruptura física e um ferimento crítico.
Basic lodging for a week.|Hospedagem básica por uma semana.
Comfortable lodging for a week.|Hospedagem confortável por uma semana.
Luxurious lodging for a week.|Hospedagem luxuosa por uma semana.
Send a telegram.|Envio de telegrama.
Send mail.|Envio postal.
Travel by train; cost 1–2.|Viagem de trem; custo 1–2.
Travel by ship; cost 1–2.|Viagem de navio; custo 1–2.
`);
export const CONTACT_DETAILS=details(`
Mental health assessment, treatment and investigation.|Avaliação, tratamento e investigação psicológica.
Art appraisal, trade and local art contacts.|Avaliação, comércio e contatos do meio artístico.
Discreet intermediary for dangerous underworld assignments.|Intermediário discreto para serviços perigosos do submundo.
Credit and information about financial dealings.|Crédito e informações sobre negócios financeiros.
Professional protection; more dependable and costlier than hired muscle.|Proteção profissional; mais confiável e cara que um capanga.
Access to secured places and hard-to-obtain assets.|Acesso a locais protegidos e recursos difíceis de obter.
Introductions and assistance in criminal circles.|Intermediação e auxílio no meio criminoso.
Medical assessment, diagnosis and affordable treatment.|Avaliação, diagnóstico e tratamento médico a custo favorável.
Broker for goods in clandestine markets.|Intermediário para mercadorias de mercados clandestinos.
Advice or assistance in legal proceedings.|Orientação e auxílio em assuntos jurídicos.
Trade and appraisal of unusual occult objects.|Comércio e avaliação de objetos ocultos.
Examine remains and determine cause of death.|Examina restos mortais e causas de morte.
Museum collections and expertise in antiquities.|Acervos de museu e conhecimento de antiguidades.
Journalists, photographers and historical news archives.|Jornalistas, fotógrafos e arquivos de notícias.
Esoteric practices and spiritual or alchemical services.|Práticas esotéricas e serviços espirituais ou alquímicos.
Access to police reports and cases.|Acesso a relatórios e investigações policiais.
Spiritual counsel, rites and religious assistance.|Conselho espiritual, ritos e auxílio religioso.
Investigate leads and follow persons of interest.|Investiga pistas e acompanha pessoas de interesse.
Gather information on behalf of the investigator.|Reúne informações para o investigador.
Specialist knowledge and possibly a library.|Conhecimento especializado e possível acesso a biblioteca.
Introductions and gossip among the elite.|Apresentações e rumores da elite.
Hired muscle and street contacts.|Força contratada e contatos das ruas.
Academic specialists, students and research resources.|Especialistas, estudantes e recursos acadêmicos.
Local navigation and knowledge of districts.|Orientação local e conhecimento dos bairros.
Writing and publishing connections.|Contatos literários e editoriais.
`);
export const FEAR_DETAILS=details(`
Uneasy, but may act normally.|Inquieto, mas age normalmente.
Strength and Agility −1 until calmed.|Força e Agilidade −1 até se acalmar.
Release held objects.|Solta objetos nas mãos.
GM determines an involuntary movement or action.|Mestre determina movimento ou ação involuntária.
Lose next slow action; attracts attention.|Perde próxima ação lenta e atrai atenção.
All rolls −1.|Todos os testes −1.
All rolls except Stamina −2.|Todos os testes, exceto Resistência, −2.
No actions until Will or ally Influence calms the character.|Sem ações até Vontade ou Influência de aliado acalmar o personagem.
Rush to nearest cover or hiding place.|Corre ao esconderijo ou cobertura mais próximos.
Flee until calmed.|Foge até se acalmar.
+1 against source of fear; −1 to retreat or flee.|+1 contra fonte de medo; −1 para recuar ou fugir.
Beg or attempt to placate the source.|Implora ou tenta apaziguar a fonte.
Unconscious for scene; ally may wake with slow action.|Inconsciente pela cena; aliado pode acordá-lo com ação lenta.
Unable to act.|Incapaz de agir.
`);
export const INJURY_DETAILS=details(`
No ongoing penalty.|Sem penalidade contínua.
No ongoing penalty.|Sem penalidade contínua.
No ongoing penalty.|Sem penalidade contínua.
Mobility −2; no running until Medicine succeeds.|Mobilidade −2; não corre até sucesso em Medicina.
Observation and Shoot −2.|Observação e Tiro −2.
Mobility −2.|Mobilidade −2.
Observation −2.|Observação −2.
Running costs a slow action.|Correr custa ação lenta.
Affected hand unusable.|Mão afetada inutilizável.
Influence −2.|Influência −2.
Running costs a slow action.|Correr custa ação lenta.
Affected arm unusable.|Braço afetado inutilizável.
Influence and Observation −1.|Influência e Observação −1.
Mobility or Fight tests cause 1 Harm.|Testes de Mobilidade ou Luta causam 1 Dano.
Mobility and Observation −2.|Mobilidade e Observação −2.
Shoot and Observation −2.|Tiro e Observação −2.
Cannot run; crawl only.|Não corre; apenas rasteja.
Affected arm unusable.|Braço afetado inutilizável.
Cannot run; crawl only.|Não corre; apenas rasteja.
Cannot run; crawl only.|Não corre; apenas rasteja.
Affected arm unusable.|Braço afetado inutilizável.
Stamina and Mobility −2.|Resistência e Mobilidade −2.
Mobility or Fight tests cause 1 Harm.|Testes de Mobilidade ou Luta causam 1 Dano.
Disease, Virulence 6.|Doença, Virulência 6.
Crawl only; Mobility −2.|Apenas rasteja; Mobilidade −2.
Arm unusable; Medicine −1.|Braço inutilizável; Medicina −1.
Running costs slow action; Medicine −1.|Correr custa ação lenta; Medicina −1.
Arm lost; Medicine −1.|Braço perdido; Medicina −1.
Crawl only; Medicine −1.|Apenas rasteja; Medicina −1.
Paralysis may become permanent without timely treatment.|Paralisia pode tornar-se permanente sem tratamento a tempo.
Stamina −1; Medicine −1.|Resistência −1; Medicina −1.
Stamina −2; Medicine −2.|Resistência −2; Medicina −2.
Immediate death.|Morte imediata.
Immediate death.|Morte imediata.
Immediate death.|Morte imediata.
Immediate death.|Morte imediata.
`);
export const TRAUMA_DETAILS=details(`
Agility tests −1.|Testes de Agilidade −1.
Wits tests −1.|Testes de Astúcia −1.
Strength tests −1.|Testes de Força −1.
Empathy tests −1.|Testes de Empatia −1.
Will required to act in perceived danger.|Vontade necessária para agir diante de perigo percebido.
Insight when resting; failure prevents benefits.|Intuição ao descansar; falha impede benefícios.
Will to act near the object of fear.|Vontade para agir perto da fonte da fobia.
Sleep only during daylight.|Só consegue dormir durante o dia.
Feed dependence daily or suffer 1 Horror.|Satisfaça a dependência diariamente ou sofra 1 Horror.
Will −1 against fear.|Vontade −1 contra medo.
May require others to use Influence to persuade you.|Outros podem precisar de Influência para convencê-lo.
A persistent false belief, defined by player.|Convicção falsa persistente, definida pelo jogador.
Insight every 5–10 hours; failure brings hallucination.|Intuição a cada 5–10 horas; falha provoca alucinação.
A major change in personality.|Mudança fundamental de personalidade.
Loss of memory and identity.|Perda de memória e identidade.
Gain Missing Time as Darkness.|Adquira Tempo Perdido como Escuridão.
Influence and Insight −1.|Influência e Intuição −1.
Will to act when separated from chosen fixation.|Vontade para agir longe da obsessão escolhida.
No response to external stimuli.|Sem resposta a estímulos externos.
Irreversible mental collapse.|Colapso mental irreversível.
Permanent end of the investigator's mental agency.|Fim irreversível da autonomia mental do investigador.
`);
export const GIFT_DETAILS=details(`
Overwhelming certainty of the world's end.|Certeza opressiva do fim do mundo.
Receive disturbing occult knowledge.|Recebe conhecimento oculto perturbador.
Cross worlds during sleep.|Atravessa mundos durante o sono.
Perceive writing in an impossible language.|Percebe escritos em idioma impossível.
Experience another being's memories.|Experimenta lembranças de outro ser.
An uncanny mark appears on the body.|Marca sobrenatural surge no corpo.
The eyes reveal an abyss.|Os olhos revelam um abismo.
An extra eye appears.|Um olho adicional surge.
Eyes turn entirely black.|Olhos tornam-se inteiramente negros.
Develop a tentacular appendage.|Desenvolve apêndice tentacular.
A body part becomes shadow.|Parte do corpo torna-se sombra.
Translucent skin secretes slime.|Pele translúcida expele muco.
Blood turns black.|Sangue torna-se negro.
Consume carrion daily or become hungry.|Consuma carniça diariamente ou fique faminto.
Consume raw meat or blood daily or become hungry.|Consuma carne crua ou sangue diariamente ou fique faminto.
Smoke emanates from the body.|Fumaça emana do corpo.
Sharpened teeth.|Dentes afiados.
An incurable wound develops.|Surge ferida incurável.
Shed skin weekly.|Troca de pele semanal.
Gills, swollen eyes and webbed digits.|Brânquias, olhos saltados e dedos palmados.
Hear negative thoughts nearby.|Ouve pensamentos negativos próximos.
Fungi grow in flesh and release spores.|Fungos crescem na carne e liberam esporos.
Blood becomes corrosive.|Sangue torna-se corrosivo.
Saliva becomes toxic.|Saliva torna-se tóxica.
Body hosts insects.|Corpo abriga insetos.
Feel an insatiable inner emptiness.|Sente vazio interior insaciável.
Fingers turn into claws.|Dedos tornam-se garras.
Gain an additional arm.|Adquire braço adicional.
Bony spines emerge.|Espinhos ósseos surgem.
Carries diseases without suffering them.|Carrega doenças sem sofrer seus efeitos.
Transfer 1 Agility to Strength; Agility 0 is fatal.|Transfira 1 Agilidade para Força; Agilidade 0 é fatal.
Empathy −1; at zero lose mental agency.|Empatia −1; em zero perde a autonomia mental.
Exchange Strength and Agility values.|Troque os valores de Força e Agilidade.
Exchange Wits and Empathy values.|Troque os valores de Astúcia e Empatia.
Transfer 1 Wits to Strength; at zero become an abomination.|Transfira 1 Astúcia para Força; em zero torna-se abominação.
Transfer 1 Strength to Wits; Strength 0 is fatal.|Transfira 1 Força para Astúcia; Força 0 é fatal.
`);
export const EFFECT_DETAILS=details(`
blessed|Blessed|Abençoado|+1 to tests.|+1 nos testes.|1|all|27
cursed|Cursed|Amaldiçoado|−1 to tests.|−1 nos testes.|-1|all|27
doomed|Doomed|Condenado|Pushing generates 2 Doom.|Forçar gera 2 Perdição.|0||27
exhaustion|Exhaustion|Exaustão|Cannot recover Body or Mind until six hours of rest.|Não recupera Corpo ou Mente até descansar seis horas.|0||27
freezing|Freezing|Congelando|Cannot recover until warmed for a scene; Stamina each scene or lose 1 Body and Mind.|Sem recuperação até se aquecer por uma cena; Resistência ao fim de cada cena ou perde 1 Corpo e Mente.|0||27
inebriated|Inebriated|Embriagado|Cumulative −2 to all tests.|−2 cumulativo em todos os testes.|-2|all|27
hungry|Hungry and thirsty|Fome e sede|No recovery; lose 1 Body and Mind per day.|Sem recuperação; perde 1 Corpo e Mente ao dia.|0||27
clumsy|Clumsy|Desajeitado|Agility tests −2; cumulative; six hours of rest removes it.|Agilidade −2; cumulativo; descanso de seis horas remove.|-2|agility|27
confused|Confused|Confuso|Wits tests −2; cumulative.|Astúcia −2; cumulativo.|-2|wits|27
doubtful|Doubtful|Hesitante|Empathy tests −2; cumulative.|Empatia −2; cumulativo.|-2|empathy|27
weakened|Weakened|Enfraquecido|Strength tests −2; cumulative.|Força −2; cumulativo.|-2|strength|27
corrupted|Corrupted|Corrompido|Corruption and otherworldly changes are tracked separately.|Corrupção e mudanças sobrenaturais são controladas à parte.|0||28
disease|Disease|Doença|Oppose Virulence with Stamina; failure causes 2 Harm and cumulative −1, prevents Body recovery. Retest daily.|Oponha Virulência com Resistência; falha causa 2 Dano e −1 cumulativo, impede recuperação de Corpo. Repita diariamente.|-1|all|27
lethalPoison|Lethal poison|Veneno letal|Lose 1 Body per round; at physical break retest or die.|Perde 1 Corpo por rodada; na ruptura física repita o teste ou morra.|0||27
sleepPoison|Sleeping poison|Veneno sonífero|Unconscious for six hours.|Inconsciente por seis horas.|0||27
weakPoison|Weakening poison|Veneno debilitante|All tests −2.|Todos os testes −2.|-2|all|27
paralysisPoison|Paralysing poison|Veneno paralisante|Fall prone; cannot move or act for the scene.|Caído; não move nem age pela cena.|0||27
fire|Fire|Fogo|Roll Intensity each round; each success causes 1 Harm; armour protects; intensity grows by 1 until no Harm.|Role Intensidade a cada rodada; cada sucesso causa 1 Dano; armadura protege; intensidade cresce 1 até não causar Dano.|0||27
blast|Explosion|Explosão|Roll Blast; each success inflicts Harm; consult zone and cover rules.|Role Explosão; cada sucesso inflige Dano; consulte zona e cobertura.|0||28
`);
export const ARTIFACT_POWERS=details(`
11–13|Stored spell|Magia armazenada|Cast the spell contained in the object.|Conjure a magia contida no objeto.
14–16|Skill bonus|Bônus de perícia|Bonus to a chosen or rolled skill.|Bônus em perícia escolhida ou sorteada.
21–22|Dread skill|Perícia sombria|Automatic success in one skill for 1 Doom.|Sucesso automático em uma perícia por 1 Perdição.
23–24|Physical restoration|Restauração física|Recover 2 Body.|Recupere 2 Corpo.
25–26|Mental restoration|Restauração mental|Recover 2 Mind.|Recupere 2 Mente.
31–32|Resilience|Resiliência|Remove one condition.|Remova uma condição.
33–34|Otherworldly slaying|Extermínio sobrenatural|Can injure supernatural creatures.|Pode ferir criaturas sobrenaturais.
35–36|Protection|Proteção|Reduce Harm from a chosen source.|Reduz Dano de uma fonte escolhida.
41–42|Luck|Sorte|Spend 1 Luck to reroll without Doom instead of pushing.|Gaste 1 Sorte para rerrolar sem Perdição em vez de forçar.
43–44|Bravery|Coragem|Bonus against Horror.|Bônus contra Horror.
45–46|Poison immunity|Imunidade a venenos|Immune to poison and disease.|Imune a veneno e doença.
51–52|Extended life|Vida prolongada|Abnormally long lifespan.|Vida anormalmente longa.
53–54|Visions|Visões|See distant places or possible futures.|Vislumbra lugares distantes ou futuros possíveis.
55–56|Summoning|Invocação|Call a supernatural creature.|Chama criatura sobrenatural.
61–62|Blessing|Bênção|Blessed for one scene.|Abençoado por uma cena.
63–64|Hope|Esperança|Suppresses manifestation of Darkness.|Suprime manifestação da Escuridão.
65|Attribute|Atributo|Raise one attribute by 1.|Aumente um atributo em 1.
66|Gate|Portal|Opens a gate according to its restrictions.|Abre portal conforme suas restrições.
`);
export const ARTIFACT_CURSES=details(`
11–12|Haunted|Assombrado|An entity haunts the artefact.|Entidade assombra o artefato.
13–14|Possession|Possessão|Bearer becomes possessed.|Portador fica possuído.
15–16|Beacon|Farol sobrenatural|Attracts unnatural creatures.|Atrai criaturas sobrenaturais.
21–22|Doom|Perdição|Use generates Doom.|Uso gera Perdição.
23–24|Living object|Objeto vivo|The object is alive.|Objeto está vivo.
25–26|Drain|Dreno|Drains Body, Mind or an attribute.|Drena Corpo, Mente ou atributo.
31–32|Covetousness|Cobiça|Refuse to let others approach it.|Recusa aproximação de outras pessoas.
33–34|Corruption|Corrupção|Bearer is Corrupted while possessing it.|Portador fica Corrompido enquanto o possuir.
35–36|Feeding|Alimentação|Requires feeding.|Precisa ser alimentado.
41–42|Reduced luck|Sorte reduzida|Luck capped at 4 dice.|Sorte limitada a 4 dados.
43–44|Vulnerability|Vulnerabilidade|Take 1 extra Harm from creatures and spells.|Sofre +1 Dano de criaturas e magias.
45–46|Dread|Pavor|Horror resistance −1.|Resistência ao Horror −1.
51–52|Dreams|Sonhos|Provokes dreams.|Provoca sonhos.
53–54|Skill curse|Maldição de perícia|One chosen skill always −3.|Uma perícia escolhida sempre −3.
55–56|Relentless return|Retorno inevitável|Cannot get rid of the object.|Não consegue se livrar do objeto.
61–62|Control|Controle|Object controls bearer actions.|Objeto controla ações do portador.
63–64|Gift|Dom|Grants an otherworldly gift.|Concede dom sobrenatural.
65–66|Darkness|Escuridão|Creates a new Darkness.|Cria nova Escuridão.
`);
export const ARTIFACT_LIMITS=details(`
11–12|Once per session|Uma vez por sessão
13–14|Once per scene|Uma vez por cena
15–16|Once per day|Uma vez por dia
21–22|Once per week|Uma vez por semana
23–24|Once per month|Uma vez por mês
25–26|Once per year|Uma vez por ano
31–32|Night only|Apenas à noite
33–34|Starlight only|Apenas sob estrelas
35–36|Solstice only|Apenas no solstício
41–42|Equinox only|Apenas no equinócio
43–44|Near ley line|Próximo a linha ley
45–46|Sacrifice required|Requer sacrifício
51–52|Empowerment required|Requer energização
53–54|One use|Um uso
55–56|Three uses|Três usos
61–62|Seven uses|Sete usos
63–66|Nine uses|Nove usos
`);
// Bi-lingual short descriptions of special adversary powers.
export const ADVERSARY_PT=Object.fromEntries(details(`
Stamina · poison 8|Resistência; veneno de potência 8.
Force; immobilize / imobilizar|Esforço para evitar imobilização.
2 Harm / Dano|2 Dano.
Ranged only / Apenas à distância; -1|Apenas ataques à distância; −1.
Force/Mobility -1|Esforço ou Mobilidade −1.
2 targets / alvos|Dois alvos.
Prone / Caído; extra attack|Derruba e permite ataque adicional.
Horror|Teste de Horror.
Force/Mobility; 4 Harm + 1 Horror|Esforço ou Mobilidade; 4 Dano e 1 Horror.
1 Horror or Doomed / Condenado|1 Horror ou Condenado.
2 attacks / ataques|Dois ataques.
2 Harm/round while grappled|2 Dano por rodada enquanto agarrado.
Force; prone|Esforço para evitar ser derrubado.
Cast without roll / Sem teste|Conjura sem teste.
+2 Mobility in water|Mobilidade +2 na água.
2 targets|Dois alvos.
Zone; 2 Harm/round|Zona; 2 Dano por rodada.
Mobility; 2 Harm + 1 Horror|Mobilidade; 2 Dano e 1 Horror.
Force/Mobility|Esforço ou Mobilidade.
May carry grappled target|Pode transportar alvo agarrado.
2 Harm + 2 Horror; supernatural defense|2 Dano e 2 Horror; defesa sobrenatural.
Will -2|Vontade −2.
Stamina; disease 4|Resistência; doença de Virulência 4.
2 Horror; Will -1 permanent|2 Horror; Vontade −1 permanente.
+2 Body / Corpo|Recupera 2 Corpo.
1 Harm/round|1 Dano por rodada.
2 Harm + 1 Horror automatically|2 Dano e 1 Horror automaticamente.
8 dice; 3 Harm|8 dados; 3 Dano.
+3 chosen roll; armor 2 if worn|+3 em teste escolhido; armadura 2 se usada.
Will -1; 3 Horror|Vontade −1; 3 Horror.
3 Harm + 1 Horror/round|3 Dano e 1 Horror por rodada.
Will -1; transfer 1 Body or Mind|Vontade −1; transfere 1 Corpo ou Mente.
Will; confused/doubtful|Vontade; Confuso e Hesitante.
Force; 2 Harm + 1 Horror/round|Esforço; 2 Dano e 1 Horror por rodada.
Will; confused and doubtful|Vontade; Confuso e Hesitante.
Empathy +2; failure to attack|Empatia +2; falha impede ataque.
Cannot attack until next turn|Não pode atacar até próximo turno.
6 spells|Seis magias.
Dream-linked Darkness|Escuridão ligada aos sonhos.
Force/Mobility; -3 invisible|Esforço ou Mobilidade; −3 enquanto invisível.
3 Harm + 2 Horror; Stamina/Weakened|3 Dano e 2 Horror; Resistência ou Enfraquecido.
3 targets|Três alvos.
Stamina; poison 8 paralysis|Resistência; veneno paralisante de potência 8.
2 targets; 2 Harm + 1 Horror|Dois alvos; 2 Dano e 1 Horror.
+2 Body on paralyzed victim|Recupera 2 Corpo de vítima paralisada.
3 targets; 2 Harm + 2 Horror|Três alvos; 2 Dano e 2 Horror.
+1 Body|Recupera 1 Corpo.
Will -1; Darkness|Vontade −1; Escuridão.
+1 to two attributes; three skills at 2|+1 em dois atributos; três perícias em 2.
Agility for melee|Agilidade para combate próximo.
1 automatic success with knife|Um sucesso automático com faca.
+1 allies until next turn|Aliados +1 até próximo turno.
1–4 spells|Uma a quatro magias.
Force; 2 Harm + 2 Horror|Esforço; 2 Dano e 2 Horror.
Will; lose spell or cursed|Vontade; perder magia ou ficar Amaldiçoado.
-2 Strength/Agility|Força e Agilidade −2.
Will -1|Vontade −1.
Will; 1 Horror|Vontade; 1 Horror.
+1 Doom on failed roll against foe|+1 Perdição quando falha teste contra inimigo.
Will on Harm/Horror|Vontade ao sofrer Dano ou Horror.
Push generates 2 Doom|Forçar gera 2 Perdição.
Will; 2 Harm + 1 Horror|Vontade; 2 Dano e 1 Horror.
Cast without roll|Conjura sem teste.
Ignore one attack; fast action|Ignora um ataque; ação rápida.
+2 in chosen field|+2 no campo escolhido.
Stamina on physical break; recover Body; Horror|Resistência na ruptura física; recupera Corpo; Horror.
+2 attacks|Dois ataques adicionais.
`));

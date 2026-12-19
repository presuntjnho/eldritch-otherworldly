// Independent, data-only reference catalog. Entries contain numerical mechanics and short
// functional annotations. The published descriptions, illustrations and adventure are not included.
import {magicMetadata} from "./magic.mjs";
import {TALENT_DETAILS,GEAR_DETAILS,SERVICE_DETAILS,CONTACT_DETAILS,FEAR_DETAILS,INJURY_DETAILS,TRAUMA_DETAILS,GIFT_DETAILS,EFFECT_DETAILS,ARTIFACT_POWERS,ARTIFACT_CURSES,ARTIFACT_LIMITS,ADVERSARY_PT} from "./catalog-details.mjs";
import {ID, ATTRS, SKILLS, d66values, tableEntry} from "./rules.mjs";
const entry=(type,en,pt,p,system={})=>({type,en,pt,system:{...system,reference:system.reference??"Core Rules v1.2 · p. "+p}});
const split=s=>s.split("|");
const textRows=(s)=>s.trim().split("\n").map(split);
const weaponRows=textRows(`
Unarmed|Desarmado|0|1|0|0
Knuckleduster|Soco-inglês|1|1|1|0
Knife / dagger|Faca / adaga|1|2|1|0
Cane sword|Bengala-espada|1|2|2|0
Sword|Espada|2|3|2|0
Bat / club|Porrete|1|3|1|0
Axe|Machado|2|3|2|0
Shovel|Pá|2|2|1|0
Mechanic tool|Ferramenta mecânica|1|2|1|0
Pitchfork|Forcado|2|3|1|0
Pistol|Pistola|1|2|2|2
Revolver|Revólver|1|3|3|2
Pocket pistol|Pistola de bolso|1|2|3|1
Shotgun|Espingarda|2|3|3|1
Rifle|Rifle|2|3|4|3
Submachine gun|Submetralhadora|1|3|4|2|1
Machine gun|Metralhadora|2|4|5|2|1
Small explosive|Explosivo pequeno|0|4|3|1|0|9
Large explosive|Explosivo grande|0|5|4|1|0|12
Small improvised weapon|Arma improvisada pequena|1|1|1|0
One-handed improvised weapon|Arma improvisada de uma mão|1|2|1|0
Two-handed improvised weapon|Arma improvisada de duas mãos|2|3|2|0
Small improvised firearm|Arma de fogo improvisada pequena|1|2|2|1
Large improvised firearm|Arma de fogo improvisada grande|2|3|3|2
`);
const weapons=weaponRows.map(([en,pt,b,h,c,r,a,blast])=>entry("weapon",en,pt,30,{bonus:+b,harm:+h,cost:+c,range:+r,ranged:+r>0,automatic:a==="1",blast:+blast||0,localizedDescription:[`Attack bonus +${b}; Harm ${h}; cost ${c}. ${+r?"Range "+r+" zones. ":"Close combat. "}${a==="1"?"Automatic. ":""}${blast?"Blast "+blast+". ":""}${en==="Pocket pistol"?"Concealable; illicit; +1 against engaged targets.":""}`,`Bônus +${b}; Dano ${h}; custo ${c}. ${+r?"Alcance "+r+" zonas. ":"Combate próximo. "}${a==="1"?"Automática. ":""}${blast?"Explosão "+blast+". ":""}${en==="Pocket pistol"?"Ocultável; ilícita; +1 contra alvos engajados.":""}`]}));
const armor=textRows(`
Heavy leather coat|Casaco de couro grosso|1|0
Leather armor|Armadura de couro|1|0
Ancient armor|Armadura antiga|2|-1
Diving suit|Traje de mergulho|3|-2
`).map(([en,pt,armor,mod])=>entry("armor",en,pt,31,{armor:+armor,modifier:+mod,modifierScope:"strength agility",localizedDescription:[`Absorbs ${armor} Harm. ${+mod?mod+" to Strength and Agility tests.":""}`,`Absorve ${armor} Dano. ${+mod?mod+" em testes de Força e Agilidade.":""}`]}));
const gear=textRows(`
Backpack|Mochila|1|0|0|
Bandoleer|Bandoleira|1|0|0|
Binoculars|Binóculos|2|2|0|observation
Books|Livros|2|0|0|learning
Alcohol|Bebida alcoólica|1|0|0|stamina
Camera|Câmera|3|0|0|
Camping gear|Material de acampamento|1|0|0|
Candles|Velas|1|0|6|
Playing cards|Baralho|1|0|0|
Tarot cards|Tarô|1|0|0|
Chemical kit|Kit químico|2|0|3|learning
Climbing gear|Equipamento de escalada|2|2|0|force
Common clothes|Roupas comuns|1|0|0|
Fine clothes|Roupas finas|2|1|0|influence
Cold weather clothes|Roupas de frio|2|2|0|stamina
Compass|Bússola|2|0|0|learning
Crowbar|Pé de cabra|1|1|0|force
Flashlight|Lanterna elétrica|1|0|6|
Fishing net|Rede de pesca|1|0|0|
Guard dog|Cão de guarda|2|0|0|
Hunting trap|Armadilha de caça|1|0|0|
Kerosene|Querosene|2|0|0|
Oil lamp|Lampião|1|0|6|
Lockpicks|Gazuas|2|0|0|stealth
Magnifying glass|Lupa|2|1|0|observation
Medical journal|Revista médica|3|1|0|medicine
Medical supplies|Suprimentos médicos|2|1|0|medicine
Rope|Corda|1|0|0|force
Shovel|Pá|1|0|0|
Telescope|Telescópio|4|0|0|
Tools|Ferramentas|1|1|0|
Token of faith|Símbolo de fé|1|1|0|will
Writing supplies|Material de escrita|1|0|6|
`).map(([en,pt,c,b,s,k],i)=>entry("gear",en,pt,31,{cost:+c,bonus:+b,supply:+s,skill:k,modifierScope:k,localizedDescription:GEAR_DETAILS[i]}));
const services=textRows(`
Asylum|Sanatório|2
Carriage ride|Viagem de carruagem|1
Doctor|Serviço médico|3
Low rent|Hospedagem simples|1
Middle rent|Hospedagem intermediária|2
Classy room|Hospedagem de luxo|3
Telegram|Telegrama|1
Letter|Carta|0
Train passage|Passagem de trem|1
Ship passage|Passagem de navio|1
`).map(([en,pt,c],i)=>entry("gear",en,pt,32,{cost:+c,costMax:i>=8?2:+c,weight:0,localizedDescription:SERVICE_DETAILS[i]}));
const contacts=textRows(`
Alienist|Alienista
Art dealer|Marchand
Assassin|Assassino
Banker|Banqueiro
Bodyguard|Guarda-costas
Burglar|Ladrão
Criminal|Criminoso
Doctor|Médico
Fence|Receptador
Legal professional|Profissional do direito
Magick shop|Loja de ocultismo
Mortician|Agente funerário
Museum curator|Curador de museu
Newspaper|Jornal
Occultist|Ocultista
Police|Polícia
Priest|Sacerdote
Private investigator|Investigador particular
Researcher|Pesquisador
Scholar|Erudito
Socialite|Socialite
Thug|Capanga
University|Universidade
Urban guide|Guia urbano
Writer|Escritor
`).map(([en,pt],i)=>entry("contact",en,pt,33,{localizedDescription:CONTACT_DETAILS[i]}));
const talents=textRows(`
Acrobatic|Acrobático|acrobatic|2|mobility|0
Agile|Ágil|agile|0|agility|0
Ancient linguist|Linguista antigo|ancientLinguist|2|learning|0
Artist|Artista|artist|0||0
Astrologer|Astrólogo|astrologer|2|learning observation|0
Athletic|Atlético|athletic|2|strength mobility|1
Battle hardened|Veterano de combate|battleHardened|0||0
Burglary|Arrombamento|burglary|2|agility|0
Clever|Astuto|clever|0|wits|0
Defensive|Defensivo|defensive|1|defense|0
Eldritch favor|Favor sobrenatural|eldritchFavour|0||0
Eldritch lore|Saber sobrenatural|eldritchLore|0|learning|0
Empathetic|Empático|empathetic|0|empathy|0
Engineer|Engenheiro|engineer|0|machinery|0
Entertainer|Artista performático|entertainer|0||0
Escape artist|Escapista|escapeArtist|2|mobility|0
Esoteric studies|Estudos esotéricos|esotericStudies|2|wits will|1
Faith|Fé|faith|0|horror|1
Fight or flight|Luta ou fuga|fightOrFlight|0|fight shoot mobility will|1
Fleet of foot|Pés ligeiros|fleetOfFoot|0||0
Forbidden knowledge|Conhecimento proibido|forbiddenKnowledge|3|wits|1
Hardened|Calejado|hardened|0||0
Healer|Curandeiro|healer|0|medicine|0
Herbalist|Herbalista|herbalist|0||0
Hidden reserves|Reservas ocultas|hiddenReserves|2|agility will|1
Historian|Historiador|historian|2|learning|0
Intimidate|Intimidação|intimidate|0|influence|0
Languages|Idiomas|languages|2|learning|0
Lucky|Sortudo|lucky|0|luck|0
Magick|Magia|magick|0||0
Magical affinity|Afinidade mágica|magicalAffinity|1|spell|0
Magical fortitude|Fortitude mágica|magicalFortitude|1|will|0
Marksman|Atirador|marksman|0|shoot|0
Martial artist|Artista marcial|martialArtist|0|fight force|0
Mechanic|Mecânico|mechanic|2|machinery|0
Medic|Socorrista|medic|2|medicine|1
Medium|Médium|medium|0|will|0
Nerves of steel|Nervos de aço|nervesOfSteel|0||0
Perceptive|Perceptivo|perceptive|2|observation|1
Physical prowess|Proeza física|physicalProwess|2|strength will|1
Pilot|Piloto|pilot|0|driving|0
Psychologist|Psicólogo|psychologist|0|medicine influence|0
Pugilist|Pugilista|pugilist|0||0
Quick draw|Saque rápido|quickDraw|0||0
Resolve|Determinação|resolve|1|horror|0
Scholar|Erudito|scholar|2|learning|0
Scientist|Cientista|scientist|2|learning|0
Silver tongued|Língua de prata|silverTongued|1|influence wealth|0
Sixth sense|Sexto sentido|sixthSense|0|insight|0
Strong|Forte|strong|0|strength|0
Strong mind|Mente forte|strongMind|0||0
Tactician|Estrategista|tactician|0|shoot|0
Tough as nails|Casca-grossa|toughAsNails|2|fight|0
Tough body|Corpo resistente|toughBody|0||0
Tracker|Rastreador|tracker|1|observation|0
Weapon training|Treino com armas|weaponTraining|1|fight shoot|0
`).map(([en,pt,key,b,scope,once],i)=>entry("talent",en,pt,i<29?6:7,{key,perSession:once==="1",bonus:+b,modifierScope:scope,skill:({faith:"will",resolve:"will"})[key]??(Object.hasOwn(SKILLS,scope)?scope:""),castingAttribute:({engineer:"wits",healer:"empathy",intimidate:"strength",martialArtist:"agility",faith:"empathy",resolve:"empathy"})[key]??(Object.hasOwn(ATTRS,scope)?scope:SKILLS[scope]||""),localizedDescription:TALENT_DETAILS[i]}));
const magicRows=textRows(`
Abjure magic|Abjurar magia|0|0|0|0|0
Alchemical transmutation|Transmutação alquímica|0|0|0|0|0
Alter fate|Alterar destino|-1|0|0|0|0
Alter reality|Alterar realidade|-2|0|0|0|0
Astral travel|Viagem astral|-2|0|0|0|0
Banish|Banir|-3|0|0|0|0
Bestial power|Poder bestial|0|0|0|0|0
Binding|Vinculação|-1|0|0|0|0
Bless weapon|Abençoar arma|0|0|0|0|0
Blessing|Bênção|0|0|0|0|0
Blinding light|Luz cegante|0|0|0|0|0
Blood magic|Magia de sangue|0|0|0|2|0
Blood moon|Lua de sangue|0|0|0|0|0
Blood pact|Pacto de sangue|0|1|2|0|0
Call storm|Invocar tempestade|-1|0|0|4|0
Clairvoyance|Clarividência|0|0|0|0|0
Clear mind|Limpar a mente|0|0|0|0|0
Commune|Comunhão|-2|1|2|0|0
Conjure|Conjurar|0|0|0|0|0
Eldritch fire|Fogo sobrenatural|0|0|0|2|0
Eldritch insight|Vislumbre sobrenatural|0|0|0|0|0
Eldritch power|Poder sobrenatural|-2|0|0|0|0
Eldritch razor|Lâmina sobrenatural|0|0|0|4|0
Enchant weapon|Encantar arma|0|0|0|0|0
Ethereal|Etéreo|0|0|0|0|0
Gate|Portal|-3|0|0|0|0
Healing|Cura|0|0|0|0|0
Influence mind|Influenciar mente|0|0|0|0|0
Intervention|Intervenção|0|0|0|0|0
Living shadows|Sombras vivas|0|0|0|0|0
Otherworldly mist|Névoa sobrenatural|0|0|0|0|0
Occult gift|Dom oculto|0|1|2|0|0
Otherworldly mind|Mente sobrenatural|-1|0|0|0|0
Pact of knowledge|Pacto de conhecimento|0|2|3|0|0
Poison mist|Névoa venenosa|0|0|0|0|0
Seeking ritual|Ritual de busca|0|1|2|0|0
Scrying|Adivinhação|0|0|0|0|0
Seal|Selar|-2|1|2|0|0
Sense gate|Sentir portal|0|0|0|0|0
Otherworldly sigils|Sigilos sobrenaturais|-1|0|0|0|0
Spirit storm|Tempestade espiritual|-2|0|0|4|0
Strength of mind|Fortalecer mente|-1|0|0|0|0
Summon ghost|Invocar fantasma|0|1|2|0|0
Summoning|Invocação|-1|2|3|0|0
Otherworldly voice|Voz sobrenatural|-1|0|0|0|0
Ward of protection|Proteção defensiva|0|0|0|0|0
Ward body|Proteger o corpo|0|0|0|0|0
Ward mind|Proteger a mente|0|0|0|0|0
Withering|Definhamento|-1|0|0|3|0
Weaken the eldritch|Enfraquecer o sobrenatural|-2|0|0|0|0
`);

const spellEffects=textRows(`
Dispel an ongoing effect or protect against the next spell|Dissipar efeito contínuo ou proteger contra a próxima magia|Redirect / Redirecionar
Gold: +1 capital|Ouro: +1 Capital|2 objects / 2 objetos
Ignore impending Harm or condition; fast action|Ignorar Dano ou condição iminente; ação rápida|
Progress track −1, once per scene|Progresso −1, uma vez por cena|Doom −1
Move to a place in the same world|Deslocar-se no mesmo mundo|Other world / Outro mundo
Return creature via a gate|Devolver criatura por um portal|Block gate for 1 year
Observation and Strength +2; failure transforms caster|Observação e Força +2; falha transforma conjurador|+3
Bind entity; fail gives entity +2|Prender entidade; falha concede +2 à entidade|Obedience / Obediência
Weapon affects supernatural targets|Arma afeta alvos sobrenaturais|Harm +1
Blessed condition (+1)|Condição Abençoado (+1)|Mind +1
Blind enemies in zone until their next turn ends; +2 to evade, flee or attack|Cega inimigos na zona até terminar o próximo turno deles; +2 para esquivar, fugir ou atacar|1 extra turn
Caster Harm 1; target Harm 2|Conjurador Dano 1; alvo Dano 2|Harm 3
Harm worldwide under moon +1|Dano sob a lua +1|+2
Target gains +2 to one attribute for scene; Doom +1|Alvo recebe +2 em um atributo pela cena; Perdição +1|2 attributes
Target Harm 4|Alvo Dano 4|Harm 5 or second target
Vision of chosen location|Visão de local escolhido|Additional clue
Mind +2|Mente +2|Mind +3
Communicate with entity; Horror 1|Comunicar com entidade; Horror 1|No Horror
Bring small item to hand|Trazer objeto pequeno à mão|Larger / additional
Light; range 1, Harm 2|Luz; alcance 1, Dano 2|Harm 3
One clue|Uma pista|2 clues
Melee +2; Harm +2|Corpo a corpo +2; Dano +2|+3 / +3
Blade: Will or Fight +2; Harm 4|Lâmina: Vontade ou Luta +2; Dano 4|Attack +3
Weapon attack +1 for an hour|Ataque da arma +1 por uma hora|+2
Will +1 to evade/flee; Harm taken −1|Vontade +1 para esquivar/fugir; Dano recebido −1|Will +2
Open gate; caster Horror 2|Abrir portal; Horror 2 ao conjurador|Horror 1
Body +2|Corpo +2|Body +3
Change target's intended action|Alterar ação pretendida do alvo|Horror 1
Ally attack/evade +2|Ataque/esquiva de aliado +2|+3
Stealth +2|Furtividade +2|+3
Automatic escape or concealment|Esquiva ou ocultação automática|Mind +1
Focus pool = successes|Reserva coletiva de Foco = sucessos|
Wits +1 and skill +2; fail: mental break|Astúcia +1 e perícia +2; falha: ruptura mental|Mind +1
Permanent skill +1 (maximum 6)|Perícia permanente +1 (máx. 6)|
Poison in zone: potency 6|Veneno na zona: potência 6|Potency 9
Locate clue, object or person|Localizar pista, objeto ou pessoa|Second finding
Foresee imminent event|Antever acontecimento próximo|Mind +1
Seal gate or dark force|Selar portal ou força sombria|
Locate nearest gate or its former site|Localizar portal mais próximo ou seu antigo local|Mind +1
All attributes +1; test hourly to maintain; failure shatters will|Todos atributos +1; teste a cada hora para manter; falha despedaça a vontade|Blessed 1 day
All enemies in zone: Harm 4|Inimigos na zona: Dano 4|Harm 5
Max/current Mind +1; Horror resistance +2|Mente atual/máxima +1; resistir Horror +2|Mind +2
Call spirit|Chamar espírito|Second spirit
Call creature/person to caster location; otherworld target at −2|Chamar criatura/pessoa à localização do conjurador; alvo de outro mundo a −2|
Caster and hearing allies may take 1 Harm or Horror for extra slow action once per round, for scene|Conjurador e aliados que ouvem podem sofrer 1 Dano ou Horror por ação lenta extra uma vez por rodada, pela cena|Action +1
Dodge/defend +1|Esquiva/defesa +1|+2
Absorb next 3 Harm|Absorver próximos 3 de Dano|4
Absorb next 3 Horror|Absorver próximos 3 de Horror|4
Target Harm 3|Alvo Dano 3|Target rolls −1
Creature rolls −2 for scene|Testes da criatura −2 pela cena|−3
`);
const magic=magicRows.map(([en,pt,mod,th,c,h,hr],i)=>entry(+th?"ritual":"spell",en,pt,i<20?35:i<40?36:37,{modifier:+mod,threshold:+th||1,ritualCost:+c||1,harm:+h,horror:+hr,...magicMetadata(i,+th>0),effect:spellEffects[i]?.[0]||"",bonusEffect:spellEffects[i]?.[2]||"",localizedEffect:spellEffects[i],localizedDescription:spellEffects[i]?.slice(0,2)}));
const artifacts=textRows(`
Book|Livro
Musical instrument|Instrumento musical
Sacred symbol|Símbolo sagrado
Crystal|Cristal
Ancient manuscript|Manuscrito antigo
Box|Caixa
Statuette|Estatueta
Potion|Poção
Bone or skull|Osso ou crânio
Urn|Urna
Mask|Máscara
Weapon|Arma
Crown|Coroa
Gem|Gema
Ring|Anel
Animal fragment|Fragmento animal
Cards|Cartas
Tablet|Tabuleta
Sceptre|Cetro
Tool|Ferramenta
Totem|Totem
Doll|Boneca
Necklace|Colar
Clothing|Vestimenta
Stone|Pedra
Coin|Moeda
Cauldron|Caldeirão
Candle|Vela
Lantern|Lanterna
Watch|Relógio
Talisman|Talismã
Lock of hair|Mecha de cabelo
Diary|Diário
Map|Mapa
Key|Chave
Unknown device|Dispositivo desconhecido
`).map(([en,pt],i)=>entry("artifact",en,pt,38,{reference:"Core Rules v1.2 · pp. 38–39 · D66 "+d66values()[i],maxUses:0,localizedDescription:["Possible artefact form: "+en+". Choose its power, curse and limitation from page 39.","Forma possível de artefato: "+pt+". Defina poder, maldição e limitação pela página 39."],localizedForm:[en,pt]}));
function outcomeEntries(type){
 const seen=new Set(),rows=[];
 for(const n of d66values()){
  const e=tableEntry(type,n);if(!e)continue;
  const key=e.en;if(type!=="gift"&&seen.has(key))continue;seen.add(key);
  const detail=({fear:FEAR_DETAILS,injury:INJURY_DETAILS,trauma:TRAUMA_DETAILS,gift:GIFT_DETAILS}[type])[rows.length];
  const matches=d66values().filter(x=>tableEntry(type,x)?.en===e.en);
  rows.push(entry(type,e.en,e.pt,e.page,{reference:"Core Rules v1.2 · p. "+e.page+" · D66 "+matches.join(", "),modifier:e.modifier||0,modifierScope:e.scope||"",healDays:Number(e.heal)||0,healingFormula:e.heal||"",fatal:e.fatal||"",localizedDescription:detail}));
 }
 return rows;
}
const skills=s=>Object.fromEntries((s||"").split(" ").filter(Boolean).map(t=>{const [k,v]=t.split(":");return [k,+v]}));
// Creature mechanical profiles, with generic localized names, formulas and reference pages.
// Special effects are short GM notes, not reproduced descriptions. Unique adventure NPCs are excluded.
const attack=(en,pt,h,hr,notes="")=>({en,pt,type:"weapon",system:{harm:h,horror:hr,effect:notes,localizedDescription:[`${h} Harm; ${hr} Horror. ${notes}`,`${h} Dano; ${hr} Horror. ${ADVERSARY_PT[notes]??notes}`],localizedEffect:notes?[notes,ADVERSARY_PT[notes]??notes]:undefined}});
const ability=(en,pt,notes="",doom=0)=>{
 const info=notes?[notes,ADVERSARY_PT[notes]??notes]:en==="Shadow movement"?["Become shadow and vanish from sight.","Transforma-se em sombra e desaparece de vista."]:en==="Book magic"?["Cast magic from occult books and tomes.","Conjura magias de livros e tomos ocultos."]:[en,pt];
 return {en,pt,type:"ability",system:{effect:info[0],doom,localizedDescription:info,localizedEffect:info}};
};
const doom=(en,pt,notes="")=>ability(en,pt,notes,1);
const creature=(en,pt,p,m,mo,o,b,horror,greater,items,traits="")=>({en,pt,type:"creature",system:{attributes:{might:m,mobility:mo,observation:o},body:{value:b,max:b},frightening:horror!==null,greaterHorror:greater,horrorDifficulty:horror??0,classification:"creature",traits,notes:"Core Rules v1.2 · p. "+p},items:items.map(i=>({...i,system:{...i.system,reference:"Core Rules v1.2 · p. "+p}}))});
const bestiary=[
 creature("Arachnid horror","Horror aracnídeo",48,8,10,6,14,-1,false,[attack("Bite","Mordida",2,1,"Stamina · poison 8"),ability("Web","Teia","Force; immobilize / imobilizar"),ability("Trapped prey","Presa imobilizada","2 Harm / Dano"),doom("Shadow movement","Passagem pelas sombras")]),
 creature("Byakhee","Byakhee",48,8,6,8,8,0,false,[attack("Bite and claws","Mordida e garras",2,1),ability("Flight","Voo","Ranged only / Apenas à distância; -1"),ability("Grab","Agarrar","Force/Mobility -1"),doom("Double attack","Ataque duplo","2 targets / alvos")],"-2 escape / fuga"),
 creature("Barghest","Barghest",48,8,7,10,8,0,false,[attack("Bite","Mordida",3,1),ability("Pounce","Investida","Prone / Caído; extra attack"),ability("Howl","Uivo","Horror"),doom("Throat attack","Ataque à garganta","Force/Mobility; 4 Harm + 1 Horror")],"-2 escape; returns next night / retorna à noite"),
 creature("Woodland spawn","Prole da floresta",49,8,8,6,9,null,false,[attack("Cursed blade","Lâmina maldita",3,1),ability("After defeat","Após derrota","1 Horror or Doomed / Condenado"),doom("Frenzy","Frenesi","2 attacks / ataques")]),
 creature("Dark young","Prole sombria",49,12,4,8,26,-3,true,[attack("Tendrils","Tentáculos",3,2,"2 Harm/round while grappled"),attack("Bite","Mordida",4,2),ability("Trample","Pisotear","Force; prone"),doom("Wild magic","Magia selvagem","Cast without roll / Sem teste")],"3 targets per slow action"),
 creature("Deep one","Abissal",49,8,6,8,8,0,false,[attack("Bite and claws","Mordida e garras",3,1),ability("Aquatic","Aquático","+2 Mobility in water"),doom("Double attack","Ataque duplo","2 targets")]),
 creature("Dhole","Dhole",49,18,4,4,32,-1,false,[attack("Devour","Devorar",3,2,"Zone; 2 Harm/round"),doom("Crush","Esmagar","Mobility; 2 Harm + 1 Horror")],"-2 escape; mundane harm limited to 1"),
 creature("Dimensional shambler","Viajante dimensional",50,10,4,6,14,0,false,[attack("Bite and claws","Mordida e garras",3,2),ability("Grab","Agarrar","Force/Mobility"),doom("Dimensional shift","Deslocamento dimensional","May carry grappled target")]),
 creature("Ghost","Fantasma",50,0,8,6,6,0,false,[ability("Spectral contact","Toque espectral","2 Harm + 2 Horror; supernatural defense"),ability("Moan","Lamento","Horror"),doom("Terrify","Aterrorizar","Will -2")],"Supernatural damage only; salt/cold iron barriers"),
 creature("Ghoul","Carniçal",50,8,6,7,10,0,false,[attack("Bite","Mordida",2,1,"Stamina; disease 4"),attack("Claws","Garras",3,1),doom("Double attack","Ataque duplo","2 targets")]),
 creature("Otherworldly hound","Cão sobrenatural",50,9,10,9,12,0,false,[attack("Bite","Mordida",2,1),ability("Piercing tongue","Língua perfurante","2 Horror; Will -1 permanent"),doom("Regenerate","Regenerar","+2 Body / Corpo")],"-2 escape/hide; horror each assault; supernatural damage only"),
 creature("Hunting horror","Horror caçador",51,9,12,9,12,0,false,[attack("Bite","Mordida",3,2),attack("Constrict","Constrição",1,1,"1 Harm/round"),doom("Shadow movement","Passagem pelas sombras")],"-2 escape/hide; flight: ranged only -1; horror each assault; returns in 1 h"),
 creature("Manananggal","Manananggal",51,10,8,7,14,0,false,[attack("Piercing tongue","Língua perfurante",2,1),ability("Feed","Alimentar-se","2 Harm + 1 Horror automatically"),attack("Claws","Garras",2,0),doom("Shriek","Guincho","Horror")],"-2 escape; flight; horror each assault"),
 creature("Mi-Go","Mi-Go",51,6,7,10,8,0,false,[attack("Claws","Garras",1,1),ability("Alien weapon","Arma alienígena","8 dice; 3 Harm"),ability("Technology","Tecnologia","+3 chosen roll; armor 2 if worn"),doom("Mind attack","Ataque mental","Will -1; 3 Horror")]),
 creature("Mummy","Múmia",52,10,4,6,14,0,false,[attack("Withering touch","Toque ressequido",1,2),ability("Choke","Estrangular","3 Harm + 1 Horror/round"),doom("Curse","Maldição","Will -1; transfer 1 Body or Mind")],"Returns in minutes; fire +1 Harm"),
 creature("Night-gaunt","Assombração noturna",52,6,10,8,10,0,false,[attack("Maul","Golpe",2,1),ability("Grab","Agarrar","Force/Mobility -1"),doom("Nightmare","Pesadelo","Will; confused/doubtful")],"-2 escape; flight: ranged only -1"),
 creature("Shoggoth","Shoggoth",52,14,3,8,26,-3,true,[attack("Engulf","Absorver",4,2,"Force; 2 Harm + 1 Horror/round"),doom("Otherworldly song","Canto sobrenatural","Will; confused and doubtful")],"3 targets; mundane attacks 1 Harm; reach 1 zone"),
 creature("Affection predator","Predador de afeto",52,12,6,8,14,0,false,[attack("Rend","Dilacerar",4,2),ability("Disguise","Disfarce","Empathy +2; failure to attack"),doom("Sorrow","Pesar","Cannot attack until next turn")],"Horror only in true form"),
 creature("Star spawn","Prole estelar",53,14,6,8,26,-3,true,[attack("Claws and tentacles","Garras e tentáculos",4,2),ability("Change shape","Mudar forma","Horror"),ability("Magic","Magia","6 spells"),doom("Reveal darkness","Revelar trevas","Dream-linked Darkness")],"-2 escape; flight; 3 targets; reach 1 zone"),
 creature("Star vampire","Vampiro estelar",53,10,6,8,8,0,false,[ability("Grab","Agarrar","Force/Mobility; -3 invisible"),ability("Feed","Alimentar-se","3 Harm + 2 Horror; Stamina/Weakened"),doom("Multiple grasp","Agarrão múltiplo","3 targets")],"-2 escape/hide; flight; invisible before feeding"),
 creature("Flesh mimic","Mímico de carne",53,10,4,6,12,0,false,[attack("Maw","Mandíbula",3,2,"Stamina; poison 8 paralysis"),doom("Ravenous attack","Ataque voraz","2 targets; 2 Harm + 1 Horror")],"Observation to detect disguise"),
 creature("Flesh amalgam","Amálgama de carne",54,12,3,6,24,-3,true,[attack("Tentacle","Tentáculo",3,2,"Stamina; poison 8 paralysis"),ability("Feed","Alimentar-se","+2 Body on paralyzed victim"),doom("Reach","Alcance","3 targets; 2 Harm + 2 Horror"),doom("Reveal darkness","Revelar trevas","Dream-linked Darkness")],"3 targets; reach 1 zone"),
 creature("Wendigo","Wendigo",54,8,6,10,10,0,false,[attack("Bite","Mordida",2,2,"+1 Body"),attack("Claws","Garras",2,2),ability("Hunger","Fome","Will -1; Darkness"),doom("Double attack","Ataque duplo","2 targets")])
];
const npc=(en,pt,p,a,b,m,sk,items=[])=>({en,pt,type:"npc",system:{attributes:Object.fromEntries(["strength","agility","wits","empathy"].map((k,i)=>[k,a[i]])),skills:skills(sk),body:{value:b,max:b},mind:{value:m,max:m},fixedStats:true,creation:false,notes:"Core Rules v1.2 · p. "+p},items:items.map(i=>({...i,system:{...i.system,reference:"Core Rules v1.2 · p. "+p}}))});
const dagger=attack("Dagger","Adaga",2,0);dagger.system.bonus=1;
const club=attack("Club","Porrete",3,0);club.system.bonus=1;
const people=[
 npc("Academic","Acadêmico",45,[3,3,5,3],6,8,"learning:3 occult:2 culture:2 influence:1 insight:2"),
 npc("Commoner","Civil",45,[3,3,3,3],6,6,"", [ability("Customization","Personalização","+1 to two attributes; three skills at 2")]),
 npc("Cultist","Cultista",45,[3,4,3,2],7,5,"fight:2 mobility:2 stealth:2 occult:2 influence:3",[dagger,ability("Agile attack","Ataque ágil","Agility for melee"),doom("Sacrifice","Sacrifício","1 automatic success with knife")]),
 npc("Cult leader","Líder cultista",45,[3,4,4,3],7,7,"fight:2 mobility:2 stealth:2 occult:2 influence:4 will:3",[dagger,ability("Agile attack","Ataque ágil","Agility for melee"),doom("Inspire","Inspirar","+1 allies until next turn")]),
 npc("Dark druid","Druida obscuro",46,[4,3,4,4],7,8,"learning:3 occult:4 insight:3 will:3",[attack("Cursed blade","Lâmina maldita",3,1),ability("Magic","Magia","1–4 spells"),ability("Swarm","Enxame","Force; 2 Harm + 2 Horror"),ability("Curse","Maldição","Will; lose spell or cursed"),doom("Forest power","Poder da floresta","-2 Strength/Agility")]),
 npc("Heathen","Pagão",46,[4,4,3,3],8,6,"mobility:3 influence:2 will:2",[ability("Entice","Seduzir","Will -1"),doom("Otherworldly dance","Dança sobrenatural","Will; 1 Horror")]),
 npc("Eldritch priest","Sacerdote sobrenatural",46,[3,3,4,4],6,7,"occult:3 influence:4 will:3",[ability("Doom speaker","Orador da perdição","+1 Doom on failed roll against foe"),ability("Corrupt","Corromper","Will on Harm/Horror"),doom("Doom words","Palavras de perdição","Horror")]),
 npc("Occultist","Ocultista",46,[3,3,4,4],6,8,"learning:1 occult:3 will:3",[ability("Book magic","Magia por livros")]),
 npc("Priest","Sacerdote",46,[3,3,3,5],6,8,"learning:2 observation:2 culture:3 influence:3 will:2",[ability("Book magic","Magia por livros")]),
 npc("Police officer","Policial",47,[4,4,3,3],8,6,"fight:3 force:3 stamina:2 mobility:2 shoot:2 observation:2 influence:2 insight:2",[club]),
 npc("Sorcerer","Feiticeiro",47,[2,3,5,4],5,9,"learning:3 occult:4 insight:3 will:3",[ability("Magic","Magia","1–4 spells"),ability("Doom bringer","Portador da perdição","Push generates 2 Doom"),ability("Hostile spell","Magia hostil","Will; 2 Harm + 1 Horror"),doom("Sorcery","Feitiçaria","Cast without roll"),doom("Ward","Proteção","Ignore one attack; fast action")]),
 npc("Ruffian","Brutamontes",47,[4,4,3,3],8,6,"fight:3 force:2 stamina:2 mobility:2",[club]),
 npc("Thug","Capanga",47,[5,4,3,2],9,5,"fight:3 force:3 stamina:2 mobility:2 shoot:3 observation:2",[club]),
 npc("Scientist","Cientista",47,[3,3,5,3],6,9,"learning:3 observation:2 insight:2",[ability("Expertise","Especialidade","+2 in chosen field")]),
 npc("Unstable","Instável",47,[5,4,2,1],9,3,"fight:3 force:3 stamina:3",[ability("Unstoppable","Imparável","Stamina on physical break; recover Body; Horror"),doom("Berserk","Frenesi","+2 attacks")])
];
const allAbilities=[...bestiary,...people].flatMap(a=>a.items.filter(i=>i.type==="ability").map(i=>({...i,en:a.en+" · "+i.en,pt:a.pt+" · "+i.pt})));
const effectRows=EFFECT_DETAILS.map(([key,en,pt,ed,pd,mod,scope,page])=>entry("effect",en,pt,+page,{key,modifier:+mod,modifierScope:scope,duration:({exhaustion:"6 h",freezing:"1 scene",hungry:"1 day",clumsy:"6 h",confused:"6 h",doubtful:"6 h",weakened:"6 h",disease:"1 day (test)",sleepPoison:"6 h",paralysisPoison:"1 scene",fire:"1 round (test)"})[key]||"",localizedDescription:[ed,pd]}));
const artifactEffects=[...ARTIFACT_POWERS.map(([code,en,pt,ed,pd])=>entry("effect","Artefact power · "+en,"Poder de artefato · "+pt,39,{reference:"Core Rules v1.2 · p. 39 · D66 "+code,localizedDescription:[ed,pd]})),...ARTIFACT_CURSES.map(([code,en,pt,ed,pd])=>entry("effect","Artefact curse · "+en,"Maldição de artefato · "+pt,39,{reference:"Core Rules v1.2 · p. 39 · D66 "+code,localizedDescription:[ed,pd]})),...ARTIFACT_LIMITS.map(([code,en,pt])=>entry("effect","Artefact limit · "+en,"Limitação de artefato · "+pt,39,{reference:"Core Rules v1.2 · p. 39 · D66 "+code,localizedDescription:[en,pt]}))];
export const CATALOG=[
 ["spells","Magias","Spells","Item",magic.filter(x=>x.type==="spell")],
 ["rituals","Rituais","Rituals","Item",magic.filter(x=>x.type==="ritual")],
 ["equipment","Equipamentos","Equipment","Item",gear],
 ["items","Itens e serviços","Items and services","Item",[...services,...contacts]],
 ["weapons","Armas","Weapons","Item",weapons],
 ["armor","Armaduras","Armor","Item",armor],
 ["artifacts","Artefatos","Artifacts","Item",artifacts],
 ["talents","Talentos","Talents","Item",talents],
 ["fear","Medos","Fear","Item",outcomeEntries("fear")],
 ["injuries","Ferimentos","Injuries","Item",outcomeEntries("injury")],
 ["trauma","Traumas","Trauma","Item",outcomeEntries("trauma")],
 ["gifts","Dons sobrenaturais","Otherworldly gifts","Item",outcomeEntries("gift")],
 ["abilities","Habilidades","Abilities","Item",allAbilities.filter(x=>!x.system.doom)],
 ["doom-powers","Poderes de Perdição","Doom powers","Item",allAbilities.filter(x=>x.system.doom)],
 ["bestiary","Bestiário","Bestiary","Actor",bestiary],
 ["adversaries","Adversários humanos","Human adversaries","Actor",people],
 ["effects","Efeitos","Effects","Item",[...effectRows,...artifactEffects]]
];
export const catalogCount=()=>Object.fromEntries(CATALOG.map(([key,,,type,rows])=>[key,rows.length]));
export function localization(row,pt){
 const {en,pt:translated,items,system,...other}=row;
 const {localizedEffect,localizedDescription,localizedForm,localizedBonus,localizedFailure,localizedDuration,...data}=system;
 if(localizedForm)data.form=localizedForm[pt?1:0];
 if(localizedDescription)data.description=localizedDescription[pt?1:0];
 if(row.type!=="creature"&&row.type!=="npc"&&!data.description)data.description=data.effect||((pt?translated:en)+" · "+data.reference);
 if(localizedDescription&&!data.effect&&["talent","effect","contact","gear","fear","injury","trauma","gift"].includes(row.type))data.effect=data.description;
 if(localizedEffect){data.effect=localizedEffect[pt?1:0];const bonus=localizedEffect[2]||"";data.bonusEffect=pt?bonus.replace(/Mind/g,"Mente").replace(/Body/g,"Corpo").replace(/Harm/g,"Dano").replace(/Doom/g,"Perdição").replace(/Will/g,"Vontade").replace(/Attack/g,"Ataque").replace(/Horror/g,"Horror").replace(/Block gate for 1 year/g,"Bloquear portal por 1 ano").replace(/1 extra turn/g,"1 turno extra").replace(/2 attributes/g,"2 atributos").replace(/or second target/g,"ou segundo alvo").replace(/Additional clue/g,"Pista adicional").replace(/No Horror/g,"Sem Horror").replace(/Larger \/ additional/g,"Maior / adicional").replace(/clues/g,"pistas").replace(/Potency/g,"Potência").replace(/Second finding/g,"Segundo achado").replace(/Blessed 1 day/g,"Abençoado por 1 dia").replace(/Second spirit/g,"Segundo espírito").replace(/Action/g,"Ação").replace(/Target rolls/g,"Testes do alvo"):bonus;}
 if(localizedBonus)data.bonusEffect=localizedBonus[pt?1:0];
 if(localizedFailure)data.failureEffect=localizedFailure[pt?1:0];
 if(localizedDuration)data.duration=localizedDuration[pt?0:1];
 return {name:pt?translated:en,...other,system:data,...(items?{items:items.map(i=>localization(i,pt))}:{})};
}

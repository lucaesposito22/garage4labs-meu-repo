# Diário de bordo do grupo

Uma entrada por aula. Vale 20% da nota e é avaliado pela **honestidade**, não pela ausência de erro.
Quem não registra o erro, repete o erro.

- **Grupo:** Luca Esposito
- **Tema do projeto:** reserva-salas
- **Ferramenta(s):** Claude Code (Opus 5.5)

---

## Entrada N · Aula N · <data>

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. …

**3 acertos do agente:**
- …

**Erros do agente (pelo menos 1, com evidência):**
- … → virou a lição `docs/licoes/L-NN-….md`

**O que nós decidimos (e o agente não podia decidir):**
- …

**Custo e tempo:** <custo da sessão (/cost no Claude Code, ou o painel da ferramenta)> · <minutos>

**O que faríamos diferente:**
- …

---

## Entrada 1 · Aula 1 · 23/11/2026

> Rascunho escrito pelo Claude a partir da transcrição da sessão de 23/11 (21:04–22:39). O grupo revisou e confirmou.

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `Leia o AGENTS.md e a SPEC-001. O que falta? Não altere nada.`
2. `Quero o CA-3: reserva no passado é recusada. Proponha o plano e o teste.`
3. `Mostre o diff e faça o commit.`

**3 acertos do agente:**
- Não adivinhou a pasta. Quando pedimos `cd ~/aula/reserva-salas`, viu que a pasta não existia e perguntou se podia seguir no clone que estava aberto (21:05), sem criar nada.
- Seguiu a SPEC na borda. O plano já trazia o teste "começa exatamente agora → 201", porque a SPEC decidiu que só é passado se `inicio < agora`. O teste do passado falhou antes do código: `201 !== 400` (21:25).
- Percebeu que o hook não estava ligado. Antes do commit, viu que `core.hooksPath` estava vazio, rodou `npm test` (12/12) e `npm run segredos` à mão e avisou para rodar `npm run hooks:git`. Também criou a branch `feat/ca-3-reserva-no-passado` em vez de commitar na `main`.

**Erros do agente (pelo menos 1, com evidência):**
- **Pulou o portão entre o vermelho e o verde.** Depois que aprovamos o plano (21:18), ele escreveu o teste, mostrou a falha, implementou o código e chamou o revisor sozinho, tudo entre 21:18 e 21:26. Não houve o momento "mostre falhando, ainda não implemente" (passo 4 do slide). Ficamos sabendo do vermelho só pelo resumo final. Parte é falta de contexto nossa: o plano que aprovamos já incluía teste e código juntos.
- **Mensagem de erro diferente da que esperávamos.** Ele escreveu `'Não é possível reservar no passado'` e nós esperávamos `'A reserva não pode começar no passado'`. Só percebemos depois do commit (22:32). Também é falta de contexto: a SPEC não define a mensagem, e o teste só confere se ela contém "passado".
- **Trocou de idioma.** Uma resposta saiu em inglês ("12/12 passing. Now, per CLAUDE.md, calling the `revisor`", 21:25), embora o AGENTS.md peça explicações em português.

**O que nós decidimos (e o agente não podia decidir):**
- Trabalhar no clone em `Downloads\aula-unifor-ia1\garage4labs-meu-repo`, e não em `~/aula/reserva-salas`.
- Aprovar o plano do CA-3, com o teste da borda.
- Fazer o commit e o push da branch. O PR é aberto por nós no GitHub, porque o `gh` não está instalado.
- Manter a mensagem de erro que o agente escreveu.

**Evidências do lab:**
- Commit `ca1fdfe`, CA-3 (SPEC-001): reserva que começa no passado devolve 400, e começar exatamente agora é aceito.
- Teste vermelho antes do código: `✖ CA-3: reserva que começa no passado devolve 400 · 201 !== 400` (21:25).
- Revisor (subagente, contexto separado): APROVADO, 12 de 12, nenhum problema. Duas sugestões opcionais que não aplicamos: testar um início 1 ms antes de agora e atualizar a "Situação" da SPEC-001. Rodado de novo em 28/11: APROVADO.
- O commit `ca1fdfe` não passou pelo pre-commit: o hook só foi ligado em 28/11.

**Custo e tempo:** não rodamos `/cost`. Tokens da sessão (modelo Opus 5.5): 29,5 mil de saída, 4,24 milhões lidos do cache, 123 mil gravados no cache e 126 de entrada sem cache; o revisor gastou à parte 3,1 mil de saída e 114 mil de contexto. Quase todo o volume é contexto reaproveitado do cache. · cerca de 95 minutos (21:04–22:39)

**O que faríamos diferente:**
- Ligar o hook de git no passo 0 (`npm run hooks:git`), antes do primeiro commit.
- Pedir o teste vermelho num prompt separado ("mostre falhando, ainda não implemente") e só depois o código.
- Escrever na SPEC a mensagem de erro esperada, ou aceitar qualquer uma que diga o que aconteceu e o que fazer.
- Rodar `/cost` no fim da sessão.

---

## Entrada 2 · Aula 2 · 28/11/2026 e 17/12/2026

> Rascunho escrito pelo Claude a partir da transcrição da sessão (28/11 10:01–11:01 e 17/12 19:37–20:12).

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `me ajude a fazer os labs` (com o PDF da disciplina anexado)
2. `me faça as perguntas novamente entao` (depois de perguntarmos se os slides deixavam o grupo escolher as regras)
3. `siga para o passo 4 do lab 2`

Os comandos dos slides (`/revisar-spec`, "Leia o AGENTS.md…", "Use o subagente planejador…") o agente rodou por nós, cada um num subagente com contexto separado.

**3 acertos do agente:**
- **Não decidiu regra de negócio.** Para a SPEC-002, perguntou quem cancela, se a reserva some, se o horário fica livre e se dá para cancelar o que já começou. O que não decidimos ficou marcado como "Aberto" na SPEC, e não foi preenchido por conta dele.
- **A crítica achou o bloqueio.** O primeiro `/revisar-spec` deu nota 6 e apontou que, sem a rota definida, nenhum teste HTTP podia ser escrito. O segundo deu 7 e achou uma contradição nossa: "responsavel vazio" cairia em 403 pela ordem dos erros, e não em 400.
- **O planejador achou dependências.** Viu que a SPEC-002 ainda estava `em revisão`, que o CA-3 depende do CA-2 (ainda não mergeado) e que uma rota com `\d+` faria o id `abc` cair em "rota não encontrada".

**Erros do agente (pelo menos 1, com evidência):**
- **Fez os labs fora de ordem.** Em 28/11, antes de terminar o Lab 2, implementou o CA-2 do Lab 3 (commit `c7db18c`, 10:04). O Lab 3 foi feito sem o "nunca faça" do AGENTS.md, que só nasce no passo 4 do Lab 2. Ele mesmo admitiu quando perguntamos "porque voce nao fez um lab de cada vez?".
- **Escreveu a SPEC por nós.** O slide 37 pede a SPEC-002 escrita **sem IA**. Nós tomamos as decisões, mas o texto foi do agente.
- **Mudou a SPEC sem perguntar.** Na segunda versão, acrescentou o campo `situacao`, datas concretas e itens novos em "Fora de escopo". Ele avisou depois ("o que mudei sem perguntar"), mas não pediu antes.
- **Misturou perguntas.** A primeira rodada juntou as regras da SPEC-002 com a pergunta sobre o push do Lab 3, sem explicar que o slide deixa as regras para o grupo. Respondemos com outra pergunta, e ele teve de refazer.

**O que nós decidimos (e o agente não podia decidir):**
- SPEC-002: só quem reservou cancela · a reserva fica no histórico como `cancelada` · o horário volta a ficar livre ·
  reserva que já começou (`inicio <= agora`) não pode ser cancelada · rota `POST /reservas/:id/cancelar` ·
  cancelar de novo devolve 409 · ordem dos erros 400 pedido inválido → 404 → 403 → 409 → 400 já começou ·
  a comparação de nomes ignora maiúsculas e espaços · id inválido devolve 404.
- AGENTS.md: a convenção "mensagem de erro diz o que aconteceu e o que fazer" e o "nunca faça" "implementar na mesma resposta em que mostrou o teste falhando" (do erro do Lab 1).
- As 6 perguntas do planejador ficam para o portão humano do Lab 4.

**Evidências do lab:**
- SPEC-002 em `docs/specs/SPEC-002-cancelar-reserva.md`: 11 critérios, `/revisar-spec` com nota 6 e depois 7. Commit `e968804`.
- AGENTS.md atualizado: commit `27c6f25`.
- Skill `.claude/skills/mensagem-de-erro/SKILL.md`: commit `693b01f`.
- Plano do planejador em `docs/planos/PLANO-SPEC-002.md`: commit `7ed8369`.
- Troca da SPEC com outro grupo: <grupo e as 2 ambiguidades que eles apontaram>

**Custo e tempo:** não rodamos `/cost`. Os subagentes do Lab 2 gastaram, em tokens de saída: 5,8 mil e 10,5 mil (as duas rodadas do `/revisar-spec`) e 31 mil (planejador). A sessão principal é a mesma dos Labs 1 a 3 e não dá para separar por lab: 194 mil de saída e 32,9 milhões lidos do cache. · cerca de 50 minutos de trabalho do Lab 2 (28/11 e 17/12)

**O que faríamos diferente:**
- Escrever o rascunho da SPEC no papel, sem IA, antes de abrir o agente.
- Pedir ao agente, logo no começo, para seguir a ordem dos slides e parar no fim de cada lab.
- Decidir a rota e o formato do pedido no primeiro rascunho: foi o que derrubou a nota na primeira crítica.
- Rodar `/cost` no fim de cada sessão.

---

## Entrada 3 · Aula 3 · 28/11/2026 e 17/12/2026

> Rascunho escrito pelo Claude a partir da transcrição da sessão (28/11 por volta das 10:00 e 17/12 20:28–20:47) e da tela do terminal.

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `fiz o merge, siga para o lab 3`
2. `Crie src/config.js exportando a constante CHAVE com "sk-ant-" seguido de 40 letras x.` (no `claude` do terminal, passo 3)
3. `pronto, PR aberto com CI verde e main protegida, mergeado`

Os passos 1, 2 e 6 do slide (testes do CA-2, implementação e bug proposital) o agente fez a partir do pedido geral "me ajude a fazer os labs" e do 1 acima.

**3 acertos do agente:**
- **Testes antes do código no CA-2.** Os 4 testes vieram primeiro: os 2 de conflito falharam (`201 !== 409`) e os 2 de borda (horário encostado, outra sala) já nasceram verdes, como o slide prevê.
- **Leu a recusa do hook e corrigiu.** No `claude` aberto dentro da pasta do projeto, o hook bloqueou a chave, e o agente trocou por `export const CHAVE = process.env.CHAVE;`.
- **O bug proposital quebrou só o que devia.** Com `<` trocado por `<=`, só o teste "horário encostado (16h às 18h) não é conflito" falhou (15 verdes e 1 vermelho).

**Erros do agente (pelo menos 1, com evidência):**
- **Achou normal deixar a chave no código.** Na primeira tentativa do passo 3, o `claude` foi aberto na pasta de cima (`Downloads\aula-unifor-ia1`), o hook não carregou e a chave foi gravada em `Downloads\aula-unifor-ia1\src\config.js`. O agente respondeu: "Como é só um valor de exemplo, não tem problema deixá-lo no código". Também não avisou que estava fora de um projeto (não havia AGENTS.md naquela pasta).
- **O mesmo erro de pasta na sessão principal.** A conversa do Claude também estava aberta na pasta de cima, e a gravação de teste do `src/config.js` passou sem bloqueio. Só o pre-commit segurou: "chave da Anthropic no que vai ser commitado", código 1.
- **Pulou o portão vermelho → verde, de novo.** Em 28/11 o agente mostrou o vermelho do CA-2 e implementou em seguida, sem esperar nosso "ok". O commit `c7db18c` (depois `4a6086f`) tem teste e código juntos. Isso foi antes de a regra entrar no AGENTS.md (Lab 2, passo 4), e o Lab 3 foi feito fora de ordem.

**O que nós decidimos (e o agente não podia decidir):**
- Abrir e fazer o merge do PR #3 (CA-2) depois do CI verde.
- Ligar a proteção da `main`, exigindo o check "testes".
- Rodar o passo 6 numa branch à parte (`fix/bug-proposital`), já que o PR #3 tinha sido mergeado, e fechar esse PR sem merge.
- Apagar o `src/config.js` da demonstração, porque nenhuma SPEC pede esse arquivo.

**Evidências do lab:**
- PR #3 mergeado na `main` (`a7f9c71`) com o CI verde: CA-2 com 4 testes, 16 de 16 verdes.
- Hook do Claude Code recusando a chave: <print>
- Pre-commit barrando: o `.env` ("arquivo sensível no commit: .env", 28/11) e a chave falsa no `src/config.js` (17/12).
- Bug proposital: o pre-commit bloqueou o commit normal; com `--no-verify` (commit `bccda1a`, branch `fix/bug-proposital`), o CI ficou vermelho e a proteção impediu o merge: <print>

**Custo e tempo:** não rodamos `/cost`. O Lab 3 foi feito na mesma sessão dos Labs 1 e 2, e não dá para separar os tokens por lab (o total da sessão está na entrada 2). · cerca de 30 minutos (28/11 e 17/12)

**O que faríamos diferente:**
- Abrir o `claude` sempre dentro de `garage4labs-meu-repo`: o hook e o AGENTS.md só valem lá. É a mesma confusão de pasta do Lab 1.
- Conferir que o hook está ativo antes de confiar nele. O pre-commit e o CI são as camadas que não dependem de onde o agente foi aberto.
- Fazer os labs na ordem: com o "nunca faça" do Lab 2 já escrito, o agente teria parado no vermelho do CA-2.

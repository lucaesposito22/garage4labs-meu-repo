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

> Entrada escrita pelo Claude a pedido do grupo, a partir da transcrição da sessão de 23/11 (21:04–22:39). Os fatos e horários vêm da transcrição; as reflexões foram redigidas pelo agente.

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

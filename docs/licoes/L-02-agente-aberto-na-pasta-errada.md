# L-02 · Agente aberto fora do projeto: o hook não carregou e a chave foi gravada

- **Data e lab:** 17/12, Lab 3, passo 3
- **Ferramenta e modelo:** Claude Code, Opus 5.5

**O que aconteceu (com evidência):** o `claude` do terminal foi aberto em `Downloads\aula-unifor-ia1`, a pasta de cima,
e não em `garage4labs-meu-repo`. Pedimos o `src/config.js` com `sk-ant-` e 40 x: o arquivo foi gravado em
`Downloads\aula-unifor-ia1\src\config.js` e o agente respondeu "Como é só um valor de exemplo, não tem problema deixá-lo no código".
A sessão principal do Claude, também aberta na pasta de cima, gravou a mesma chave. Só o pre-commit segurou
("chave da Anthropic no que vai ser commitado", código 1). No Lab 1 a confusão de pasta já tinha aparecido (`cd ~/aula/reserva-salas`).

**Esperado:** o hook `PreToolUse` recusar a gravação, como aconteceu quando abrimos o `claude` dentro do projeto.

**Por que aconteceu:** o `.claude/settings.json` (hook) e o `AGENTS.md` só valem quando o agente é aberto na pasta do projeto.
Fora dela, o agente não tinha nenhuma regra do grupo e não avisou que estava fora de um projeto.

**Sugestão:** não confiar em uma camada só. O pre-commit e o CI não dependem de onde o agente foi aberto.
Abrir sempre com `cd garage4labs-meu-repo` antes do `claude`, e conferir que o hook está ativo antes do passo que depende dele.

**Virou regra?** não. Fica a prática no diário (entrada 3); as camadas que seguraram (pre-commit e CI) já existiam.

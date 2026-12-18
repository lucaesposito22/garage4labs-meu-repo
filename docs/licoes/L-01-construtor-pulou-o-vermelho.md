# L-01 · O construtor implementou sem esperar o "ok" depois do teste vermelho

- **Data e lab:** 23/11 (Lab 1) e 28/11 (Lab 3)
- **Ferramenta e modelo:** Claude Code, Opus 5.5

**O que aconteceu (com evidência):** no Lab 1, depois de aprovarmos o plano às 21:18, o agente escreveu o teste do CA-3,
mostrou a falha (`201 !== 400`, 21:25), implementou o código e chamou o revisor, tudo até 21:26, sem parar.
No Lab 3 (28/11) repetiu: mostrou o vermelho do CA-2 (`201 !== 409`) e implementou na mesma resposta;
o commit `c7db18c` tem teste e código juntos.

**Esperado:** mostrar o teste vermelho, parar e esperar o "ok" do grupo antes de escrever o código (passo 4 do Lab 1).

**Por que aconteceu:** o plano que aprovamos juntava teste e código, e o AGENTS.md dizia só "mostre que ele falha", sem mandar parar.
O `construtor.md` também não manda parar.

**Sugestão:** escrever a parada como regra no AGENTS.md, no `fluxo.yaml` (portão humano na construção) e no `construtor.md`.

**Virou regra?** sim:
- `AGENTS.md`, "Nunca faça" (commit `27c6f25`, Lab 2);
- `docs/fluxo.yaml`, portão humano na construção (commit `f63973d`, Lab 4);
- `.claude/agents/construtor.md`, passo 2 (ver o commit desta lição).
No Lab 4, com a regra escrita, o agente parou nos 8 vermelhos da SPEC-002 e esperou o "ok" em cada um.

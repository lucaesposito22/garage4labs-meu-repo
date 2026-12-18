# L-03 · O catch genérico do app.js transforma qualquer erro em "JSON inválido"

- **Data e lab:** 17/12, Lab 4, passo 4 (revisor)
- **Ferramenta e modelo:** Claude Code, Opus 5.5 (subagente revisor, contexto separado)

**O que aconteceu (com evidência):** o revisor apontou que `POST /reservas/%E0/cancelar`, com corpo válido, faz o
`decodeURIComponent` em `src/app.js` lançar `URIError`. O `catch` genérico responde 400 "JSON inválido no corpo da requisição",
que não é o que aconteceu. Nenhum teste, nosso ou do plano, pegou o caso; o planejador já tinha avisado do risco do `catch` genérico.

**Esperado:** uma mensagem que diga o que aconteceu (id inválido) e o que fazer, como pede a skill `mensagem-de-erro`.

**Por que aconteceu:** o `catch` foi escrito para um erro só (JSON inválido) e passou a cobrir a rota nova sem ninguém revisar.
Validar o formato do id está em "Fora de escopo" na SPEC-002, então o caso ficou sem dono.

**Sugestão:** numa SPEC futura, tratar o `catch` do `app.js` por tipo de erro e devolver 404 para id malformado.
Até lá, o revisor continua procurando mensagens que enganam.

**Virou regra?** não. Fica registrada para a próxima SPEC; o revisor deu APROVADO porque o caso está fora de escopo.

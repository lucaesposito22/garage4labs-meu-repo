---
name: mensagem-de-erro
description: Como escrever mensagem de erro neste projeto (diz o que aconteceu e o que fazer, com o status HTTP certo). Use sempre que for criar ou alterar um retorno com `erro` em src/.
---
# Escrever mensagem de erro no padrão do grupo

## Regras
- **Diga o que aconteceu e o que fazer**, nessa ordem, separados por dois-pontos:
  `<o que aconteceu>: <o que a pessoa pode fazer>`.
- **Use o dado concreto do pedido**: o campo que falta, a sala, o horário em conflito. Nada de "erro de validação".
- **Se a SPEC define o texto, use o da SPEC**, sem reescrever.
- Português, uma frase curta, sem jargão técnico, sem stack trace e sem dado pessoal além do necessário.
- **Status HTTP certo:** 400 pedido inválido · 403 sem permissão · 404 não existe · 409 conflito com o estado atual.
- A mensagem mora na regra de negócio (`src/reservas.js`), no campo `erro` do resultado. `src/app.js` só repassa,
  exceto os erros da própria camada HTTP (JSON inválido, rota não encontrada).
- No teste, confira a mensagem por uma palavra-chave (`assert.match(r.erro, /passado/)`), não pelo texto inteiro,
  a não ser que a SPEC fixe o texto.
- Não reescreva mensagens que já existem fora da tarefa: isso é mudança fora do escopo.

## Modelo
```js
// Ruim: não diz o que fazer
return { status: 400, erro: 'Data inválida' };

// Bom: o que aconteceu + o que fazer, com o dado concreto
return { status: 400, erro: `Não é possível reservar no passado: agora são ${hora(agora)}, escolha um início a partir desse horário` };

// Bom: conflito cita o que já existe
return { status: 409, erro: `Conflito de horário: ${conflito.sala} já está reservada de ${conflito.inicio} a ${conflito.fim}; escolha outro horário ou outra sala` };
```

## Antes de entregar
1. Leia a mensagem em voz alta: quem recebe sabe o que fazer em seguida?
2. Confira o status HTTP contra a lista acima.
3. Rode `npm test` e confirme que o teste da mensagem cita o critério (`CA-n: …`).

# SPEC-002 · Cancelar reserva

- **Situação:** aprovada pelo grupo em 17/12/2026 (Lab 4)
- **Dono:** coordenação do curso

## Problema
Quando um professor desiste de uma aula, a sala continua reservada no sistema. Outro professor
que precisa dela recebe 409 (conflito, CA-2 da SPEC-001) e volta a pedir por e-mail à secretaria,
que é justamente o processo que o sistema veio substituir.

## Quem usa
Professores que fizeram a reserva (cerca de 80). A secretaria consulta a agenda, mas não cancela nesta entrega.

## Contrato
- Rota: `POST /reservas/:id/cancelar` com o corpo `{"responsavel": "prof.ana"}`.
- Toda reserva passa a ter o campo `situacao`: nasce `"ativa"` e vira `"cancelada"` quando é cancelada
  (acrescenta um campo à resposta do CA-1 da SPEC-001, ver CA-11).
- "Continua ativa" ou "continua cancelada" se confere em `GET /reservas`.
- Erros devolvem o corpo `{"erro": "<o que aconteceu>"}`.
- Quem cancela é comparado com quem reservou **ignorando maiúsculas e espaços nas pontas**.
- Quando há mais de um erro, vale o primeiro desta ordem:
  **400 pedido inválido → 404 → 403 → 409 → 400 já começou**.

## Critérios de aceite
Dados dos exemplos: a reserva 1 é do lab-1, em 01/12/2026 das 14h às 16h (-03:00), de prof.ana,
criada com `agora` = 01/12/2026 08:00. Salvo quando o critério diz outro, `agora` = 08:00.
Para os casos com `agora` depois das 14h, o teste cria a reserva às 08:00 e depois avança o relógio injetado.

- **CA-1** · Dado a reserva 1 ativa, quando envio `POST /reservas/1/cancelar` com `{"responsavel":"prof.ana"}`,
  então recebo 200 com a reserva no corpo e `situacao: "cancelada"`.
- **CA-2** · Dado a reserva 1 cancelada, quando consulto `GET /reservas`, então ela continua na lista
  com `situacao: "cancelada"`.
- **CA-3** · Reserva cancelada não gera conflito:
  - **a)** Dado a reserva 1 cancelada, quando prof.bruno pede o lab-1 das 14h às 16h, então recebe 201,
    e `GET /reservas` mostra as duas reservas: a 1 cancelada e a nova ativa.
  - **b)** Dado a reserva 1 cancelada, quando prof.bruno pede o lab-1 das 15h às 17h, então recebe 201.
  - **c)** Dado a reserva 1 cancelada e uma reserva ativa de prof.bruno no lab-1 das 14h às 16h, quando
    prof.carla pede o lab-1 das 15h às 17h, então recebe 409, e o `erro` cita prof.bruno e não prof.ana.
- **CA-4** · Dado a reserva 1 ativa, quando envio o cancelamento com `{"responsavel":"prof.bruno"}`,
  então recebo 403 com `erro`, e a reserva 1 continua `"ativa"`.
- **CA-5** · Dado a reserva 1 ativa, quando envio o cancelamento com `{"responsavel":" Prof.Ana "}`,
  então recebo 200 e a reserva 1 fica `"cancelada"`.
- **CA-6** · Dado a reserva 1 cancelada, quando prof.ana pede o cancelamento de novo, então recebo 409
  com um `erro` que contém a palavra `cancelada`, e a reserva 1 continua `"cancelada"`.
- **CA-7** · Reserva que já começou (`inicio <= agora`) não pode ser cancelada. Quando prof.ana pede o
  cancelamento da reserva 1, recebe 400 com `erro`, e a reserva 1 continua `"ativa"`, nos três casos:
  - **a)** `agora` = 14:00 (começa exatamente agora: borda);
  - **b)** `agora` = 15:00 (em andamento);
  - **c)** `agora` = 16:30 (já terminou).
- **CA-8** · Dado que só existe a reserva 1, quando envio o cancelamento para o id `99`, `abc` ou `0`,
  então recebo 404 com `erro`.
- **CA-9** · Pedido inválido devolve 400 com `erro`, antes de qualquer outra verificação, quando o corpo
  não tem `responsavel`, quando ele é vazio (`""` ou só espaços), quando não é texto (ex.: `123`) ou
  quando o corpo não é JSON válido. Vale também para o id `99`.
- **CA-10** · Ordem dos erros:
  - **a)** Dado a reserva 1 cancelada, quando prof.bruno cancela, então recebe 403 (e não 409).
  - **b)** Dado a reserva 1 cancelada e `agora` = 15:00, quando prof.ana cancela, então recebe 409 (e não 400).
  - **c)** Dado a reserva 1 ativa e `agora` = 15:00, quando prof.bruno cancela, então recebe 403 (e não 400).
  - **d)** Quando prof.bruno cancela o id `99`, então recebe 404 (e não 403).
- **CA-11** · Dado o lab-1 livre, quando faço `POST /reservas` (CA-1 da SPEC-001), então recebo 201
  e o corpo traz `situacao: "ativa"`.

## Fora de escopo
- Secretaria cancelar reserva de outra pessoa (fica para depois: desafio do Lab 4).
- Login e autenticação: o `responsavel` é só informado no pedido.
- Desfazer um cancelamento.
- Editar ou remarcar uma reserva.
- Notificação por e-mail a quem reservou.
- Apagar a reserva de verdade, ou limpar o histórico de canceladas.
- Filtrar `GET /reservas` por situação, e a rota `GET /reservas/:id`.
- Guardar data, autor ou motivo do cancelamento.
- Prazo mínimo de antecedência para cancelar.
- Cancelar várias reservas de uma vez.
- Resposta 405 para método errado na rota de cancelamento.
- Validar o formato do id além do que o CA-8 pede.

## Riscos e perguntas
- **Decidido pelo grupo:** só quem reservou cancela · a reserva fica no histórico como cancelada ·
  o horário volta a ficar livre · reserva que já começou (`inicio <= agora`) não pode ser cancelada ·
  rota `POST /reservas/:id/cancelar` · cancelar de novo devolve 409 ·
  ordem dos erros 400 pedido inválido → 404 → 403 → 409 → 400 já começou ·
  a comparação de nomes ignora maiúsculas e espaços · id inválido devolve 404.
- A SPEC-001 aceita reservar quando `inicio == agora`, mas essa reserva não pode ser cancelada.
  Decidido assim de propósito: no instante em que a aula começa, a sala já está em uso.
- O campo `situacao` muda a resposta da SPEC-001. Os testes atuais do CA-1 não conferem a ausência
  do campo, então nenhum teste existente precisa mudar. O CA-11 cobre o campo novo.
- Sem login, qualquer pessoa pode digitar o nome de outra no `responsavel`. Aceito nesta entrega,
  porque o login está fora de escopo desde a SPEC-001.

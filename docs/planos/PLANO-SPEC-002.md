# Plano · SPEC-002 · Cancelar reserva

- **Situação:** proposto pelo subagente `planejador` (Lab 2, passo 6) · aprovado pelo grupo em 17/12/2026 (Lab 4, passo 2), com o 403 sem citar o dono
- **SPEC:** `docs/specs/SPEC-002-cancelar-reserva.md`

## Perguntas

**Condições para começar a codar:**
- **P0a.** Marcar a SPEC-002 como `aprovada` (hoje está `em revisão`). AGENTS.md: nenhum código sem SPEC.
- **P0b.** Fazer o merge de `feat/ca-2-conflito` na `main` antes. As duas mexem em `criarReserva`, e o CA-3 depende do 409.

**Perguntas abertas, com proposta (o grupo confirma ou troca):**
1. **Nomes repetidos.** `test/reservas.test.js` já tem CA-1 e CA-3 da SPEC-001. Proposta: agrupar os testes novos em
   `describe('SPEC-002 · cancelar reserva', …)`, com nomes `CA-n: …`.
2. **Onde provar "continua ativa/cancelada".** Unidade: status e o array de entrada sem mudança.
   HTTP: `GET /reservas` no CA-2, CA-3a, CA-4, CA-6 e CA-7.
3. **Texto dos erros** (skill `mensagem-de-erro`; a SPEC só fixa a palavra `cancelada` no 409):
   - 400 pedido inválido: `Falta o responsavel: envie {"responsavel": "seu.nome"} no corpo`
   - 404: `Reserva não encontrada: <id>; confira o id em GET /reservas`
   - 403: `Só quem fez a reserva pode cancelá-la: confira o nome em responsavel` (não cita o dono, para expor o mínimo de dado pessoal)
   - 409: `A reserva <id> já está cancelada: não há nada a cancelar`
   - 400 já começou: `A reserva <id> já começou (<inicio>) e não pode ser cancelada: só dá para cancelar antes do início`
4. **Comparação de nomes.** Só `trim()` e `toLowerCase()` nos dois lados. Acentos e espaços no meio não são tratados.
5. **Id.** Comparar como texto: `String(r.id) === id`. `abc`, `0`, `99`, `01` e `1.0` dão 404. Não usar `parseInt`.
6. **Mensagem do 409 de conflito (CA-2 da SPEC-001).** Não diz "o que fazer", mas fica como está (fora da tarefa).
   O CA-3c só precisa que ela cite o `responsavel`, e ela já cita.

## Plano por critério

**`src/reservas.js`**
- `criarReserva` grava `situacao: 'ativa'`, e a busca de conflito ignora reservas com `situacao === 'cancelada'`.
- Nova função pura `cancelarReserva(reservas, id, pedido, agora = new Date())`, que devolve `{ status, reserva | erro }`
  sem alterar o array (devolve `{ ...r, situacao: 'cancelada' }`).
- Ordem das verificações: 400 pedido inválido → 404 → 403 → 409 → 400 já começou (`new Date(r.inicio) <= agora`).
- Função auxiliar `normalizar(nome)`.

**`src/app.js`**
- Rota `POST` com o padrão `^/reservas/([^/]+)/cancelar$` (aceita qualquer segmento, para `abc` chegar à regra).
- Chama `lerJson` e `cancelarReserva(reservas, id, pedido, agora())`. No 200, troca o item no array pelo `id`.

**`src/salas.js`:** não muda.

**Testes.** R = `test/reservas.test.js`, A = `test/app.test.js`.

| CA | Teste | Arquivo |
|---|---|---|
| CA-1 | dono cancela reserva ativa e recebe 200 com situacao "cancelada" | R e A |
| CA-2 | reserva cancelada continua em GET /reservas com situacao "cancelada" | A |
| CA-3a | mesmo horário de reserva cancelada é aceito (201) e GET mostra as duas | R e A |
| CA-3b | horário sobreposto a reserva cancelada é aceito (201) | R |
| CA-3c | conflito cita a reserva ativa (prof.bruno), não a cancelada (prof.ana) | R |
| CA-4 | outra pessoa não cancela (403) e a reserva continua ativa | R e A |
| CA-5 | nome com maiúsculas e espaços nas pontas cancela (200) | R |
| CA-6 | cancelar de novo devolve 409 citando "cancelada" | R e A |
| CA-7a/b/c | começa exatamente agora (14:00), em andamento (15:00), já terminou (16:30): 400 | R; um também em A |
| CA-8 | id 99, abc ou 0 devolve 404 | R e A |
| CA-9 | corpo sem responsavel, vazio, só espaços ou 123 devolve 400 (também no id 99) | R |
| CA-9 | corpo que não é JSON devolve 400, também no id 99 | A |
| CA-10a/b/c/d | combinações da ordem dos erros | R |
| CA-11 | POST /reservas devolve situacao "ativa" | A e R |

Nos testes HTTP novos, cada teste sobe o próprio servidor com relógio mutável (`let agora = …; criarApp({ agora: () => agora })`),
porque o servidor compartilhado de `app.test.js` já cria uma reserva e os ids dependeriam da ordem. Os testes antigos não mudam.

## Fora de escopo
Tudo o que a SPEC lista: secretaria cancelar (Lab 4), login, desfazer, editar ou remarcar, e-mail, apagar ou limpar histórico,
filtro por situação, `GET /reservas/:id`, guardar data/autor/motivo, prazo mínimo, cancelar em lote, 405, validar id além do CA-8.

**Riscos**
- Rota com `\d+` faria `abc` cair em "Rota não encontrada" e o corpo inválido não daria 400 primeiro: usar `[^/]+`.
- O `catch` genérico do `app.js` transforma qualquer exceção em "JSON inválido" e pode esconder bug. Os testes de unidade pegam antes.
- Filtro de conflito com `!== 'cancelada'`, não `=== 'ativa'`, para não quebrar testes do CA-2 que montam reserva sem o campo.
- Se `cancelarReserva` alterar o array em vez de devolver cópia, os testes de "continua ativa" ficam frágeis.
- `id = reservas.length + 1` só continua único porque nada é apagado.
- O CA-5 pode nascer verde: escrever junto com o CA-4, que nasce vermelho.
- Importar `cancelarReserva` antes de ela existir quebra o arquivo de teste inteiro no passo 2: é o vermelho esperado.
- Sem login, qualquer um digita outro nome em `responsavel`; a SPEC aceita nesta entrega.

## Ordem dos passos
Em cada passo: teste → **vermelho** → **esperar o "ok" do grupo** → código mínimo → `npm test` inteiro → commit.
Antes do passo 1: P0a, P0b e a branch `feat/spec-002-cancelar` a partir da `main`.

1. **CA-11.** `criarReserva` grava `situacao: "ativa"`.
2. **CA-1 (unidade).** `cancelarReserva`, só o caminho feliz.
3. **Rota HTTP.** `POST /reservas/:id/cancelar`, com CA-1 e CA-2 via HTTP e CA-9 para JSON inválido no id 99.
4. **CA-9, CA-8 e CA-10d.** Validação do corpo e o 404.
5. **CA-4, CA-5, CA-10a e CA-10c.** Só o dono cancela, com `normalizar`.
6. **CA-6 e CA-10b.** Cancelar de novo dá 409.
7. **CA-7 a, b e c.** Reserva que já começou dá 400, verificado por último.
8. **CA-3 a, b e c.** O conflito ignora reservas canceladas.

Depois: chamar o `revisor` e abrir o PR.

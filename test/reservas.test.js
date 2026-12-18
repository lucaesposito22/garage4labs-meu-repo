// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva, cancelarReserva } from '../src/reservas.js';

const AGORA = new Date('2026-12-01T08:00:00-03:00');
const pedido = (extra = {}) => ({
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
  ...extra,
});

test('CA-1: sala livre é reservada', () => {
  const r = criarReserva([], pedido(), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.responsavel, 'prof.ana');
});

test('campo obrigatório ausente devolve 400 dizendo qual falta', () => {
  const r = criarReserva([], pedido({ responsavel: '' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /responsavel/);
});

test('sala inexistente devolve 404', () => {
  const r = criarReserva([], pedido({ sala: 'sala-que-nao-existe' }), AGORA);
  assert.equal(r.status, 404);
});

test('fim antes do início devolve 400', () => {
  const r = criarReserva([], pedido({ fim: '2026-12-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

test('CA-3: reserva que começa no passado devolve 400', () => {
  // Dado: agora são 08:00. Quando: peço das 07:00 às 09:00 (fim no futuro, só o início está no passado)
  const r = criarReserva([], pedido({
    inicio: '2026-12-01T07:00:00-03:00',
    fim: '2026-12-01T09:00:00-03:00',
  }), AGORA);
  // Então
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/);
});

test('CA-3: reserva que começa exatamente agora é aceita (borda: só é passado se inicio < agora)', () => {
  const r = criarReserva([], pedido({
    inicio: '2026-12-01T08:00:00-03:00',
    fim: '2026-12-01T10:00:00-03:00',
  }), AGORA);
  assert.equal(r.status, 201);
});

// CA-2: já existe uma reserva no lab-1 das 14h às 16h.
const existente14a16 = () => [criarReserva([], pedido(), AGORA).reserva];

test('CA-2: horário sobreposto na mesma sala devolve 409 com a mensagem do conflito', () => {
  // Dado: lab-1 reservado das 14h às 16h. Quando: outra pessoa pede o lab-1 das 15h às 17h
  const r = criarReserva(existente14a16(), pedido({
    inicio: '2026-12-01T15:00:00-03:00',
    fim: '2026-12-01T17:00:00-03:00',
    responsavel: 'prof.bruno',
  }), AGORA);
  // Então
  assert.equal(r.status, 409);
  assert.match(r.erro, /conflito/i);
});

test('CA-2: reserva por dentro de outra (15h às 15h30) devolve 409', () => {
  const r = criarReserva(existente14a16(), pedido({
    inicio: '2026-12-01T15:00:00-03:00',
    fim: '2026-12-01T15:30:00-03:00',
    responsavel: 'prof.bruno',
  }), AGORA);
  assert.equal(r.status, 409);
});

test('CA-2: horário encostado (16h às 18h) não é conflito', () => {
  const r = criarReserva(existente14a16(), pedido({
    inicio: '2026-12-01T16:00:00-03:00',
    fim: '2026-12-01T18:00:00-03:00',
    responsavel: 'prof.bruno',
  }), AGORA);
  assert.equal(r.status, 201);
});

test('CA-2: outra sala no mesmo horário não é conflito', () => {
  const r = criarReserva(existente14a16(), pedido({ sala: 'lab-2', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 201);
});

describe('SPEC-002 · cancelar reserva', () => {
  test('CA-11: reserva criada nasce com situacao "ativa"', () => {
    // Dado: lab-1 livre. Quando: reservo das 14h às 16h
    const r = criarReserva([], pedido(), AGORA);
    // Então
    assert.equal(r.status, 201);
    assert.equal(r.reserva.situacao, 'ativa');
  });

  // Reserva 1: lab-1, 01/12 das 14h às 16h, de prof.ana, criada às 08:00.
  const comReserva1 = () => [criarReserva([], pedido(), AGORA).reserva];

  test('CA-1: dono cancela reserva ativa e recebe 200 com situacao "cancelada"', () => {
    // Dado: a reserva 1 ativa
    const reservas = comReserva1();
    // Quando: prof.ana cancela
    const r = cancelarReserva(reservas, '1', { responsavel: 'prof.ana' }, AGORA);
    // Então
    assert.equal(r.status, 200);
    assert.equal(r.reserva.id, 1);
    assert.equal(r.reserva.situacao, 'cancelada');
    assert.equal(reservas[0].situacao, 'ativa', 'a função é pura: não altera o array recebido');
  });

  test('CA-9: corpo sem responsavel, vazio, só espaços ou 123 devolve 400 (também no id 99)', () => {
    const invalidos = [{}, { responsavel: '' }, { responsavel: '   ' }, { responsavel: 123 }, undefined];
    for (const corpo of invalidos) {
      for (const id of ['1', '99']) {
        const r = cancelarReserva(comReserva1(), id, corpo, AGORA);
        assert.equal(r.status, 400, `corpo ${JSON.stringify(corpo)} no id ${id}`);
        assert.match(r.erro, /responsavel/);
      }
    }
  });

  test('CA-9: pedido inválido vem antes do 409 (já cancelada) e do 400 (já começou)', () => {
    const cancelada = [cancelarReserva(comReserva1(), '1', { responsavel: 'prof.ana' }, AGORA).reserva];
    const r1 = cancelarReserva(cancelada, '1', { responsavel: '' }, AGORA);
    assert.equal(r1.status, 400);
    assert.match(r1.erro, /responsavel/);
    const r2 = cancelarReserva(comReserva1(), '1', {}, new Date('2026-12-01T15:00:00-03:00'));
    assert.equal(r2.status, 400);
    assert.match(r2.erro, /responsavel/, 'é o 400 de pedido inválido, não o de "já começou"');
  });

  test('CA-8: id 99, abc ou 0 devolve 404', () => {
    for (const id of ['99', 'abc', '0']) {
      const r = cancelarReserva(comReserva1(), id, { responsavel: 'prof.ana' }, AGORA);
      assert.equal(r.status, 404, `id ${id}`);
      assert.match(r.erro, /não encontrada/);
    }
  });

  // Reserva 1 já cancelada por prof.ana.
  const comReserva1Cancelada = () => [cancelarReserva(comReserva1(), '1', { responsavel: 'prof.ana' }, AGORA).reserva];
  const AS_15H = new Date('2026-12-01T15:00:00-03:00');

  test('CA-4: outra pessoa não cancela (403) e a reserva continua ativa', () => {
    const reservas = comReserva1();
    const r = cancelarReserva(reservas, '1', { responsavel: 'prof.bruno' }, AGORA);
    assert.equal(r.status, 403);
    assert.match(r.erro, /Só quem fez a reserva/);
    assert.doesNotMatch(r.erro, /prof\.ana/, 'a mensagem não cita o dono (decisão do grupo)');
    assert.equal(reservas[0].situacao, 'ativa');
  });

  test('CA-5: nome com maiúsculas e espaços nas pontas cancela (200)', () => {
    const r = cancelarReserva(comReserva1(), '1', { responsavel: ' Prof.Ana ' }, AGORA);
    assert.equal(r.status, 200);
    assert.equal(r.reserva.situacao, 'cancelada');
  });

  test('CA-10a: reserva cancelada + outra pessoa → 403 (e não 409)', () => {
    const r = cancelarReserva(comReserva1Cancelada(), '1', { responsavel: 'prof.bruno' }, AGORA);
    assert.equal(r.status, 403);
  });

  test('CA-10c: reserva ativa, agora 15:00, outra pessoa → 403 (e não 400)', () => {
    const r = cancelarReserva(comReserva1(), '1', { responsavel: 'prof.bruno' }, AS_15H);
    assert.equal(r.status, 403);
  });

  test('CA-10d: outra pessoa cancelando o id 99 recebe 404 (e não 403)', () => {
    const r = cancelarReserva(comReserva1(), '99', { responsavel: 'prof.bruno' }, AGORA);
    assert.equal(r.status, 404);
  });

  test('CA-6: cancelar de novo devolve 409 citando "cancelada" e ela continua cancelada', () => {
    const reservas = comReserva1Cancelada();
    const r = cancelarReserva(reservas, '1', { responsavel: 'prof.ana' }, AGORA);
    assert.equal(r.status, 409);
    assert.match(r.erro, /cancelada/);
    assert.equal(reservas[0].situacao, 'cancelada');
  });

  for (const [caso, hora] of [
    ['CA-7a: começa exatamente agora (14:00, borda)', '2026-12-01T14:00:00-03:00'],
    ['CA-7b: em andamento (15:00)', '2026-12-01T15:00:00-03:00'],
    ['CA-7c: já terminou (16:30)', '2026-12-01T16:30:00-03:00'],
  ]) {
    test(`${caso}: o dono não cancela (400) e a reserva continua ativa`, () => {
      // Dado: a reserva 1 criada às 08:00. Quando: o relógio avança e prof.ana cancela
      const reservas = comReserva1();
      const r = cancelarReserva(reservas, '1', { responsavel: 'prof.ana' }, new Date(hora));
      // Então
      assert.equal(r.status, 400);
      assert.match(r.erro, /já começou/);
      assert.equal(reservas[0].situacao, 'ativa');
    });
  }

  test('CA-7: um minuto antes do início ainda cancela (200)', () => {
    const r = cancelarReserva(comReserva1(), '1', { responsavel: 'prof.ana' }, new Date('2026-12-01T13:59:00-03:00'));
    assert.equal(r.status, 200);
  });

  test('CA-3a: mesmo horário de reserva cancelada é aceito (201)', () => {
    const r = criarReserva(comReserva1Cancelada(), pedido({ responsavel: 'prof.bruno' }), AGORA);
    assert.equal(r.status, 201);
    assert.equal(r.reserva.situacao, 'ativa');
  });

  test('CA-3b: horário sobreposto a reserva cancelada (15h às 17h) é aceito (201)', () => {
    const r = criarReserva(comReserva1Cancelada(), pedido({
      inicio: '2026-12-01T15:00:00-03:00',
      fim: '2026-12-01T17:00:00-03:00',
      responsavel: 'prof.bruno',
    }), AGORA);
    assert.equal(r.status, 201);
  });

  test('CA-3c: conflito cita a reserva ativa (prof.bruno), não a cancelada (prof.ana)', () => {
    // Dado: a reserva 1 cancelada (prof.ana) e a reserva 2 ativa de prof.bruno, ambas no lab-1 das 14h às 16h
    const [cancelada] = comReserva1Cancelada();
    const reservas = [cancelada, { ...cancelada, id: 2, responsavel: 'prof.bruno', situacao: 'ativa' }];
    // Quando: prof.carla pede o lab-1 das 15h às 17h
    const r = criarReserva(reservas, pedido({
      inicio: '2026-12-01T15:00:00-03:00',
      fim: '2026-12-01T17:00:00-03:00',
      responsavel: 'prof.carla',
    }), AGORA);
    // Então
    assert.equal(r.status, 409);
    assert.match(r.erro, /prof\.bruno/);
    assert.doesNotMatch(r.erro, /prof\.ana/);
  });

  test('CA-10b: reserva cancelada, agora 15:00, o dono → 409 (e não 400)', () => {
    const r = cancelarReserva(comReserva1Cancelada(), '1', { responsavel: 'prof.ana' }, AS_15H);
    assert.equal(r.status, 409);
  });
});

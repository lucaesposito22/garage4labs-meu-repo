// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});

// SPEC-002: cada teste sobe o próprio servidor, com relógio que o teste pode avançar,
// para os ids não dependerem da ordem dos testes.
async function servidorProprio(agoraInicial = '2026-12-01T08:00:00-03:00') {
  let agora = new Date(agoraInicial);
  const srv = createServer(criarApp({ agora: () => agora }));
  await new Promise((ok) => srv.listen(0, ok));
  const url = `http://localhost:${srv.address().port}`;
  const enviar = (caminho, corpo) => fetch(`${url}${caminho}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
  return {
    enviar,
    listar: async () => (await fetch(`${url}/reservas`)).json(),
    avancarPara: (iso) => { agora = new Date(iso); },
    fechar: () => new Promise((ok) => srv.close(ok)),
  };
}

const RESERVA_1 = { sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' };

test('SPEC-002 CA-11: POST /reservas devolve situacao "ativa"', async () => {
  const s = await servidorProprio();
  try {
    const resp = await s.enviar('/reservas', RESERVA_1);
    assert.equal(resp.status, 201);
    assert.equal((await resp.json()).situacao, 'ativa');
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-1: POST /reservas/1/cancelar pelo dono devolve 200 com situacao "cancelada"', async () => {
  const s = await servidorProprio();
  try {
    await s.enviar('/reservas', RESERVA_1);
    const resp = await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.ana' });
    assert.equal(resp.status, 200);
    const corpo = await resp.json();
    assert.equal(corpo.id, 1);
    assert.equal(corpo.sala, 'lab-1');
    assert.equal(corpo.responsavel, 'prof.ana');
    assert.equal(corpo.situacao, 'cancelada');
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-2: reserva cancelada continua em GET /reservas com situacao "cancelada"', async () => {
  const s = await servidorProprio();
  try {
    await s.enviar('/reservas', RESERVA_1);
    await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.ana' });
    const lista = await s.listar();
    assert.equal(lista.length, 1);
    assert.equal(lista[0].situacao, 'cancelada');
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-4: outra pessoa recebe 403 e GET /reservas mostra a reserva ainda ativa', async () => {
  const s = await servidorProprio();
  try {
    await s.enviar('/reservas', RESERVA_1);
    const resp = await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.bruno' });
    assert.equal(resp.status, 403);
    assert.ok((await resp.json()).erro);
    assert.equal((await s.listar())[0].situacao, 'ativa');
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-6: cancelar de novo devolve 409 e GET /reservas mostra a reserva ainda cancelada', async () => {
  const s = await servidorProprio();
  try {
    await s.enviar('/reservas', RESERVA_1);
    await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.ana' });
    const resp = await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.ana' });
    assert.equal(resp.status, 409);
    assert.match((await resp.json()).erro, /cancelada/);
    assert.equal((await s.listar())[0].situacao, 'cancelada');
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-7b: às 15:00 a reserva em andamento não é cancelada (400) e continua ativa', async () => {
  const s = await servidorProprio();
  try {
    await s.enviar('/reservas', RESERVA_1);
    s.avancarPara('2026-12-01T15:00:00-03:00');
    const resp = await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.ana' });
    assert.equal(resp.status, 400);
    assert.match((await resp.json()).erro, /já começou/);
    assert.equal((await s.listar())[0].situacao, 'ativa');
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-3a: depois de cancelar, outra pessoa reserva o mesmo horário e GET mostra as duas', async () => {
  const s = await servidorProprio();
  try {
    await s.enviar('/reservas', RESERVA_1);
    await s.enviar('/reservas/1/cancelar', { responsavel: 'prof.ana' });
    const resp = await s.enviar('/reservas', { ...RESERVA_1, responsavel: 'prof.bruno' });
    assert.equal(resp.status, 201);
    const lista = await s.listar();
    assert.deepEqual(lista.map((r) => [r.id, r.responsavel, r.situacao]), [
      [1, 'prof.ana', 'cancelada'],
      [2, 'prof.bruno', 'ativa'],
    ]);
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-8: POST /reservas/abc/cancelar chega à regra e devolve 404 de reserva', async () => {
  const s = await servidorProprio();
  try {
    const resp = await s.enviar('/reservas/abc/cancelar', { responsavel: 'prof.ana' });
    assert.equal(resp.status, 404);
    assert.match((await resp.json()).erro, /Reserva não encontrada/);
  } finally {
    await s.fechar();
  }
});

test('SPEC-002 CA-9: corpo que não é JSON devolve 400, também no id 99', async () => {
  const s = await servidorProprio();
  try {
    const resp = await s.enviar('/reservas/99/cancelar', '{isso não é json');
    assert.equal(resp.status, 400);
    assert.ok((await resp.json()).erro);
  } finally {
    await s.fechar();
  }
});

// Regras de reserva de salas (SPEC-001).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function criarReserva(reservas, pedido, agora = new Date()) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };

  // CA-3 (SPEC-001): só é passado se inicio < agora (começar exatamente agora é permitido).
  if (inicio < agora) return { status: 400, erro: 'Não é possível reservar no passado' };

  // CA-2 (SPEC-001): conflito de horário na mesma sala é recusado com 409.
  // CA-3 (SPEC-002): reserva cancelada não gera conflito.
  const conflito = reservas.find((r) => r.sala === pedido.sala && r.situacao !== 'cancelada' && sobrepoe(r, inicio, fim));
  if (conflito) {
    return {
      status: 409,
      erro: `Conflito de horário: ${conflito.sala} já está reservada de ${conflito.inicio} a ${conflito.fim} (${conflito.responsavel})`,
    };
  }

  const reserva = {
    id: reservas.length + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
    situacao: 'ativa', // CA-11 (SPEC-002)
  };
  return { status: 201, reserva };
}

/**
 * Tenta cancelar uma reserva (SPEC-002). Não altera o array: devolve a reserva atualizada.
 * @param {Array} reservas  reservas que já existem
 * @param {string} id       id da reserva, como veio na URL
 * @param {object} pedido   { responsavel }
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function cancelarReserva(reservas, id, pedido, agora = new Date()) {
  // Ordem dos erros (SPEC-002): 400 pedido inválido → 404 → 403 → 409 → 400 já começou.
  // CA-9: pedido inválido vem antes de tudo.
  const quem = pedido?.responsavel;
  if (typeof quem !== 'string' || !quem.trim()) {
    return { status: 400, erro: 'Falta o responsavel: envie {"responsavel": "seu.nome"} no corpo' };
  }

  // CA-8: o id é comparado como texto, então abc, 0 e 99 não acham nada.
  const reserva = reservas.find((r) => String(r.id) === id);
  if (!reserva) return { status: 404, erro: `Reserva não encontrada: ${id}; confira o id em GET /reservas` };

  // CA-4 e CA-5: só quem reservou cancela; o nome ignora maiúsculas e espaços nas pontas.
  // A mensagem não cita o dono, para expor o mínimo de dado pessoal (decisão do grupo).
  if (normalizar(quem) !== normalizar(reserva.responsavel)) {
    return { status: 403, erro: 'Só quem fez a reserva pode cancelá-la: confira o nome em responsavel' };
  }

  // CA-6: cancelar de novo é conflito com o estado atual.
  if (reserva.situacao === 'cancelada') {
    return { status: 409, erro: `A reserva ${reserva.id} já está cancelada: não há nada a cancelar` };
  }

  // CA-7: reserva que já começou (inicio <= agora) não é cancelada; começar exatamente agora já conta.
  if (new Date(reserva.inicio) <= agora) {
    return {
      status: 400,
      erro: `A reserva ${reserva.id} já começou (${reserva.inicio}) e não pode ser cancelada: só dá para cancelar antes do início`,
    };
  }

  // CA-1 (SPEC-002): quem reservou cancela e a reserva fica no histórico como cancelada.
  return { status: 200, reserva: { ...reserva, situacao: 'cancelada' } };
}

const normalizar = (nome) => String(nome).trim().toLowerCase();

// Dois intervalos [inicio, fim) se sobrepõem se um começa antes de o outro terminar.
// Horário encostado (um termina às 16h e o outro começa às 16h) não é sobreposição.
function sobrepoe(reserva, inicio, fim) {
  return inicio < new Date(reserva.fim) && new Date(reserva.inicio) < fim;
}

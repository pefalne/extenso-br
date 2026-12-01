'use strict';

// Números por extenso em português do Brasil, sem dependências.
// Inteiros até 999 quatrilhões (18 dígitos) e valores em reais com centavos.

const UNIDADES_M = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CENTENAS_M = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos',
  'setecentos', 'oitocentos', 'novecentos'];
// [singular, plural] de cada classe, a partir do milhão (índice 2 = 10^6).
const CLASSES = [null, null, ['milhão', 'milhões'], ['bilhão', 'bilhões'], ['trilhão', 'trilhões'], ['quatrilhão', 'quatrilhões']];
const MAX_DIGITOS = 18;

function feminino(palavra) {
  if (palavra === 'um') return 'uma';
  if (palavra === 'dois') return 'duas';
  if (palavra.endsWith('entos')) return palavra.slice(0, -5) + 'entas';
  return palavra;
}

// 1 a 999
function grupo(n, fem) {
  if (n === 100) return 'cem';
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const partes = [];
  if (c) partes.push(fem ? feminino(CENTENAS_M[c]) : CENTENAS_M[c]);
  if (resto) {
    if (resto < 20) {
      partes.push(fem ? feminino(UNIDADES_M[resto]) : UNIDADES_M[resto]);
    } else {
      const d = Math.floor(resto / 10);
      const u = resto % 10;
      partes.push(u ? `${DEZENAS[d]} e ${fem ? feminino(UNIDADES_M[u]) : UNIDADES_M[u]}` : DEZENAS[d]);
    }
  }
  return partes.join(' e ');
}

// Recebe um BigInt >= 0.
function inteiroPorExtenso(n, fem) {
  if (n === 0n) return 'zero';
  const grupos = [];
  for (let x = n; x > 0n; x /= 1000n) grupos.push(Number(x % 1000n));

  const pedacos = []; // { texto, valor }
  for (let i = grupos.length - 1; i >= 0; i--) {
    const g = grupos[i];
    if (!g) continue;
    let texto;
    if (i === 0) texto = grupo(g, fem);
    else if (i === 1) texto = g === 1 ? 'mil' : `${grupo(g, fem)} mil`; // "mil", nunca "um mil"
    else texto = `${grupo(g, false)} ${CLASSES[i][g === 1 ? 0 : 1]}`; // milhão é masculino
    pedacos.push({ texto, valor: g });
  }

  // "e" antes do último pedaço quando ele é menor que 100 ou centena exata
  // (mil e um, mil e cem, mil duzentos e cinquenta, um milhão e quinhentos mil).
  let saida = pedacos[0].texto;
  for (let k = 1; k < pedacos.length; k++) {
    const ultimo = k === pedacos.length - 1;
    const p = pedacos[k];
    const comE = ultimo && (p.valor < 100 || p.valor % 100 === 0);
    saida += (comE ? ' e ' : ' ') + p.texto;
  }
  return saida;
}

function paraBigInt(valor) {
  if (typeof valor === 'bigint') return valor;
  if (typeof valor === 'number') {
    if (!Number.isSafeInteger(valor)) {
      throw new RangeError('Use um inteiro seguro (Number.isSafeInteger) ou passe o valor como texto ou BigInt.');
    }
    return BigInt(valor);
  }
  if (typeof valor === 'string') {
    const limpo = valor.trim().replace(/\./g, '');
    if (!/^-?\d+$/.test(limpo)) throw new TypeError(`Valor inteiro inválido: "${valor}"`);
    return BigInt(limpo);
  }
  throw new TypeError('O valor deve ser number, string ou bigint.');
}

function checarTamanho(abs) {
  if (abs.toString().length > MAX_DIGITOS) throw new RangeError(`Máximo de ${MAX_DIGITOS} dígitos.`);
}

/**
 * Escreve um número inteiro por extenso.
 * @param {number|string|bigint} valor
 * @param {{ genero?: 'masculino'|'feminino' }} [opcoes]
 */
function extenso(valor, opcoes = {}) {
  const fem = opcoes.genero === 'feminino';
  if (opcoes.genero && !['masculino', 'feminino'].includes(opcoes.genero)) {
    throw new TypeError('genero deve ser "masculino" ou "feminino".');
  }
  const n = paraBigInt(valor);
  const abs = n < 0n ? -n : n;
  checarTamanho(abs);
  const texto = inteiroPorExtenso(abs, fem);
  return n < 0n ? `menos ${texto}` : texto;
}

// Converte um valor em reais para centavos (BigInt), sem erro de ponto flutuante.
function paraCentavos(valor) {
  if (typeof valor === 'bigint') return valor * 100n;
  if (typeof valor === 'number') {
    if (!Number.isFinite(valor)) throw new RangeError('Valor deve ser um número finito.');
    const texto = valor.toFixed(2);
    if (Math.abs(valor * 100 - Math.round(valor * 100)) > 1e-6) {
      throw new RangeError('O valor tem mais de 2 casas decimais.');
    }
    return BigInt(texto.replace('.', ''));
  }
  if (typeof valor !== 'string') throw new TypeError('O valor deve ser number, string ou bigint.');

  let s = valor.trim().replace(/^R\$\s*/i, '');
  let negativo = false;
  if (s.startsWith('-')) { negativo = true; s = s.slice(1).trim().replace(/^R\$\s*/i, ''); }
  let inteiro;
  let dec = '';
  if (s.includes(',')) {
    // Formato brasileiro: 1.234,56
    const m = s.match(/^(\d{1,3}(?:\.\d{3})*|\d+),(\d{1,2})$/);
    if (!m) throw new TypeError(`Valor em reais inválido: "${valor}"`);
    inteiro = m[1].replace(/\./g, '');
    dec = m[2];
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    inteiro = s.replace(/\./g, ''); // 1.500 = mil e quinhentos
  } else {
    const m = s.match(/^(\d+)(?:\.(\d{1,2}))?$/); // 1234.56
    if (!m) throw new TypeError(`Valor em reais inválido: "${valor}"`);
    inteiro = m[1];
    dec = m[2] || '';
  }
  const centavos = BigInt(inteiro) * 100n + BigInt((dec + '00').slice(0, 2));
  return negativo ? -centavos : centavos;
}

/**
 * Escreve um valor em reais por extenso (com centavos).
 * Aceita number (1234.56), texto brasileiro ("R$ 1.234,56", "1.500") ou BigInt (reais inteiros).
 * @param {number|string|bigint} valor
 */
function reais(valor) {
  const total = paraCentavos(valor);
  const negativo = total < 0n;
  const abs = negativo ? -total : total;
  const inteiro = abs / 100n;
  const cent = abs % 100n;
  checarTamanho(inteiro);

  const partes = [];
  if (inteiro > 0n) {
    // "um milhão de reais", mas "um milhão e duzentos mil reais"
    const de = inteiro >= 1000000n && inteiro % 1000000n === 0n ? ' de' : '';
    partes.push(`${inteiroPorExtenso(inteiro, false)}${de} ${inteiro === 1n ? 'real' : 'reais'}`);
  }
  if (cent > 0n) {
    partes.push(`${inteiroPorExtenso(cent, false)} ${cent === 1n ? 'centavo' : 'centavos'}`);
  }
  const texto = partes.length ? partes.join(' e ') : 'zero reais';
  return negativo ? `menos ${texto}` : texto;
}

module.exports = { extenso, reais };

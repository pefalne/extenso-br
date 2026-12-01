'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { extenso, reais } = require('..');

test('unidades, dezenas e centenas', () => {
  const casos = {
    0: 'zero', 1: 'um', 2: 'dois', 10: 'dez', 11: 'onze', 14: 'quatorze', 16: 'dezesseis', 19: 'dezenove',
    20: 'vinte', 21: 'vinte e um', 99: 'noventa e nove', 100: 'cem', 101: 'cento e um',
    110: 'cento e dez', 115: 'cento e quinze', 120: 'cento e vinte', 199: 'cento e noventa e nove',
    200: 'duzentos', 345: 'trezentos e quarenta e cinco', 500: 'quinhentos', 999: 'novecentos e noventa e nove',
  };
  for (const [n, txt] of Object.entries(casos)) assert.equal(extenso(Number(n)), txt, `n=${n}`);
});

test('milhar: "mil" sem "um" e o "e" entre grupos', () => {
  assert.equal(extenso(1000), 'mil');
  assert.equal(extenso(1001), 'mil e um');
  assert.equal(extenso(1010), 'mil e dez');
  assert.equal(extenso(1100), 'mil e cem');
  assert.equal(extenso(1101), 'mil cento e um');
  assert.equal(extenso(1200), 'mil e duzentos');
  assert.equal(extenso(1250), 'mil duzentos e cinquenta');
  assert.equal(extenso(2000), 'dois mil');
  assert.equal(extenso(21000), 'vinte e um mil');
  assert.equal(extenso(100000), 'cem mil');
  assert.equal(extenso(101000), 'cento e um mil');
  assert.equal(extenso(999999), 'novecentos e noventa e nove mil novecentos e noventa e nove');
});

test('milhões, bilhões e acima', () => {
  assert.equal(extenso(1000000), 'um milhão');
  assert.equal(extenso(2000000), 'dois milhões');
  assert.equal(extenso(1000001), 'um milhão e um');
  assert.equal(extenso(1500000), 'um milhão e quinhentos mil');
  assert.equal(extenso(1234567), 'um milhão duzentos e trinta e quatro mil quinhentos e sessenta e sete');
  assert.equal(extenso(1000001000), 'um bilhão e mil');
  assert.equal(extenso(3000000000), 'três bilhões');
  assert.equal(extenso('1000000000000'), 'um trilhão');
  assert.equal(extenso('999999999999999999').startsWith('novecentos e noventa e nove quatrilhões'), true);
  assert.equal(extenso(1000000000000000n), 'um quatrilhão');
});

test('feminino', () => {
  assert.equal(extenso(1, { genero: 'feminino' }), 'uma');
  assert.equal(extenso(2, { genero: 'feminino' }), 'duas');
  assert.equal(extenso(22, { genero: 'feminino' }), 'vinte e duas');
  assert.equal(extenso(200, { genero: 'feminino' }), 'duzentas');
  assert.equal(extenso(1001, { genero: 'feminino' }), 'mil e uma');
  assert.equal(extenso(2002, { genero: 'feminino' }), 'duas mil e duas');
  assert.equal(extenso(300500, { genero: 'feminino' }), 'trezentas mil e quinhentas');
  // milhão é masculino: "dois milhões de pessoas"
  assert.equal(extenso(2000000, { genero: 'feminino' }), 'dois milhões');
  assert.equal(extenso(2200000, { genero: 'feminino' }), 'dois milhões e duzentas mil');
  assert.equal(extenso(12, { genero: 'feminino' }), 'doze');
});

test('negativos e entrada em texto', () => {
  assert.equal(extenso(-15), 'menos quinze');
  assert.equal(extenso('1.000'), 'mil');
  assert.equal(extenso(' 42 '), 'quarenta e dois');
});

test('entradas inválidas', () => {
  assert.throws(() => extenso(1.5), RangeError);
  assert.throws(() => extenso(2 ** 60), RangeError);
  assert.throws(() => extenso('12a'), TypeError);
  assert.throws(() => extenso('1000000000000000000'), RangeError); // 19 dígitos
  assert.throws(() => extenso(null), TypeError);
  assert.throws(() => extenso(1, { genero: 'neutro' }), TypeError);
});

test('reais: casos comuns', () => {
  assert.equal(reais(0), 'zero reais');
  assert.equal(reais(1), 'um real');
  assert.equal(reais(2), 'dois reais');
  assert.equal(reais(0.01), 'um centavo');
  assert.equal(reais(0.5), 'cinquenta centavos');
  assert.equal(reais(1.01), 'um real e um centavo');
  assert.equal(reais(1234.56), 'mil duzentos e trinta e quatro reais e cinquenta e seis centavos');
  assert.equal(reais(6400), 'seis mil e quatrocentos reais');
  assert.equal(reais(100), 'cem reais');
});

test('reais: "de reais" só em milhão/bilhão redondo', () => {
  assert.equal(reais(1000000), 'um milhão de reais');
  assert.equal(reais(2000000000), 'dois bilhões de reais');
  assert.equal(reais(1200000), 'um milhão e duzentos mil reais');
  assert.equal(reais(1000000.5), 'um milhão de reais e cinquenta centavos');
  assert.equal(reais(1000), 'mil reais');
});

test('reais: texto no formato brasileiro', () => {
  assert.equal(reais('R$ 1.234,56'), 'mil duzentos e trinta e quatro reais e cinquenta e seis centavos');
  assert.equal(reais('1.500'), 'mil e quinhentos reais');
  assert.equal(reais('1500,5'), 'mil e quinhentos reais e cinquenta centavos');
  assert.equal(reais('10.50'), 'dez reais e cinquenta centavos');
  assert.equal(reais('-R$ 3,00'), 'menos três reais');
  assert.equal(reais(5n), 'cinco reais');
});

test('reais: sem erro de ponto flutuante', () => {
  assert.equal(reais(0.1 + 0.2), 'trinta centavos');
  assert.equal(reais(19.99), 'dezenove reais e noventa e nove centavos');
  assert.throws(() => reais(1.005), RangeError); // 3 casas: recusa em vez de arredondar escondido
});

test('reais: entradas inválidas', () => {
  assert.throws(() => reais(1.234), RangeError);
  assert.throws(() => reais('1,234'), TypeError);
  assert.throws(() => reais('abc'), TypeError);
  assert.throws(() => reais(Infinity), RangeError);
  assert.throws(() => reais('1.23.4'), TypeError);
});

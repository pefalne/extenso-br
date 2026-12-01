# extenso-br

Escreve números e valores em reais **por extenso**, em português do Brasil. Serve para recibo, contrato, cheque, nota promissória e boleto. Sem dependências.

[![CI](https://img.shields.io/github/actions/workflow/status/pefalne/extenso-br/ci.yml?branch=main&label=CI)](https://github.com/pefalne/extenso-br/actions/workflows/ci.yml) [![CodeQL](https://img.shields.io/github/actions/workflow/status/pefalne/extenso-br/codeql.yml?branch=main&label=CodeQL)](https://github.com/pefalne/extenso-br/actions/workflows/codeql.yml) [![Versão](https://img.shields.io/github/v/release/pefalne/extenso-br?label=vers%C3%A3o&color=FFD60A)](https://github.com/pefalne/extenso-br/releases) ![Dependências](https://img.shields.io/badge/depend%C3%AAncias-0-brightgreen) [![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

![Exemplos do extenso-br](docs/exemplos.png)

```js
const { extenso, reais } = require('@pefalne/extenso-br');

reais(1234.56);         // 'mil duzentos e trinta e quatro reais e cinquenta e seis centavos'
reais('R$ 1.000.000');  // 'um milhão de reais'
extenso(1001);          // 'mil e um'
extenso(2, { genero: 'feminino' });  // 'duas'
```

## Instalação

O pacote está no GitHub Packages. Crie um `.npmrc` no projeto:

```
@pefalne:registry=https://npm.pkg.github.com
```

E instale:

```
npm install @pefalne/extenso-br
```

## Funções

| Função | O que faz |
|---|---|
| `extenso(valor, { genero })` | Inteiro por extenso, até 18 dígitos (999 quatrilhões). `genero`: `'masculino'` (padrão) ou `'feminino'` |
| `reais(valor)` | Valor em reais com centavos |

`valor` pode ser `number`, texto ou `BigInt`. Para números maiores que `Number.MAX_SAFE_INTEGER`, passe como texto ou `BigInt`.

`reais` aceita texto no formato brasileiro: `'R$ 1.234,56'`, `'1500,5'`, `'1.500'` (mil e quinhentos). Sem vírgula, um ponto seguido de 1 ou 2 dígitos é lido como decimal (`'10.50'`).

## Regras seguidas

- `cem` sozinho e `cento` com resto: `100` → cem, `101` → cento e um.
- `mil`, nunca "um mil": `1000` → mil, `21000` → vinte e um mil.
- O "e" entre os grupos aparece antes do último grupo quando ele é menor que 100 ou é uma centena exata: `1001` → mil e um, `1200` → mil e duzentos, `1250` → mil duzentos e cinquenta, `1500000` → um milhão e quinhentos mil.
- `de reais` só depois de milhão, bilhão etc. redondos: um milhão **de** reais, mas um milhão e duzentos mil reais.
- No feminino, mudam `um`, `dois` e as centenas (duzentas, trezentas...). Milhão, bilhão etc. continuam no masculino: duas mil pessoas, dois milhões de pessoas.

## Erros

O pacote prefere avisar a arredondar escondido:

- `reais(1.234)` lança `RangeError` (mais de 2 casas decimais).
- `extenso(1.5)` lança `RangeError` (não é inteiro).
- Texto inválido (`'12a'`, `'1,234'`) lança `TypeError`.

Cálculos de dinheiro são feitos em centavos com `BigInt`, então `reais(0.1 + 0.2)` dá "trinta centavos".

## Testes

```
npm test
```

## Licença

MIT

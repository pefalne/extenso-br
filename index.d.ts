export interface OpcoesExtenso {
  /** Gênero da palavra que vem depois do número. Padrão: 'masculino'. */
  genero?: 'masculino' | 'feminino';
}

/** Escreve um número inteiro por extenso (até 18 dígitos). */
export function extenso(valor: number | string | bigint, opcoes?: OpcoesExtenso): string;

/** Escreve um valor em reais por extenso, com centavos. */
export function reais(valor: number | string | bigint): string;

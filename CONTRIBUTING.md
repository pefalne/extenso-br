# Como contribuir com o extenso-br

Obrigado pelo interesse! Toda ajuda é bem-vinda: relato de erro, sugestão, teste novo, documentação ou código.

## Encontrou um erro?

Abra uma [issue](https://github.com/pefalne/extenso-br/issues) com:

- o valor de entrada (por exemplo `reais('1.234,56')`);
- o que o pacote retornou e o que você esperava;
- a versão do pacote e do Node.

Se o erro for de regra de português, mande a fonte (gramática, manual de redação, norma).

## Fazendo um pull request

1. Faça um fork e crie uma branch a partir da `main`.
2. Faça a mudança e **inclua um teste** em `test/index.test.js` que falha sem a correção.
3. Rode os testes:

   ```
   npm test
   ```

4. Abra o pull request descrevendo o que mudou e por quê.

O pacote não tem dependências e deve continuar assim. Mantenha uma mudança por pull request.

## Licença

Ao contribuir, você concorda que sua contribuição será publicada sob a licença MIT do projeto.

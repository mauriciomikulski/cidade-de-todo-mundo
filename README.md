# Cidade de Todo Mundo

Um puzzle de acessibilidade urbana. Você tem um orçamento para melhorar o bairro e precisa fazer com que cada morador chegue ao destino dentro do horário.

**[Jogar no GitHub Pages](https://mauriciomikulski.github.io/cidade-de-todo-mundo/)** · **[Ideias para contribuir](CONTRIBUTION_IDEAS.md)**

## Como jogar

1. Escolha uma fase e confira os horários e as necessidades dos moradores.
2. Marque as intervenções que cabem no orçamento. Cada melhoria resolve uma barreira no mapa.
3. Teste as rotas. Selecione um morador para acompanhar o caminho, a hora de chegada ou a primeira barreira apontada pelo simulador.
4. A fase termina quando todos chegam a tempo. O navegador guarda as fases concluídas neste dispositivo.

Cada movimento entre duas células vizinhas leva um minuto. A simulação procura a rota mais rápida que a pessoa consegue percorrer com o plano atual. Os mapas são fictícios.

## Rodar e verificar localmente

Requisitos: Node.js 24 e npm.

```bash
npm ci
npm start
```

Abra [localhost:4200](http://localhost:4200). Para verificar as fases, testar o motor e gerar o site estático:

```bash
npm run validate:levels
npm test
npm run build
```

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `levels/` | Fases em JSON e planos de referência para validação. |
| `src/game/` | Modelo e simulador de rotas em TypeScript. |
| `src/app/` | Interface do jogo em Angular. |
| `scripts/` | Validação, geração do catálogo e testes. |

O front-end funciona sem servidor de aplicação ou conta. `npm start` e `npm run build` validam os arquivos de fase e geram o catálogo jogável. Ao editar um JSON, reinicie o servidor de desenvolvimento para atualizar o catálogo.

## Publicação

Configure **Settings → Pages → Source → GitHub Actions**. O workflow **Validação e GitHub Pages** verifica cada pull request e publica o build estático após um push para `main`. Também é possível iniciá-lo manualmente pela aba **Actions**.

## Licença

O projeto é distribuído sob a licença [MIT](LICENSE).

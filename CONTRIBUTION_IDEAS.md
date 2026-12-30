# Ideias para contribuir

Cidade de Todo Mundo é um puzzle de acessibilidade urbana. Você pode criar uma fase em JSON, testar como alguém joga com teclado ou leitor de tela, melhorar a documentação ou trabalhar no código.

## Como assumir uma ideia

1. Procure pelo assunto nas [issues abertas](https://github.com/mauriciomikulski/cidade-de-todo-mundo/issues?q=is%3Aissue+is%3Aopen).
2. Se já houver uma issue, comente **“Quero assumir esta tarefa. Pretendo começar por…”**. Se alguém já estiver trabalhando nela, combine como dividir o escopo.
3. Se ainda não houver uma issue, [abra uma issue](https://github.com/mauriciomikulski/cidade-de-todo-mundo/issues/new/choose) com o que você pretende entregar e como pretende testar. Para fases, use o modelo **Propor uma fase**. Para outras contribuições, você pode copiar o modelo no fim desta página.
4. Quando abrir o pull request, use `Closes #número` na descrição para vinculá-lo à issue.

As sugestões abaixo são pontos de partida. Você também pode propor uma fase, relatar algo que encontrou ao jogar ou abrir uma issue para discutir uma ideia própria.

## Boas primeiras contribuições

| Ideia | Por onde começar | Como verificar |
| --- | --- | --- |
| **Criar a fase “Biblioteca de bairro”** | Crie em [`levels/`](levels/) um mapa em que moradores precisem chegar antes de uma atividade. Use um degrau e um portão com horário de fechamento para criar escolhas dentro do orçamento. | A fase começa com pelo menos um trajeto inviável. Existe um plano no orçamento que leva todos ao destino no prazo. `npm run validate:levels` passa. |
| **Testar uma fase com teclado** | Abra o [jogo](https://mauriciomikulski.github.io/cidade-de-todo-mundo/) e jogue uma fase usando Tab, Enter e Espaço. | Se encontrar uma barreira, registre na issue a fase, o navegador, as teclas usadas, o que você esperava e o que aconteceu. Se o teste passar, registre o resultado numa issue de verificação já aberta, quando houver. |
| **Adicionar marcadores de linha e coluna ao mapa** | Trabalhe em [`src/app/`](src/app/) e [`src/styles.css`](src/styles.css). Use a mesma convenção do resumo do trajeto, com letras nas colunas e números nas linhas. | Dá para localizar no mapa uma coordenada indicada no resultado do trajeto. As três fases continuam legíveis em tela pequena e sem rolagem horizontal. |
| **Criar um exemplo de fase comentado no guia** | Escolha uma fase existente e explique em [`CONTRIBUTING.md`](CONTRIBUTING.md) como ler as coordenadas, os horários e o plano de referência. | Outra pessoa consegue criar uma fase a partir do exemplo e validá-la localmente com os comandos do guia. |
| **Testar um caminho alternativo no motor** | Em [`scripts/engine.test.mjs`](scripts/engine.test.mjs), crie um mapa pequeno com duas rotas e um portão que fecha no instante em que um morador chegaria a ele. | O teste confirma que o simulador escolhe o desvio e informa a hora de chegada correta. `npm test` passa. |

## Contribuições maiores

| Ideia | Primeira entrega | Como verificar |
| --- | --- | --- |
| **Melhorar o resultado da simulação para leitores de tela** | Faça um teste com NVDA ou VoiceOver. Escolha um ponto do fluxo para corrigir, como o anúncio após **Testar rotas** ou a leitura do resultado ao trocar de morador. | O resultado informa o morador e o que ocorreu no trajeto. A issue ou o PR registra o leitor de tela, o navegador e o roteiro usado. |
| **Explicar o atraso causado por um desvio** | Em [`src/game/`](src/game/), investigue como identificar quando uma barreira obriga o morador a seguir por um caminho mais longo. Exiba essa informação no resultado, quando for possível determinar a causa. | Um mapa de teste cobre um desvio que causa atraso e outro que ainda chega no horário. A interface informa a chegada e o prazo de forma clara. |
| **Pré-visualizar uma fase criada pela comunidade** | Proponha uma tela no navegador para importar um JSON local, mostrar os erros de validação e testar a fase. Use o formato descrito no [guia de contribuição](CONTRIBUTING.md). | Um arquivo válido abre para jogar. Um arquivo inválido mostra um erro que permite corrigir o campo. O catálogo do jogo continua disponível ao sair da prévia. |

## Modelo de issue

Copie e preencha apenas o que se aplica ao seu caso.

```markdown
Título: [Área] Resultado que quero entregar

## O que quero fazer
Descreva a melhoria, o desafio ou o problema encontrado.

## Onde aparece
Informe a fase, a tela ou o arquivo. Em um bug, inclua os passos para reproduzir.

## Como verificar
- [ ] Descreva um comportamento que outra pessoa consegue conferir.
- [ ] Informe o teste, comando ou roteiro manual que pretende usar.

## Vou assumir?
Diga se você pretende fazer a mudança ou se está propondo a ideia para outra pessoa.
```

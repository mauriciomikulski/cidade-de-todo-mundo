# Contribuir

Você pode propor novos bairros, corrigir barreiras ou melhorar a acessibilidade do próprio jogo. Veja as [ideias para contribuir](CONTRIBUTION_IDEAS.md) e como assumir uma tarefa ou abrir uma issue.

Para contribuir com uma fase, faça um fork e siga os passos abaixo.

1. Copie um arquivo de `levels/`. Use um nome como `04-biblioteca.json` e coloque `04-biblioteca` no campo `id`. A ordem das fases segue o nome dos arquivos.
2. Edite o mapa, o destino, os horários, as barreiras e o orçamento. Use o formato abaixo.
3. Preencha `solution` com os IDs das melhorias de um plano que leve todos os moradores ao destino no prazo. O catálogo jogável é gerado sem esse campo.
4. Rode `npm ci`, `npm run validate:levels` e `npm test`. Use `npm start` para jogar a fase no navegador. Teste o plano de referência e uma tentativa que falhe.
5. Abra um pull request contando qual situação inspirou a fase e o que você testou.

Se você quiser propor o desafio antes de escrever o JSON, abra uma issue com a ideia, o destino e as barreiras do trajeto.

## Formato de fase

| Campo | Formato |
| --- | --- |
| `id`, `title`, `brief` | ID igual ao nome do arquivo sem extensão, título da fase e objetivo. |
| `budget` | Número inteiro de créditos, entre 1 e 99. |
| `clock` | Horário de referência em `HH:MM`. |
| `grid` | De 3 a 13 linhas de texto com 3 a 13 colunas. Todas as linhas têm a mesma largura. |
| `destination` | `name` e coordenada `position`. Deve corresponder ao único `C` do mapa. |
| `residents` | De 1 a 6 moradores com `name` único, `story`, `start`, `needs`, `departure` e `deadline`. |
| `barriers` | De 1 a 12 barreiras com `tile`, `label`, uma condição e sua `intervention`. |
| `solution` | Lista de IDs únicos das intervenções de referência. |

As coordenadas usam `[coluna, linha]` a partir de zero. No jogo, `[0, 0]` aparece como **A1**. No mapa, `.` é rua, `#` é edifício, `T` é árvore, `W` é água, `C` é destino e as letras de `a` a `z` identificam barreiras. Cada letra de barreira ocorre uma vez. O morador começa em uma rua.

`departure`, `deadline` e `closesAt` são minutos decorridos desde `clock`, de 0 a 120. A pessoa pode chegar ao destino no minuto do prazo. No minuto do fechamento, o portão já bloqueia a entrada. O simulador permite movimentos horizontais e verticais, com custo de um minuto, e escolhe o trajeto mais rápido.

Uma barreira usa `blocks` com um valor de `needs` ou `closesAt` para uma restrição de horário. Os valores disponíveis para `needs` são `step-free` (trajeto sem degraus), `audible` (sinal sonoro) e `well-lit` (trajeto iluminado). Cada `intervention` tem `id` único na fase, `title`, `description` e `cost` inteiro de 1 a 99. Ao aplicar a intervenção, a barreira deixa de restringir o trajeto.

## Ao construir o desafio

Descreva a situação do personagem em termos concretos. Pessoas com a mesma deficiência podem ter necessidades de deslocamento diferentes, e cada perfil da fase representa uma pessoa. Se a fase for inspirada em um lugar ou relato real, use informação pública ou obtenha permissão para compartilhar os detalhes.

# NEXUS 0.3.0 · Pedro Martelli

Simulador de filas para uma distribuidora fictícia. Compara duas operações sob a mesma demanda, por 22 dias úteis em 300 meses independentes. O custo inclui o reforço da equipe e as licenças. O saldo é uma simulação de margem mensal, sem projeção de economia real.

## Windows

1. Extraia a pasta inteira. Abra o Docker Desktop em modo de contêineres Linux e aguarde o mecanismo iniciar.
2. Clique duas vezes em **Iniciar.bat**. A primeira execução precisa de internet para baixar imagens e bibliotecas. A janela abre http://127.0.0.1:8787/ quando o banco e a API estiverem prontos.
3. Escolha um cenário e clique em **Calcular e salvar no servidor**. Abra o histórico para recuperar uma execução. A documentação interativa fica em http://127.0.0.1:8787/docs e o contrato JSON em http://127.0.0.1:8787/openapi.json.
4. Use **Parar.bat** para interromper os serviços. Preserve a pasta e o arquivo .env gerado na primeira execução. O volume dados do Docker guarda o banco entre reinicializações. Não compartilhe .env nem apague o volume se quiser manter os registros.

Sem Docker, abra index.html diretamente no navegador. A versão do GitHub Pages também funciona assim. As duas usam JavaScript, e o histórico fica limitado aos últimos 20 cenários no armazenamento local de cada origem, quando disponível. A exportação CSV contém os 600 registros do cenário atual. O histórico do navegador é independente do PostgreSQL.

## Outros sistemas com Docker Compose v2

Na pasta do NEXUS, crie um arquivo .env com uma linha NEXUS_PASSWORD seguida de sinal de igual e uma senha aleatória longa. Para gerar na primeira execução em Linux ou macOS, use o comando abaixo.

```sh
test -f .env || (umask 077 && printf 'NEXUS_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env)
docker compose up --build -d --wait
docker compose stop
```

Use o último comando somente ao encerrar. A API é de uso local, sem contas. Todas as pessoas com acesso à instalação compartilham o histórico. Apenas a porta 8787 é publicada, na interface de loopback. Não exponha a API diretamente na internet.

## Fluxo e persistência

A interface calcula a prévia instantânea em JavaScript. Ao salvar com a API ativa, o motor Python recalcula tudo e o navegador apresenta o resultado do servidor. PostgreSQL guarda UUID, data, versão, premissas e saldo calculado. Ao abrir uma execução, o motor usa a semente 42 e as mesmas premissas. O histórico lista os 20 itens mais recentes do banco. Os mais antigos continuam acessíveis por UUID enquanto a versão for compatível.

| Método | Rota | Resultado |
|---|---|---|
| GET | /saude | Verificação da tabela |
| POST | /api/simular | Simulação sem gravação |
| POST | /api/cenarios | Registro e resultado |
| GET | /api/cenarios | Histórico recente |
| GET | /api/cenarios/{id} | Execução reproduzida |

Corpo JSON de exemplo para as duas rotas POST

```json
{"demanda":100,"automacao":70,"retrabalho":8,"reforco":20,"margem":25,"custo":8500,"parada":0}
```

mean contém as médias da operação atual e da proposta. runs contém os pares por mês. A ordem de cada vetor é fila de cadastro, fila de conferência, fila de expedição, entregues, pendentes, margem após custos, dias com fila de expedição e limite de conferência. daily contém as duas séries médias por dia. gain contém os 300 saldos ordenados.

## Verificação

Com os serviços ativos, execute na pasta do projeto

```sh
docker compose exec -e TESTAR_BANCO=1 api python -m unittest -v
```

O teste de integração cria um registro temporário e remove apenas seu próprio UUID. Para testar separadamente os motores em um ambiente com Node e Python 3.12 com as dependências instaladas, execute

```sh
python -m unittest -v
node teste.cjs
node paridade.cjs
```

## Diagnóstico e aprendizado de máquina

O diagnóstico adiciona dez unidades de capacidade por dia a uma etapa de cada vez e mede as entregas adicionais, sem alterar os dias de parada. A maior fila pode estar em outra etapa. O comparador ordena apenas as alternativas elegíveis no orçamento e separa o objetivo de margem do objetivo de redução da fila. Os custos de referência são premissas de demonstração. O ranking executa no navegador.

O campo modelo da resposta da API registra uma árvore de regressão de profundidade um. O treino usa a fila do dia 10 para estimar a fila do dia 22. O algoritmo escolhe o corte que minimiza a soma dos erros quadráticos com pelo menos 20 exemplos por folha. Os primeiros 200 meses formam o treino. Os últimos 100 servem para comparar o erro absoluto médio com a previsão constante da média do treino. Se a árvore não melhorar a referência, a interface usa a média. Como a comparação também seleciona o modelo, não há avaliação independente posterior da opção escolhida. A previsão não influencia o ranking. O controle do dia 10 é exploratório e não altera os registros salvos. Os modelos são treinados com dados fictícios e não foram validados em empresas.

Para atualizar a versão local, mantenha o arquivo .env anterior na pasta com compose.yaml e use o mesmo volume. A API aceita registros da versão 0.2.0 e recalcula os indicadores com o novo diagnóstico preditivo. Não compartilhe credenciais.

## Histórico

- 0.3.0 • Testes de capacidade, estratégias com orçamento e previsão explicável da fila.

- 0.2.0 • API FastAPI, PostgreSQL, Docker Compose, iniciadores para Windows, histórico local e teste de paridade.
- 0.1.0 • Motor em JavaScript, gráficos, cinco cenários e exportação CSV.

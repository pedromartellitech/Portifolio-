// Acervo público do Project Lab. Modelos documentais, não inspeção de ambientes em produção.
const specs = [
 {id:"finance-os", name:"Finance OS 2.0", desc:"Modelo documental da aplicação financeira apresentada no Lab. Streamlit, Python, SQLite e Pandas; não contém dados pessoais reais.",
 nodes:[["web","Interface financeira","Streamlit","Formulários, filtros e painéis."],["service","Regras financeiras","Python","Classifica receitas, despesas e compromissos."],["database","Histórico financeiro","SQLite","Persistência e consultas dos lançamentos."],["service","Indicadores","Pandas","Agregações por período e categoria."]],
 edges:[[0,1,"Lançamento","Chamada Python"],[1,2,"Persistência","SQL"],[1,3,"Agregação","Python"]],
 req:"Conferir os indicadores com o histórico de lançamentos.", adr:["Separar registros de visualização","Os indicadores devem partir dos registros, não dos gráficos.","Modelar o histórico e a agregação como responsabilidades distintas."]},
 {id:"deployflow",name:"DeployFlow",desc:"Modelo documental em homologação. A prévia pública usa dados fictícios; a API e a persistência representam a aplicação local descrita no Lab.",
 nodes:[["web","Painel de projetos","JavaScript","Filtros, carteira e situação das tarefas."],["service","API de projetos","Python","Validação, escopo de acesso e consultas."],["service","Projetos e tarefas","Regras de negócio","Prazos, responsáveis, estados e bloqueios."],["database","Histórico de projetos","SQLite","Registros e evolução da carteira."]],
 edges:[[0,1,"Consulta e edição","REST"],[1,2,"Validação","Python"],[2,3,"Registro","SQL"]],
 req:"Distinguir prazo da tarefa e motivo de bloqueio.",adr:["Separação entre prazo e bloqueio","Uma tarefa atrasada pode ter causas distintas.","Representar o estado e a causa separadamente no fluxo de projeto."]},
 {id:"portfolio",name:"Portfólio / Project Lab",desc:"Modelo documental do site publicado em GitHub Pages, com HTML, CSS, JavaScript e o editor público do Arch Flow.",
 nodes:[["cloud","GitHub Pages","Hospedagem estática","Entrega de documentos públicos."],["web","Páginas e estilos","HTML / CSS","Sobre, artigos e Project Lab."],["service","Interações do Lab","JavaScript / Canvas 2D","Navegação, seleção e montagem visual progressiva."],["web","Editor Arch Flow","JavaScript","Editor de arquitetura e modelos do acervo."]],
 edges:[[1,0,"Arquivos publicados","HTTPS"],[1,2,"Eventos de interface","DOM"],[1,3,"Acesso ao editor","HTML / JS"]],
 req:"Acessar o conteúdo em dispositivos móveis e com movimento reduzido.",adr:["Publicação estática","O portfólio precisa ser acessível sem servidor próprio.","Usar caminhos relativos e manter recursos interativos executáveis no navegador."]},
 {id:"delphi",name:"Projeto Delphi",desc:"Arquitetura proposta para aplicação desktop em fase inicial; não é um levantamento de uma versão final.",
 nodes:[["web","Formulário desktop","Delphi","Entrada e apresentação dos campos."],["service","Validação","Regras propostas","Verifica informações obrigatórias."],["service","Processamento","Aplicação Delphi","Executa a operação solicitada."],["service","Retorno de operação","Interface","Organiza resultado ou correções."]],
 edges:[[0,1,"Campos","Chamada local"],[1,2,"Entrada válida","Chamada local"],[2,3,"Resultado","Chamada local"]],
 req:"Indicar informações inválidas antes de executar a operação.",adr:["Separar interação e regras","O evento do botão não deve concentrar todo o processamento.","Propor validação e serviço separados da interface."]},
 {id:"data-hub",name:"Data Intelligence Hub",desc:"Arquitetura proposta em desenvolvimento para organizar fontes, qualidade, consultas SQL e indicadores de BI.",
 nodes:[["external","Fontes de dados","Bases de origem","Identificação das fontes e periodicidade."],["worker","Tratamento","ETL","Padronização e qualidade de registros."],["database","Camada de consulta","SQL","Métricas documentadas e agregações."],["web","Painel de BI","Indicadores","Apresentação de variações, períodos e filtros."]],
 edges:[[1,0,"Extração","A definir"],[2,1,"Carga tratada","A definir"],[3,2,"Consulta métricas","SQL"]],
 req:"Rastrear origem, período e definição de cada indicador.",adr:["Qualidade antes do BI","Indicadores dependem da qualidade das fontes.","Propor tratamento e critérios de qualidade antes das consultas."]},
 {id:"archflow",name:"Arch Flow / Architect OS",desc:"Base local Beta 0.1.0: frontend JavaScript, API FastAPI, validação Pydantic e SQLite. A demonstração pública substitui a API por um adaptador no navegador e armazena somente cópias locais.",
 nodes:[["web","Editor visual","JavaScript / SVG","Canvas, componentes, conexões, requisitos, ADRs e exportação."],["service","API local","FastAPI","CRUD de projetos, revisões, snapshots e validação."],["service","Contratos e análise","Pydantic / Python","Validação do modelo AOS-ADL e regras estruturais."],["database","Persistência local","SQLite","Modelos, revisões e snapshots."]],
 edges:[[0,1,"Modelo AOS-ADL","REST"],[1,2,"Validação","Python"],[1,3,"Projetos e versões","SQL"]],
 req:"Manter IDs estáveis e validar referências entre componentes.",adr:["Persistência local na beta","A versão local deve operar sem servidor de banco externo.","SQLite na edição local; na web pública, armazenamento isolado no navegador. A edição pública não executa o FastAPI."]},
 {id:"quantum",name:"Quantum Lab",desc:"Modelo educativo proposto em desenvolvimento: simulação de qubits, portas, probabilidades e medições.",
 nodes:[["web","Editor de circuito","Interface educativa","Escolha do estado e sequência de portas."],["service","Modelo quântico","Qubit / portas","Representa estados e operações."],["service","Simulador","Probabilidades","Calcula a distribuição prevista."],["web","Medição","Histograma","Apresenta frequências e diferenças amostrais."]],
 edges:[[0,1,"Circuito","Modelo matemático"],[1,2,"Estado evoluído","Modelo matemático"],[3,2,"Amostragem","Modelo matemático"]],
 req:"Comparar probabilidades teóricas e frequências amostrais.",adr:["Escopo inicial de um qubit","O simulador é educativo e precisa de experimentos reproduzíveis.","Começar com um qubit e portas básicas, antes de ampliar a complexidade."]},
 {id:"nexus",name:"NEXUS",desc:"NEXUS 0.3.0 · Simulação pareada, diagnóstico de capacidade e árvore de regressão com dados fictícios. API local opcional.",
 nodes:[["web","Premissas","HTML e JavaScript","Demanda, custos, automação e falhas."],["service","Motor de filas","JavaScript","Simula 300 pares de meses com semente 42."],["web","Indicadores","SVG e HTML","Compara filas, entregas e margens."],["web","Exportação","Blob e CSV","Gera 600 registros no dispositivo."],["service","API local","FastAPI · Python","Recalcula os cenários ao salvar e recuperar."],["database","Cenários","PostgreSQL 16","Premissas, versão e saldo no volume local do Docker."],["database","Histórico web","localStorage","Últimos 20 registros no navegador."],["service","Previsão de fila","Árvore de regressão","200 meses de treino e 100 para comparar com a média."],["web","Estratégias","JavaScript","Orçamento, saldo, risco e teste de capacidade."]],
 edges:[[0,1,"Parâmetros","Chamada local"],[1,2,"Médias e percentis","Memória"],[1,3,"Resultados pareados","Memória"],[0,4,"Salvar ou recuperar","HTTP local"],[4,5,"Persistência","Psycopg 3"],[4,2,"Resultados","JSON"],[0,6,"Salvar na web","Web Storage"],[1,7,"Filas nos dias 10 e 22","Memória"],[4,7,"Treino local","Python"],[1,8,"Alternativas","Memória"],[7,2,"Previsão e erro","Memória"]],
 req:"Reproduzir os resultados com a mesma entrada e conservar o total de pedidos.",adr:["Comparação pareada","A variação da demanda afeta o tamanho das filas.","Usar a mesma série de pedidos para as duas operações em cada mês."]}
];
export function seedProjects(){
 const date="2026-12-28T00:00:00.000Z";
 return specs.map(s=>({id:s.id,name:s.name,description:s.desc,revision:1,created_at:s.id==="nexus"?"2026-12-30T00:00:00.000Z":date,updated_at:s.id==="nexus"?"2026-12-30T00:00:00.000Z":date,model:{
  schema_version:"1.0",
  elements:s.nodes.map(([kind,name,technology,description],i)=>({id:s.id+"-n"+i,kind,name,technology,description,x:30+(i%2)*235,y:35+Math.floor(i/2)*142,replicas:1,public:false})),
  relationships:s.edges.map(([a,b,label,protocol],i)=>({id:s.id+"-r"+i,source:s.id+"-n"+a,target:s.id+"-n"+b,label,protocol})),
  requirements:[{id:s.id+"-req",title:s.req,type:"Funcional",status:s.id==="nexus"?"Atendido":"Pendente",element_id:s.id+"-n0"}],
  decisions:[{id:s.id+"-adr",title:s.adr[0],context:s.adr[1],decision:s.adr[2],status:s.id==="nexus"?"Aceita":"Proposta"}]
 }}));
}

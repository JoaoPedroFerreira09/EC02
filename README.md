# Nexo Pessoas — EC02

Sistema de Gestão de Funcionários de uma startup de tecnologia, desenvolvido para o estudo de caso EC02. A aplicação utiliza **HTML5, CSS3, JavaScript puro (ES6+) e Bootstrap 5.3.8**, sem backend ou serviços externos.

## Executar com Docker (recomendado)

Pré-requisitos: Docker Desktop em execução ou Docker Engine com Docker Compose.

Na pasta do projeto:

```bash
docker compose up -d --build
```

Acesse [http://localhost:8092](http://localhost:8092).

O container Nginx serve os arquivos estáticos. Os volumes somente leitura permitem editar o HTML, CSS e JS durante o desenvolvimento e visualizar as alterações após atualizar o navegador. Para encerrar:

```bash
docker compose down
```

Se a porta 8092 estiver ocupada, defina a variável de ambiente `APP_PORT` com outra porta antes de executar o Compose.

### Executar diretamente

Abra `index.html` no navegador. O Bootstrap e os ícones estão incluídos na pasta `vendor/`, de modo que não é necessário instalar dependências ou acessar uma CDN. É recomendado usar a execução via Docker para garantir o funcionamento consistente do armazenamento local.

## Funcionalidades

- Cadastro, listagem em tabela HTML, edição no mesmo formulário e exclusão com confirmação.
- Validação de nome, idade, cargo e salário, com mensagens de feedback.
- Busca por nome ou cargo (ignora diferenças de acentuação e de maiúsculas/minúsculas).
- Resumo da equipe e relatório atualizado automaticamente após cada alteração.
- Dados persistidos no `localStorage` do navegador, reconstruídos como objetos da classe `Funcionario`.
- Interface responsiva. A tabela mantém todos os campos e ações acessíveis no celular.
- Botão **Dados de exemplo**, disponível quando a equipe está vazia, para cadastrar cinco registros fictícios.

## Atendimento ao enunciado

| Exercício | Requisito | Implementação |
| --- | --- | --- |
| 1 | Formulário com nome, idade, cargo e salário; tabela HTML | `index.html` e `js/app.js` |
| 1 | Array de objetos da classe Funcionario | `js/app.js` |
| 1 | Atributos, construtor, getters/setters e toString() | `js/funcionario.js` |
| 2 | Editar carregando os campos, atualizar via métodos da classe e excluir | `js/app.js` e `js/funcionario.js` |
| 2 e 3 | Eventos onclick com funções anônimas | `js/app.js` |
| 3 | Arrow functions para busca, remoção e atualização; comparação com função anônima tradicional | `js/funcionario.js` |
| 4 | Salários estritamente maiores que R$ 5.000 | `filter()` |
| 4 | Média salarial | `reduce()` e divisão pelo número de funcionários |
| 4 | Cargos únicos | `map()` e `new Set()` |
| 4 | Nomes em maiúsculo | `map()` e `toLocaleUpperCase("pt-BR")` |
| GERAL | Bootstrap | Arquivos locais em `vendor/bootstrap` |
| GERAL | Desenvolvimento em container Docker | `Dockerfile` e `compose.yaml` |
| GERAL | Versionamento | Repositório Git local; publicação no GitHub a realizar antes da entrega acadêmica |

### Regras de negócio adotadas

A idade deve ser inteira, de 1 a 120 anos; o salário não pode ser negativo e admite até duas casas decimais. O cadastro usa um ID único para edição e exclusão, mesmo se funcionários possuírem nomes iguais. O relatório considera todos os funcionários, e não apenas os resultados da busca. Cargos idênticos, depois de removidos os espaços nas extremidades, são deduplicados respeitando a grafia. Sem registros, a média é exibida como indisponível (—).

## Estrutura

```text
EC02/
├── index.html                  # Formulário, tabela, navegação e relatórios
├── css/style.css               # Estilo e layout responsivo
├── js/
│   ├── funcionario.js          # Classe e operações de array
│   └── app.js                  # Eventos, DOM e armazenamento
├── tests/funcionario.test.cjs  # Testes automatizados
├── vendor/                     # Bootstrap e Bootstrap Icons (MIT)
├── Dockerfile
├── compose.yaml
└── README.md
```

## Testes

Com Node.js 18 ou superior instalado (não são necessários pacotes npm):

```bash
npm test
```

Os casos verificam construtor, acessores, toString(), validação, atualização e remoção, deduplicação, média salarial, limite estrito de R$ 5.000 e restauração das instâncias após serialização.

### Roteiro de demonstração

1. Abra o sistema e clique em **Dados de exemplo**. Devem aparecer cinco funcionários com folha total de R$ 28.300,00.
2. Cadastre um funcionário informando todos os campos; procure pelo nome na busca.
3. Clique em **Editar**, altere seu salário e clique em **Salvar alterações**.
4. Recarregue a página; a alteração deve permanecer visível.
5. Clique em **Excluir**, cancele uma vez e depois confirme a exclusão.
6. Abra **Relatórios**, observando a atualização automática dos quatro resultados obrigatórios. Com os cinco registros de demonstração, a média é R$ 5.660,00 e três funcionários recebem acima de R$ 5.000,00.
7. Redimensione o navegador para verificar o layout responsivo.

## GitHub

O código foi versionado localmente. Quando for publicar, autentique o GitHub CLI com `gh auth login` e crie o repositório:

```bash
gh repo create ec02-funcionarios --source . --private --remote origin --push
```

A visibilidade deverá ser escolhida de acordo com a forma de entrega solicitada pelo professor. Para um repositório privado, conceda acesso ao professor se necessário.

## Materiais

Enunciado: EC02 - Funcionarios.pdf. [Vídeos de referência do professor](https://drive.google.com/drive/folders/17brHjXNskNJ0RyQLxT4RXxFzUO0j9XRg?usp=sharing): Bootstrap (layout e menu; grid de cards e formulário), classes JavaScript e formulários HTML/JavaScript. Foram conferidos trechos da aula 03 (classes, construtores, instâncias, acesso e alteração de atributos). Os outros quatro vídeos foram identificados pelos títulos, mas a reprodução não estava disponível e os arquivos excediam o limite de acesso do conector. A estrutura do sistema segue os requisitos detalhados nas três páginas do PDF.



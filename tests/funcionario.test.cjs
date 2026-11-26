const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Funcionario, buscarFuncionario, removerFuncionario, atualizarFuncionario, gerarRelatorios } = require("../js/funcionario.js");

const criarEquipe = () => [
  new Funcionario("Ana Silva", 29, "Desenvolvedor", 7000, "a"),
  new Funcionario("João Lima", 34, "Designer", 5000, "b"),
  new Funcionario("Beatriz Rocha", 27, "Desenvolvedor", 3000, "c")
];

test("Exercício 1: construtor, getters, setters e toString", () => {
  const f = new Funcionario(" Ana Silva ", 29, " Desenvolvedora ", 6000.50, "1");
  assert.equal(f.nome, "Ana Silva");
  assert.equal(f.idade, 29);
  assert.equal(f.cargo, "Desenvolvedora");
  assert.equal(f.salario, 6000.50);
  f.nome = "Ana Costa";
  f.idade = 30;
  f.cargo = "Tech Lead";
  f.salario = 7500;
  assert.match(f.toString(), /Ana Costa.*30 anos.*Tech Lead.*7\.500,00/);
});

test("Cadastro rejeita nome/cargo vazios, idade inválida e salário negativo ou fracionário além de centavos", () => {
  for (const dados of [
    [" ", 29, "Dev", 5000], ["Ana", 0, "Dev", 5000],
    ["Ana", 121, "Dev", 5000], ["Ana", 1.5, "Dev", 5000],
    ["Ana", 29, " ", 5000], ["Ana", 29, "Dev", -1],
    ["Ana", 29, "Dev", 10.001], ["Ana", 29, "Dev", Infinity]
  ]) assert.throws(() => new Funcionario(...dados));
});

test("Exercícios 2 e 3: busca, atualização via setters e remoção por ID", () => {
  const equipe = criarEquipe();
  assert.equal(buscarFuncionario(equipe, "b").nome, "João Lima");
  const editada = atualizarFuncionario(equipe, "b", { nome: "João Lima", idade: 35, cargo: "Designer UX", salario: 6000 });
  assert.equal(editada.length, 3);
  assert.equal(editada[1].id, "b");
  assert.equal(editada[1].idade, 35);
  assert.equal(editada[1].salario, 6000);
  assert.ok(editada[1] instanceof Funcionario);
  assert.deepEqual(removerFuncionario(editada, "b").map(f => f.id), ["a", "c"]);
  assert.equal(buscarFuncionario(editada, "inexistente"), undefined);
});

test("Edição inválida não modifica parcialmente o objeto", () => {
  const [f] = criarEquipe();
  const original = f.toJSON();
  assert.throws(() => f.atualizar("Outro nome", -5, "Cargo", 200));
  assert.deepEqual(f.toJSON(), original);
});

test("Exercício 4: quatro relatórios e limite estrito de R$ 5000", () => {
  const r = gerarRelatorios(criarEquipe());
  assert.deepEqual(r.salariosAcimaDe5000.map(f => f.id), ["a"]);
  assert.equal(r.mediaSalarial, 5000);
  assert.deepEqual(r.cargosUnicos, ["Desenvolvedor", "Designer"]);
  assert.deepEqual(r.nomesMaiusculos, ["ANA SILVA", "JOÃO LIMA", "BEATRIZ ROCHA"]);
  assert.equal(r.folhaSalarial, 15000);
});

test("Relatórios vazios não retornam NaN nem listas inexistentes", () => {
  assert.deepEqual(gerarRelatorios([]), {
    salariosAcimaDe5000: [], mediaSalarial: null, cargosUnicos: [], nomesMaiusculos: [], folhaSalarial: 0
  });
});

test("Salários com centavos e valor zero", () => {
  const equipe = [new Funcionario("Ana", 20, "Dev", 5000.01), new Funcionario("Bia", 21, "Dev", 0)];
  assert.equal(gerarRelatorios(equipe).folhaSalarial, 5000.01);
  assert.equal(gerarRelatorios(equipe).salariosAcimaDe5000.length, 1);
});

test("Persistência restaura objetos reais com métodos e preserva os IDs", () => {
  const equipe = criarEquipe();
  const restaurados = JSON.parse(JSON.stringify(equipe)).map(registro => Funcionario.fromJSON(registro));
  assert.ok(restaurados.every(f => f instanceof Funcionario));
  assert.deepEqual(restaurados.map(f => f.toString()), equipe.map(f => f.toString()));
  assert.deepEqual(restaurados.map(f => f.id), equipe.map(f => f.id));
});

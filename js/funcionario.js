"use strict";

/**
 * Exercício 1: classe com construtor, atributos, getters, setters e toString().
 * Os registros carregados do localStorage também são instâncias de Funcionario.
 */
class Funcionario {
  constructor(nome, idade, cargo, salario, id = Funcionario.gerarId()) {
    this._id = id;
    this.atualizar(nome, idade, cargo, salario);
  }

  static gerarId() {
    return globalThis.crypto?.randomUUID?.() ??
      Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }

  get id() { return this._id; }
  get nome() { return this._nome; }
  set nome(valor) {
    if (typeof valor !== "string" || !valor.trim() || valor.trim().length > 120) {
      throw new Error("Informe um nome válido (até 120 caracteres).");
    }
    this._nome = valor.trim();
  }
  get idade() { return this._idade; }
  set idade(valor) {
    if (!Number.isInteger(valor) || valor < 1 || valor > 120) {
      throw new Error("Informe uma idade inteira entre 1 e 120.");
    }
    this._idade = valor;
  }
  get cargo() { return this._cargo; }
  set cargo(valor) {
    if (typeof valor !== "string" || !valor.trim() || valor.trim().length > 100) {
      throw new Error("Informe um cargo válido (até 100 caracteres).");
    }
    this._cargo = valor.trim();
  }
  get salario() { return this._salario; }
  set salario(valor) {
    if (!Number.isFinite(valor) || valor < 0 || valor > 999999999.99 ||
        Math.abs(valor * 100 - Math.round(valor * 100)) > 0.00002) {
      throw new Error("Informe um salário válido com até dois decimais.");
    }
    this._salario = Math.round(valor * 100) / 100;
  }

  // Exercício 2: edição utiliza os setters da própria classe.
  atualizar(nome, idade, cargo, salario) {
    // Valida todos os campos antes de alterar o objeto existente.
    const validado = Object.create(Funcionario.prototype);
    validado.nome = nome;
    validado.idade = idade;
    validado.cargo = cargo;
    validado.salario = salario;
    this.nome = validado.nome;
    this.idade = validado.idade;
    this.cargo = validado.cargo;
    this.salario = validado.salario;
    return this;
  }

  toString() {
    return this.nome + " — " + this.idade + " anos — " + this.cargo + " — " +
      this.salario.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  toJSON() {
    return { id: this.id, nome: this.nome, idade: this.idade, cargo: this.cargo, salario: this.salario };
  }

  static fromJSON(dados) {
    if (!dados || typeof dados.id !== "string" || !dados.id) {
      throw new Error("Identificador de funcionário inválido.");
    }
    return new Funcionario(dados.nome, dados.idade, dados.cargo, dados.salario, dados.id);
  }
}

// Exercício 3: funções lambda para busca, remoção e atualização no array.
const buscarFuncionario = (lista, id) => lista.find(funcionario => funcionario.id === id);
const removerFuncionario = (lista, id) => lista.filter(funcionario => funcionario.id !== id);
const atualizarFuncionario = (lista, id, dados) => lista.map(funcionario =>
  funcionario.id === id
    ? funcionario.atualizar(dados.nome, dados.idade, dados.cargo, dados.salario)
    : funcionario
);

// Exemplo didático: função anônima tradicional.
// lista.find(function (funcionario) { return funcionario.id === id; });
// Sua versão lambda, igualmente funcional:
// lista.find(funcionario => funcionario.id === id);

// Exercício 4: "streams JS" com métodos nativos de array.
const gerarRelatorios = lista => {
  const folhaSalarial = lista.reduce((total, funcionario) =>
    total + Math.round(funcionario.salario * 100), 0) / 100;
  return {
    salariosAcimaDe5000: lista.filter(funcionario => funcionario.salario > 5000),
    mediaSalarial: lista.length ? folhaSalarial / lista.length : null,
    cargosUnicos: [...new Set(lista.map(funcionario => funcionario.cargo))],
    nomesMaiusculos: lista.map(funcionario => funcionario.nome.toLocaleUpperCase("pt-BR")),
    folhaSalarial
  };
};

// Permite testar o mesmo código utilizado no navegador com node --test.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { Funcionario, buscarFuncionario, removerFuncionario, atualizarFuncionario, gerarRelatorios };
}

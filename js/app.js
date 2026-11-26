"use strict";

const CHAVE_STORAGE = "ec02-funcionarios-v1";
const $ = id => document.getElementById(id);
const dinheiro = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const plural = (n, singular, plurais) => n + " " + (n === 1 ? singular : plurais);
const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
let funcionarios = [];
let idEdicao = null;
let idExclusao = null;
let botaoExclusao = null;
let falhaCarregamento = false;

const form = $("employee-form");
const campos = ["nome", "idade", "cargo", "salario"].map($);
const modal = new bootstrap.Modal($("delete-modal"));

const notificar = (mensagem, tipo = "success") => {
  $("feedback-text").textContent = mensagem;
  $("feedback").className = "alert alert-" + tipo + " d-flex align-items-center justify-content-between gap-3";
};

const carregar = () => {
  try {
    const raw = localStorage.getItem(CHAVE_STORAGE);
    if (!raw) return [];
    const registros = JSON.parse(raw);
    if (!Array.isArray(registros)) throw new Error("Formato inválido");
    const instancias = registros.map(registro => Funcionario.fromJSON(registro));
    if (new Set(instancias.map(funcionario => funcionario.id)).size !== instancias.length) {
      throw new Error("IDs duplicados");
    }
    return instancias;
  } catch (erro) {
    falhaCarregamento = true;
    notificar("Não foi possível carregar os dados salvos. É possível usar o sistema nesta sessão, mas os dados anteriores não serão sobrescritos.", "warning");
    return [];
  }
};

const persistir = () => {
  if (falhaCarregamento) return false;
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(funcionarios));
    return true;
  } catch (erro) {
    return false;
  }
};

const concluirAlteracao = mensagem => {
  const salvo = persistir();
  renderizar();
  notificar(salvo ? mensagem : mensagem + " Os dados não puderam ser salvos neste navegador e ficarão apenas nesta sessão.", salvo ? "success" : "warning");
};

const criarElemento = (tag, classe = "", texto = "") => {
  const el = document.createElement(tag);
  el.className = classe;
  if (tag === "td") el.setAttribute("role", "cell");
  if (texto !== "") el.textContent = texto;
  return el;
};

const icone = nome => {
  const i = criarElemento("i", "bi bi-" + nome);
  i.setAttribute("aria-hidden", "true");
  return i;
};

const iniciais = nome => {
  const partes = nome.trim().split(/\s+/);
  return (partes[0].charAt(0) + (partes.length > 1 ? partes.at(-1).charAt(0) : "")).toLocaleUpperCase("pt-BR");
};

const criarLinha = (funcionario, comAcoes) => {
  const tr = document.createElement("tr");
  tr.setAttribute("role", "row");
  const nome = criarElemento("td");
  const identificacao = criarElemento("div", "record-name");
  identificacao.append(criarElemento("span", "record-avatar", iniciais(funcionario.nome)), criarElemento("span", "", funcionario.nome));
  nome.append(identificacao);
  tr.append(
    nome,
    criarElemento("td", "text-nowrap", funcionario.idade + " anos"),
    criarElemento("td", "record-role", funcionario.cargo),
    criarElemento("td", "text-end record-salary", dinheiro(funcionario.salario))
  );
  if (comAcoes) {
    const td = criarElemento("td");
    const acoes = criarElemento("div", "record-actions");
    const editar = criarElemento("button", "btn btn-sm action-btn");
    editar.type = "button";
    editar.title = "Editar " + funcionario.nome;
    editar.setAttribute("aria-label", editar.title);
    editar.append(icone("pencil"), criarElemento("span", "", "Editar"));
    // Exercícios 2 e 3: onclick com função anônima tradicional.
    editar.onclick = function () { carregarEdicao(funcionario.id); };
    const excluir = criarElemento("button", "btn btn-sm action-btn action-delete");
    excluir.type = "button";
    excluir.title = "Excluir " + funcionario.nome;
    excluir.setAttribute("aria-label", excluir.title);
    excluir.append(icone("trash3"), criarElemento("span", "", "Excluir"));
    // Mesma ideia escrita como arrow function (função anônima lambda).
    excluir.onclick = () => abrirExclusao(funcionario.id, excluir);
    acoes.append(editar, excluir);
    td.append(acoes);
    tr.append(td);
  }
  return tr;
};

const renderizarTabela = () => {
  const termo = normalizar($("search").value.trim());
  const visiveis = funcionarios.filter(funcionario =>
    normalizar(funcionario.nome).includes(termo) || normalizar(funcionario.cargo).includes(termo));
  $("employee-list").replaceChildren(...visiveis.map(funcionario => criarLinha(funcionario, true)));
  $("record-counter").textContent = plural(funcionarios.length, "registro", "registros");
  $("employee-empty").hidden = visiveis.length > 0;
  $("demo").hidden = funcionarios.length > 0;
  const filtrado = termo !== "" && funcionarios.length > 0;
  $("empty-title").textContent = filtrado ? "Nenhum resultado encontrado" : "Uma equipe começa por aqui";
  $("empty-description").textContent = filtrado
    ? "Tente buscar outro nome ou cargo para encontrar um funcionário."
    : "Cadastre o primeiro funcionário usando o formulário ou explore o sistema com dados de exemplo.";
  $("empty-action").replaceChildren(icone(filtrado ? "x-lg" : "plus-lg"), document.createTextNode(filtrado ? " Limpar busca" : " Cadastrar funcionário"));
  $("empty-action").onclick = () => {
    if (filtrado) {
      $("search").value = "";
      renderizarTabela();
      $("search").focus();
    } else {
      $("nome").focus();
      $("form-panel").scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  };
  $("table-summary").textContent = funcionarios.length === 0 ? "Nenhum funcionário cadastrado."
    : "Exibindo " + visiveis.length + " de " + plural(funcionarios.length, "funcionário", "funcionários") + ".";
};

const renderizarLista = (id, valores, iconName) => {
  const itens = valores.map(valor => {
    const item = criarElemento("li", "list-group-item");
    item.append(icone(iconName), criarElemento("span", "", valor));
    return item;
  });
  $(id).replaceChildren(...itens);
};

const renderizarRelatorios = relatorio => {
  $("report-average").textContent = relatorio.mediaSalarial === null ? "—" : dinheiro(relatorio.mediaSalarial);
  $("average-caption").textContent = funcionarios.length
    ? "Considera todos os salários cadastrados na equipe."
    : "Cadastre funcionários para calcular a média.";
  $("report-payroll").textContent = dinheiro(relatorio.folhaSalarial);
  $("report-count").textContent = String(funcionarios.length);
  $("high-count").textContent = plural(relatorio.salariosAcimaDe5000.length, "pessoa", "pessoas");
  $("high-list").replaceChildren(...relatorio.salariosAcimaDe5000.map(funcionario => criarLinha(funcionario, false)));
  $("high-empty").hidden = relatorio.salariosAcimaDe5000.length > 0;
  $("roles-count").textContent = plural(relatorio.cargosUnicos.length, "cargo", "cargos");
  $("roles-empty").hidden = relatorio.cargosUnicos.length > 0;
  renderizarLista("roles-list", relatorio.cargosUnicos, "briefcase");
  $("names-count").textContent = plural(relatorio.nomesMaiusculos.length, "nome", "nomes");
  $("names-empty").hidden = relatorio.nomesMaiusculos.length > 0;
  renderizarLista("names-list", relatorio.nomesMaiusculos, "person");
};

const renderizar = () => {
  const relatorio = gerarRelatorios(funcionarios);
  $("stat-total").textContent = String(funcionarios.length);
  $("stat-payroll").textContent = dinheiro(relatorio.folhaSalarial);
  $("stat-roles").textContent = String(relatorio.cargosUnicos.length);
  renderizarTabela();
  renderizarRelatorios(relatorio);
};

const limparValidacao = () => {
  form.classList.remove("was-validated");
  campos.forEach(campo => campo.setCustomValidity(""));
};

const resetarFormulario = () => {
  idEdicao = null;
  form.reset();
  limparValidacao();
  $("form-panel").classList.remove("editing");
  $("form-heading").textContent = "Novo funcionário";
  $("form-description").textContent = "Preencha os dados para incluir na equipe.";
  $("submit-label").textContent = "Cadastrar";
  $("register").querySelector("i").className = "bi bi-plus-lg me-2";
  $("cancel-edit").classList.add("d-none");
};

const carregarEdicao = id => {
  const funcionario = buscarFuncionario(funcionarios, id);
  if (!funcionario) return;
  idEdicao = id;
  campos.forEach(campo => { campo.value = funcionario[campo.id]; });
  limparValidacao();
  $("form-panel").classList.add("editing");
  $("form-heading").textContent = "Editar funcionário";
  $("form-description").textContent = "Altere os dados e salve as mudanças.";
  $("submit-label").textContent = "Salvar alterações";
  $("register").querySelector("i").className = "bi bi-check-lg me-2";
  $("cancel-edit").classList.remove("d-none");
  $("nome").focus({ preventScroll: true });
  $("form-panel").scrollIntoView({ block: "nearest", behavior: "smooth" });
};

const validarFormulario = () => {
  campos.forEach(campo => campo.setCustomValidity(""));
  if (!$("nome").value.trim()) $("nome").setCustomValidity("Informe o nome.");
  if (!$("cargo").value.trim()) $("cargo").setCustomValidity("Informe o cargo.");
  form.classList.add("was-validated");
  if (!form.checkValidity()) {
    form.querySelector(":invalid")?.focus();
    return false;
  }
  return true;
};

const salvarFormulario = () => {
  if (!validarFormulario()) return;
  const dados = {
    nome: $("nome").value.trim(),
    idade: $("idade").valueAsNumber,
    cargo: $("cargo").value.trim(),
    salario: $("salario").valueAsNumber
  };
  try {
    if (idEdicao !== null) {
      if (!buscarFuncionario(funcionarios, idEdicao)) {
        resetarFormulario();
        notificar("O funcionário não está mais disponível para edição.", "warning");
        return;
      }
      funcionarios = atualizarFuncionario(funcionarios, idEdicao, dados);
      resetarFormulario();
      concluirAlteracao(dados.nome + " foi atualizado com sucesso.");
    } else {
      funcionarios.push(new Funcionario(dados.nome, dados.idade, dados.cargo, dados.salario));
      resetarFormulario();
      $("search").value = "";
      concluirAlteracao(dados.nome + " foi cadastrado com sucesso.");
    }
    $("nome").focus({ preventScroll: true });
  } catch (erro) {
    notificar(erro.message, "danger");
  }
};

const abrirExclusao = (id, origem) => {
  const funcionario = buscarFuncionario(funcionarios, id);
  if (!funcionario) return;
  idExclusao = id;
  botaoExclusao = origem;
  $("delete-text").textContent = "Tem certeza de que deseja excluir " + funcionario.nome + " da equipe?";
  modal.show();
};

// Exercício 3: função anônima no clique de cadastro.
// A submissão pelo teclado também usa a mesma rotina.
$("register").onclick = function (evento) {
  evento.preventDefault();
  salvarFormulario();
};
form.onsubmit = evento => {
  evento.preventDefault();
  salvarFormulario();
};
$("cancel-edit").onclick = () => {
  resetarFormulario();
  $("nome").focus();
};
$("confirm-delete").onclick = function () {
  const funcionario = buscarFuncionario(funcionarios, idExclusao);
  if (!funcionario) { modal.hide(); return; }
  funcionarios = removerFuncionario(funcionarios, idExclusao);
  if (idEdicao === idExclusao) resetarFormulario();
  modal.hide();
  concluirAlteracao(funcionario.nome + " foi excluído com sucesso.");
};
$("delete-modal").addEventListener("hidden.bs.modal", () => {
  idExclusao = null;
  if (botaoExclusao?.isConnected) botaoExclusao.focus();
  else $("search").focus();
  botaoExclusao = null;
});
campos.forEach(campo => campo.addEventListener("input", () => campo.setCustomValidity("")));
$("search").addEventListener("input", renderizarTabela);
$("dismiss-feedback").onclick = () => { $("feedback").classList.replace("d-flex", "d-none"); };

$("demo").onclick = () => {
  if (funcionarios.length) return;
  funcionarios = [
    new Funcionario("Mariana Costa", 28, "Desenvolvedora", 7200),
    new Funcionario("Rafael Lima", 32, "Designer UX", 5800),
    new Funcionario("Camila Rocha", 26, "Analista de suporte", 3800),
    new Funcionario("Pedro Mendes", 30, "Desenvolvedor", 6500),
    new Funcionario("Julia Alves", 29, "Designer UX", 5000)
  ];
  limparValidacao();
  $("search").value = "";
  concluirAlteracao("Cinco registros fictícios foram cadastrados para demonstração.");
};

const navegar = () => {
  const pagina = location.hash === "#relatorios" ? "relatorios" : "funcionarios";
  $("page-funcionarios").hidden = pagina !== "funcionarios";
  $("page-relatorios").hidden = pagina !== "relatorios";
  document.querySelectorAll("[data-page]").forEach(link => {
    const ativo = link.dataset.page === pagina;
    link.classList.toggle("active", ativo);
    if (ativo) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
};
$("go-reports").onclick = () => { location.hash = "relatorios"; };
$("go-employees").onclick = () => { location.hash = "funcionarios"; };
window.addEventListener("hashchange", () => {
  navegar();
  const titulo = location.hash === "#relatorios" ? $("heading-reports") : $("heading-employees");
  titulo.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "auto" });
});
document.querySelector(".skip-link").onclick = evento => {
  evento.preventDefault();
  const titulo = location.hash === "#relatorios" ? $("heading-reports") : $("heading-employees");
  titulo.focus({ preventScroll: true });
  titulo.scrollIntoView({ block: "start" });
};
$("new-mobile").onclick = () => {
  $("nome").focus({ preventScroll: true });
  $("form-panel").scrollIntoView({ block: "start", behavior: "smooth" });
};

funcionarios = carregar();
renderizar();
navegar();





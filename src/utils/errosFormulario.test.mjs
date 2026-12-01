import assert from "node:assert/strict";
import { test } from "node:test";
import { primeiroErro, errosDaApi, incluirMensagem, removerErros } from "./errosFormulario.mjs";
import { erroEmailRecuperacao } from "./emailRecuperacao.mjs";

test("mostra um erro por vez até corrigir todos os campos", () => {
  const campos = {
    nome: "Nome é obrigatório",
    cpf: "CPF inválido",
    endereco: { cep: "CEP inválido", numero: "Campo obrigatório", uf: "Campo obrigatório" },
  };
  assert.equal(primeiroErro(campos), "Nome é obrigatório");
  campos.nome = false;
  assert.equal(primeiroErro(campos), "CPF inválido");
  campos.cpf = false;
  assert.equal(primeiroErro(campos), "CEP — CEP inválido");
  campos.endereco.cep = undefined;
  assert.equal(primeiroErro(campos), "Número — Campo obrigatório");
  assert.equal(primeiroErro({ nome: false, endereco: { cep: undefined } }), "");
});

test("usa os erros por campo da API e mantém compatibilidade com a resposta de documento", () => {
  assert.deepEqual(errosDaApi({
    message: "E-mail inválido",
    erros: { email: "E-mail inválido", "enderecoDetalhado.cep": "CEP inválido" },
  }), { email: "E-mail inválido", endereco: { cep: "CEP inválido" } });
  assert.deepEqual(errosDaApi({ campo: "cnpj", message: "CNPJ duplicado" }), { cnpj: "CNPJ duplicado" });
  assert.deepEqual(errosDaApi({ message: "Erro geral" }), {});
});

test("uma nova notificação de erro substitui a anterior e preserva o sucesso", () => {
  const sucesso = { id: 1, tipo: "sucesso", texto: "Salvo" };
  const erroAnterior = { id: 2, tipo: "erro", texto: "Erro anterior" };
  const novoErro = { id: 3, tipo: "erro", texto: "Novo erro" };
  assert.deepEqual(incluirMensagem([sucesso, erroAnterior], novoErro), [sucesso, novoErro]);
  assert.deepEqual(removerErros([sucesso, novoErro]), [sucesso]);
});

test("recuperação exige e-mail com formato válido e aceita espaços nas bordas", () => {
  assert.equal(erroEmailRecuperacao("  "), "Informe seu e-mail.");
  for (const email of ["usuario", "usuario@host", "a..b@example.com", "a@-example.com", "a b@example.com"]) {
    assert.equal(erroEmailRecuperacao(email), "Informe um e-mail válido.");
  }
  assert.equal(erroEmailRecuperacao(" estoque+teste@example.com "), "");
});

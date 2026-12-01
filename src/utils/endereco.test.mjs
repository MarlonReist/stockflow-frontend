import assert from "node:assert/strict";
import { test } from "node:test";
import { comporEndereco, errosEndereco, formatarCep, selecionarMunicipio } from "./endereco.mjs";

const dados = { cep: "01001000", logradouro: "Praça da Sé", numero: "10", bairro: "Sé",
  uf: "SP", municipio: "São Paulo", codigoMunicipioIbge: 3550308 };

test("formata CEP e valida os campos obrigatórios", () => {
  assert.equal(formatarCep("01001000"), "01001-000");
  assert.deepEqual(errosEndereco(dados), {});
  assert.equal(errosEndereco({ ...dados, cep: "01001" }).cep, "CEP inválido");
  assert.equal(errosEndereco({ ...dados, bairro: "" }).bairro, "Campo obrigatório");
});

test("preserva dados manuais e usa os componentes da BrasilAPI", () => {
  assert.deepEqual(comporEndereco({ numero: "12", complemento: "A" }, dados, undefined, {}),
    { ...dados, cep: "01001-000", numero: "12", complemento: "A" });
  assert.equal(comporEndereco({ cep: "22222-222" }, dados, undefined, {}).logradouro, undefined);
});

test("ViaCEP atualiza a localidade e preserva os campos editados durante a consulta", () => {
  const viaCep = { logradouro: "Outra rua", bairro: "Centro", localidade: "Rio de Janeiro", uf: "RJ", ibge: "3304557" };
  const resultado = comporEndereco({ cep: "22222-222", logradouro: "Rua manual", numero: "10", complemento: "A" },
    dados, viaCep, { logradouro: true });
  assert.equal(resultado.logradouro, "Rua manual");
  assert.equal(resultado.numero, "10");
  assert.equal(resultado.complemento, "A");
  assert.equal(resultado.uf, "RJ");
  assert.equal(resultado.codigoMunicipioIbge, 3304557);
});

test("usa código IBGE antes do nome e aceita nomes sem acento", () => {
  const municipios = [{ id: 1, nome: "São Paulo" }, { id: 2, nome: "Outro município" }];
  assert.equal(selecionarMunicipio(municipios, "SAO PAULO", 2).id, 2);
  assert.equal(selecionarMunicipio(municipios, "SAO PAULO").id, 1);
});

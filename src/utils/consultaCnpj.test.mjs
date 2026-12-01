import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as esperar } from "node:timers/promises";
import {
  criarConsultaCnpj,
  dadosClienteCnpj,
  dadosFornecedorCnpj,
  preencherCamposCnpj,
} from "./consultaCnpj.mjs";

test("usa os campos existentes e preserva dados já preenchidos ou editados", () => {
  const dados = {
    razaoSocial: "EMPRESA DE TESTE", nomeFantasia: "LOJA", telefone: "1123456789",
    email: "api@example.com", endereco: { logradouro: "Rua Central", numero: "10", municipio: "São Paulo", uf: "SP" },
  };
  assert.deepEqual(dadosFornecedorCnpj(dados), { nome: "EMPRESA DE TESTE" });
  assert.deepEqual(dadosFornecedorCnpj({ nomeFantasia: "LOJA" }), { nome: "LOJA" });
  assert.deepEqual(
    preencherCamposCnpj(
      { nome: "Nome salvo", email: "", telefone: "", endereco: "", responsavelContato: "Contato" },
      dadosClienteCnpj(dados),
      { email: true },
    ),
    {
      nome: "Nome salvo", email: "", telefone: "(11) 2345-6789",
      endereco: "Rua Central, 10, São Paulo - SP", responsavelContato: "Contato",
    },
  );
});

test("consulta apenas CNPJ válido e reutiliza o resultado da mesma chave normalizada", async () => {
  const chamadas = [];
  const estados = [];
  const consulta = criarConsultaCnpj({
    buscar: async (cnpj) => {
      chamadas.push(cnpj);
      return { nomeFantasia: "Empresa" };
    },
    atualizar: (estado) => estados.push(estado),
    atraso: 0,
  });

  consulta.consultar("E2UFF");
  consulta.consultar("E2UFFDSC000136");
  await esperar(0);
  assert.deepEqual(chamadas, []);
  consulta.consultar("e2.uff.dsc/0001-35");
  consulta.consultar("E2UFFDSC000135");
  await esperar(0);
  assert.deepEqual(chamadas, ["E2UFFDSC000135"]);
  assert.ok(estados.some((estado) => estado.carregando));
  consulta.consultar("");
  consulta.consultar("E2UFFDSC000135");
  assert.deepEqual(estados.at(-1), { dados: { nomeFantasia: "Empresa" } });
  assert.equal(chamadas.length, 1);
});

test("descarta resposta antiga mesmo quando a requisição ignorar o cancelamento", async () => {
  const chamadas = new Map();
  const estados = [];
  const consulta = criarConsultaCnpj({
    buscar: (cnpj, signal) => new Promise((resolve) => chamadas.set(cnpj, { resolve, signal })),
    atualizar: (estado) => estados.push(estado),
    atraso: 0,
  });

  consulta.consultar("11222333000181");
  await esperar(0);
  consulta.consultar("E2UFFDSC000135");
  await esperar(0);
  assert.equal(chamadas.get("11222333000181").signal.aborted, true);
  chamadas.get("E2UFFDSC000135").resolve({ nomeFantasia: "Atual" });
  chamadas.get("11222333000181").resolve({ nomeFantasia: "Antiga" });
  await esperar(0);
  assert.deepEqual(estados.at(-1), { dados: { nomeFantasia: "Atual" } });
  assert.ok(!estados.some((estado) => estado.dados?.nomeFantasia === "Antiga"));
});

for (const [erro, mensagem] of [
  [{ response: { status: 404 } }, /não encontrado/],
  [{ response: { status: 503 } }, /indisponível/],
  [{ response: { status: 504 } }, /demorou/],
  [{ code: "ECONNABORTED" }, /demorou/],
  [new Error("offline"), /indisponível/],
]) {
  test(`permite preencher manualmente quando a consulta falha com ${erro.response?.status ?? erro.code ?? "offline"}`, async () => {
    let estado;
    const consulta = criarConsultaCnpj({
      buscar: async () => { throw erro; },
      atualizar: (resultado) => { estado = resultado; },
      atraso: 0,
    });
    consulta.consultar("11222333000181");
    await esperar(0);
    assert.match(estado.aviso, mensagem);
    assert.match(estado.aviso, /manualmente/);
    assert.equal(estado.dados, undefined);
  });
}

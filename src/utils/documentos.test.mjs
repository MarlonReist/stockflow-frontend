import assert from "node:assert/strict";
import { test } from "node:test";
import { IMask } from "react-imask";
import { erroDocumento, mascaraCnpj } from "./documentos.mjs";

const validos = {
  cpf: ["52998224725", "529.982.247-25", " 012.345.678-90 "],
  cnpj: [
    "11222333000181",
    "11.222.333/0001-81",
    "12.ABC.345/01DE-35",
    "12abc34501de35",
    "E2UFFDSC000135",
    "E2.UFF.DSC/0001-35",
    "00.000.000/E08G-12",
  ],
};

const invalidos = {
  cpf: ["529.982.247-24", "52998224735", "111.111.111-11", "529.982", "529x98224725", "529-982-24725"],
  cnpj: ["11.222.333/0001-82", "12.ABC.345/01DE-36", "12.ABC.345/01DE-45", "12.ABC.345/01DE-A5", "00.000.000/0000-00", "12.ABC.345/01DE", "12.ABC.345#01DE-35", "12.ßBC.345/01DE-35"],
};

for (const campo of ["cpf", "cnpj"]) {
  test(`${campo.toUpperCase()} aceita documentos válidos com e sem máscara`, () => {
    for (const documento of validos[campo]) {
      assert.equal(erroDocumento(campo, documento), "", documento);
    }
  });

  test(`${campo.toUpperCase()} rejeita dígitos incorretos, repetições e formato inválido`, () => {
    for (const documento of invalidos[campo]) {
      assert.equal(erroDocumento(campo, documento), `${campo.toUpperCase()} inválido`, documento);
    }
  });

  test(`${campo.toUpperCase()} é obrigatório`, () => {
    for (const documento of [null, undefined, "", " "]) {
      assert.equal(erroDocumento(campo, documento), `${campo.toUpperCase()} é obrigatório`);
    }
  });
}

test("máscara de CNPJ aceita letras na base e mantém os verificadores numéricos", () => {
  const mascara = IMask.createMask(mascaraCnpj);
  mascara.resolve("12abc34501de35");
  assert.equal(mascara.value, "12.ABC.345/01DE-35");
  mascara.resolve("11222333000181");
  assert.equal(mascara.value, "11.222.333/0001-81");
  mascara.resolve("E2UFFDSC000135");
  assert.equal(mascara.value, "E2.UFF.DSC/0001-35");
  mascara.resolve("12abc34501deab");
  assert.equal(mascara.isComplete, false);
  assert.equal(erroDocumento("cnpj", mascara.value), "CNPJ inválido");
});

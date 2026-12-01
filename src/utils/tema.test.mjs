import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const temaInicial = html.match(/<html[^>]+data-theme="([^"]+)"/)[1];
const inicializacao = html.match(/<script>([\s\S]+?)<\/script>/)[1];

function abrirPagina(getItem) {
  const dataset = { theme: temaInicial };
  runInNewContext(inicializacao, {
    document: { documentElement: { dataset } },
    localStorage: { getItem },
  });
  return dataset.theme;
}

test("aplica o tema salvo antes de montar o aplicativo", () => {
  for (const tema of ["claro", "escuro"]) {
    assert.equal(abrirPagina((chave) => {
      assert.equal(chave, "stockflow_theme");
      return tema;
    }), tema);
  }
  assert.ok(html.indexOf(inicializacao) < html.indexOf('type="module"'));
});

test("usa o tema Padrão com preferência ausente, inválida ou inacessível", () => {
  for (const tema of [null, "padrao", "invalido"]) {
    assert.equal(abrirPagina(() => tema), "padrao");
  }
  assert.equal(abrirPagina(() => { throw new Error("Armazenamento bloqueado"); }), "padrao");
});

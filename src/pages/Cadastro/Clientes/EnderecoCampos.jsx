import React, { useEffect, useState } from "react";
import { consultarEndereco } from "../../../services/enderecoService";
import { formatarCep, selecionarMunicipio } from "../../../utils/endereco.mjs";

const ufs = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO"
  .split(" ").sort().map((sigla) => ({ sigla, nome: sigla }));
const ordenar = (opcoes) => [...opcoes].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
const campos = [
  ["cep", "CEP", 9], ["logradouro", "Logradouro", 255], ["numero", "Número", 30],
  ["complemento", "Complemento (opcional)", 255], ["bairro", "Bairro", 255],
];

export default function EnderecoCampos({ endereco, editar, avisoCep, erros, cepRef }) {
  const [estados, setEstados] = useState(ufs);
  const [cidades, setCidades] = useState({});
  const uf = endereco.uf ?? "";

  useEffect(() => {
    let ativo = true;
    consultarEndereco("estados").then((dados) => {
      if (ativo && dados.length) setEstados(ordenar(dados));
    }).catch(() => {});
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    if (!uf) return;
    let ativo = true;
    consultarEndereco(`estados/${uf}/municipios`).then((dados) => {
      if (ativo) setCidades({ uf, opcoes: ordenar(dados) });
    }).catch(() => {
      if (ativo) setCidades({ uf, opcoes: [] });
    });
    return () => { ativo = false; };
  }, [uf]);

  const opcoes = cidades.uf === uf ? cidades.opcoes : [];
  const cidade = selecionarMunicipio(opcoes, endereco.municipio, endereco.codigoMunicipioIbge);
  const erro = (campo) => erros?.[campo] ? "input-error" : "";

  return (
    <fieldset className="cliente-endereco">
      <legend>Endereço</legend>
      <div className="cliente-endereco-grid">
        {campos.map(([campo, rotulo, maxLength]) => (
          <div key={campo} className={`form-group endereco-${campo}`}>
            <label htmlFor={`endereco-${campo}`}>{rotulo}</label>
            <input
              id={`endereco-${campo}`} name={campo} className={erro(campo)} maxLength={maxLength}
              ref={campo === "cep" ? cepRef : undefined}
              inputMode={campo === "cep" ? "numeric" : undefined}
              value={campo === "cep" ? formatarCep(endereco.cep ?? "") : endereco[campo] ?? ""}
              onChange={(e) => editar({ [campo]: campo === "cep" ? formatarCep(e.target.value) : e.target.value })}
            />
            {campo === "cep" && avisoCep && <small role="status">{avisoCep}</small>}
            {erros?.[campo] && <small className="documento-erro">{erros[campo]}</small>}
          </div>
        ))}
        <div className="form-group">
          <label htmlFor="endereco-uf">Estado</label>
          <select id="endereco-uf" name="uf" className={erro("uf")} value={uf}
            onChange={(e) => editar({ uf: e.target.value, municipio: "", codigoMunicipioIbge: null })}>
            <option value="">Selecione</option>
            {estados.map((estado) => <option key={estado.sigla} value={estado.sigla}>{estado.nome}</option>)}
          </select>
          {erros?.uf && <small className="documento-erro">{erros.uf}</small>}
        </div>
        <div className="form-group endereco-municipio">
          <label htmlFor="endereco-municipio">Cidade</label>
          {opcoes.length ? (
            <select id="endereco-municipio" name="municipio" className={erro("municipio")}
              value={cidade?.id ?? (endereco.municipio ? "manual" : "")}
              onChange={(e) => {
                if (e.target.value === "manual") return;
                const escolhida = opcoes.find(({ id }) => String(id) === e.target.value);
                editar({ municipio: escolhida?.nome ?? "", codigoMunicipioIbge: escolhida?.id ?? null });
              }}>
              <option value="">Selecione</option>
              {!cidade && endereco.municipio && <option value="manual">{endereco.municipio}</option>}
              {opcoes.map((opcao) => <option key={opcao.id} value={opcao.id}>{opcao.nome}</option>)}
            </select>
          ) : (
            <input id="endereco-municipio" name="municipio" className={erro("municipio")} maxLength={255}
              placeholder="Digite a cidade" value={endereco.municipio ?? ""}
              onChange={(e) => editar({ municipio: e.target.value, codigoMunicipioIbge: null })} />
          )}
          {erros?.municipio && <small className="documento-erro">{erros.municipio}</small>}
        </div>
      </div>
    </fieldset>
  );
}

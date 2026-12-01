import { useEffect, useState } from "react";
import { consultarEndereco } from "../../../services/enderecoService";
import { comporEndereco, normalizarCep } from "../../../utils/endereco.mjs";

export default function useEndereco(id, manual, sugestao, atualizar) {
  const [cepEditado, setCepEditado] = useState("");
  const [consulta, setConsulta] = useState({});
  const [editados, setEditados] = useState({});

  function limpar() {
    setCepEditado("");
    setConsulta({});
    setEditados({});
  }

  useEffect(() => {
    setCepEditado("");
    setConsulta({});
    setEditados({});
  }, [id]);

  const cepDaSugestao = normalizarCep(sugestao?.cep ?? "");
  const sugestaoIncompleta = sugestao && ["logradouro", "bairro", "uf", "municipio"]
    .some((campo) => !sugestao[campo]?.trim() && !manual?.[campo]?.trim());
  const cepParaConsultar = cepEditado || (manual && manual.cep === undefined && sugestaoIncompleta ? cepDaSugestao : "");

  useEffect(() => {
    if (cepParaConsultar.length !== 8) return;
    let ativo = true;
    const timer = setTimeout(async () => {
      setConsulta({ cep: cepParaConsultar, aviso: "Consultando CEP…" });
      try {
        const dados = await consultarEndereco(`cep/${cepParaConsultar}`);
        if (ativo) setConsulta({ cep: cepParaConsultar, dados });
      } catch (erro) {
        const mensagem = erro.response?.status === 404 ? "CEP não encontrado." : "Consulta de CEP indisponível.";
        if (ativo) setConsulta({ cep: cepParaConsultar, aviso: `${mensagem} Preencha o endereço manualmente.` });
      }
    }, 250);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [cepParaConsultar]);

  function editar(campos) {
    atualizar(campos);
    if ("cep" in campos) {
      setCepEditado(normalizarCep(campos.cep));
    }
    setEditados((atuais) => Object.fromEntries([
      ...Object.entries(atuais),
      ...Object.keys(campos).map((campo) => [campo, true]),
    ]));
  }

  const cepAtual = normalizarCep(manual?.cep ?? sugestao?.cep ?? "");
  const ativa = consulta.cep === cepAtual ? consulta : {};
  const protegidos = cepEditado || !sugestao ? editados : {
    ...Object.fromEntries(Object.keys(sugestao).filter((campo) => sugestao[campo]).map((campo) => [campo, true])),
    ...editados,
  };
  const endereco = manual ? comporEndereco(manual, sugestao, ativa.dados, protegidos) : null;
  return { endereco, editar, limpar, aviso: ativa.aviso };
}

import { useEffect, useState } from "react";
import { buscarDadosCnpj } from "../services/consultaCnpjService";
import { criarConsultaCnpj, preencherCamposCnpj } from "./consultaCnpj.mjs";

export default function useConsultaCnpj(id, mapearDados) {
  const [resultado, setResultado] = useState({});
  const [camposManuais, setCamposManuais] = useState({});
  const [consulta] = useState(() => criarConsultaCnpj({
    buscar: buscarDadosCnpj,
    atualizar: setResultado,
  }));

  useEffect(() => {
    setResultado({});
    setCamposManuais({});
    return consulta.cancelar;
  }, [consulta, id]);

  function marcarCampoManual(campo) {
    setCamposManuais((atuais) => atuais[campo] ? atuais : { ...atuais, [campo]: true });
  }

  function limparConsulta() {
    consulta.cancelar();
    setResultado({});
    setCamposManuais({});
  }

  function preencher(formulario) {
    if (!resultado.dados) return formulario;
    return preencherCamposCnpj(formulario, mapearDados(resultado.dados), camposManuais);
  }

  const aviso = resultado.carregando ? "Consultando CNPJ…" : resultado.aviso;
  return {
    consultar: consulta.consultar, limparConsulta, marcarCampoManual, preencher, aviso,
    endereco: resultado.dados?.endereco,
  };
}

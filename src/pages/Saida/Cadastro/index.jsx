import ErroCampo from "../../../components/ErroCampo";
import { consolidarErros, errosDaApi, incluirMensagem, removerErros } from "../../../utils/errosFormulario.mjs";
import React, { useState, useEffect, useRef } from "react";
import "./Cadastro.css";
import { cadastrarSaida } from "../../../services/saidaEstoqueService";
import { listarAlmoxarifados } from "../../../services/almoxarifadoService";
import { useNavigate } from "react-router-dom";

const saidaInicial = {
  almoxarifadoId: "",
};

const CadastroSaida = () => {
  const [saida, setSaida] = useState({ ...saidaInicial });
  const [almoxarifados, setAlmoxarifados] = useState([]);
  const [mensagens, setMensagens] = useState([]);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const almoxarifadoSelectRef = useRef(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSaida({ ...saida, [name]: value });

    if (camposInvalidos[name]) {
      setCamposInvalidos((camposAtuais) => ({
        ...camposAtuais,
        [name]: false,
      }));
    }
  };

  const mostrarMensagem = (texto, tipo) => {
    const id = `${Date.now()}-${Math.random()}`;

    setMensagens((mensagensAtuais) => incluirMensagem(mensagensAtuais, { id, texto, tipo }));

    setTimeout(() => {
      setMensagens((mensagensAtuais) =>
        mensagensAtuais.filter((mensagem) => mensagem.id !== id),
      );
    }, 3000);
  };

  useEffect(() => {
    const buscarAlmoxarifados = async () => {
      try {
        const response = await listarAlmoxarifados();
        setAlmoxarifados(response.data);
      } catch (error) {
        mostrarMensagem("Erro ao carregar almoxarifados", "erro");
      }
    };
    buscarAlmoxarifados();
  }, []);

  const validarCadastro = () => {
    const camposComErro = {};

    if (!saida.almoxarifadoId.trim()) {
      camposComErro.almoxarifadoId = "Almoxarifado é obrigatório";
    }

    setCamposInvalidos(camposComErro);
    return camposComErro;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagens(removerErros);

    const camposComErro = validarCadastro();
    if (Object.keys(camposComErro).length > 0) {
      mostrarMensagem(consolidarErros(camposComErro), "erro");

      if (!saida.almoxarifadoId.trim()) {
        almoxarifadoSelectRef.current?.focus();
      }

      return;
    }

    try {
      await cadastrarSaida(saida);
      mostrarMensagem("Saída cadastrada com sucesso", "sucesso");
      handleClear();
    } catch (error) {
      const mensagemPadrao = "Erro ao cadastrar saida.";
      const dados = error.response?.data;
      const erros = errosDaApi(dados);
      setCamposInvalidos(erros);
      mostrarMensagem(consolidarErros(erros) || dados?.message || mensagemPadrao, "erro");
      return;
    }
  };

  const handleClear = () => {
    setSaida({ ...saidaInicial });
    setCamposInvalidos({});
  };

  return (
    <div className="saida-page movimentacao-page">
      <div className="saida-header">
        <h1>Cadastro de Saída</h1>
        <p>Registre saídas de produtos do estoque</p>
      </div>
      <div className="saida-card">
        <form className="saida-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Almoxarifado</label>
            <select
              ref={almoxarifadoSelectRef}
              name="almoxarifadoId"
              value={saida.almoxarifadoId}
              onChange={handleChange}
              className={camposInvalidos.almoxarifadoId ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.almoxarifadoId)}
              aria-describedby={camposInvalidos.almoxarifadoId ? "almoxarifadoId-erro" : undefined}
            >
              <option value="">Selecione o almoxarifado</option>
              {almoxarifados.map((almoxarifado) => (
                <option key={almoxarifado.id} value={almoxarifado.id}>
                  {almoxarifado.nome}
                </option>
              ))}
            </select>
            <ErroCampo campo="almoxarifadoId" mensagem={camposInvalidos.almoxarifadoId} />
          </div>
          <div className="form-actions">
            <button type="submit">Salvar</button>
            <button
              type="button"
              onClick={() => {
                handleClear();
              }}
            >
              Limpar
            </button>
          </div>
        </form>
      </div>
      <div className="toast-container">
        {mensagens.map((mensagem) => (
          <div
            key={mensagem.id}
            className={`form-message form-message-${mensagem.tipo}`}
          >
            {mensagem.texto}
          </div>
        ))}
      </div>
    </div>
  );
};
export default CadastroSaida;

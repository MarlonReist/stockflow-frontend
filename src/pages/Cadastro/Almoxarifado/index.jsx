import ErroCampo from "../../../components/ErroCampo";
import { consolidarErros, errosDaApi, incluirMensagem, removerErros } from "../../../utils/errosFormulario.mjs";
import React, { useState, useEffect, useRef } from "react";
import "./Almoxarifado.css";
import {
  cadastrarAlmoxarifado,
  buscarAlmoxarifadoPorID,
  atualizarAlmoxarifado,
} from "../../../services/almoxarifadoService";
import { useNavigate, useParams } from "react-router-dom";

const almoxarifadoInicial = {
  nome: "",
  principal: false,
};

const Almoxarifado = () => {
  const [almoxarifado, setAlmoxarifado] = useState({ ...almoxarifadoInicial });
  const [mensagens, setMensagens] = useState([]);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const navigate = useNavigate();
  const { id } = useParams();
  const modoEdicao = Boolean(id);
  const nomeInputRef = useRef(null);

  useEffect(() => {
    if (!modoEdicao) {
      return;
    }

    const carregarAlmoxarifado = async () => {
      try {
        const response = await buscarAlmoxarifadoPorID(id);
        setAlmoxarifado(response.data);
      } catch (error) {
        mostrarMensagem("Erro ao carregar almoxarifado", "erro");
      }
    };

    carregarAlmoxarifado();
  }, [id, modoEdicao]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setAlmoxarifado({ ...almoxarifado, [name]: value });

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

  const validarAlmoxarifado = () => {
    const camposComErro = {};

    if (!almoxarifado.nome.trim()) {
      camposComErro.nome = "Nome é obrigatório";
    }

    setCamposInvalidos(camposComErro);

    return camposComErro;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagens(removerErros);

    const camposComErro = validarAlmoxarifado();
    if (Object.keys(camposComErro).length > 0) {
      mostrarMensagem(consolidarErros(camposComErro), "erro");

      if (!almoxarifado.nome.trim()) {
        nomeInputRef.current?.focus();
      }

      return;
    }

    try {
      if (modoEdicao) {
        await atualizarAlmoxarifado(id, almoxarifado);
        mostrarMensagem("Almoxarifado atualizado com sucesso", "sucesso");

        setTimeout(() => {
          navigate("/gerenciamento/almoxarifados");
        }, 1000);
      } else {
        await cadastrarAlmoxarifado(almoxarifado);
        mostrarMensagem("Almoxarifado cadastrado com sucesso", "sucesso");
        handleClear();
      }
    } catch (error) {
      const mensagemPadrao = modoEdicao
        ? "Erro ao atualizar almoxarifado."
        : "Erro ao cadastrar almoxarifado.";

      const dados = error.response?.data;
      const erros = errosDaApi(dados);
      setCamposInvalidos(erros);
      mostrarMensagem(consolidarErros(erros) || dados?.message || mensagemPadrao, "erro");
      return;
    }
  };

  const handleClear = () => {
    setAlmoxarifado({ ...almoxarifadoInicial });
    setCamposInvalidos({});
  };

  return (
    <div className="almoxarifado-page cadastro-base-page">
      <div className="almoxarifado-header cadastro-base-header">
        <h1>
          {modoEdicao ? "Editar Almoxarifado" : "Cadastro de Almoxarifado"}
        </h1>
        <p>
          {modoEdicao
            ? `Atualize os dados de ${almoxarifado.nome || "almoxarifado selecionado"}`
            : "Adicione novos almoxarifados ao sistema"}
        </p>
      </div>
      <div className="toast-container" role="status" aria-live="polite">
        {mensagens.map((mensagem) => (
          <div
            key={mensagem.id}
            className={`form-message form-message-${mensagem.tipo}`}
          >
            {mensagem.texto}
          </div>
        ))}
      </div>
      <div className="almoxarifado-card cadastro-base-card">
        <form className="almoxarifado-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nome</label>
            <input
              ref={nomeInputRef}
              type="text"
              name="nome"
              placeholder="Digite o nome do almoxarifado"
              value={almoxarifado.nome}
              onChange={handleChange}
              className={camposInvalidos.nome ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.nome)}
              aria-describedby={camposInvalidos.nome ? "nome-erro" : undefined}
            />
            <ErroCampo campo="nome" mensagem={camposInvalidos.nome} />
          </div>
          <div className="form-group almoxarifado-principal-group">
            <label className="toggle-option">
              <input
                type="checkbox"
                name="principal"
                checked={almoxarifado.principal}
                onChange={(e) =>
                  setAlmoxarifado({
                    ...almoxarifado,
                    principal: e.target.checked,
                  })
                }
              />
              <span className="toggle-control" aria-hidden="true">
                <span className="toggle-thumb" />
              </span>
              <span className="toggle-text">Almoxarifado principal</span>
            </label>
          </div>
          <div className="form-actions">
            <button type="submit">{modoEdicao ? "Atualizar" : "Salvar"}</button>
            <button
              type="button"
              onClick={() => {
                if (modoEdicao) {
                  navigate("/gerenciamento/almoxarifados");
                } else {
                  handleClear();
                }
              }}
            >
              {modoEdicao ? "Voltar" : "Limpar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Almoxarifado;

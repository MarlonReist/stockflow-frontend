import ErroCampo from "../../../components/ErroCampo";
import { consolidarErros, errosDaApi, incluirMensagem, removerErros } from "../../../utils/errosFormulario.mjs";
import React, { useState, useEffect, useRef } from "react";
import "./Colaborador.css";
import {
  cadastrarColaborador,
  buscarColaboradorPorId,
  atualizarColaborador,
} from "../../../services/colaboradorService";
import { useNavigate, useParams } from "react-router-dom";
import { IMaskInput } from "react-imask";
import { erroDocumento } from "../../../utils/documentos.mjs";

const colaboradorInicial = {
  nome: "",
  cpf: "",
  cargo: "",
  telefone: "",
};

const Colaborador = () => {
  const [colaborador, setColaborador] = useState({ ...colaboradorInicial });
  const [mensagens, setMensagens] = useState([]);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const navigate = useNavigate();
  const { id } = useParams();
  const modoEdicao = Boolean(id);
  const nomeInputRef = useRef(null);
  const cpfInputRef = useRef(null);
  const cargoInputRef = useRef(null);
  const telefoneInputRef = useRef(null);

  useEffect(() => {
    if (!modoEdicao) {
      return;
    }

    const carregarColaborador = async () => {
      try {
        const response = await buscarColaboradorPorId(id);
        setColaborador({ ...response.data, cpf: response.data.cpf ?? "" });
      } catch (error) {
        mostrarMensagem("Erro ao carregar colaborador", "erro");
      }
    };

    carregarColaborador();
  }, [id, modoEdicao]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setColaborador({ ...colaborador, [name]: value });

    if (camposInvalidos[name]) {
      setCamposInvalidos((camposAtuais) => ({
        ...camposAtuais,
        [name]: false,
      }));
    }
  };

  const handleMaskedChange = (name, value) => {
    setColaborador((colaboradorAtual) => ({
      ...colaboradorAtual,
      [name]: value,
    }));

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

  const validarColaborador = () => {
    const camposComErro = {};

    if (!colaborador.nome.trim()) {
      camposComErro.nome = "Nome é obrigatório";
    }
    const documentoInvalido = erroDocumento("cpf", colaborador.cpf);
    if (documentoInvalido) {
      camposComErro.cpf = documentoInvalido;
    }
    if (!colaborador.cargo.trim()) {
      camposComErro.cargo = "Cargo é obrigatório";
    }
    if (!colaborador.telefone.trim()) {
      camposComErro.telefone = "Telefone é obrigatório";
    }

    setCamposInvalidos(camposComErro);

    return camposComErro;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagens(removerErros);

    const camposComErro = validarColaborador();
    if (Object.keys(camposComErro).length > 0) {
      mostrarMensagem(consolidarErros(camposComErro), "erro");

      if (!colaborador.nome.trim()) {
        nomeInputRef.current?.focus();
      } else if (camposComErro.cpf) {
        cpfInputRef.current?.focus();
      } else if (!colaborador.cargo.trim()) {
        cargoInputRef.current?.focus();
      } else if (!colaborador.telefone.trim()) {
        telefoneInputRef.current?.focus();
      }

      return;
    }

    try {
      if (modoEdicao) {
        await atualizarColaborador(id, colaborador);
        mostrarMensagem("Colaborador atualizado com sucesso", "sucesso");

        setTimeout(() => {
          navigate("/gerenciamento/colaboradores");
        }, 1000);
      } else {
        await cadastrarColaborador(colaborador);
        mostrarMensagem("Colaborador cadastrado com sucesso", "sucesso");
        handleClear();
      }
    } catch (error) {
      const mensagemPadrao = modoEdicao
        ? "Erro ao atualizar colaborador."
        : "Erro ao cadastrar colaborador.";

      const dados = error.response?.data;
      const erros = errosDaApi(dados);
      setCamposInvalidos(erros);
      const campo = dados?.campo;
      if (campo === "cpf") {
        cpfInputRef.current?.focus();
      }
      mostrarMensagem(consolidarErros(erros) || dados?.message || mensagemPadrao, "erro");
      return;
    }
  };

  const handleClear = () => {
    setColaborador({ ...colaboradorInicial });
    setCamposInvalidos({});
  };

  return (
    <div className="colaborador-page cadastro-base-page">
      <div className="colaborador-header cadastro-base-header">
        <h1>{modoEdicao ? "Editar Colaborador" : "Cadastro de Colaborador"}</h1>
        <p>
          {modoEdicao
            ? `Atualize os dados de ${colaborador.nome || "colaborador selecionado"}`
            : "Adicione novos colaboradores ao sistema"}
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
      <div className="colaborador-card cadastro-base-card">
        <form className="colaborador-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nome</label>
            <input
              ref={nomeInputRef}
              type="text"
              name="nome"
              placeholder="Digite o nome do colaborador"
              value={colaborador.nome}
              onChange={handleChange}
              className={camposInvalidos.nome ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.nome)}
              aria-describedby={camposInvalidos.nome ? "nome-erro" : undefined}
            />
            <ErroCampo campo="nome" mensagem={camposInvalidos.nome} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="cpf">CPF</label>
              <IMaskInput
                id="cpf"
                inputRef={cpfInputRef}
                mask="000.000.000-00"
                name="cpf"
                placeholder="000.000.000-00"
                value={colaborador.cpf}
                onAccept={(value) => handleMaskedChange("cpf", value)}
                className={camposInvalidos.cpf ? "input-error" : ""}
                aria-invalid={Boolean(camposInvalidos.cpf)}
                aria-describedby={camposInvalidos.cpf ? "cpf-erro" : undefined}
              />
              {camposInvalidos.cpf && (
                <span id="cpf-erro" className="documento-erro" role="alert">
                  {camposInvalidos.cpf}
                </span>
              )}
            </div>
            <div className="form-group">
              <label>Cargo</label>
              <input
                ref={cargoInputRef}
                type="text"
                name="cargo"
                placeholder="Ex: Técnico, Gerente"
                value={colaborador.cargo}
                onChange={handleChange}
                className={camposInvalidos.cargo ? "input-error" : ""}
                aria-invalid={Boolean(camposInvalidos.cargo)}
                aria-describedby={camposInvalidos.cargo ? "cargo-erro" : undefined}
              />
              <ErroCampo campo="cargo" mensagem={camposInvalidos.cargo} />
            </div>
          </div>
          <div className="form-group">
            <label>Telefone</label>
            <IMaskInput
              inputRef={telefoneInputRef}
              mask="(00) 00000-0000"
              name="telefone"
              placeholder="(00) 00000-0000"
              value={colaborador.telefone}
              onAccept={(value) => handleMaskedChange("telefone", value)}
              className={camposInvalidos.telefone ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.telefone)}
              aria-describedby={camposInvalidos.telefone ? "telefone-erro" : undefined}
            />
            <ErroCampo campo="telefone" mensagem={camposInvalidos.telefone} />
          </div>
          <div className="form-actions">
            <button type="submit">{modoEdicao ? "Atualizar" : "Salvar"}</button>
            <button
              type="button"
              onClick={() => {
                if (modoEdicao) {
                  navigate("/gerenciamento/colaboradores");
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

export default Colaborador;

import ErroCampo from "../../../components/ErroCampo";
import { consolidarErros, errosDaApi, incluirMensagem, removerErros } from "../../../utils/errosFormulario.mjs";
import React, { useState, useEffect, useRef } from "react";
import "./Fornecedor.css";
import {
  cadastrarFornecedor,
  buscarFornecedorPorID,
  atualizarFornecedor,
} from "../../../services/fornecedorService";
import { useNavigate, useParams } from "react-router-dom";
import { IMaskInput } from "react-imask";
import { erroDocumento, mascaraCnpj } from "../../../utils/documentos.mjs";
import { dadosFornecedorCnpj } from "../../../utils/consultaCnpj.mjs";
import useConsultaCnpj from "../../../utils/useConsultaCnpj";

const fornecedorInicial = {
  nome: "",
  cnpj: "",
};

const Fornecedor = () => {
  const [dadosFornecedor, setFornecedor] = useState({ ...fornecedorInicial });
  const [mensagens, setMensagens] = useState([]);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const navigate = useNavigate();
  const { id } = useParams();
  const consultaCnpj = useConsultaCnpj(id, dadosFornecedorCnpj);
  const fornecedor = consultaCnpj.preencher(dadosFornecedor);
  const modoEdicao = Boolean(id);
  const nomeInputRef = useRef(null);
  const cnpjInputRef = useRef(null);

  useEffect(() => {
    if (!modoEdicao) {
      return;
    }

    const carregarFornecedor = async () => {
      try {
        const response = await buscarFornecedorPorID(id);
        setFornecedor({ ...response.data, cnpj: response.data.cnpj ?? "" });
      } catch (error) {
        mostrarMensagem("Erro ao carregar fornecedor", "erro");
      }
    };

    carregarFornecedor();
  }, [id, modoEdicao]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    consultaCnpj.marcarCampoManual(name);
    setFornecedor((atual) => ({ ...atual, [name]: value }));

    if (camposInvalidos[name]) {
      setCamposInvalidos((camposAtuais) => ({
        ...camposAtuais,
        [name]: false,
      }));
    }
  };

  const handleMaskedChange = (name, value) => {
    setFornecedor((fornecedorAtual) => ({
      ...fornecedorAtual,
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

  const validarFornecedor = () => {
    const camposComErro = {};

    if (!fornecedor.nome.trim()) {
      camposComErro.nome = "Nome é obrigatório";
    }
    const documentoInvalido = erroDocumento("cnpj", fornecedor.cnpj);
    if (documentoInvalido) {
      camposComErro.cnpj = documentoInvalido;
    }

    setCamposInvalidos(camposComErro);

    return camposComErro;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagens(removerErros);

    const camposComErro = validarFornecedor();
    if (Object.keys(camposComErro).length > 0) {
      mostrarMensagem(consolidarErros(camposComErro), "erro");

      if (!fornecedor.nome.trim()) {
        nomeInputRef.current?.focus();
      } else if (camposComErro.cnpj) {
        cnpjInputRef.current?.focus();
      }

      return;
    }

    try {
      if (modoEdicao) {
        await atualizarFornecedor(id, fornecedor);
        mostrarMensagem("Fornecedor atualizado com sucesso", "sucesso");

        setTimeout(() => {
          navigate("/gerenciamento/fornecedores");
        }, 1000);
      } else {
        await cadastrarFornecedor(fornecedor);
        mostrarMensagem("Fornecedor cadastrado com sucesso", "sucesso");
        handleClear();
      }
    } catch (error) {
      const mensagemPadrao = modoEdicao
        ? "Erro ao atualizar fornecedor."
        : "Erro ao cadastrar fornecedor.";

      const dados = error.response?.data;
      const erros = errosDaApi(dados);
      setCamposInvalidos(erros);
      const campo = dados?.campo;
      if (campo === "cnpj") {
        cnpjInputRef.current?.focus();
      }
      mostrarMensagem(consolidarErros(erros) || dados?.message || mensagemPadrao, "erro");
      return;
    }
  };

  const handleClear = () => {
    consultaCnpj.limparConsulta();
    setFornecedor({ ...fornecedorInicial });
    setCamposInvalidos({});
  };

  return (
    <div className="fornecedor-page cadastro-base-page">
      <div className="fornecedor-header cadastro-base-header">
        <h1>{modoEdicao ? "Editar Fornecedor" : "Cadastro de Fornecedores"}</h1>
        <p>
          {modoEdicao
            ? `Atualize os dados de ${fornecedor.nome || "fornecedor selecionado"}`
            : "Adicione novos fornecedores ao sistema"}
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
      <div className="fornecedor-card cadastro-base-card">
        <form className="fornecedor-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nome</label>
            <input
              ref={nomeInputRef}
              type="text"
              name="nome"
              placeholder="Digite o nome do fornecedor"
              value={fornecedor.nome}
              onChange={handleChange}
              className={camposInvalidos.nome ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.nome)}
              aria-describedby={camposInvalidos.nome ? "nome-erro" : undefined}
            />
            <ErroCampo campo="nome" mensagem={camposInvalidos.nome} />
          </div>
          <div className="form-group">
            <label htmlFor="cnpj">CNPJ</label>
            <IMaskInput
              id="cnpj"
              inputRef={cnpjInputRef}
              {...mascaraCnpj}
              name="cnpj"
              placeholder="00.000.000/0000-00"
              value={fornecedor.cnpj}
              onAccept={(value, _mask, evento) => {
                handleMaskedChange("cnpj", value);
                if (evento) consultaCnpj.consultar(value);
              }}
              className={camposInvalidos.cnpj ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.cnpj)}
              aria-describedby={camposInvalidos.cnpj ? "cnpj-erro" : undefined}
            />
            {camposInvalidos.cnpj && (
              <span id="cnpj-erro" className="documento-erro" role="alert">
                {camposInvalidos.cnpj}
              </span>
            )}
            {consultaCnpj.aviso && (
              <span className="cnpj-consulta-status" role="status">{consultaCnpj.aviso}</span>
            )}
          </div>
          <div className="form-actions">
            <button type="submit">{modoEdicao ? "Atualizar" : "Salvar"}</button>
            <button
              type="button"
              onClick={() => {
                if (modoEdicao) {
                  navigate("/gerenciamento/fornecedores");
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

export default Fornecedor;

import AvisosFormulario from "../../../components/AvisosFormulario";
import ErroCampo from "../../../components/ErroCampo";
import { errosDaApi, incluirMensagem, removerErros } from "../../../utils/errosFormulario.mjs";
import React, { useEffect, useRef, useState } from "react";
import "./Clientes.css";
import {
  cadastrarCliente,
  buscarClientePorID,
  atualizarCliente,
} from "../../../services/clientesService";
import { useNavigate, useParams } from "react-router-dom";
import { IMaskInput } from "react-imask";
import { erroDocumento, mascaraCnpj } from "../../../utils/documentos.mjs";
import { dadosClienteCnpj } from "../../../utils/consultaCnpj.mjs";
import useConsultaCnpj from "../../../utils/useConsultaCnpj";
import { errosEndereco } from "../../../utils/endereco.mjs";
import EnderecoCampos from "./EnderecoCampos";
import useEndereco from "./useEndereco";

const mascarasTelefone = [{ mask: "(00) 0000-0000" }, { mask: "(00) 00000-0000" }];

const clienteInicial = {
  tipoPessoa: "FISICA",
  nome: "",
  cpf: "",
  cnpj: "",
  responsavelContato: "",
  telefone: "",
  email: "",
  endereco: "",
  enderecoDetalhado: {},
};

const Clientes = () => {
  const [dadosCliente, setCliente] = useState({ ...clienteInicial });
  const [mensagens, setMensagens] = useState([]);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const [estruturandoLegado, setEstruturandoLegado] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const consultaCnpj = useConsultaCnpj(id, dadosClienteCnpj);
  const cliente = consultaCnpj.preencher(dadosCliente);
  const consultaEndereco = useEndereco(
    id, dadosCliente.enderecoDetalhado,
    cliente.tipoPessoa === "JURIDICA" ? consultaCnpj.endereco : undefined,
    (campos) => {
      const errosAtualizados = errosEndereco({ ...consultaEndereco.endereco, ...campos });
      setCliente((atual) => ({
        ...atual,
        enderecoDetalhado: { ...atual.enderecoDetalhado, ...campos },
      }));
      setCamposInvalidos((atuais) => ({
        ...atuais,
        endereco: Object.fromEntries(Object.entries(atuais.endereco ?? {})
          .map(([campo, erro]) => [campo, campo in campos ? errosAtualizados[campo] : erro])),
      }));
    },
  );
  const modoEdicao = Boolean(id);
  const tipoPessoaInputRef = useRef(null);
  const nomeInputRef = useRef(null);
  const cpfInputRef = useRef(null);
  const cnpjInputRef = useRef(null);
  const responsavelContatoInputRef = useRef(null);
  const telefoneInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const enderecoInputRef = useRef(null);

  useEffect(() => {
    if (!modoEdicao) {
      return;
    }

    const carregarCliente = async () => {
      try {
        const response = await buscarClientePorID(id);
        const dados = response.data;
        const tipoPessoa = dados.tipoPessoa ?? "FISICA";
        setEstruturandoLegado(false);

        setCliente({
          tipoPessoa,
          nome: dados.nome ?? "",
          cpf: tipoPessoa === "FISICA" ? (dados.cpf ?? "") : "",
          cnpj: tipoPessoa === "JURIDICA" ? (dados.cnpj ?? "") : "",
          responsavelContato:
            tipoPessoa === "JURIDICA" ? (dados.responsavelContato ?? "") : "",
          telefone: dados.telefone ?? "",
          email: dados.email ?? "",
          endereco: dados.endereco ?? "",
          enderecoDetalhado: dados.enderecoDetalhado ?? (dados.endereco ? null : {}),
        });
      } catch (error) {
        mostrarMensagem("Erro ao carregar cliente", "erro");
      }
    };

    carregarCliente();
  }, [id, modoEdicao]);

  const handleTipoPessoaChange = (e) => {
    const novoTipo = e.target.value;
    consultaCnpj.limparConsulta();

    setCliente((clienteAtual) => ({
      ...clienteAtual,
      tipoPessoa: novoTipo,
      cpf: "",
      cnpj: "",
      responsavelContato: "",
    }));

    setCamposInvalidos((camposAtuais) => ({
      ...camposAtuais,
      tipoPessoa: false,
      cpf: false,
      cnpj: false,
      responsavelContato: false,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    consultaCnpj.marcarCampoManual(name);
    setCliente((atual) => ({ ...atual, [name]: value }));

    if (camposInvalidos[name] && value.trim() && !e.target.validity.typeMismatch) {
      setCamposInvalidos((camposAtuais) => ({
        ...camposAtuais,
        [name]: false,
      }));
    }
  };

  const handleMaskedChange = (name, value) => {
    setCliente((clienteAtual) => ({
      ...clienteAtual,
      [name]: value,
    }));

    if (camposInvalidos[name] && (name === "cpf" || name === "cnpj" ? !erroDocumento(name, value) : value.trim())) {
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

  const validarCliente = (emailInvalido) => {
    const camposComErro = {};

    if (!["FISICA", "JURIDICA"].includes(cliente.tipoPessoa)) {
      camposComErro.tipoPessoa = "Selecione um tipo de pessoa válido";
    }
    if (!cliente.nome.trim()) {
      camposComErro.nome = "Nome é obrigatório";
    }
    if (!camposComErro.tipoPessoa) {
      const campo = cliente.tipoPessoa === "FISICA" ? "cpf" : "cnpj";
      const mensagem = erroDocumento(campo, cliente[campo]);
      if (mensagem) {
        camposComErro[campo] = mensagem;
      }
    }
    if (!cliente.telefone.trim()) {
      camposComErro.telefone = "Telefone é obrigatório";
    }
    if (
      cliente.tipoPessoa === "JURIDICA" &&
      !cliente.responsavelContato.trim()
    ) {
      camposComErro.responsavelContato = "Responsável pelo contato é obrigatório";
    }
    if (!cliente.email.trim()) {
      camposComErro.email = "Email é obrigatório";
    } else if (emailInvalido) {
      camposComErro.email = "Informe um e-mail válido.";
    }
    if (consultaEndereco.endereco) {
      const invalidos = errosEndereco(consultaEndereco.endereco);
      if (Object.keys(invalidos).length) {
        camposComErro.endereco = invalidos;
      }
    }

    setCamposInvalidos(camposComErro);

    return camposComErro;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagens(removerErros);

    const camposComErro = validarCliente(e.currentTarget.elements.email.validity.typeMismatch);
    if (Object.keys(camposComErro).length > 0) {

      if (!["FISICA", "JURIDICA"].includes(cliente.tipoPessoa)) {
        tipoPessoaInputRef.current?.focus();
      } else if (!cliente.nome.trim()) {
        nomeInputRef.current?.focus();
      } else if (camposComErro.cpf) {
        cpfInputRef.current?.focus();
      } else if (camposComErro.cnpj) {
        cnpjInputRef.current?.focus();
      } else if (!cliente.telefone.trim()) {
        telefoneInputRef.current?.focus();
      } else if (
        cliente.tipoPessoa === "JURIDICA" &&
        !cliente.responsavelContato.trim()
      ) {
        responsavelContatoInputRef.current?.focus();
      } else if (!cliente.email.trim()) {
        emailInputRef.current?.focus();
      } else if (camposComErro.endereco) {
        enderecoInputRef.current?.focus();
      }

      return;
    }

    const dadosEnvio = {
      tipoPessoa: cliente.tipoPessoa,
      nome: cliente.nome,
      telefone: cliente.telefone,
      email: cliente.email,
      ...(consultaEndereco.endereco
        ? { enderecoDetalhado: consultaEndereco.endereco }
        : { endereco: cliente.endereco }),
      ...(cliente.tipoPessoa === "FISICA"
        ? { cpf: cliente.cpf }
        : {
            cnpj: cliente.cnpj,
            responsavelContato: cliente.responsavelContato,
          }),
    };

    try {
      if (modoEdicao) {
        await atualizarCliente(id, dadosEnvio);
        mostrarMensagem("Cliente atualizado com sucesso", "sucesso");

        setTimeout(() => {
          navigate("/gerenciamento/clientes");
        }, 1000);
      } else {
        await cadastrarCliente(dadosEnvio);
        mostrarMensagem("Cliente cadastrado com sucesso", "sucesso");
        handleClear();
      }
    } catch (error) {
      const mensagemPadrao = modoEdicao
        ? "Erro ao atualizar cliente."
        : "Erro ao cadastrar cliente.";

      const dados = error.response?.data;
      const erros = errosDaApi(dados);
      setCamposInvalidos(erros);
      const campo = dados?.campo;
      if (campo === "cpf" || campo === "cnpj") {
        (campo === "cpf" ? cpfInputRef : cnpjInputRef).current?.focus();
      }
      if (Object.keys(erros).length === 0) mostrarMensagem(dados?.message || mensagemPadrao, "erro");
      return;
    }
  };
  const handleClear = () => {
    consultaCnpj.limparConsulta();
    consultaEndereco.limpar();
    setCliente({ ...clienteInicial });
    setCamposInvalidos({});
  };

  return (
    <div className="clientes-page cadastro-base-page">
      <div className="clientes-header cadastro-base-header">
        <h1>{modoEdicao ? "Editar Cliente" : "Cadastro de Clientes"}</h1>
        <p>
          {modoEdicao
            ? `Atualize os dados de ${cliente.nome || "cliente selecionado"}`
            : "Adicione novos clientes ao sistema"}
        </p>
      </div>
      <AvisosFormulario mensagens={mensagens} campos={camposInvalidos} />
      <div className="clientes-card cadastro-base-card">
        <form className="clientes-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="tipoPessoa">Tipo de Pessoa</label>
            <select
              id="tipoPessoa"
              ref={tipoPessoaInputRef}
              name="tipoPessoa"
              value={cliente.tipoPessoa}
              onChange={handleTipoPessoaChange}
              className={camposInvalidos.tipoPessoa ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.tipoPessoa)}
              aria-describedby={camposInvalidos.tipoPessoa ? "tipoPessoa-erro" : undefined}
            >
              <option value="FISICA">Pessoa Física</option>
              <option value="JURIDICA">Pessoa Jurídica</option>
            </select>
            <ErroCampo campo="tipoPessoa" mensagem={camposInvalidos.tipoPessoa} />
          </div>
          <div className="form-group">
            <label>
              {cliente.tipoPessoa === "JURIDICA" ? "Nome/Razão Social" : "Nome"}
            </label>
            <input
              ref={nomeInputRef}
              type="text"
              name="nome"
              placeholder={
                cliente.tipoPessoa === "JURIDICA"
                  ? "Digite o nome ou razão social da empresa"
                  : "Digite o nome do cliente"
              }
              value={cliente.nome}
              onChange={handleChange}
              className={camposInvalidos.nome ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.nome)}
              aria-describedby={camposInvalidos.nome ? "nome-erro" : undefined}
            />
            <ErroCampo campo="nome" mensagem={camposInvalidos.nome} />
          </div>
          <div className="form-row">
            {cliente.tipoPessoa === "FISICA" ? (
              <div className="form-group">
                <label htmlFor="cpf">CPF</label>
                <IMaskInput
                  key="cpf"
                  id="cpf"
                  inputRef={cpfInputRef}
                  mask="000.000.000-00"
                  name="cpf"
                  placeholder="000.000.000-00"
                  value={cliente.cpf}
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
            ) : (
              <div className="form-group">
                <label htmlFor="cnpj">CNPJ</label>
                <IMaskInput
                  key="cnpj"
                  id="cnpj"
                  inputRef={cnpjInputRef}
                  {...mascaraCnpj}
                  name="cnpj"
                  placeholder="00.000.000/0000-00"
                  value={cliente.cnpj}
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
            )}
            <div className="form-group">
              <label>Telefone</label>
              <IMaskInput
                inputRef={telefoneInputRef}
                mask={cliente.tipoPessoa === "JURIDICA" ? mascarasTelefone : "(00) 00000-0000"}
                name="telefone"
                placeholder="(00) 00000-0000"
                value={cliente.telefone}
                onAccept={(value, _mask, evento) => {
                  if (evento) consultaCnpj.marcarCampoManual("telefone");
                  if (evento || cliente.tipoPessoa === "FISICA") {
                    handleMaskedChange("telefone", value);
                  }
                }}
                className={camposInvalidos.telefone ? "input-error" : ""}
                aria-invalid={Boolean(camposInvalidos.telefone)}
                aria-describedby={camposInvalidos.telefone ? "telefone-erro" : undefined}
              />
              <ErroCampo campo="telefone" mensagem={camposInvalidos.telefone} />
            </div>
          </div>
          {cliente.tipoPessoa === "JURIDICA" && (
            <div className="form-group">
              <label htmlFor="responsavelContato">
                Responsável pelo contato
              </label>
              <input
                id="responsavelContato"
                ref={responsavelContatoInputRef}
                type="text"
                name="responsavelContato"
                placeholder="Digite o nome do responsável"
                value={cliente.responsavelContato}
                onChange={handleChange}
                className={
                  camposInvalidos.responsavelContato ? "input-error" : ""
                }
                aria-invalid={Boolean(camposInvalidos.responsavelContato)}
                aria-describedby={camposInvalidos.responsavelContato ? "responsavelContato-erro" : undefined}
              />
              <ErroCampo campo="responsavelContato" mensagem={camposInvalidos.responsavelContato} />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input
              ref={emailInputRef}
              type="email"
              name="email"
              placeholder="exemplo@email.com"
              value={cliente.email}
              onChange={handleChange}
              className={camposInvalidos.email ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.email)}
              aria-describedby={camposInvalidos.email ? "email-erro" : undefined}
            />
            <ErroCampo campo="email" mensagem={camposInvalidos.email} />
          </div>
          {consultaEndereco.endereco ? (
            <>
              {estruturandoLegado && (
                <div className="form-group">
                  <label htmlFor="endereco-legado">Endereço anterior</label>
                  <input id="endereco-legado" value={cliente.endereco} readOnly />
                  <button type="button" className="cliente-estruturar-endereco" onClick={() => {
                    consultaEndereco.limpar();
                    setCliente((atual) => ({ ...atual, enderecoDetalhado: null }));
                    setCamposInvalidos((atuais) => ({ ...atuais, endereco: undefined }));
                    setEstruturandoLegado(false);
                  }}>Manter endereço cadastrado</button>
                </div>
              )}
              <EnderecoCampos endereco={consultaEndereco.endereco} editar={consultaEndereco.editar}
                avisoCep={consultaEndereco.aviso} erros={camposInvalidos.endereco} cepRef={enderecoInputRef} />
            </>
          ) : (
            <div className="form-group">
              <label htmlFor="endereco-legado">Endereço cadastrado</label>
              <input id="endereco-legado" value={cliente.endereco} readOnly />
              <button type="button" className="cliente-estruturar-endereco"
                onClick={() => {
                  setEstruturandoLegado(true);
                  setCliente((atual) => ({ ...atual, enderecoDetalhado: {} }));
                }}>
                Estruturar endereço
              </button>
            </div>
          )}
          <div className="form-actions">
            <button type="submit">{modoEdicao ? "Atualizar" : "Salvar"}</button>
            <button
              type="button"
              onClick={() => {
                if (modoEdicao) {
                  navigate("/gerenciamento/clientes");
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

export default Clientes;

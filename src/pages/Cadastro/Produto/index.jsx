import AvisosFormulario from "../../../components/AvisosFormulario";
import ErroCampo from "../../../components/ErroCampo";
import { errosDaApi, incluirMensagem, removerErros } from "../../../utils/errosFormulario.mjs";
import React, { useState, useEffect, useRef } from "react";
import "./Produto.css";
import {
  cadastrarProduto,
  buscarProdutoPorID,
  atualizarProduto,
} from "../../../services/produtoService";
import { listarCategorias } from "../../../services/categoriaService";
import { IMaskInput } from "react-imask";
import { useNavigate, useParams } from "react-router-dom";

const produtoInicial = {
  nome: "",
  preco: "",
  categoriaId: "",
  unidadeMedida: "",
  estoqueMinimo: "",
};

const normalizarPreco = (valor) => Number(valor.replace(/\./g, "").replace(",", "."));

const Produto = () => {
  const [produto, setProduto] = useState({ ...produtoInicial });
  const [categorias, setCategorias] = useState([]);
  const [mensagens, setMensagens] = useState([]);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const navigate = useNavigate();
  const { id } = useParams();
  const modoEdicao = Boolean(id);
  const nomeInputRef = useRef(null);
  const precoInputRef = useRef(null);
  const categoriaSelectRef = useRef(null);
  const unidadeMedidaSelectRef = useRef(null);

  useEffect(() => {
    if (!modoEdicao) {
      return;
    }

    const carregarProduto = async () => {
      try {
        const response = await buscarProdutoPorID(id);
        setProduto({
          nome: response.data.nome,
          preco: String(response.data.preco.toFixed(2).replace(".", ",")),
          categoriaId: String(response.data.categoriaId),
          unidadeMedida: response.data.unidadeMedida,
          estoqueMinimo:
            response.data.estoqueMinimo === null ||
            response.data.estoqueMinimo === undefined
              ? ""
              : String(response.data.estoqueMinimo),
        });
      } catch (error) {
        mostrarMensagem("Erro ao carregar produto", "erro");
      }
    };

    carregarProduto();
  }, [id, modoEdicao]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduto({ ...produto, [name]: value });

    if (camposInvalidos[name] && (name === "estoqueMinimo" ? e.target.validity.valid : value.trim())) {
      setCamposInvalidos((camposAtuais) => ({
        ...camposAtuais,
        [name]: false,
      }));
    }
  };

  const handleMaskedChange = (name, value) => {
    setProduto((produtoAtual) => ({
      ...produtoAtual,
      [name]: value,
    }));

    if (camposInvalidos[name] && normalizarPreco(value) > 0) {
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
    const buscarCategorias = async () => {
      try {
        const response = await listarCategorias();
        setCategorias(response.data);
      } catch (error) {
        mostrarMensagem("Erro ao carregar categoria", "erro");
      }
    };
    buscarCategorias();
  }, []);

  const validarProduto = (validadeEstoque) => {
    const camposComErro = {};

    if (!produto.nome.trim()) {
      camposComErro.nome = "Nome é obrigatório";
    }
    if (!produto.preco.trim()) {
      camposComErro.preco = "Preço é obrigatório";
    } else if (normalizarPreco(produto.preco) <= 0) {
      camposComErro.preco = "Preço deve ser maior que zero";
    }
    if (!produto.categoriaId.trim()) {
      camposComErro.categoriaId = "Categoria é obrigatório";
    }
    if (!produto.unidadeMedida.trim()) {
      camposComErro.unidadeMedida = "Unidade de Medida é obrigatório";
    }
    if (validadeEstoque.badInput || validadeEstoque.rangeUnderflow || validadeEstoque.stepMismatch) {
      camposComErro.estoqueMinimo = "Informe um estoque mínimo inteiro e maior ou igual a zero.";
    }

    setCamposInvalidos(camposComErro);

    return camposComErro;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagens(removerErros);

    const produtoParaEnviar = {
      ...produto,
      preco: normalizarPreco(produto.preco),
      estoqueMinimo:
        produto.estoqueMinimo === "" ? null : Number(produto.estoqueMinimo),
    };

    const camposComErro = validarProduto(e.currentTarget.elements.estoqueMinimo.validity);
    if (Object.keys(camposComErro).length > 0) {

      if (!produto.nome.trim()) {
        nomeInputRef.current?.focus();
      } else if (camposComErro.preco) {
        precoInputRef.current?.focus();
      } else if (!produto.categoriaId.trim()) {
        categoriaSelectRef.current?.focus();
      } else if (!produto.unidadeMedida.trim()) {
        unidadeMedidaSelectRef.current?.focus();
      } else if (camposComErro.estoqueMinimo) {
        e.currentTarget.elements.estoqueMinimo.focus();
      }

      return;
    }

    try {
      if (modoEdicao) {
        await atualizarProduto(id, produtoParaEnviar);
        mostrarMensagem("Produto atualizado com sucesso", "sucesso");

        setTimeout(() => {
          navigate("/gerenciamento/produtos");
        }, 1000);
      } else {
        await cadastrarProduto(produtoParaEnviar);
        mostrarMensagem("Produto cadastrado com sucesso", "sucesso");
        handleClear();
      }
    } catch (error) {
      const mensagemPadrao = modoEdicao
        ? "Erro ao atualizar produto."
        : "Erro ao cadastrar produto.";

      const dados = error.response?.data;
      const erros = errosDaApi(dados);
      setCamposInvalidos(erros);
      if (Object.keys(erros).length === 0) mostrarMensagem(dados?.message || mensagemPadrao, "erro");
      return;
    }
  };

  const handleClear = () => {
    setProduto({ ...produtoInicial });
    setCamposInvalidos({});
  };

  return (
    <div className="produto-page cadastro-base-page">
      <div className="produto-header cadastro-base-header">
        <h1>{modoEdicao ? "Editar Produto" : "Cadastro de Produto"}</h1>
        <p>
          {modoEdicao
            ? "Atualize os dados do produto selecionado"
            : "Adicione novos produtos ao sistema"}
        </p>
      </div>
      <AvisosFormulario mensagens={mensagens} campos={camposInvalidos} />
      <div className="produto-card cadastro-base-card">
        <form className="produto-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Nome</label>
            <input
              ref={nomeInputRef}
              type="text"
              name="nome"
              placeholder="Digite o nome do produto"
              value={produto.nome}
              onChange={handleChange}
              className={camposInvalidos.nome ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.nome)}
              aria-describedby={camposInvalidos.nome ? "nome-erro" : undefined}
            />
            <ErroCampo campo="nome" mensagem={camposInvalidos.nome} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Preço</label>
              <IMaskInput
                inputRef={precoInputRef}
                mask={Number}
                scale={2}
                radix=","
                thousandsSeparator="."
                name="preco"
                placeholder="Digite o preço"
                padFractionalZeros={true}
                normalizeZeros={true}
                value={produto.preco}
                onAccept={(value) => handleMaskedChange("preco", value)}
                className={camposInvalidos.preco ? "input-error" : ""}
                aria-invalid={Boolean(camposInvalidos.preco)}
                aria-describedby={camposInvalidos.preco ? "preco-erro" : undefined}
              />
              <ErroCampo campo="preco" mensagem={camposInvalidos.preco} />
            </div>
            <div className="form-group">
              <label htmlFor="estoqueMinimo">Estoque mínimo</label>
              <input
                id="estoqueMinimo"
                type="number"
                name="estoqueMinimo"
                min="0"
                step="1"
                placeholder="Opcional"
                value={produto.estoqueMinimo}
                onChange={handleChange}
                className={camposInvalidos.estoqueMinimo ? "input-error" : ""}
                aria-invalid={Boolean(camposInvalidos.estoqueMinimo)}
                aria-describedby={camposInvalidos.estoqueMinimo ? "estoqueMinimo-erro" : undefined}
              />
              {camposInvalidos.estoqueMinimo ? (
                <ErroCampo campo="estoqueMinimo" mensagem={camposInvalidos.estoqueMinimo} />
              ) : (
                <small>Deixe em branco para não monitorar estoque mínimo.</small>
              )}
            </div>
            <div className="form-group">
              <label>Categoria</label>
              <select
                ref={categoriaSelectRef}
                name="categoriaId"
                value={produto.categoriaId}
                onChange={handleChange}
                className={camposInvalidos.categoriaId ? "input-error" : ""}
                aria-invalid={Boolean(camposInvalidos.categoriaId)}
                aria-describedby={camposInvalidos.categoriaId ? "categoriaId-erro" : undefined}
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
              <ErroCampo campo="categoriaId" mensagem={camposInvalidos.categoriaId} />
            </div>
          </div>
          <div className="form-group">
            <label>Unidade de Medida</label>
            <select
              ref={unidadeMedidaSelectRef}
              name="unidadeMedida"
              value={produto.unidadeMedida}
              onChange={handleChange}
              className={camposInvalidos.unidadeMedida ? "input-error" : ""}
              aria-invalid={Boolean(camposInvalidos.unidadeMedida)}
              aria-describedby={camposInvalidos.unidadeMedida ? "unidadeMedida-erro" : undefined}
            >
              <option value=""> Selecione uma unidade</option>
              <option value="UNIDADES">Unidades</option>
              <option value="METRO">Metro</option>
            </select>
            <ErroCampo campo="unidadeMedida" mensagem={camposInvalidos.unidadeMedida} />
          </div>
          <div className="form-actions">
            <button type="submit">{modoEdicao ? "Atualizar" : "Salvar"}</button>
            <button
              type="button"
              onClick={() => {
                if (modoEdicao) {
                  navigate("/gerenciamento/produtos");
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

export default Produto;

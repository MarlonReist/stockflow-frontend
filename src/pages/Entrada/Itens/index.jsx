import React, { useState, useEffect } from "react";
import {
  FiBox,
  FiTrash2,
  FiCheckCircle,
  FiSlash,
  FiX,
  FiChevronUp,
  FiChevronDown,
  FiChevronsLeft,
  FiChevronLeft,
  FiRefreshCw,
  FiChevronRight,
  FiChevronsRight,
} from "react-icons/fi";
import "./Itens.css";
import {
  listarEntradas,
  deletarEntrada,
  finalizarEntrada,
  cancelarEntrada,
} from "../../../services/entradaEstoqueService";
import { useNavigate } from "react-router-dom";

const ItensEntrada = () => {
  const [entradas, setEntradas] = useState([]);
  const [mensagens, setMensagens] = useState([]);
  const [busca, setBusca] = useState("");
  const [buscaData, setBuscaData] = useState("");
  const [entradaSelecionada, setEntradaSelecionada] = useState(null);
  const [acaoConfirmacao, setAcaoConfirmacao] = useState("");
  const [finalizando, setFinalizando] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [ordenacao, setOrdenacao] = useState({
    coluna: "id",
    direcao: "asc",
  });

  const itensPorPagina = 10;
  const navigate = useNavigate();

  const mostrarMensagem = (texto, tipo) => {
    const id = `${Date.now()}-${Math.random()}`;

    setMensagens((mensagensAtuais) => [
      ...mensagensAtuais,
      { id, texto, tipo },
    ]);

    setTimeout(() => {
      setMensagens((mensagensAtuais) =>
        mensagensAtuais.filter((mensagem) => mensagem.id !== id),
      );
    }, 3000);
  };

  useEffect(() => {
    const buscarEntradas = async () => {
      try {
        const response = await listarEntradas();
        setEntradas(response.data);
      } catch (error) {
        mostrarMensagem("Erro ao carregar compras", "erro");
      }
    };
    buscarEntradas();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deletarEntrada(id);
      setEntradas((entradasAtuais) =>
        entradasAtuais.filter((entrada) => entrada.id !== id),
      );

      mostrarMensagem("Compra excluída com sucesso", "sucesso");
      setEntradaSelecionada(null);
      setAcaoConfirmacao("");
    } catch (error) {
      const mensagemErro =
        error.response?.data?.message || "Erro ao excluir compra.";

      mostrarMensagem(mensagemErro, "erro");
      setEntradaSelecionada(null);
      setAcaoConfirmacao("");
    }
  };

  const handleFinalizar = async (entrada) => {
    if (finalizando) return;
    setFinalizando(true);
    try {
      const { data: entradaFinalizada } = await finalizarEntrada(entrada.id);
      setEntradas((entradasAtuais) =>
        entradasAtuais.map((entradaAtual) =>
          entradaAtual.id === entrada.id
            ? entradaFinalizada
            : entradaAtual,
        ),
      );
      mostrarMensagem("Compra finalizada com sucesso", "sucesso");
      setEntradaSelecionada(null);
      setAcaoConfirmacao("");
    } catch (error) {
      const mensagemErro =
        error.response?.data?.message || "Erro ao finalizar compra.";
      mostrarMensagem(mensagemErro, "erro");
      setEntradaSelecionada(null);
      setAcaoConfirmacao("");
    } finally {
      setFinalizando(false);
    }
  };

  const handleCancelar = async (entrada) => {
    try {
      await cancelarEntrada(entrada.id);
      setEntradas((entradasAtuais) =>
        entradasAtuais.map((entradaAtual) =>
          entradaAtual.id === entrada.id
            ? { ...entradaAtual, status: "CANCELADA" }
            : entradaAtual,
        ),
      );
      mostrarMensagem("Compra cancelada com sucesso", "sucesso");
      setEntradaSelecionada(null);
      setAcaoConfirmacao("");
    } catch (error) {
      const mensagemErro =
        error.response?.data?.message || "Erro ao cancelar compra.";
      mostrarMensagem(mensagemErro, "erro");
      setEntradaSelecionada(null);
      setAcaoConfirmacao("");
    }
  };

  const formatarMoeda = (valor) => {
    const valorNumerico = Number(valor) || 0;

    return valorNumerico.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const entradasFiltradas = entradas.filter((entrada) => {
    const buscaFormatada = busca.toLowerCase();

    const matchBusca =
      entrada.fornecedorNome.toLowerCase().includes(buscaFormatada) ||
      String(entrada.id).includes(buscaFormatada);

    const matchData = buscaData === "" || entrada.dataEntrada === buscaData;
    return matchBusca && matchData;
  });

  const handleOrdenar = (coluna) => {
    setOrdenacao((ordenacaoAtual) => {
      if (ordenacaoAtual.coluna === coluna) {
        return {
          coluna,
          direcao: ordenacaoAtual.direcao === "asc" ? "desc" : "asc",
        };
      }

      return {
        coluna,
        direcao: "asc",
      };
    });
  };

  const entradasOrdenadas = [...entradasFiltradas].sort((a, b) => {
    let valorA = a[ordenacao.coluna];
    let valorB = b[ordenacao.coluna];

    if (
      ordenacao.coluna === "id" ||
      ordenacao.coluna === "valorTotal" ||
      ordenacao.coluna === "valorTotalNotaFiscal"
    ) {
      valorA = Number(valorA);
      valorB = Number(valorB);
    } else if (ordenacao.coluna === "dataEntrada") {
      valorA = String(valorA);
      valorB = String(valorB);
    } else {
      valorA = String(valorA).toLowerCase();
      valorB = String(valorB).toLowerCase();
    }

    if (valorA < valorB) {
      return ordenacao.direcao === "asc" ? -1 : 1;
    }

    if (valorA > valorB) {
      return ordenacao.direcao === "asc" ? 1 : -1;
    }

    return 0;
  });

  const indiceInicial = (paginaAtual - 1) * itensPorPagina;
  const indiceFinal = indiceInicial + itensPorPagina;

  const entradasPaginadas = entradasOrdenadas.slice(indiceInicial, indiceFinal);

  const totalPaginas = Math.ceil(entradasOrdenadas.length / itensPorPagina);
  const inicioExibido = entradasOrdenadas.length > 0 ? indiceInicial + 1 : 0;
  const fimExibido = Math.min(indiceFinal, entradasOrdenadas.length);

  const handlePrimeiraPagina = () => {
    setPaginaAtual(1);
  };

  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      setPaginaAtual(paginaAtual - 1);
    }
  };

  const handleRecarregar = () => {
    setBusca("");
    setBuscaData("");
    setPaginaAtual(1);
  };

  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      setPaginaAtual(paginaAtual + 1);
    }
  };

  const handleUltimaPagina = () => {
    setPaginaAtual(totalPaginas);
  };

  return (
    <div className="gerenciamento-itens-page movimentacao-page">
      <div className="gerenciamento-itens-header">
        <h1>Compras</h1>
        <p>Consulte e gerencie suas compras de estoque</p>
      </div>
      <div className="gerenciamento-itens-actions">
        <input
          type="text"
          placeholder="Buscar por ID ou Fornecedor..."
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPaginaAtual(1);
          }}
        />
        <div className="date-filter-group">
          <input
            type="date"
            placeholder="Buscar por data"
            value={buscaData}
            onChange={(e) => {
              setBuscaData(e.target.value);
              setPaginaAtual(1);
            }}
          />
          <button
            type="button"
            className="clear-date-button"
            onClick={() => {
              setBuscaData("");
              setPaginaAtual(1);
            }}
          >
            <FiX />
          </button>
        </div>
        <button type="button" onClick={() => navigate("/entrada/cadastro")}>
          + Nova Compra
        </button>
        <div className="pagination-controls">
          <button
            className="first"
            onClick={handlePrimeiraPagina}
            disabled={paginaAtual === 1}
          >
            <FiChevronsLeft />
          </button>
          <button
            className="previous"
            onClick={handlePaginaAnterior}
            disabled={paginaAtual === 1}
          >
            <FiChevronLeft />
          </button>
          <button className="refresh" onClick={handleRecarregar}>
            <FiRefreshCw />
          </button>
          <button
            className="next"
            onClick={handleProximaPagina}
            disabled={totalPaginas === 0 || paginaAtual === totalPaginas}
          >
            <FiChevronRight />
          </button>
          <button
            className="last"
            onClick={handleUltimaPagina}
            disabled={totalPaginas === 0 || paginaAtual === totalPaginas}
          >
            <FiChevronsRight />
          </button>
          <span className="total-itens">
            {`${inicioExibido} - ${fimExibido} / ${entradasOrdenadas.length}`}
          </span>
        </div>
      </div>
      <div
        className="gerenciamento-itens-card"
        role="region"
        aria-label="Movimentações de estoque"
        tabIndex={0}
      >
        <table className="gerenciamento-itens-table">
          <thead>
            <tr>
              <th onClick={() => handleOrdenar("id")}>
                <span className="sortable-header">
                  ID
                  {ordenacao.coluna === "id" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th onClick={() => handleOrdenar("fornecedorNome")}>
                <span className="sortable-header">
                  Fornecedor
                  {ordenacao.coluna === "fornecedorNome" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th onClick={() => handleOrdenar("almoxarifadoNome")}>
                <span className="sortable-header">
                  Almoxarifado
                  {ordenacao.coluna === "almoxarifadoNome" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th onClick={() => handleOrdenar("numeroNotaFiscal")}>
                <span className="sortable-header">
                  NF
                  {ordenacao.coluna === "numeroNotaFiscal" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th onClick={() => handleOrdenar("valorTotalNotaFiscal")}>
                <span className="sortable-header">
                  Valor da NF
                  {ordenacao.coluna === "valorTotalNotaFiscal" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th onClick={() => handleOrdenar("dataEntrada")}>
                <span className="sortable-header">
                  Data
                  {ordenacao.coluna === "dataEntrada" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th onClick={() => handleOrdenar("status")}>
                <span className="sortable-header">
                  Status
                  {ordenacao.coluna === "status" &&
                    (ordenacao.direcao === "asc" ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    ))}
                </span>
              </th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {entradasPaginadas.map((entrada) => (
              <tr key={entrada.id}>
                <td>{entrada.id}</td>
                <td>{entrada.fornecedorNome}</td>
                <td>{entrada.almoxarifadoNome}</td>
                <td>{entrada.numeroNotaFiscal || "-"}</td>
                <td className="entrada-total-value">
                  {entrada.valorTotalNotaFiscal == null
                    ? "-"
                    : formatarMoeda(entrada.valorTotalNotaFiscal)}
                </td>
                <td>{entrada.dataEntrada}</td>
                <td>
                  <span
                    className={`entrada-status ${entrada.status === "ABERTA" ? "entrada-status-open" : entrada.status === "FINALIZADA" ? "entrada-status-finished" : "entrada-status-canceled"}`}
                  >
                    {entrada.status === "ABERTA"
                      ? "Aberta"
                      : entrada.status === "FINALIZADA"
                        ? "Finalizada"
                        : "Cancelada"}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="action-button edit-button"
                    onClick={() => navigate(`/entrada/itens/${entrada.id}`)}
                    title="Gerenciar itens da compra"
                    aria-label="Gerenciar itens da compra"
                  >
                    <FiBox />
                  </button>
                  <button
                    type="button"
                    className="action-button finish-button"
                    disabled={entrada.status !== "ABERTA"}
                    onClick={() => {
                      setEntradaSelecionada(entrada);
                      setAcaoConfirmacao("finalizar");
                    }}
                    title="Finalizar Compra"
                    aria-label="Finalizar Compra"
                  >
                    <FiCheckCircle />
                  </button>
                  <button
                    type="button"
                    className="action-button finish-cancel"
                    disabled={entrada.status !== "ABERTA"}
                    onClick={() => {
                      setEntradaSelecionada(entrada);
                      setAcaoConfirmacao("cancelar");
                    }}
                    title="Cancelar Compra"
                    aria-label="Cancelar Compra"
                  >
                    <FiSlash />
                  </button>

                  <button
                    type="button"
                    className="action-button delete-button"
                    disabled={entrada.status !== "ABERTA"}
                    onClick={() => {
                      setEntradaSelecionada(entrada);
                      setAcaoConfirmacao("excluir");
                    }}
                    title="Excluir compra"
                    aria-label="Excluir compra"
                  >
                    <FiTrash2 />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {entradaSelecionada && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            {acaoConfirmacao === "finalizar" ? (
              <h2>Finalizar compra</h2>
            ) : acaoConfirmacao === "cancelar" ? (
              <h2>Cancelar compra</h2>
            ) : (
              <h2>Excluir compra</h2>
            )}
            {acaoConfirmacao === "finalizar" ? (
              <p>
                Tem certeza que deseja finalizar{" "}
                <strong>{entradaSelecionada.id}</strong>?
              </p>
            ) : acaoConfirmacao === "cancelar" ? (
              <p>
                Tem certeza que deseja cancelar{" "}
                <strong>{entradaSelecionada.id}</strong>?
              </p>
            ) : (
              <p>
                Tem certeza que deseja excluir{" "}
                <strong>{entradaSelecionada.id}</strong>?
              </p>
            )}

            <div className="confirm-modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setEntradaSelecionada(null);
                  setAcaoConfirmacao("");
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="danger-button"
                disabled={finalizando}
                onClick={() => {
                  acaoConfirmacao === "finalizar"
                    ? handleFinalizar(entradaSelecionada)
                    : acaoConfirmacao === "cancelar"
                      ? handleCancelar(entradaSelecionada)
                      : handleDelete(entradaSelecionada.id);
                }}
              >
                {acaoConfirmacao === "finalizar"
                  ? "Finalizar"
                  : acaoConfirmacao === "cancelar"
                    ? "Cancelar"
                    : "Excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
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

export default ItensEntrada;

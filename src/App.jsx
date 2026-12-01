import { useState } from "react";
import MainLayout from "./layouts/MainLayout";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import "./styles/App.css";
import "./styles/index.css";

import Clientes from "./pages/Cadastro/Clientes";
import Categorias from "./pages/Cadastro/Categorias";
import Almoxarifado from "./pages/Cadastro/Almoxarifado";
import Fornecedor from "./pages/Cadastro/Fornecedor";
import Colaborador from "./pages/Cadastro/Colaborador";
import Produto from "./pages/Cadastro/Produto";
import TipoOrdemServico from "./pages/Cadastro/TipoOrdemServico";

import GerenciamentoClientes from "./pages/Gerenciamento/Clientes";
import GerenciamentoCategorias from "./pages/Gerenciamento/Categorias";
import GerenciamentoAlmoxarifados from "./pages/Gerenciamento/Almoxarifados";
import GerenciamentoFornecedores from "./pages/Gerenciamento/Fornecedores";
import GerenciamentoColaboradores from "./pages/Gerenciamento/Colaboradores";
import GerenciamentoProdutos from "./pages/Gerenciamento/Produtos";
import TiposOrdemServico from "./pages/Gerenciamento/TiposOrdemServico";

import CadastroEntrada from "./pages/Entrada/Cadastro";
import ItensEntrada from "./pages/Entrada/Itens";
import ItensDetalhe from "./pages/Entrada/ItensDetalhe";

import VisualizarEstoque from "./pages/Estoque/VisualizarEstoque";
import ProdutosEstoqueBaixo from "./pages/Estoque/ProdutosEstoqueBaixo";
import Transferencia from "./pages/Estoque/Transferencia";
import Conferencia from "./pages/Estoque/Conferencia";
import DetalheConferencia from "./pages/Estoque/Conferencia/Detalhe";
import Ajustes from "./pages/Estoque/Ajustes";

import OrdemServico from "./pages/OrdemServico";
import CadastroOrdemServico from "./pages/OrdemServico/Cadastro";
import Relatorios from "./pages/Relatorios/ListaRelatorios";
import HistoricoMovimentacoes from "./pages/Relatorios/HistoricoMovimentacoes";
import RelatoriosTecnicos from "./pages/Relatorios/OrdensServico";
import AtendimentosColaborador from "./pages/Relatorios/OrdensServico/AtendimentosColaborador";
import ResumoResponsavel from "./pages/Relatorios/OrdensServico/ResumoResponsavel";
import AtendimentosTipo from "./pages/Relatorios/OrdensServico/AtendimentosTipo";
import TempoAtendimento from "./pages/Relatorios/OrdensServico/TempoAtendimento";
import PendentesAgendadas from "./pages/Relatorios/OrdensServico/PendentesAgendadas";
import AguardandoConferencia from "./pages/Relatorios/OrdensServico/AguardandoConferencia";
import Canceladas from "./pages/Relatorios/OrdensServico/Canceladas";
import StatusAtual from "./pages/Relatorios/OrdensServico/StatusAtual";
import HistoricoCliente from "./pages/Relatorios/OrdensServico/HistoricoCliente";
import MateriaisUtilizados from "./pages/Relatorios/OrdensServico/MateriaisUtilizados";
import Dashboard from "./pages/Dashboard";

import Acessos from "./pages/Acessos";
import AtivarConta from "./pages/Auth/AtivarConta";
import Login from "./pages/Auth/Login";
import RedefinirSenha from "./pages/Auth/RedefinirSenha";

import Perfil from "./pages/Perfil";

import PrivateRoute from "./components/PrivateRoute";
import "./pages/Cadastro/CadastroResponsivo.css";
import "./pages/Gerenciamento/GerenciamentoResponsivo.css";
import "./styles/MovimentacaoResponsivo.css";
import "./styles/Pagination.css";

function App() {
  const [tema, setTema] = useState(() => document.documentElement.dataset.theme);
  const location = useLocation();
  const token = localStorage.getItem("stockflow_token");
  const rotasPublicas = ["/login", "/ativar-conta", "/redefinir-senha"];
  const rotaPublica =
    rotasPublicas.includes(location.pathname) || location.pathname === "/";

  function selecionarTema(novoTema) {
    document.documentElement.dataset.theme = novoTema;
    setTema(novoTema);

    try {
      localStorage.setItem("stockflow_theme", novoTema);
    } catch {
      // A escolha ainda vale na página se o armazenamento estiver bloqueado.
    }
  }

  return (
    <div className="app-container">
      {!rotaPublica && <MainLayout tema={tema} selecionarTema={selecionarTema} />}

      <div className={rotaPublica ? "content public-content" : "content"}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/ativar-conta" element={<AtivarConta />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route
            path="/"
            element={<Navigate to={token ? "/dashboard" : "/login"} replace />}
          />

          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/meu-perfil" element={<Perfil tema={tema} selecionarTema={selecionarTema} />} />

            <Route path="/clientes" element={<Clientes />} />
            <Route path="/categorias" element={<Categorias />} />
            <Route path="/almoxarifados" element={<Almoxarifado />} />
            <Route path="/fornecedores" element={<Fornecedor />} />
            <Route path="/colaboradores" element={<Colaborador />} />
            <Route path="/produtos" element={<Produto />} />

            <Route
              path="/gerenciamento/clientes"
              element={<GerenciamentoClientes />}
            />
            <Route path="/clientes/editar/:id" element={<Clientes />} />
            <Route
              path="/gerenciamento/categorias"
              element={<GerenciamentoCategorias />}
            />
            <Route path="/categorias/editar/:id" element={<Categorias />} />
            <Route
              path="/gerenciamento/almoxarifados"
              element={<GerenciamentoAlmoxarifados />}
            />
            <Route
              path="/almoxarifados/editar/:id"
              element={<Almoxarifado />}
            />
            <Route
              path="/gerenciamento/fornecedores"
              element={<GerenciamentoFornecedores />}
            />
            <Route path="/fornecedores/editar/:id" element={<Fornecedor />} />
            <Route
              path="/gerenciamento/colaboradores"
              element={<GerenciamentoColaboradores />}
            />
            <Route path="/colaboradores/editar/:id" element={<Colaborador />} />
            <Route
              path="/gerenciamento/produtos"
              element={<GerenciamentoProdutos />}
            />
            <Route path="/produtos/editar/:id" element={<Produto />} />

            <Route path="/entrada/cadastro" element={<CadastroEntrada />} />
            <Route path="/entrada/itens" element={<ItensEntrada />} />
            <Route path="/entrada/itens/:id" element={<ItensDetalhe />} />

            <Route
              path="/saida/*"
              element={
                <Navigate to="/relatorios/historico-movimentacoes" replace />
              }
            />

            <Route path="/estoque/visualizar" element={<VisualizarEstoque />} />
            <Route path="/estoque/baixo" element={<ProdutosEstoqueBaixo />} />
            <Route path="/estoque/transferencia" element={<Transferencia />} />

            <Route path="/os" element={<OrdemServico />} />
            <Route path="/os/cadastro" element={<CadastroOrdemServico />} />
            <Route path="/os/editar/:id" element={<CadastroOrdemServico />} />

            <Route path="/relatorios" element={<Relatorios />} />
            <Route
              path="/relatorios/historico-movimentacoes"
              element={<HistoricoMovimentacoes />}
            />
          </Route>

          <Route element={<PrivateRoute perfisPermitidos={["ADMIN"]} />}>
            <Route
              path="/relatorios/tecnicos"
              element={<RelatoriosTecnicos />}
            />
            <Route
              path="/relatorios/tecnicos/atendimentos-colaborador"
              element={<AtendimentosColaborador />}
            />
            <Route
              path="/relatorios/tecnicos/resumo-responsavel"
              element={<ResumoResponsavel />}
            />
            <Route
              path="/relatorios/tecnicos/atendimentos-tipo"
              element={<AtendimentosTipo />}
            />
            <Route
              path="/relatorios/tecnicos/tempo-atendimento"
              element={<TempoAtendimento />}
            />
            <Route
              path="/relatorios/tecnicos/pendentes-agendadas"
              element={<PendentesAgendadas />}
            />
            <Route
              path="/relatorios/tecnicos/aguardando-conferencia"
              element={<AguardandoConferencia />}
            />
            <Route
              path="/relatorios/tecnicos/canceladas"
              element={<Canceladas />}
            />
            <Route
              path="/relatorios/tecnicos/status-atual"
              element={<StatusAtual />}
            />
            <Route
              path="/relatorios/tecnicos/historico-cliente"
              element={<HistoricoCliente />}
            />
            <Route
              path="/relatorios/tecnicos/materiais-utilizados"
              element={<MateriaisUtilizados />}
            />
            <Route path="/acessos" element={<Acessos />} />
            <Route path="/tipos-os" element={<TipoOrdemServico />} />
            <Route path="/tipos-os/editar/:id" element={<TipoOrdemServico />} />
            <Route
              path="/gerenciamento/tipos-os"
              element={<TiposOrdemServico />}
            />
            <Route path="/estoque/conferencias" element={<Conferencia />} />
            <Route path="/estoque/ajustes" element={<Ajustes />} />
            <Route
              path="/estoque/conferencias/:id"
              element={<DetalheConferencia />}
            />
          </Route>
        </Routes>
      </div>
    </div>
  );
}

export default App;

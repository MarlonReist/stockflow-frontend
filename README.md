# StockFlow Web

**Painel administrativo para controlar estoque e acompanhar ordens de serviço em empresas de telecomunicações.** A equipe cadastra produtos e almoxarifados, agenda o atendimento, acompanha o que o técnico registrou no aplicativo e finaliza a ordem após a conferência.

Projeto de conclusão do Bacharelado em Sistemas de Informação da Faculdade de Apucarana (FAP), 2026. Desenvolvido por [Marlon Milton dos Reis](https://github.com/MarlonReist).

**Repositórios** · [API](https://github.com/MarlonReist/stockflow-api) · **Frontend web** · [Aplicativo Android](https://github.com/MarlonReist/stockflow-android)

## O que dá para fazer no painel

| Módulo | O que você pode ver |
| --- | --- |
| **Estoque** | Cadastrar produtos e almoxarifados, registrar compras com nota fiscal, consultar saldo e estoque mínimo, transferir materiais, conferir contagens físicas e registrar ajustes. |
| **Ordens de serviço (OS)** | Abrir e agendar atendimentos, acompanhar status, revisar materiais e anexos, conferir a conclusão técnica e finalizar a OS. |
| **Clientes e fornecedores** | Cadastrar e editar registros com validação de CPF/CNPJ, consultar CNPJ e endereço para auxiliar o preenchimento e revisar o histórico do roteador principal do cliente conforme o perfil. |
| **Indicadores e relatórios** | Consultar o painel de indicadores, acompanhar o histórico de movimentações e filtrar relatórios por técnico, tipo, status ou período, conforme a tela. |
| **Acessos** | Gerenciar usuários, enviar convites e controlar o acesso administrativo por perfil. |

## Uma demonstração em três passos

1. Cadastre um produto, uma categoria, um fornecedor e um almoxarifado. Registre uma compra e confira se o saldo aparece no estoque.
2. Abra uma OS para um cliente e atribua um técnico. No Android, registre o consumo de material, anexe uma evidência e conclua com a observação e os dados do roteador principal quando exigidos.
3. Volte ao painel para conferir e finalizar a OS. Consulte o histórico de movimentações e os relatórios para acompanhar o que foi registrado.

## Como o frontend é organizado

O React monta as telas e o React Router organiza a navegação. As rotas privadas usam as informações da sessão e do perfil para controlar o acesso na interface. O cliente Axios envia o token JWT à API, que aplica as permissões e valida os dados antes de gravá-los. Na execução em Docker, o Nginx entrega o frontend e encaminha `/api/` ao backend.

**Tecnologias** · React 19 · JavaScript · Vite 8 · React Router · Axios · TanStack Table · Recharts · react-imask · Nginx.

| O que você quer ver | Código |
| --- | --- |
| Navegação e perfis de acesso | [Rotas do aplicativo](src/App.jsx) · [PrivateRoute](src/components/PrivateRoute.jsx) |
| Comunicação autenticada com a API | [Cliente Axios](src/services/api.js) |
| Conferência de estoque | [Lista e formulário](src/pages/Estoque/Conferencia/index.jsx) · [Detalhe da conferência](src/pages/Estoque/Conferencia/Detalhe/index.jsx) |
| Conferência administrativa do atendimento | [ConferenciaOSTab](src/pages/OrdemServico/components/ConferenciaOSTab.jsx) |
| Validação de documentos e tratamento de formulários | [Utilitários e testes](src/utils) |
| Proxy HTTP em Docker | [Configuração do Nginx](nginx.conf) |

## Executar localmente

### Opção 1 · Ambiente completo com Docker

Siga o [guia da API](https://github.com/MarlonReist/stockflow-api#executar-localmente) para subir MySQL, backend e frontend e criar a primeira conta local. O painel fica em [localhost:5173](http://localhost:5173). O Compose do backend espera encontrar este repositório em uma pasta vizinha chamada `stockflow-front`.

### Opção 2 · Frontend com Vite

Use Node.js 22.12+ na série 22 ou uma versão posterior compatível com o Vite. Deixe a API rodando em `http://localhost:8080` e mantenha a porta `5173` livre para o Vite. Se estiver usando o Compose, suba somente `mysql` e `backend` para reservar a porta do painel ao Vite.

```bash
git clone https://github.com/MarlonReist/stockflow-frontend.git
cd stockflow-frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Abra [localhost:5173](http://localhost:5173). O `.env` do repositório define `VITE_BASE_URL=http://localhost:8080`. Se precisar sobrescrever essa URL para desenvolvimento, use `.env.local` e reinicie o Vite. A configuração de CORS do backend, que controla quais origens do navegador podem chamá-lo diretamente, permite `http://localhost:5173`.

## Testes e build

```bash
npm test
npm run build
```

O `npm test` usa o executor nativo do Node.js para verificar CPF e CNPJ, preenchimento com dados de consultas de CNPJ e endereço, erros de formulários e persistência do tema. O `npm run build` gera os arquivos estáticos em `dist/`.

Na validação complementar da pré-banca de **01/12/2026**, foram aprovados os **25 testes de frontend** e os **118 de backend**, totalizando **143 de 143** naquela execução.

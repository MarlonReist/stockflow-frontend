import { erroDocumento } from "./documentos.mjs";

const texto = (valor) => valor?.trim() ?? "";

export function dadosFornecedorCnpj(dados) {
  return { nome: texto(dados.razaoSocial) || texto(dados.nomeFantasia) };
}

export function dadosClienteCnpj(dados) {
  const { logradouro, numero, complemento, bairro, municipio, uf, cep } = dados.endereco ?? {};
  const localidade = [municipio, uf].map(texto).filter(Boolean).join(" - ");
  const endereco = [logradouro, numero, complemento, bairro, localidade, cep]
    .map(texto)
    .filter(Boolean)
    .join(", ");
  const telefone = texto(dados.telefone).replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");

  return { ...dadosFornecedorCnpj(dados), telefone, email: texto(dados.email), endereco };
}

export function preencherCamposCnpj(formulario, sugestoes, camposManuais) {
  const dados = { ...formulario };
  for (const [campo, valor] of Object.entries(sugestoes)) {
    if (valor && !camposManuais[campo] && !texto(formulario[campo])) {
      dados[campo] = valor;
    }
  }
  return dados;
}

export function criarConsultaCnpj({ buscar, atualizar, atraso = 300 }) {
  const cache = new Map();
  let cnpjAtual;
  let pendente;
  let timer;

  function cancelar() {
    clearTimeout(timer);
    pendente?.abort();
    cnpjAtual = undefined;
  }

  function consultar(valor) {
    const cnpj = erroDocumento("cnpj", valor)
      ? ""
      : valor.trim().replace(/[./-]/g, "").toUpperCase();
    if (cnpj === cnpjAtual) return;

    cancelar();
    cnpjAtual = cnpj;
    atualizar({});
    if (!cnpj) return;
    if (cache.has(cnpj)) {
      atualizar(cache.get(cnpj));
      return;
    }

    const { signal } = (pendente = new AbortController());
    timer = setTimeout(async () => {
      atualizar({ carregando: true });
      try {
        const dados = await buscar(cnpj, signal);
        if (signal.aborted) return;
        const resultado = { dados };
        cache.set(cnpj, resultado);
        atualizar(resultado);
      } catch (erro) {
        if (signal.aborted) return;
        const status = erro.response?.status;
        let mensagem = "Consulta de CNPJ indisponível.";
        if (status === 404) mensagem = "CNPJ não encontrado na BrasilAPI.";
        if (status === 504 || erro.code === "ECONNABORTED") mensagem = "A consulta de CNPJ demorou demais.";
        const resultado = { aviso: `${mensagem} Você pode preencher os dados manualmente.` };
        if (status === 404) cache.set(cnpj, resultado);
        atualizar(resultado);
      }
    }, atraso);
  }

  return { consultar, cancelar };
}

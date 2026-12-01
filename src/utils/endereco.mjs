export const camposObrigatoriosEndereco = ["cep", "logradouro", "numero", "bairro", "uf", "municipio"];

export const normalizarCep = (valor = "") => valor.replace(/\D/g, "");

export function formatarCep(valor = "") {
  return normalizarCep(valor).slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
}

export function errosEndereco(endereco) {
  const erros = {};
  for (const campo of camposObrigatoriosEndereco) {
    if (!endereco[campo]?.trim()) erros[campo] = "Campo obrigatório";
  }
  if (endereco.cep && !/^\d{5}-?\d{3}$/.test(endereco.cep)) erros.cep = "CEP inválido";
  return erros;
}

export function selecionarMunicipio(municipios, nome, codigo) {
  const chave = (valor) => valor?.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
  return municipios.find((municipio) => municipio.id === Number(codigo))
    ?? municipios.find((municipio) => chave(municipio.nome) === chave(nome));
}

export function comporEndereco(manual, brasilApi, consultaCep, editados) {
  const mesmoCep = manual.cep === undefined || normalizarCep(manual.cep) === normalizarCep(brasilApi?.cep ?? "");
  const dados = {
    ...(mesmoCep && brasilApi ? { ...brasilApi, cep: formatarCep(brasilApi.cep ?? "") } : {}),
    ...manual,
  };
  if (manual.uf !== undefined && manual.uf !== brasilApi?.uf) {
    dados.municipio = manual.municipio ?? "";
    dados.codigoMunicipioIbge = manual.codigoMunicipioIbge ?? null;
  } else if (manual.municipio !== undefined && manual.municipio !== brasilApi?.municipio) {
    dados.codigoMunicipioIbge = manual.codigoMunicipioIbge ?? null;
  }
  const viaCep = {
    logradouro: consultaCep?.logradouro, bairro: consultaCep?.bairro,
    municipio: consultaCep?.localidade, uf: consultaCep?.uf,
    codigoMunicipioIbge: consultaCep?.ibge ? Number(consultaCep.ibge) : null,
  };
  for (const [campo, valor] of Object.entries(viaCep)) {
    if (!editados[campo] && valor) dados[campo] = valor;
  }
  if (consultaCep?.localidade && !editados.municipio && !consultaCep.ibge) {
    dados.codigoMunicipioIbge = null;
  }
  return dados;
}

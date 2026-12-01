const rotulosEndereco = {
  cep: "CEP",
  logradouro: "Logradouro",
  numero: "Número",
  complemento: "Complemento",
  bairro: "Bairro",
  uf: "Estado",
  municipio: "Cidade",
};

export function consolidarErros(campos) {
  const { endereco, ...erros } = campos;
  const mensagensEndereco = typeof endereco === "string"
    ? [endereco]
    : Object.entries(endereco ?? {}).map(
        ([campo, mensagem]) => (rotulosEndereco[campo] ?? campo) + " — " + mensagem,
      );
  return [...new Set([...Object.values(erros), ...mensagensEndereco].filter(Boolean))].join("\n");
}

export function errosDaApi(dados) {
  const entradas = Object.entries(dados?.erros ?? {});
  if (entradas.length === 0 && dados?.campo && dados.message) {
    entradas.push([dados.campo, dados.message]);
  }

  const campos = Object.fromEntries(
    entradas.filter(([campo, mensagem]) =>
      !campo.startsWith("enderecoDetalhado.") && typeof mensagem === "string"),
  );
  const endereco = Object.fromEntries(
    entradas.filter(([campo, mensagem]) =>
      campo.startsWith("enderecoDetalhado.") && typeof mensagem === "string")
      .map(([campo, mensagem]) => [campo.slice("enderecoDetalhado.".length), mensagem]),
  );
  if (Object.keys(endereco).length > 0) campos.endereco = endereco;
  return campos;
}

export function removerErros(mensagens) {
  return mensagens.filter((mensagem) => mensagem.tipo !== "erro");
}

export function incluirMensagem(mensagens, novaMensagem) {
  return [...(novaMensagem.tipo === "erro" ? removerErros(mensagens) : mensagens), novaMensagem];
}

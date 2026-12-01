const formatos = {
  cpf: /^[0-9]{11}$|^[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}$/,
  cnpj: /^[A-Za-z0-9]{12}[0-9]{2}$|^[A-Za-z0-9]{2}\.[A-Za-z0-9]{3}\.[A-Za-z0-9]{3}\/[A-Za-z0-9]{4}-[0-9]{2}$/,
};

export const mascaraCnpj = {
  mask: "AA.AAA.AAA/AAAA-00",
  definitions: { A: /[A-Za-z0-9]/ },
  prepareChar: (caractere) =>
    /[a-z]/.test(caractere) ? caractere.toUpperCase() : caractere,
};

function digitoConfere(documento, posicao, reiniciarPeso) {
  let soma = 0;
  let peso = 2;

  for (let i = posicao - 1; i >= 0; i--) {
    soma += (documento.charCodeAt(i) - 48) * peso;
    peso = reiniciarPeso && peso === 9 ? 2 : peso + 1;
  }

  const resto = soma % 11;
  const esperado = resto < 2 ? 0 : 11 - resto;
  return Number(documento[posicao]) === esperado;
}

export function erroDocumento(campo, valor) {
  const nome = campo.toUpperCase();
  const texto = valor?.trim() ?? "";
  if (!texto) return `${nome} é obrigatório`;
  if (!formatos[campo].test(texto)) return `${nome} inválido`;

  const documento = texto.replace(/[./-]/g, "").toUpperCase();
  const ehCnpj = campo === "cnpj";
  const base = ehCnpj ? 12 : 9;
  if (
    /^(.)\1+$/.test(documento) ||
    !digitoConfere(documento, base, ehCnpj) ||
    !digitoConfere(documento, base + 1, ehCnpj)
  ) {
    return `${nome} inválido`;
  }
  return "";
}

import api from "./api";

const consultas = new Map();

export function consultarEndereco(caminho) {
  if (!consultas.has(caminho)) {
    consultas.set(caminho, api.get(`/consultas/endereco/${caminho}`, { timeout: 7500 })
      .then(({ data }) => data)
      .catch((erro) => {
        consultas.delete(caminho);
        throw erro;
      }));
  }
  return consultas.get(caminho);
}

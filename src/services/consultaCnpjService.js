import api from "./api";

export async function buscarDadosCnpj(cnpj, signal) {
  const { data } = await api.get("/consultas/cnpj", {
    params: { cnpj },
    signal,
    timeout: 8000,
  });
  return data;
}

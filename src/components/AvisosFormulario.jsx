import { primeiroErro } from "../utils/errosFormulario.mjs";

export default function AvisosFormulario({ campos, mensagens }) {
  const erro = primeiroErro(campos);

  return (
    <div className="toast-container" role="status" aria-live="polite" aria-atomic="true">
      {erro && <div className="form-message form-message-erro">{erro}</div>}
      {mensagens
        .filter((mensagem) => !erro || mensagem.tipo !== "erro")
        .map(({ id, texto, tipo }) => (
          <div key={id} className={`form-message form-message-${tipo}`}>
            {texto}
          </div>
        ))}
    </div>
  );
}

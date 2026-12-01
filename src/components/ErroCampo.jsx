export default function ErroCampo({ campo, mensagem }) {
  if (typeof mensagem !== "string" || !mensagem) return null;
  return <small id={campo + "-erro"} className="erro-campo">{mensagem}</small>;
}

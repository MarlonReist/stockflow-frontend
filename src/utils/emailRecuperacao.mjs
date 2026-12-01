const formatoEmail =
  /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_\x60{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;

export function erroEmailRecuperacao(email) {
  const endereco = email.trim();
  if (!endereco) return "Informe seu e-mail.";
  return formatoEmail.test(endereco) ? "" : "Informe um e-mail válido.";
}

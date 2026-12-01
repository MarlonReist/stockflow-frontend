import { useState } from "react";
import { FiCheck, FiMonitor, FiMoon, FiSun } from "react-icons/fi";

const temas = [
  { id: "padrao", rotulo: "Padrão", Icone: FiMonitor },
  { id: "claro", rotulo: "Claro", Icone: FiSun },
  { id: "escuro", rotulo: "Escuro", Icone: FiMoon },
];

export default function SeletorTema() {
  const raiz = document.documentElement;
  const [tema, setTema] = useState(() => raiz.dataset.theme ?? "padrao");

  function selecionarTema(novoTema) {
    raiz.dataset.theme = novoTema;
    setTema(novoTema);
    try {
      localStorage.setItem("stockflow_theme", novoTema);
    } catch {
      // A escolha ainda vale na página se o armazenamento estiver bloqueado.
    }
  }

  return (
    <fieldset className="perfil-card perfil-temas">
      <legend>Aparência</legend>
      <div className="perfil-temas-opcoes">
        {temas.map(({ id, rotulo, Icone }) => (
          <label key={id} className="perfil-tema-opcao">
            <input
              type="radio"
              name="tema-stockflow"
              value={id}
              checked={tema === id}
              onChange={() => selecionarTema(id)}
            />
            <span>
              <Icone aria-hidden="true" />
              {rotulo}
              {tema === id && <FiCheck className="perfil-tema-check" aria-hidden="true" />}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

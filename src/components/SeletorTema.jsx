import { useId } from "react";
import { FiCheck, FiChevronRight, FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import "./SeletorTema.css";

const temas = [
  { id: "padrao", rotulo: "Padrão", Icone: FiMonitor },
  { id: "claro", rotulo: "Claro", Icone: FiSun },
  { id: "escuro", rotulo: "Escuro", Icone: FiMoon },
];

export function AtalhoTema({ tema, onChange }) {
  const id = useId();
  const { Icone, rotulo } = temas.find((opcao) => opcao.id === tema);

  return (
    <div className="atalho-tema">
      <button type="button" className="atalho-tema-botao" popoverTarget={id} aria-label={`Tema atual: ${rotulo}. Alterar tema`}>
        <Icone aria-hidden="true" />
        <span>Tema</span>
        <FiChevronRight className="atalho-tema-seta" aria-hidden="true" />
      </button>
      <div popover="auto" id={id} className="atalho-tema-painel">
        <SeletorTema tema={tema} onChange={onChange} compacto />
      </div>
    </div>
  );
}

export default function SeletorTema({ tema, onChange, compacto = false }) {
  const grupo = useId();

  return (
    <fieldset className={compacto ? "seletor-tema-compacto" : "perfil-card perfil-temas"}>
      <legend>{compacto ? "Tema" : "Aparência"}</legend>
      <div className="tema-opcoes">
        {temas.map(({ id, rotulo, Icone }) => (
          <label key={id} className="tema-opcao">
            <input
              type="radio"
              name={grupo}
              value={id}
              checked={tema === id}
              onChange={() => onChange(id)}
            />
            <span>
              <Icone aria-hidden="true" />
              {rotulo}
              {tema === id && <FiCheck className="tema-check" aria-hidden="true" />}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

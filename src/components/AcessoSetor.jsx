import { useId, useState } from "react";
import { PERGUNTA_SETOR4, senhaSetor3Valida, senhaSetor4Valida } from "../lib/progress.js";

/**
 * Porta de entrada dos setores 03 e 04.
 *
 * O setor já está desbloqueado pelo conteúdo e pelo cooldown, mas os pacotes
 * só aparecem depois da senha. A senha não aparece em descrição, artefato ou
 * pista: é uma porta narrativa, não uma resposta de enigma.
 */
export default function AcessoSetor({ setor = 3, onLiberar }) {
  const id = useId();
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const setor4 = setor === 4;
  const numero = String(setor).padStart(2, "0");
  const valida = setor4 ? senhaSetor4Valida : senhaSetor3Valida;

  function enviar(evento) {
    evento.preventDefault();
    if (!valida(senha)) {
      setErro("Senha incorreta. O canal continua lacrado.");
      return;
    }
    setErro("");
    onLiberar();
  }

  return (
    <form className="acesso" onSubmit={enviar}>
      <span className="label">setor {numero} · acesso restrito</span>
      <h3 className="acesso__title">Este setor exige uma senha.</h3>
      {setor4 ? (
        <p className="acesso__pergunta">
          <span className="label">pergunta de acesso</span>
          {PERGUNTA_SETOR4}
        </p>
      ) : null}
      <p className="acesso__sub">
        Para acessar os enigmas deste setor, é necessária uma senha. O restante
        do arquivo continua disponível.
      </p>

      <div className="acesso__linha">
        <label className="acesso__campo-wrap" htmlFor={`${id}-senha`}>
          <span className="label">senha do canal</span>
          <input
            id={`${id}-senha`}
            className="acesso__campo"
            type="password"
            value={senha}
            onChange={(evento) => {
              setSenha(evento.target.value);
              if (erro) setErro("");
            }}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={erro ? `${id}-erro` : undefined}
          />
        </label>
        <button className="btn acesso__btn" type="submit">
          liberar enigmas
        </button>
      </div>

      {erro ? (
        <p className="msg msg--deny" id={`${id}-erro`} role="alert">
          {erro}
        </p>
      ) : null}
    </form>
  );
}

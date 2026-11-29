import { useCallback, useEffect, useRef } from "react";

/**
 * Peças comuns das verificações de pista.
 *
 * As oito verificações são curtas (10–30 s): a pista é o prêmio, não a prova.
 * Todas recebem `fase` e `onWin` do mesmo jeito que os ensaios do Acesso
 * Forçado, então o modal de pista não precisa saber qual jogo abriu.
 */

export function Moldura({ fase, children, dica }) {
  return (
    <div className="inst ens">
      <header className="inst__head">
        <span className="inst__id">
          {fase.cod} / {fase.func}
        </span>
        <h3 className="inst__title">{fase.nome}</h3>
        {dica ? <p className="inst__desc">{dica}</p> : null}
      </header>
      {children}
    </div>
  );
}

export const ok = (msg) => <p className="ens__ok">{msg}</p>;

/** Dispara onWin uma única vez, depois de um respiro para a UI mostrar o acerto. */
export function useVitoria(onWin, atraso = 420) {
  const fim = useRef(false);
  const timer = useRef(0);
  const ref = useRef(onWin);
  ref.current = onWin;

  // Se a pessoa fechar o modal antes do respiro, o timeout não pode revelar a
  // pista depois — o modal já não existe.
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return useCallback(() => {
    if (fim.current) return;
    fim.current = true;
    timer.current = window.setTimeout(() => ref.current?.(), atraso);
  }, [atraso]);
}

export const permutar = (lista) => {
  const out = [];
  const anda = (resto, acc) => {
    if (!resto.length) {
      out.push(acc);
      return;
    }
    for (let i = 0; i < resto.length; i += 1) {
      anda([...resto.slice(0, i), ...resto.slice(i + 1)], [...acc, resto[i]]);
    }
  };
  anda(lista, []);
  return out;
};

import { useEffect, useState } from "react";
import { registerPlugin } from "@capacitor/core";
import Row from "./Row";

const Voice = registerPlugin("Voice");

// Phrase entendue -> [action, corps, libellé]. L'ordre compte.
const RULES = [
  [/^(écris|écrit|tape) (.+)/i, (m) => ["key", { text: m[2] }, "Texte envoyé"]],
  [/éteins|éteindre/i, () => ["shutdown", null, "Éteindre"]],
  [/redémarr/i, () => ["restart", null, "Redémarrer"]],
  [/verrouill/i, () => ["lock", null, "Verrouillage"]],
  [/veille/i, () => ["sleep", null, "Mise en veille"]],
  [/(monte|augmente|plus fort)/i, () => ["vol_up", null, "Volume plus fort"]],
  [/(baisse|diminue|moins fort)/i, () => ["vol_down", null, "Volume moins fort"]],
  [/(muet|coupe le son|silence)/i, () => ["mute", null, "Son coupé ou rétabli"]],
  [/suivant/i, () => ["next", null, "Piste suivante"]],
  [/précédent/i, () => ["prev", null, "Piste précédente"]],
  [/(pause|lecture|musique)/i, () => ["play", null, "Lecture ou pause"]],
  [/bureau/i, () => ["key", { combo: ["win", "d"] }, "Bureau"]],
  [/copie/i, () => ["key", { combo: ["ctrl", "c"] }, "Copié"]],
  [/colle/i, () => ["key", { combo: ["ctrl", "v"] }, "Collé"]],
  [/entrée|valide/i, () => ["key", { key: "enter" }, "Entrée"]],
];

export default function Assistant({ go }) {
  const [msg, setMsg] = useState("");
  const [pending, setPending] = useState(null); // extinction à confirmer au doigt
  const [slides, setSlides] = useState(false);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!start) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [start]);

  const run = async ([action, body, label]) => {
    setPending(null);
    if (await go(action, { body: body || undefined, quiet: true })) setMsg("✔ " + label);
    else setMsg("✘ Commande refusée ou PC injoignable");
  };
  const listen = async () => {
    setPending(null);
    try {
      const { text } = await Voice.listen();
      const rule = RULES.find(([re]) => re.test(text));
      if (!rule) return setMsg("« " + text + " » : commande inconnue");
      const order = rule[1](text.match(rule[0]));
      if (order[0] === "shutdown" || order[0] === "restart") {
        setMsg("« " + text + " »");
        setPending(order);
      } else run(order);
    } catch (e) {
      setMsg(e.message);
    }
  };
  const slide = (key) => {
    if (!start) {
      setStart(Date.now());
      setNow(Date.now());
    }
    go("key", { body: { key }, quiet: true });
  };
  const s = start ? Math.max(0, Math.round((now - start) / 1000)) : 0;

  return (
    <>
      <div className="cap">Voix et présentation</div>
      <section className="group">
        <Row icon="bolt" color="var(--blue)" label="Parler au PC" onClick={listen} />
        {pending && <Row label={"Confirmer : " + pending[2]} danger onClick={() => run(pending)} />}
        <Row icon="monitor" color="var(--green)" label="Mode présentation" chevron onClick={() => setSlides(!slides)} />
      </section>
      {msg && (
        <p className="note" role="status">
          {msg}
        </p>
      )}
      <p className="foot">Exemples : « baisse le son », « verrouille », « écris bonjour », « éteins le PC ».</p>
      {slides && (
        <>
          <p className="note">
            Chrono {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
          </p>
          <button className="big" onClick={() => slide("right")}>Diapo suivante</button>
          <section className="group">
            <Row label="Diapo précédente" onClick={() => slide("left")} />
            <Row label="Démarrer le diaporama (F5)" onClick={() => slide("f5")} />
            <Row label="Quitter le diaporama" onClick={() => { slide("esc"); setStart(0); }} />
          </section>
        </>
      )}
    </>
  );
}

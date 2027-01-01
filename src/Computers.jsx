import { useState } from "react";
import Row from "./Row";

// Plusieurs ordinateurs : les réglages affichés sont ceux de l'ordinateur actif.
// Les autres sont gardés dans cfg.profiles, sur le téléphone.
const FIELDS = ["mac", "pcName", "pcUrl", "pcToken", "lanPcUrl", "relayUrl", "relayToken", "lanRelayUrl"];
const pick = (cfg) => Object.fromEntries(FIELDS.map((k) => [k, cfg[k] || ""]));

export default function Computers({ cfg, persist }) {
  const [armed, setArmed] = useState(false);
  const pid = cfg.pid || "1";
  const list = cfg.profiles || [{ id: pid }];
  const saved = list.map((p) => (p.id === pid ? { id: pid, ...pick(cfg) } : p));
  const open = (p, profiles) => {
    setArmed(false);
    persist({ ...cfg, ...pick(p), pid: p.id, profiles });
  };
  const add = () => {
    const p = { id: String(Date.now()) };
    open(p, [...saved, p]);
  };
  const remove = () => {
    if (!armed) return setArmed(true);
    const rest = saved.filter((p) => p.id !== pid);
    open(rest[0], rest);
  };

  return (
    <>
      <div className="cap">Mes ordinateurs</div>
      <div className="list">
        {saved.map((p, i) => (
          <Row
            key={p.id}
            icon="monitor"
            color="var(--blue)"
            label={p.pcName || "Ordinateur " + (i + 1)}
            detail={p.id === pid ? "Actif" : ""}
            onClick={() => p.id !== pid && open(p, saved)}
          />
        ))}
        <Row label="Ajouter un ordinateur" accent onClick={add} />
        {saved.length > 1 && <Row label="Retirer l'ordinateur actif" danger armed={armed} onClick={remove} />}
      </div>
    </>
  );
}

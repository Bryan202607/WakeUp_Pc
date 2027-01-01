import { useState } from "react";
import { registerPlugin } from "@capacitor/core";
import Field from "./SshField";
import Row from "./Row";

const Native = registerPlugin("Wol");

// Le téléphone envoie lui-même le signal d'allumage : même réseau que le PC
export default function Wol({ cfg, persist }) {
  const [msg, setMsg] = useState("");
  const wake = async () => {
    try {
      await Native.wake({ mac: cfg.mac || "" });
      setMsg("Signal envoyé. Le PC doit démarrer dans la minute.");
    } catch (e) {
      setMsg("✘ " + e.message);
    }
  };
  return (
    <>
      <div className="cap">Allumer sans relais</div>
      <div className="list">
        <Field label="Adresse MAC" value={cfg.mac} placeholder="AA-BB-CC-DD-EE-FF" onChange={(v) => persist({ ...cfg, mac: v })} />
        <Row icon="bolt" color="var(--green)" label="Allumer le PC" onClick={wake} />
      </div>
      {msg && (
        <p className="note" role="status">
          {msg}
        </p>
      )}
      <p className="foot">Sur le PC : « getmac /v » donne l'adresse de la carte Ethernet. Active le Wake-on-LAN dans le BIOS.</p>
    </>
  );
}

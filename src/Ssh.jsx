import { useState } from "react";
import { registerPlugin } from "@capacitor/core";
import Field from "./SshField";
import Row from "./Row";

const Native = registerPlugin("Ssh");
const read = () => {
  try {
    return JSON.parse(localStorage.getItem("ssh")) || {};
  } catch {
    return {};
  }
};

// Commandes Windows envoyées par SSH (chiffré). Le mot de passe n'est jamais enregistré.
export default function Ssh() {
  const [s, setS] = useState(read);
  const [password, setPassword] = useState("");
  const [command, setCommand] = useState("");
  const [armed, setArmed] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const keep = (next) => {
    setS(next);
    try {
      localStorage.setItem("ssh", JSON.stringify(next));
    } catch {
      /* non retenu */
    }
  };

  const run = async (cmd) => {
    setArmed("");
    if (!s.host || !s.user || !password || !cmd) return setMsg("Remplis l'adresse, l'utilisateur, le mot de passe et la commande.");
    setBusy(true);
    setMsg("Connexion…");
    try {
      const r = await Native.exec({ host: s.host.trim(), user: s.user.trim(), password, command: cmd, hostKey: s.hostKey || "" });
      keep({ ...s, hostKey: r.hostKey });
      setMsg((r.code === 0 ? "✔ Fait. " : "✘ Code " + r.code + ". ") + r.output);
    } catch (e) {
      setMsg("✘ " + e.message);
    }
    setBusy(false);
  };
  const confirm = (label, cmd) => (
    <Row label={label} danger armed={armed === cmd} onClick={() => !busy && (armed === cmd ? run(cmd) : setArmed(cmd))} />
  );

  return (
    <>
      <div className="list">
        <Field label="Adresse" value={s.host} placeholder="192.168.1.20" onChange={(v) => keep({ ...s, host: v, hostKey: "" })} />
        <Field label="Utilisateur" value={s.user} placeholder="nom Windows" onChange={(v) => keep({ ...s, user: v })} />
        <Field label="Mot de passe" type="password" value={password} placeholder="non enregistré" onChange={setPassword} />
        <Field label="Commande" value={command} placeholder="hostname" onChange={setCommand} />
        <Row label="Lancer la commande" accent onClick={() => !busy && run(command)} />
        {confirm("Redémarrer", "shutdown /r /t 0")}
        {confirm("Éteindre", "shutdown /s /t 0")}
        {s.hostKey && <Row label="Oublier la clé de ce PC" onClick={() => keep({ ...s, hostKey: "" })} />}
      </div>
      {msg && (
        <p className="note" role="status" style={{ whiteSpace: "pre-wrap" }}>
          {msg}
        </p>
      )}
      <p className="foot">Sur le PC, une seule fois, dans PowerShell en administrateur :</p>
      <pre style={{ whiteSpace: "pre-wrap", userSelect: "text", fontSize: 12 }}>
        {"Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0\nStart-Service sshd\nSet-Service sshd -StartupType Automatic"}
      </pre>
    </>
  );
}

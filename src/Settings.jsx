import { useEffect, useState } from "react";
import { App as Native } from "@capacitor/app";
import Sheet from "./Sheet";
import Row from "./Row";
import Computers from "./Computers";
import Ssh from "./Ssh";
import Wol from "./Wol";
import { save , isNative } from "./api";
import { hasPin } from "./pin";

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
    </label>
  );
}

export default function Settings({ cfg, setCfg, close, openPin, openGuide, openDirect }) {
  const persist = (next) => {
    setCfg(next);
    save(next);
  };
  const [privacy, setPrivacy] = useState(false);
  const [about, setAbout] = useState(false);
  const [ssh, setSsh] = useState(false);
  const [version, setVersion] = useState("");
  useEffect(() => {
    // Le numéro vient de l'appli installée : il suit chaque nouvelle version tout seul
    if (isNative()) Native.getInfo().then((i) => setVersion(i.version + " (" + i.build + ")"), () => {});
  }, []);
  const set = (key) => (e) => persist({ ...cfg, [key]: e.target.value.trim() });

  return (
    <Sheet title="Réglages" onClose={close}>
      {({ dismiss }) => (
        <>
          <Computers cfg={cfg} persist={persist} />

          <Wol cfg={cfg} persist={persist} />

          <div className="cap">Sans le programme WakeUp-Pc</div>
          <div className="list">
            <Row icon="shield" color="var(--blue)" label="Connexion SSH" chevron onClick={() => setSsh(!ssh)} />
          </div>
          {ssh && <Ssh />}

          <div className="cap">Ordinateur actif</div>
          <div className="list">
            <Field label="Nom" value={cfg.pcName} onChange={(e) => persist({ ...cfg, pcName: e.target.value })} placeholder="PC du bureau" />
            <Field label="Adresse" value={cfg.pcUrl} onChange={set("pcUrl")} placeholder="https://mon-pc.xxx.ts.net" />
            <Field label="Token" type="password" value={cfg.pcToken} onChange={set("pcToken")} placeholder="Obligatoire" />
            <Field label="Direct" value={cfg.lanPcUrl} onChange={set("lanPcUrl")} placeholder="192.168.43.2 (sans internet)" />
          </div>
          <p className="foot">
            L'adresse s'affiche quand tu lances tailscale serve sur le PC. Le token est le mot de passe que tu as mis dans TOKEN.
            « Direct » sert à travailler sans internet : c'est l'adresse locale que l'agent affiche quand il est lancé avec LAN=1.
          </p>

          <div className="cap">Relais d'allumage</div>
          <div className="list">
            <Field label="Adresse" value={cfg.relayUrl} onChange={set("relayUrl")} placeholder="https://mon-relais.xxx.ts.net" />
            <Field label="Token" type="password" value={cfg.relayToken} onChange={set("relayToken")} placeholder="Différent du PC" />
            <Field label="Direct" value={cfg.lanRelayUrl} onChange={set("lanRelayUrl")} placeholder="192.168.1.20 (sans internet)" />
          </div>
          <p className="foot">Même principe, mais avec l'adresse et le token du relais. Tout reste sur cet appareil.</p>

          <div className="cap">Sans internet</div>
          <div className="list">
            <Row icon="wifi" color="var(--teal)" label="Connexion directe" detail="Chercher et tester" chevron onClick={openDirect} />
          </div>

          <div className="cap">Sécurité</div>
          <div className="list">
            <Row icon="shield" color="var(--blue)" label="Code PIN" detail={hasPin() ? "Activé" : "Désactivé"} chevron onClick={openPin} />
          </div>

          <div className="cap">Aide</div>
          <div className="list">
            <Row icon="help" color="var(--teal)" label="Guide d'utilisation" chevron onClick={openGuide} />
            <Row icon="shield" color="var(--green)" label="Politique de confidentialité" chevron onClick={() => setPrivacy(!privacy)} />
            <Row icon="info" color="var(--indigo, var(--blue))" label="À propos" chevron onClick={() => setAbout(!about)} />
          </div>
          {privacy && <iframe className="privacy" src="./privacy.html" title="Politique de confidentialité" />}
          {about && (
            <p className="note">
              <b>WakeUp-Pc</b>
              <br />
              Version {version || "web"}
              <br />
              Créée par Tagne Sikame Ange Bryan.
              <br />
              Me contacter :{" "}
              <a href="mailto:bryansikame2023@gmail.com?subject=WakeUp-Pc" style={{ color: "var(--blue)" }}>
                bryansikame2023@gmail.com
              </a>
            </p>
          )}

          <div className="cap">Démonstration</div>
          <div className="list">
            <div className="field sw">
              <span>Mode démo</span>
              <button
                role="switch"
                aria-checked={Boolean(cfg.demo)}
                aria-label="Mode démo"
                className={"switch" + (cfg.demo ? " on" : "")}
                onClick={() => persist({ ...cfg, demo: !cfg.demo })}
              />
            </div>
          </div>
          <p className="foot">Essaie l'appli avec un faux ordinateur. Rien n'est envoyé, tes réglages ne changent pas.</p>

          <button className="big" onClick={dismiss}>
            Terminé
          </button>
        </>
      )}
    </Sheet>
  );
}

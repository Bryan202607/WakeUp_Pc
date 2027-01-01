import { useState } from "react";
import Icon from "./icons";

const STEPS = [
  ["bolt", "var(--green)", "Bienvenue sur WakeUp-Pc", "Allume, éteins et contrôle ton ordinateur depuis ton téléphone."],
  ["monitor", "var(--blue)", "Prépare ton PC", "Sur le PC, télécharge bryan202607.github.io/WakeUp_Pc/WakeUp-Pc-PC.zip, extrais-le et lance Demarrer-WakeUp-Pc.bat."],
  ["wifi", "#30b0c7", "Relie les deux", "Même Wi-Fi, puis dans les réglages : recopie le token du PC, ouvre Connexion directe et cherche le PC."],
  ["shield", "#5856d6", "Essaie et protège", "Pas de PC sous la main ? Choisis le mode démo. Tu peux aussi verrouiller l'appli avec un code PIN."],
];

// Présentation montrée une seule fois, à la première ouverture
export default function Onboarding() {
  const [step, setStep] = useState(() => {
    try {
      return localStorage.getItem("ob") ? -1 : 0;
    } catch {
      return -1;
    }
  });
  if (step < 0) return null;
  const done = () => {
    try {
      localStorage.setItem("ob", "1");
    } catch {
      /* sera remontrée */
    }
    setStep(-1);
  };
  const [icon, color, title, text] = STEPS[step];
  const last = step === STEPS.length - 1;
  return (
    <div className="ob" role="dialog" aria-modal="true" aria-label="Présentation">
      <div className="ob-art" style={{ "--c": color }}>
        <span>
          <Icon name={icon} size={64} />
        </span>
      </div>
      <p className="ob-count">Étape {step + 1} sur {STEPS.length}</p>
      <h2>{title}</h2>
      <p className="ob-text">{text}</p>
      <button className="big" onClick={() => (last ? done() : setStep(step + 1))}>
        {last ? "Commencer" : "Suivant"}
      </button>
      <button className="ob-skip" style={{ visibility: last ? "hidden" : "visible" }} onClick={done}>
        Passer
      </button>
      <div className="ob-dots" aria-hidden="true">
        {STEPS.map((_, i) => (
          <i key={i} className={i === step ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}

export default function Field({ label, value, onChange, ...rest }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value || ""} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => onChange(e.target.value)} {...rest} />
    </label>
  );
}

// A label with its input. Extra props go straight to the <input>.
export default function Field({ label, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input required {...inputProps} />
    </label>
  );
}

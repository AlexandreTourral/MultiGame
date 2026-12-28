export function NameField({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  return (
    <label className="field">
      <span>Ton nom</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Ex : Scarface"
        maxLength={20}
        autoComplete="nickname"
      />
    </label>
  );
}

import type { ReactNode } from "react";
import type { ColumnAlign } from "../data/strategy";

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2>{heading}</h2>
      {children}
    </section>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={value === option.value ? "is-on" : ""}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Button({
  label,
  onClick,
  quiet = false,
  type = "button",
}: {
  label: string;
  onClick?: () => void;
  quiet?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} className={quiet ? "button button--quiet" : "button"} onClick={onClick}>
      {label}
    </button>
  );
}

export function StepButton({ label, onClick, disabled = false }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="step" onClick={onClick} disabled={disabled} aria-label={label === "−" ? "Decrease" : "Increase"}>
      {label}
    </button>
  );
}

export function Callout({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <aside className="callout">
      <strong>{lead}</strong>
      <div>{children}</div>
    </aside>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="bullets">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function DataTable({ columns, rows, align }: { columns: string[]; rows: string[][]; align?: ColumnAlign[] }) {
  return (
    <div className="table-wrap">
      <table className={columns.length >= 5 ? "wide compact-stack" : undefined}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, index) => (
                <td key={`${columns[index]}-${cell}`} className={align?.[index] === "end" ? "num" : undefined}>
                  <span className="cell-label">{columns[index]}</span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>;
}

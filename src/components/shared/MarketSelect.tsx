import styles from "./MarketSelect.module.css";
export function MarketSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={styles.market}>
      Search area
      <select value={value} onChange={e => onChange(e.target.value)}>
        <option value="all">All countries</option>
        <option value="tn">Tunisia · local jobs</option>
        <option value="tn-remote">Remote · Tunisia confirmed</option>
        <option value="regional">Remote · eligibility unconfirmed</option>
      </select>
      {value === "regional" && (
        <small>
          These EMEA, Africa or worldwide roles may have country restrictions.
          Check the employer’s terms.
        </small>
      )}
    </label>
  );
}

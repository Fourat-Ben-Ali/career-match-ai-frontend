import styles from "./LoadingState.module.css";

type Props = {
  label: string;
  size?: "screen" | "page" | "section";
};

export function LoadingState({ label, size = "page" }: Props) {
  return (
    <div role="status" className={styles.loader + " " + styles[size]}>
      <svg
        className={styles.art}
        aria-hidden="true"
        viewBox="0 0 180 136"
        fill="none"
      >
        <circle cx="89" cy="69" r="62" fill="#e4f4f0" />
        <ellipse cx="91" cy="123" rx="53" ry="5" fill="#cce5e0" />
        <g transform="rotate(-12 85 68)">
          <rect
            x="49"
            y="21"
            width="70"
            height="94"
            rx="10"
            fill="#8ed4c5"
            stroke="#46af9b"
            strokeWidth="1.5"
          />
        </g>
        <g transform="rotate(6 90 68)">
          <rect
            x="56"
            y="18"
            width="73"
            height="98"
            rx="10"
            fill="#fff"
            stroke="#1b746c"
            strokeWidth="2.5"
          />
          <circle cx="77" cy="41" r="12" fill="#d5f0e9" />
          <circle cx="77" cy="38" r="4" fill="#218e7e" />
          <path d="M70 49a7 7 0 0 1 14 0q-7 6-14 0" fill="#218e7e" />
          <path
            d="M96 37h21"
            stroke="#1a5060"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M96 45h14M69 64h45M69 74h33M69 91h42M69 101h25"
            stroke="#bcd4d8"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <g className={styles.lens}>
          <path
            d="m130 97 20 20"
            stroke="#17384a"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle
            cx="116"
            cy="83"
            r="24"
            fill="#fff"
            stroke="#17384a"
            strokeWidth="5"
          />
          <circle cx="116" cy="83" r="19" fill="#dcf7ef" />
          <path
            d="m106 83 7 7 13-15"
            stroke="#108672"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <path
          className={styles.spark}
          d="M145 14q1 11 11 12-10 1-11 12-1-11-11-12 10-1 11-12"
          fill="#e6a332"
        />
        <path d="M26 60q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9" fill="#26a18d" />
        <circle cx="154" cy="50" r="3" fill="#69c3b1" />
        <circle cx="36" cy="95" r="3" fill="#e6a332" />
      </svg>
      <span>{label}</span>
      <span aria-hidden="true" className={styles.track} />
    </div>
  );
}

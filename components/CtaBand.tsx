import Link from "next/link";
import styles from "./CtaBand.module.css";

type Props = {
  heading: string;
  text?: string;
  buttonLabel?: string;
  href?: string;
};

/** Yellow call-to-action band used at the bottom of most pages. */
export default function CtaBand({ heading, text, buttonLabel = "Get started →", href = "/get-started" }: Props) {
  return (
    <div className={`band ${styles.band}`}>
      <div>
        <h2 className={styles.heading}>{heading}</h2>
        {text ? <p className={styles.text}>{text}</p> : null}
      </div>
      <Link href={href} className="btn btnNavy" style={{ flex: "none" }}>
        {buttonLabel}
      </Link>
    </div>
  );
}

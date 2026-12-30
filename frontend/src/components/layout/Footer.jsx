import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>PayFlow • PayPal Sandbox Checkout Demo</span>
        <span>Test environment only — no real money is charged.</span>
      </div>
    </footer>
  );
}

export default Footer;

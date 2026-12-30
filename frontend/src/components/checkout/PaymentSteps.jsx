import styles from './PaymentSteps.module.css';

const STEPS = [
  {
    number: 1,
    title: 'Enter payment details',
    description: 'Choose an amount in USD and confirm your order reference.',
  },
  {
    number: 2,
    title: 'Approve on PayPal Sandbox',
    description: 'You will be redirected to PayPal to log in and approve.',
  },
  {
    number: 3,
    title: 'Automatic confirmation',
    description: 'Return here to capture payment and view your receipt.',
  },
];

function PaymentSteps() {
  return (
    <section className={styles.card} aria-label="How payment works">
      <h2 className={styles.heading}>How PayFlow Works</h2>
      <p className={styles.intro}>Complete a simulated checkout in 3 quick steps.</p>

      <ol className={styles.list}>
        {STEPS.map((step) => (
          <li key={step.number} className={styles.step}>
            <span className={styles.number}>{step.number}</span>
            <div>
              <p className={styles.stepTitle}>{step.title}</p>
              <p className={styles.stepDesc}>{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default PaymentSteps;

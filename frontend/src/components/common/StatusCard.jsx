import styles from './StatusCard.module.css';

function StatusCard({ tone = 'info', icon, title, subtitle, children, actions }) {
  return (
    <section className={styles.wrapper}>
      {icon && (
        <div className={`${styles.iconBadge} ${styles[tone] || styles.info}`} aria-hidden="true">
          {icon}
        </div>
      )}
      <h1 className={styles.title}>{title}</h1>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {children && <div className={styles.body}>{children}</div>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}

export default StatusCard;

import Header from './Header';
import Footer from './Footer';
import styles from './AppLayout.module.css';

function AppLayout({ children }) {
  return (
    <div className={styles.shell}>
      <Header />
      <main className={styles.main}>{children}</main>
      <Footer />
    </div>
  );
}

export default AppLayout;

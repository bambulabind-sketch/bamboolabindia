import Link from 'next/link';
import styles from '@/features/account/components/account.module.css';
export default function AuthLayout({children}:{children:React.ReactNode}){
 return <><header className={styles.authHeader}><Link href="/" aria-label="Bambu Lab home"><img src="/images/navigation/brand.svg" alt="Bambu Lab" width="102" height="37"/></Link></header><main id="main-content">{children}</main></>;
}

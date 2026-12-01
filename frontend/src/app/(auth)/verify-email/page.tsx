import Link from 'next/link';
export default function Page(){return <section style={{maxWidth:700,margin:'60px auto',padding:24}}><h1>Your store account</h1><p>This store uses a password and recovery code. Email verification is not required to use your account.</p><Link href="/account">Continue to my account</Link></section>;}

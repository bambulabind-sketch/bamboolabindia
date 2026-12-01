import { requireAccount } from '@/features/account/services/account.server';
import { AccountShell } from '@/features/account/components/account-shell';
export default async function AccountLayout({children}:{children:React.ReactNode}){const user=await requireAccount();return <AccountShell initialUser={user} copyrightYear={new Date().getUTCFullYear()}>{children}</AccountShell>;}

import { Suspense } from 'react';
import { AuthView } from '@/features/auth/components/auth-view';
export default function LoginPage(){return <Suspense><AuthView mode="login"/></Suspense>;}

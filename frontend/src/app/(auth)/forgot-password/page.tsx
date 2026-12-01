import { Suspense } from 'react';
import { AuthView } from '@/features/auth/components/auth-view';
export default function RecoverPage(){return <Suspense><AuthView mode="recover"/></Suspense>;}

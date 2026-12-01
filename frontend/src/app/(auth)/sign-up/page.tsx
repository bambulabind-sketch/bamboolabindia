import { Suspense } from 'react';
import { AuthView } from '@/features/auth/components/auth-view';
export default function Page(){return <Suspense><AuthView mode="register"/></Suspense>;}

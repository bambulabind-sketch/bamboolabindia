import { OrderDetailView } from '@/features/account/components/orders-view';
export default async function Page({params}:{params:Promise<{orderId:string}>}){const {orderId}=await params;return <OrderDetailView id={orderId}/>;}

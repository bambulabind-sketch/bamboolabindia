import { notFound } from 'next/navigation';
// Future scaffold routes return a real 404 until their feature is implemented.
export default function UnavailablePage() {
  notFound();
}

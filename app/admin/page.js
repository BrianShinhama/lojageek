import { redirect } from 'next/navigation';
import { getUsuario } from '@/lib/auth';
import AdminPanel from '@/components/AdminPanel';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  const u = getUsuario();
  if (!u) redirect('/login');
  if (u.role !== 'admin') redirect('/');
  return <AdminPanel />;
}

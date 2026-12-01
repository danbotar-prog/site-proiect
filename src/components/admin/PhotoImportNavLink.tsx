import Link from 'next/link';

// Link în meniul din stânga al panoului de administrare.
export function PhotoImportNavLink() {
  return (
    <Link href="/admin/import-poze" style={{ display: 'block', padding: '6px 0', fontWeight: 500 }}>
      Import poze
    </Link>
  );
}

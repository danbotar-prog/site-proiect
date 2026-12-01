import { NextResponse, type NextRequest } from 'next/server';

/**
 * Site în testare: dacă e setată variabila SITE_PASSWORD, tot site-ul (inclusiv /admin) cere
 * utilizator și parolă (autentificare HTTP Basic). Utilizatorul e SITE_USER (implicit „tekton”).
 * Fără SITE_PASSWORD, site-ul e public. Ruta /health rămâne liberă pentru verificarea Railway.
 */
export function proxy(request: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.next();
  const user = process.env.SITE_USER || 'tekton';
  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const [u, ...rest] = atob(header.slice(6)).split(':');
      if (u === user && rest.join(':') === password) return NextResponse.next();
    } catch {
      // antet invalid: se cere din nou autentificarea
    }
  }
  return new NextResponse('Site în testare. Accesul este restricționat.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Tekton 3D - site in testare", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export const config = {
  matcher: ['/((?!health|_next/static|_next/image|icon.svg|favicon.ico).*)'],
};

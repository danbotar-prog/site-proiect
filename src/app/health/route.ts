// Verificarea de sănătate pentru Railway (nu cere parolă și nu atinge baza de date).
export function GET() {
  return new Response('ok', { headers: { 'Content-Type': 'text/plain' } });
}

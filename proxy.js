import { NextResponse } from "next/server";

import { updateSession } from "./lib/supabaseMiddleware";

// Todo lo que llegue por www se redirige al dominio canónico (sin www).
// Se compara contra un valor fijo: nunca se arma una redirect con un Host
// arbitrario del request (evita open redirects).
const DOMINIO_CANONICO = "crybe.com.ar";
// URL temporal de Workers de la cuenta de ella: también se redirige al dominio final.
const REDIRIGIR = new Set([`www.${DOMINIO_CANONICO}`, "crybe-next.crybe-next.workers.dev"]);

export default async function proxy(request) {
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  if (REDIRIGIR.has(host)) {
    const destino = request.nextUrl.clone();
    destino.host = DOMINIO_CANONICO;
    destino.protocol = "https:";
    return NextResponse.redirect(destino, 308);
  }

  // El refresh de sesión de Supabase solo va en /admin: en el resto de las
  // rutas salimos directo para no pegarle a Supabase en cada request.
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  return await updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

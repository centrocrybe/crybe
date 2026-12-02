import { getSiteUrl } from "./site";

const NOMBRE = "Centro CRYBE";

// JSON.stringify no escapa '<': un texto editable del admin podría cerrar el
// <script> e inyectar HTML. La guía de Next recomienda reemplazarlo por \u003c.
export function jsonLd(datos) {
  return JSON.stringify(datos).replace(/</g, "\\u003c");
}

function absoluta(valor, base) {
  if (!valor) return undefined;
  try {
    return new URL(valor, base).toString();
  } catch {
    return undefined;
  }
}

function horario(texto, dias) {
  const match = (texto || "").match(/(\d{1,2}:\d{2})\s*a\s*(\d{1,2}:\d{2})/i);
  if (!match) return null;
  return {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: dias,
    opens: match[1],
    closes: match[2],
  };
}

export function esquemaOrganizacion(ajustes = {}, base = getSiteUrl()) {
  const horarios = [
    horario(ajustes.horario_lv, ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
    horario(ajustes.horario_sab, ["Saturday"]),
  ].filter(Boolean);
  const redes = [ajustes.instagram, ajustes.facebook].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "MedicalOrganization",
    "@id": `${base}/#organization`,
    name: NOMBRE,
    url: base,
    image: `${base}/opengraph-image.jpg`,
    ...(ajustes.telefono ? { telephone: ajustes.telefono } : {}),
    ...(ajustes.email ? { email: ajustes.email } : {}),
    ...(redes.length ? { sameAs: redes } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: ajustes.direccion || ajustes.mapa || "Tucumán 445",
      addressLocality: "General Roca",
      addressRegion: "Río Negro",
      addressCountry: "AR",
    },
    areaServed: { "@type": "City", name: "General Roca" },
    ...(horarios.length ? { openingHoursSpecification: horarios } : {}),
  };
}

function urlProfesional(profesional, base) {
  return `${base}/profesionales/${encodeURIComponent(profesional.slug)}`;
}

export function esquemaProfesional(profesional, base = getSiteUrl()) {
  const numero = String(profesional.whatsapp || "").replace(/\D/g, "");
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profesional.nombre,
    url: urlProfesional(profesional, base),
    ...(absoluta(profesional.foto, base) ? { image: absoluta(profesional.foto, base) } : {}),
    jobTitle: profesional.especialidad,
    ...((profesional.resumen || profesional.descripcion) ? { description: profesional.resumen || profesional.descripcion } : {}),
    worksFor: { "@type": "MedicalOrganization", "@id": `${base}/#organization`, name: NOMBRE },
    ...(numero.length >= 8 ? { telephone: `+${numero}` } : {}),
  };
}

export function esquemaMigas(profesional, base = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: base },
      { "@type": "ListItem", position: 2, name: "Profesionales", item: `${base}/#equipo` },
      { "@type": "ListItem", position: 3, name: profesional.nombre, item: urlProfesional(profesional, base) },
    ],
  };
}

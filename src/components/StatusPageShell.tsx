"use client";

import { useEffect } from "react";

const packs: Record<string, string[]> = {
  fr: ["Disponibilité des services", "La disponibilité, en toute transparence.", "Suivez les points d’accès publics Paystrax et les interruptions détectées par nos contrôles automatiques.", "Contacter le support ↗", "ÉTAT DES POINTS D’ACCÈS", "Actualiser", "Points surveillés", "services", "Fréquence des contrôles", "secondes", "Surveillance depuis", "SERVICES PAYSTRAX", "État des points d’accès", "Contrôles HTTP", "Contrôles précédents", "Gris : aucune mesure", "Maintenant", "HISTORIQUE OBSERVÉ", "Interruptions détectées", "Ce que nous mesurons", "Contrôles HTTPS effectués chaque minute depuis notre serveur. Ils vérifient la réponse des pages publiques et de l’authentification API.", "Un accès disponible ne garantit pas l’aboutissement d’un paiement ni la livraison d’un webhook. Les prestataires de paiement et les parcours de bout en bout ne sont pas contrôlés ici.", "Comprendre les webhooks →", "Données issues des contrôles · aucun historique reconstitué", "Retour au site ↗", "Services contrôlés opérationnels", "Interruption détectée", "État non disponible", "Contrôle en cours…", "Dernier contrôle", "Les données sont anciennes. L’état actuel est inconnu.", "Aucune interruption détectée", "Sur la période conservée : jusqu’à 7 jours depuis le début du suivi.", "Résolue", "En cours", "La connexion aux données de statut a échoué.", "Langue", "Documentation ↗"],
  en: ["Service availability", "Availability, transparently.", "Follow Paystrax’s public endpoints and interruptions detected by automated checks.", "Contact support ↗", "PUBLIC ENDPOINT STATUS", "Refresh", "Monitored endpoints", "services", "Check frequency", "seconds", "Monitoring since", "PAYSTRAX SERVICES", "Endpoint status", "HTTP checks", "Earlier checks", "Gray: no measurement", "Now", "OBSERVED HISTORY", "Detected interruptions", "What we measure", "HTTPS checks run every minute from our server. They verify public page responses and API authentication responses.", "Reachability does not guarantee payment completion or webhook delivery. Payment providers and end-to-end flows are not monitored here.", "Understand webhooks →", "Data from real checks · no reconstructed history", "Back to website ↗", "Monitored services operational", "Interruption detected", "Status unavailable", "Checking…", "Last check", "Data is stale. Current status is unknown.", "No interruptions detected", "For the retained period: up to 7 days since monitoring began.", "Resolved", "Ongoing", "Unable to load status data.", "Language", "Documentation ↗"],
  es: ["Disponibilidad de servicios", "Disponibilidad con transparencia.", "Consulta los puntos de acceso públicos de Paystrax y las interrupciones detectadas automáticamente.", "Contactar con soporte ↗", "ESTADO DE LOS PUNTOS DE ACCESO", "Actualizar", "Puntos supervisados", "servicios", "Frecuencia de control", "segundos", "Supervisión desde", "SERVICIOS PAYSTRAX", "Estado de los puntos de acceso", "Controles HTTP", "Controles anteriores", "Gris: sin medición", "Ahora", "HISTORIAL OBSERVADO", "Interrupciones detectadas", "Qué medimos", "Controles HTTPS cada minuto desde nuestro servidor. Verifican las respuestas de las páginas públicas y de la autenticación API.", "La disponibilidad no garantiza que un pago se complete o que se entregue un webhook. No se supervisan aquí los proveedores de pago ni los flujos de extremo a extremo.", "Entender los webhooks →", "Datos de controles reales · sin historial reconstruido", "Volver al sitio ↗", "Servicios supervisados operativos", "Interrupción detectada", "Estado no disponible", "Comprobando…", "Último control", "Los datos son antiguos. El estado actual es desconocido.", "Sin interrupciones detectadas", "En el período conservado: hasta 7 días desde el inicio del seguimiento.", "Resuelta", "En curso", "No se pudieron cargar los datos de estado.", "Idioma", "Documentación ↗"],
  de: ["Dienstverfügbarkeit", "Verfügbarkeit, transparent.", "Verfolgen Sie die öffentlichen Paystrax-Endpunkte und automatisch erkannte Unterbrechungen.", "Support kontaktieren ↗", "STATUS ÖFFENTLICHER ENDPUNKTE", "Aktualisieren", "Überwachte Endpunkte", "Dienste", "Prüfintervall", "Sekunden", "Überwachung seit", "PAYSTRAX-DIENSTE", "Status der Endpunkte", "HTTP-Prüfungen", "Frühere Prüfungen", "Grau: keine Messung", "Jetzt", "BEOBACHTETER VERLAUF", "Erkannte Unterbrechungen", "Was wir messen", "HTTPS-Prüfungen jede Minute von unserem Server. Sie prüfen die Antworten öffentlicher Seiten und der API-Authentifizierung.", "Erreichbarkeit garantiert weder erfolgreiche Zahlungen noch Webhook-Zustellung. Zahlungsanbieter und vollständige Abläufe werden hier nicht überwacht.", "Webhooks verstehen →", "Daten aus echten Prüfungen · kein rekonstruierter Verlauf", "Zur Website ↗", "Überwachte Dienste verfügbar", "Unterbrechung erkannt", "Status nicht verfügbar", "Wird geprüft…", "Letzte Prüfung", "Daten veraltet. Der aktuelle Status ist unbekannt.", "Keine Unterbrechungen erkannt", "Im gespeicherten Zeitraum: bis zu 7 Tage seit Überwachungsbeginn.", "Behoben", "Aktiv", "Statusdaten konnten nicht geladen werden.", "Sprache", "Dokumentation ↗"],
  it: ["Disponibilità dei servizi", "Disponibilità, con trasparenza.", "Segui i punti di accesso pubblici Paystrax e le interruzioni rilevate dai controlli automatici.", "Contatta l’assistenza ↗", "STATO DEI PUNTI DI ACCESSO", "Aggiorna", "Punti monitorati", "servizi", "Frequenza dei controlli", "secondi", "Monitoraggio dal", "SERVIZI PAYSTRAX", "Stato dei punti di accesso", "Controlli HTTP", "Controlli precedenti", "Grigio: nessuna misura", "Ora", "CRONOLOGIA OSSERVATA", "Interruzioni rilevate", "Cosa misuriamo", "Controlli HTTPS ogni minuto dal nostro server. Verificano le risposte delle pagine pubbliche e dell’autenticazione API.", "La raggiungibilità non garantisce il completamento dei pagamenti o la consegna dei webhook. Non vengono monitorati qui i fornitori di pagamento né i flussi completi.", "Comprendere i webhook →", "Dati da controlli reali · nessuna cronologia ricostruita", "Torna al sito ↗", "Servizi monitorati operativi", "Interruzione rilevata", "Stato non disponibile", "Controllo in corso…", "Ultimo controllo", "Dati non aggiornati. Lo stato attuale è sconosciuto.", "Nessuna interruzione rilevata", "Nel periodo conservato: fino a 7 giorni dall’inizio del monitoraggio.", "Risolta", "In corso", "Impossibile caricare i dati di stato.", "Lingua", "Documentazione ↗"],
  pt: ["Disponibilidade dos serviços", "Disponibilidade com transparência.", "Acompanhe os pontos de acesso públicos Paystrax e as interrupções detetadas automaticamente.", "Contactar o suporte ↗", "ESTADO DOS PONTOS DE ACESSO", "Atualizar", "Pontos monitorizados", "servizi", "Frequência dos controlos", "segundos", "Monitorização desde", "SERVIÇOS PAYSTRAX", "Estado dos pontos de acesso", "Controlos HTTP", "Controlos anteriores", "Cinzento: sem medição", "Agora", "HISTÓRICO OBSERVADO", "Interrupções detetadas", "O que medimos", "Controlos HTTPS a cada minuto a partir do nosso servidor. Verificam as respostas das páginas públicas e da autenticação API.", "A disponibilidade não garante a conclusão dos pagamentos nem a entrega dos webhooks. Os prestadores de pagamento e os fluxos completos não são monitorizados aqui.", "Compreender os webhooks →", "Dados de controlos reais · sem histórico reconstruído", "Voltar ao site ↗", "Serviços monitorizados operacionais", "Interrupção detetada", "Estado indisponível", "A verificar…", "Último controlo", "Os dados estão desatualizados. O estado atual é desconhecido.", "Nenhuma interrupção detetada", "No período conservado: até 7 dias desde o início da monitorização.", "Resolvida", "Em curso", "Não foi possível carregar os dados de estado.", "Idioma", "Documentação ↗"],
};
const keys = ["eyebrow", "title", "intro", "contact", "live", "refresh", "monitored", "endpoints", "frequency", "seconds", "started", "servicesLabel", "servicesTitle", "checks", "past", "blank", "now", "historyLabel", "historyTitle", "scopeTitle", "scope", "limits", "webhooks", "footer", "back", "ok", "outage", "unknown", "loading", "last", "stale", "noIncidents", "noHistory", "resolved", "ongoing", "error", "language", "docs"];
const serviceText: Record<string, string[][]> = {
  fr: [["Site vitrine", "Pages publiques Paystrax"], ["Documentation", "Guides et référence API"], ["Portail marchand", "Page de connexion"], ["Checkout", "Interface de paiement hébergée"], ["API", "Réponse du contrôle d’authentification"]],
  en: [["Website", "Public Paystrax pages"], ["Documentation", "Guides and API reference"], ["Merchant portal", "Sign-in page"], ["Checkout", "Hosted payment interface"], ["API", "Authentication endpoint response"]],
  es: [["Sitio web", "Páginas públicas Paystrax"], ["Documentación", "Guías y referencia API"], ["Portal del comerciante", "Página de acceso"], ["Checkout", "Interfaz de pago alojada"], ["API", "Respuesta de autenticación"]],
  de: [["Website", "Öffentliche Paystrax-Seiten"], ["Dokumentation", "Anleitungen und API-Referenz"], ["Händlerportal", "Anmeldeseite"], ["Checkout", "Gehostete Zahlungsoberfläche"], ["API", "Antwort der Authentifizierung"]],
  it: [["Sito web", "Pagine pubbliche Paystrax"], ["Documentazione", "Guide e riferimento API"], ["Portale esercenti", "Pagina di accesso"], ["Checkout", "Interfaccia di pagamento ospitata"], ["API", "Risposta dell’autenticazione"]],
  pt: [["Site", "Páginas públicas Paystrax"], ["Documentação", "Guias e referência API"], ["Portal do comerciante", "Página de acesso"], ["Checkout", "Interface de pagamento alojada"], ["API", "Resposta da autenticação"]],
};
const okLabel: Record<string, string> = { fr: "Disponible", en: "Operational", es: "Operativo", de: "Verfügbar", it: "Operativo", pt: "Operacional" };

export function StatusPageShell({ bodyHtml }: { bodyHtml: string }) {
  useEffect(() => {
    const ids = ["website", "documentation", "portal", "checkout", "api"];
    const icons = ["◈", "≡", "⌘", "▤", "↔"];
    let lang = new URLSearchParams(window.location.search).get("lang") || "fr";
    if (!packs[lang]) lang = "fr";

    interface StatusData {
      updated_at: number;
      monitoring_since: number;
      services: Array<{ id: string; status: string; history: Array<{ at: number; status: string }> }>;
      incidents: Array<{ service: string; started_at: number; resolved_at?: number }>;
    }
    let data: StatusData | null = null;
    let busy = false;

    const t = (k: string) => packs[lang][keys.indexOf(k)];
    const el = (id: string) => document.getElementById(id);
    const fmtDate = (n: number) => new Date(n * 1000).toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" });
    const node = (tag: string, text: string | null, cls?: string) => {
      const n = document.createElement(tag);
      if (text) n.textContent = text;
      if (cls) n.className = cls;
      return n;
    };

    const render = () => {
      document.documentElement.lang = lang;
      document.title = "Paystrax — " + t("eyebrow");
      document.querySelectorAll<HTMLElement>("[data-t]").forEach((n) => {
        if (n.dataset.t) n.textContent = t(n.dataset.t);
      });
      const langLabel = el("language-label");
      if (langLabel) langLabel.textContent = t("language");
      const langSelect = el("lang") as HTMLSelectElement | null;
      if (langSelect) langSelect.value = lang;
      const base = "/docs/" + (lang === "fr" ? "" : lang + "/");
      const docsLink = el("docs-link") as HTMLAnchorElement | null;
      if (docsLink) {
        docsLink.href = base;
        docsLink.textContent = t("docs");
      }
      const webhooksLink = el("webhooks-link") as HTMLAnchorElement | null;
      if (webhooksLink) webhooksLink.href = base + "webhooks/";

      const stale = !data;
      const outage = !stale && !!data?.services.some((s) => s.status !== "operational");
      const overall = el("overall");
      if (overall) overall.textContent = stale ? t("unknown") : outage ? t("outage") : t("ok");
      const dot = el("overall-dot");
      if (dot) dot.className = "pulse" + (stale ? "" : outage ? " outage" : " operational");
      const updated = el("updated");
      if (updated) updated.textContent = data ? t("last") + " · " + fmtDate(data.updated_at) : t("loading");
      const since = el("since");
      if (since) since.textContent = data ? fmtDate(data.monitoring_since) : "—";

      const servicesEl = el("services");
      if (servicesEl) {
        servicesEl.replaceChildren();
        ids.forEach((id, i) => {
          const s = data?.services.find((x) => x.id === id);
          const status = stale ? "unknown" : s?.status || "unknown";
          const row = node("article", null, "service");
          const heading = node("div", null, "service-heading");
          heading.append(node("span", icons[i], "service-icon"));
          const desc = node("div", null);
          desc.append(node("h3", serviceText[lang][i][0]), node("p", serviceText[lang][i][1]));
          heading.append(
            desc,
            node("span", status === "operational" ? okLabel[lang] : status === "outage" ? t("outage") : t("unknown"), "status " + status)
          );
          row.append(heading);
          const bars = node("div", null, "bars");
          bars.setAttribute("aria-label", t("checks"));
          const history = s?.history || [];
          for (let j = 0; j < 60; j++) {
            const sample = history[j - (60 - history.length)];
            const bar = node("span", null, "bar" + (sample ? " " + sample.status : ""));
            bar.title = sample ? fmtDate(sample.at) + " · " + (sample.status === "operational" ? okLabel[lang] : t("outage")) : t("blank");
            bars.append(bar);
          }
          row.append(bars);
          servicesEl.append(row);
        });
      }

      const incidentsEl = el("incidents");
      if (incidentsEl) {
        incidentsEl.replaceChildren();
        if (!data) {
          incidentsEl.append(node("p", t("unknown"), "empty"));
        } else if (!data.incidents.length) {
          const n = node("p", t("noIncidents"), "empty");
          n.append(node("small", t("noHistory")));
          incidentsEl.append(n);
        } else {
          data.incidents
            .slice()
            .reverse()
            .forEach((x) => {
              const n = node("div", null, "incident");
              n.append(node("b", (serviceText[lang][ids.indexOf(x.service)]?.[0] || x.service) + " · " + (x.resolved_at ? t("resolved") : t("ongoing"))));
              n.append(node("span", fmtDate(x.started_at) + (x.resolved_at ? " → " + fmtDate(x.resolved_at) : "")));
              incidentsEl.append(n);
            });
        }
      }
    };

    const load = async () => {
      if (busy) return;
      busy = true;
      const btn = el("refresh") as HTMLButtonElement | null;
      if (btn) btn.disabled = true;
      try {
        const r = await fetch("/status/data.json", { cache: "no-store" });
        if (!r.ok) throw Error();
        data = await r.json();
        render();
      } catch {
        data = null;
        render();
      } finally {
        busy = false;
        if (btn) btn.disabled = false;
      }
    };

    const langSelect = el("lang") as HTMLSelectElement | null;
    const onLang = (e: Event) => {
      lang = (e.target as HTMLSelectElement).value;
      const u = new URL(window.location.href);
      u.searchParams.set("lang", lang);
      window.history.replaceState(null, "", u);
      render();
    };
    langSelect?.addEventListener("change", onLang);
    const refreshBtn = el("refresh");
    refreshBtn?.addEventListener("click", load);
    render();
    load();

    return () => {
      langSelect?.removeEventListener("change", onLang);
      refreshBtn?.removeEventListener("click", load);
    };
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />;
}

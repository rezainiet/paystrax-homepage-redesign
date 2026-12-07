"use client";

import { useEffect } from "react";

export function DocsPageShell({
  bodyHtml,
  docsBase,
  locale,
}: {
  bodyHtml: string;
  docsBase: string;
  locale: string;
}) {
  useEffect(() => {
    document.body.dataset.docsBase = docsBase;
    document.body.dataset.locale = locale;

    const i18nEl = document.querySelector("#docs-i18n");
    const i18n = i18nEl ? JSON.parse(i18nEl.textContent || "{}") : {};
    const menu = document.querySelector<HTMLButtonElement>(".menu");
    const cleanups: (() => void)[] = [];

    if (menu) {
      const onMenu = () => {
        const open = document.body.classList.toggle("nav-open");
        menu.setAttribute("aria-expanded", String(open));
      };
      menu.addEventListener("click", onMenu);
      cleanups.push(() => menu.removeEventListener("click", onMenu));
    }

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        document.body.classList.remove("nav-open");
        menu?.setAttribute("aria-expanded", "false");
      }
    };
    document.addEventListener("keydown", onEsc);
    cleanups.push(() => document.removeEventListener("keydown", onEsc));

    document.querySelectorAll(".samples").forEach((group) => {
      const btns = group.querySelectorAll<HTMLButtonElement>(".sample-tabs button");
      btns.forEach((button) => {
        const onClick = () => {
          btns.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
          group.querySelectorAll<HTMLElement>(".sample").forEach((s) => {
            s.hidden = s.dataset.lang !== button.dataset.lang;
          });
        };
        button.addEventListener("click", onClick);
        cleanups.push(() => button.removeEventListener("click", onClick));
      });
    });

    document.querySelectorAll<HTMLButtonElement>(".copy").forEach((button) => {
      const onClick = async () => {
        const box = button.closest(".codebox");
        const status = box?.querySelector(".copy-status");
        const code = box?.querySelector("code")?.textContent || "";
        try {
          await navigator.clipboard.writeText(code);
          if (status) {
            status.textContent = i18n.copied || "Copied";
            setTimeout(() => {
              status.textContent = "";
            }, 2000);
          }
        } catch {
          if (status) status.textContent = i18n.copyError || "Copy failed";
        }
      };
      button.addEventListener("click", onClick);
      cleanups.push(() => button.removeEventListener("click", onClick));
    });

    const dialog = document.querySelector<HTMLDialogElement>("#search-dialog");
    const input = document.querySelector<HTMLInputElement>("#search-input");
    const results = document.querySelector<HTMLElement>("#results");
    const trigger = document.querySelector<HTMLButtonElement>(".search-trigger");
    const closeBtn = document.querySelector<HTMLButtonElement>("#close-search");
    let index: Array<{ url: string; title: string; desc: string; text: string }> | null = null;

    const normalize = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

    const renderResults = () => {
      if (!results || !input) return;
      results.replaceChildren();
      const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
      const matches = (index || [])
        .map((p) => ({
          p,
          score: terms.reduce(
            (n, t) =>
              n +
              (normalize(p.title).includes(t) ? 10 : 0) +
              (normalize(p.text + " " + p.desc).includes(t) ? 1 : 0),
            0
          ),
        }))
        .filter(
          (x) =>
            !terms.length ||
            terms.every((t) => normalize(x.p.title + " " + x.p.text + " " + x.p.desc).includes(t))
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);
      if (!matches.length) {
        results.textContent = i18n.empty || "No results";
        return;
      }
      matches.forEach(({ p }) => {
        const a = document.createElement("a");
        a.href = p.url;
        const b = document.createElement("b");
        b.textContent = p.title;
        const s = document.createElement("span");
        s.textContent = p.desc;
        a.append(b, s);
        results.append(a);
      });
    };

    const openSearch = async () => {
      if (!dialog || !input || !results) return;
      if (!dialog.open) dialog.showModal();
      input.focus();
      if (!index) {
        results.textContent = i18n.loading || "Loading…";
        try {
          const r = await fetch(docsBase + "search-index.json");
          if (!r.ok) throw Error();
          index = await r.json();
        } catch {
          results.textContent = i18n.searchError || "Search unavailable";
          return;
        }
      }
      renderResults();
    };

    if (trigger) {
      trigger.addEventListener("click", openSearch);
      cleanups.push(() => trigger.removeEventListener("click", openSearch));
    }
    if (closeBtn && dialog) {
      const onClose = () => dialog.close();
      closeBtn.addEventListener("click", onClose);
      cleanups.push(() => closeBtn.removeEventListener("click", onClose));
    }
    if (input && results) {
      input.addEventListener("input", renderResults);
      const onEnter = (e: KeyboardEvent) => {
        if (e.key === "Enter") {
          const a = results.querySelector<HTMLAnchorElement>("a");
          if (a) {
            e.preventDefault();
            a.click();
          }
        }
      };
      input.addEventListener("keydown", onEnter);
      cleanups.push(() => {
        input.removeEventListener("input", renderResults);
        input.removeEventListener("keydown", onEnter);
      });
    }
    const onCmdK = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    document.addEventListener("keydown", onCmdK);
    cleanups.push(() => document.removeEventListener("keydown", onCmdK));

    return () => {
      delete document.body.dataset.docsBase;
      delete document.body.dataset.locale;
      document.body.classList.remove("nav-open");
      cleanups.forEach((fn) => fn());
    };
  }, [docsBase, locale]);

  const content = bodyHtml.replace(
    /(<main\b[^>]*>)/,
    '$1<p role="note" style="margin:1rem 0;padding:.75rem 1rem;border:1px solid currentColor;border-radius:.5rem">Integration examples are for reference. Confirm your API base URL and credentials with PayStrax before making requests.</p>',
  );
  return <div dangerouslySetInnerHTML={{ __html: content }} />;
}

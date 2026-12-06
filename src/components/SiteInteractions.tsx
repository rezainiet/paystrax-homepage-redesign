"use client";

import { useEffect } from "react";

const CODE_GUIDES: Record<string, string> = {
  cURL: "# cURL integration checklist\n\n1. Obtain the official API reference.\n2. Keep your API credentials server-side.\n3. Send the documented checkout request.\n4. Store the payment reference.\n5. Verify the result through your backend.\n\nNo credentials are needed for this illustration.",
  "Node.js":
    "// Node.js integration checklist\n\n• Create checkout requests on your server.\n• Keep secrets in your server environment.\n• Handle timeouts and provider responses.\n• Verify webhook events before updating orders.\n• Make repeat event processing safe.\n\nRequest current specifications from our team.",
  Python:
    "# Python integration checklist\n\n• Use server-side payment requests.\n• Validate amounts and currencies.\n• Record the payment reference.\n• Process notifications idempotently.\n• Keep secrets out of application logs.\n\nRequest current specifications from our team.",
  PHP: "// PHP integration checklist\n\n• Keep credentials outside public files.\n• Validate the payment request server-side.\n• Check the provider response.\n• Verify server notifications.\n• Persist the final payment state safely.\n\nRequest current specifications from our team.",
};

export function SiteInteractions() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];

    // 1. Payment methods catalogue search (/payment-methods/)
    const search = document.querySelector<HTMLInputElement>(".catalogue-tools input");
    if (search) {
      search.setAttribute("aria-label", "Search payment methods");
      const cards = Array.from(document.querySelectorAll<HTMLElement>(".method-family"));
      const count = document.querySelector<HTMLElement>(".catalogue-count");
      const grid = document.querySelector<HTMLElement>(".methods-grid");
      let empty = grid?.querySelector<HTMLParagraphElement>(".empty-results");
      if (!empty && grid) {
        empty = document.createElement("p");
        empty.className = "empty-results";
        empty.textContent = "No matching payment methods. Try another search.";
        empty.hidden = true;
        grid.append(empty);
      }
      const onInput = () => {
        let n = 0;
        const q = search.value.trim().toLowerCase();
        cards.forEach((c) => {
          c.hidden = !(c.textContent || "").toLowerCase().includes(q);
          if (!c.hidden) n++;
        });
        if (count) count.textContent = `${n} payment method families`;
        if (empty) empty.hidden = n !== 0;
      };
      search.addEventListener("input", onInput);
      cleanups.push(() => search.removeEventListener("input", onInput));
    }

    // 2. Journal search & category filters (/blog/)
    const journalSearch = document.querySelector<HTMLInputElement>(".jr-search input");
    const filters = Array.from(document.querySelectorAll<HTMLButtonElement>(".jr-filters button"));
    if (journalSearch) {
      journalSearch.setAttribute("aria-label", "Search journal stories");
      const cards = Array.from(document.querySelectorAll<HTMLElement>(".jr-stories .jr-card"));
      let category = "All stories";
      const jrGrid = document.querySelector<HTMLElement>(".jr-grid");
      let empty = jrGrid?.querySelector<HTMLParagraphElement>(".empty-results");
      if (!empty && jrGrid) {
        empty = document.createElement("p");
        empty.className = "empty-results";
        empty.textContent = "No stories found. Clear your search or choose another category.";
        empty.hidden = true;
        jrGrid.append(empty);
      }
      const filter = () => {
        let n = 0;
        const q = journalSearch.value.trim().toLowerCase();
        cards.forEach((c) => {
          const cat = c.querySelector(".jr-card-art > span")?.textContent?.trim();
          c.hidden =
            !(category === "All stories" || cat === category) ||
            !(c.textContent || "").toLowerCase().includes(q);
          if (!c.hidden) n++;
        });
        const countEl = document.querySelector<HTMLElement>(".jr-count");
        if (countEl) countEl.textContent = `${n} ${n === 1 ? "story" : "stories"} to explore`;
        if (empty) empty.hidden = n !== 0;
      };
      journalSearch.addEventListener("input", filter);
      cleanups.push(() => journalSearch.removeEventListener("input", filter));
      filters.forEach((b) => {
        const onClick = () => {
          category = (b.textContent || "").trim();
          filters.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          filter();
        };
        b.addEventListener("click", onClick);
        cleanups.push(() => b.removeEventListener("click", onClick));
      });
    }

    // 3. Contact form -> local enquiry dialog (/contact/)
    const form = document.querySelector<HTMLFormElement>(".contact-form");
    const dialog = document.querySelector<HTMLDialogElement>("#enquiry-dialog");
    if (form && dialog) {
      const onSubmit = (e: Event) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const f = new FormData(form);
        const field = document.querySelector<HTMLTextAreaElement>("#enquiry-message");
        const status = document.querySelector<HTMLElement>("#copy-status");
        if (field) {
          field.value = [
            "Business: " + f.get("business"),
            "Work email: " + f.get("email"),
            "Industry: " + f.get("industry"),
            "",
            "Enquiry:",
            String(f.get("message") || ""),
          ].join("\n");
        }
        if (status) status.textContent = "";
        dialog.showModal();
      };
      form.addEventListener("submit", onSubmit);
      cleanups.push(() => form.removeEventListener("submit", onSubmit));
    }

    // 4. Developer code panel tabs (/developers/)
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>(".code-panel [role=tab]"));
    const code = document.querySelector<HTMLElement>("#integration-code");
    if (tabs.length && code) {
      const activateTab = (t: HTMLButtonElement) => {
        tabs.forEach((x) => {
          x.setAttribute("aria-selected", String(x === t));
          x.tabIndex = x === t ? 0 : -1;
        });
        code.setAttribute("aria-labelledby", t.id);
        code.textContent = CODE_GUIDES[(t.textContent || "").trim()] || "";
      };
      activateTab(tabs[0]);
      tabs.forEach((t, i) => {
        const onClick = () => activateTab(t);
        const onKey = (e: KeyboardEvent) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
            e.preventDefault();
            const n =
              e.key === "Home"
                ? 0
                : e.key === "End"
                ? tabs.length - 1
                : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
            activateTab(tabs[n]);
            tabs[n].focus();
          }
        };
        t.addEventListener("click", onClick);
        t.addEventListener("keydown", onKey);
        cleanups.push(() => {
          t.removeEventListener("click", onClick);
          t.removeEventListener("keydown", onKey);
        });
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}

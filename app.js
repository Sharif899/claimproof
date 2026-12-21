"use strict";
(function () {
  const $ = (id) => document.getElementById(id);
  $("coverImg").src = window.ClaimProofCover;
  let result = null;
  let blind = false;
  let revealed = true;

  function esc(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const sampleBox = $("sampleButtons");
  window.ClaimProofSamples.forEach((sample) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = sample.name;
    btn.addEventListener("click", () => {
      $("source").value = sample.source;
      $("draft").value = sample.draft;
      run();
    });
    sampleBox.appendChild(btn);
  });

  function stat(value, label) {
    return '<div class="stat"><b>' + esc(value) +
      "</b><span>" + esc(label) + "</span></div>";
  }

  function render() {
    if (!result) return;
    $("results").classList.remove("hidden");
    const showVerdicts = !blind || revealed;
    $("summary").innerHTML = showVerdicts
      ? stat(result.trust + " of 100", "Trust score") +
        stat(result.risk, "Publication risk") +
        stat(result.total, "Claims checked") +
        stat(result.counts.supported, "Supported") +
        stat(result.counts.partial, "Partly supported") +
        stat(result.counts.unsupported, "Unsupported") +
        stat(result.counts.contradicted, "Contradicted") +
        stat(result.badQuotes, "Quotes not in source")
      : stat(result.total, "Claims to grade blind") +
        stat(result.sourceSentences, "Source sentences");

    $("claims").innerHTML = result.claims.map((claim, i) => {
      const head = showVerdicts
        ? '<span class="badge">' + esc(claim.verdict) +
          "</span> support " + claim.support + " percent"
        : '<span class="badge">verdict hidden</span>';
      const evidence = showVerdicts
        ? '<p class="evidence"><strong>Evidence.</strong> ' +
          esc(claim.evidence || "No source sentence carries this claim.") +
          "</p>" +
          (claim.flags.length
            ? '<ul class="flags">' + claim.flags.map((f) =>
                "<li>" + esc(f.detail) + "</li>").join("") + "</ul>"
            : "")
        : "";
      const grade = blind && !revealed
        ? '<div class="grade"><label>Your grade ' +
          '<select data-grade="' + i + '">' +
          '<option value="">Choose</option>' +
          '<option value="supported">Supported</option>' +
          '<option value="partial">Partly supported</option>' +
          '<option value="unsupported">Unsupported</option>' +
          '<option value="contradicted">Contradicted</option>' +
          "</select></label></div>"
        : "";
      const cls = showVerdicts ? claim.verdict : "";
      return '<article class="claim ' + cls + '"><h3>Claim ' +
        (i + 1) + " " + head + "</h3><p>" + esc(claim.claim) +
        "</p>" + evidence + grade + "</article>";
    }).join("");

    $("reveal").classList.toggle("hidden", !(blind && !revealed));
    if (result.total === 0) {
      $("claims").innerHTML =
        "<p>No checkable claims found. Paste a draft with full " +
        "sentences and try again.</p>";
    }
  }

  function run() {
    result = window.ClaimProof.analyse(
      $("source").value, $("draft").value
    );
    revealed = !blind;
    $("fingerprint").textContent = "";
    render();
    $("results").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("analyse").addEventListener("click", run);
  $("clear").addEventListener("click", () => {
    $("source").value = "";
    $("draft").value = "";
    result = null;
    $("results").classList.add("hidden");
  });
  $("blindToggle").addEventListener("click", () => {
    blind = !blind;
    $("blindToggle").textContent =
      blind ? "Blind review on" : "Blind review off";
    $("blindToggle").setAttribute("aria-pressed", String(blind));
    if (result) { revealed = !blind; render(); }
  });
  $("reveal").addEventListener("click", () => {
    const grades = [];
    document.querySelectorAll("[data-grade]").forEach((sel) => {
      grades[Number(sel.getAttribute("data-grade"))] = sel.value || null;
    });
    const a = window.ClaimProof.agreement(grades, result.claims);
    revealed = true;
    render();
    $("fingerprint").textContent = a.graded
      ? "Blind review agreement " + a.rate + " percent across " +
        a.graded + " graded claims."
      : "No grades were entered, so no agreement score exists.";
  });

  async function fingerprint(text) {
    if (!window.crypto || !crypto.subtle) return "";
    const bytes = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hash)]
      .map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  $("exportMd").addEventListener("click", async () => {
    if (!result) return;
    const md = window.ClaimProof.reportMarkdown(result, {
      when: new Date().toISOString()
    });
    const fp = await fingerprint(md);
    download("claimproof report.md", md, "text/markdown");
    $("fingerprint").textContent = fp
      ? "Report fingerprint " + fp
      : "Report downloaded.";
  });
  $("exportJson").addEventListener("click", () => {
    if (!result) return;
    download(
      "claimproof data.json",
      JSON.stringify(result, null, 2),
      "application/json"
    );
  });
})();

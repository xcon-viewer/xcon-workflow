let mermaidLoadPromise;
let renderSequence = 0;
const MERMAID_MODULE_URL = '../../vendor/mermaid/mermaid.esm.min.mjs';

export async function renderMermaidDiagrams(root) {
  const diagrams = Array.from(root.querySelectorAll('[data-mermaid-source]'));
  if (diagrams.length === 0) return;

  let mermaid;
  try {
    mermaid = await loadMermaid();
  } catch (error) {
    diagrams.forEach((diagram) => renderMermaidFallback(diagram, error));
    return;
  }

  await Promise.all(diagrams.map(async (diagram) => {
    try {
      const source = diagram.dataset.mermaidSource || '';
      const id = `workflow-mermaid-${Date.now()}-${renderSequence}`;
      renderSequence += 1;
      const result = await mermaid.render(id, source);
      diagram.innerHTML = result.svg;
    } catch (error) {
      renderMermaidFallback(diagram, error);
    }
  }));
}

function loadMermaid() {
  if (!mermaidLoadPromise) {
    mermaidLoadPromise = import(MERMAID_MODULE_URL)
      .then((module) => {
        const mermaid = module.default || module;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          themeVariables: {
            primaryColor: '#eff6ff',
            primaryBorderColor: '#2563eb',
            primaryTextColor: '#0f172a',
            lineColor: '#64748b',
            fontFamily: 'Inter, ui-sans-serif, system-ui'
          }
        });
        return mermaid;
      });
  }
  return mermaidLoadPromise;
}

function renderMermaidFallback(diagram, error) {
  const source = diagram.dataset.mermaidSource || '';
  diagram.innerHTML = [
    `<div class="diag error">Mermaid render failed: ${escapeHtml(error.message)}</div>`,
    `<pre>${escapeHtml(source)}</pre>`
  ].join('');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

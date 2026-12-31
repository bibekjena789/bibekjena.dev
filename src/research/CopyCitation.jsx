import { useState } from 'react';

const CITATION = 'Jena, B. (2026). Pattern-Guided Residual Correction for Regression with Nonlinear Error Structures (version 0.1.0). Zenodo. https://doi.org/10.5281/zenodo.25830544';

export default function CopyCitation() {
  const [status, setStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(CITATION);
      setStatus('Citation copied');
    } catch {
      setStatus('Copying is blocked here. Select the text instead.');
    }
  }

  return (
    <div className="citation">
      <p>{CITATION}</p>
      <div>
        <button className="button secondary" type="button" onClick={copy}>Copy citation</button>
        <span role="status">{status}</span>
      </div>
    </div>
  );
}

import katex from 'katex';

// Renders LaTeX written in this project (never visitor input) as HTML plus MathML.
const render = (source, displayMode) => ({
  __html: katex.renderToString(source, { displayMode, throwOnError: false }),
});

export const Tex = ({ children }) => <span dangerouslySetInnerHTML={render(children, false)} />;

export function Equation({ children, number }) {
  return (
    <div className="equation">
      <div className="equation-body" tabIndex={0} role="group" aria-label={number ? `Equation ${number}` : 'Calculation'} dangerouslySetInnerHTML={render(children, true)} />
      {number && <span className="equation-number">({number})</span>}
    </div>
  );
}

// Illustrative CSS-animated stick-figure demos. These are simple built-in
// illustrations (no external video files) showing the general movement
// pattern — always read the written instructions for correct form/safety.

function ExerciseAnimation({ type, className = '' }) {
  const anim = type || 'plank';

  const figures = {
    squat: (
      <g className="exa-body">
        <circle className="head" cx="60" cy="22" r="9" />
        <line x1="60" y1="31" x2="60" y2="65" />
        <line x1="60" y1="40" x2="40" y2="55" />
        <line x1="60" y1="40" x2="80" y2="55" />
        <line x1="60" y1="65" x2="42" y2="100" />
        <line x1="60" y1="65" x2="78" y2="100" />
        <line x1="42" y1="100" x2="38" y2="125" />
        <line x1="78" y1="100" x2="82" y2="125" />
      </g>
    ),
    lunge: (
      <g className="exa-body">
        <circle className="head" cx="60" cy="20" r="9" />
        <line x1="60" y1="29" x2="60" y2="62" />
        <line x1="60" y1="38" x2="38" y2="50" />
        <line x1="60" y1="38" x2="82" y2="48" />
        <line x1="60" y1="62" x2="40" y2="90" />
        <line x1="40" y1="90" x2="34" y2="125" />
        <line x1="60" y1="62" x2="88" y2="80" />
        <line x1="88" y1="80" x2="100" y2="120" />
      </g>
    ),
    pushup: (
      <g className="exa-body">
        <circle className="head" cx="30" cy="78" r="9" />
        <line x1="39" y1="80" x2="95" y2="80" />
        <line x1="50" y1="80" x2="50" y2="115" />
        <line x1="85" y1="80" x2="85" y2="115" />
        <line x1="50" y1="115" x2="46" y2="128" />
        <line x1="85" y1="115" x2="89" y2="128" />
        <line x1="60" y1="80" x2="55" y2="115" />
      </g>
    ),
    curl: (
      <g>
        <g className="exa-body">
          <circle className="head" cx="60" cy="22" r="9" />
          <line x1="60" y1="31" x2="60" y2="70" />
          <line x1="60" y1="70" x2="45" y2="120" />
          <line x1="60" y1="70" x2="75" y2="120" />
          <line x1="60" y1="40" x2="50" y2="42" />
        </g>
        <g className="exa-arm">
          <line x1="75" y1="40" x2="75" y2="65" />
          <line x1="75" y1="65" x2="60" y2="60" />
          <circle cx="60" cy="60" r="3.5" fill="currentColor" />
        </g>
      </g>
    ),
    plank: (
      <g className="exa-body">
        <circle className="head" cx="28" cy="75" r="9" />
        <line x1="37" y1="77" x2="98" y2="100" />
        <line x1="50" y1="78" x2="50" y2="100" />
        <line x1="50" y1="100" x2="46" y2="120" />
        <line x1="92" y1="96" x2="92" y2="120" />
      </g>
    ),
    pullup: (
      <g>
        <line x1="20" y1="15" x2="100" y2="15" stroke="currentColor" strokeWidth="5" />
        <g className="exa-body">
          <line x1="45" y1="15" x2="45" y2="30" />
          <line x1="75" y1="15" x2="75" y2="30" />
          <circle className="head" cx="60" cy="42" r="9" />
          <line x1="45" y1="30" x2="60" y2="51" />
          <line x1="75" y1="30" x2="60" y2="51" />
          <line x1="60" y1="51" x2="60" y2="90" />
          <line x1="60" y1="90" x2="48" y2="125" />
          <line x1="60" y1="90" x2="72" y2="125" />
        </g>
      </g>
    ),
    jumpingjack: (
      <g className="exa-body">
        <circle className="head" cx="60" cy="20" r="9" />
        <line x1="60" y1="29" x2="60" y2="70" />
        <line x1="60" y1="38" x2="30" y2="15" />
        <line x1="60" y1="38" x2="90" y2="15" />
        <line x1="60" y1="70" x2="35" y2="125" />
        <line x1="60" y1="70" x2="85" y2="125" />
      </g>
    )
  };

  const svgBody = figures[anim] || figures.plank;

  return (
    <div className={`exa-stage anim-${anim} text-brand-600 dark:text-brand-400 ${className}`}>
      <svg className="exa-figure w-full h-full" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
        {svgBody}
      </svg>
    </div>
  );
}

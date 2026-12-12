export function Wave() {
  return <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="wave">
        <stop stopColor="#b6a2ff" stopOpacity=".15" />
        <stop offset=".62" stopColor="#9166ff" />
        <stop offset="1" stopColor="#5935dc" />
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#wave)" strokeWidth=".95">
      {Array.from({ length: 44 }, (_, i) =>
        <path key={i} d={`M-10 ${53+i*1.6} C100 ${111-i*2.2} 167 ${116+i*1.4} 258 ${59+i*.54} S348 ${-30+i*3.8} 415 ${33+i*1.45}`} />)}
    </g>
  </svg>;
}

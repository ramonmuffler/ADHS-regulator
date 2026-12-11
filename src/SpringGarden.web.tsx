export function SpringGarden({ reduced, filled }: { day: string; reduced: boolean; filled?: boolean }) {
  return <div className={['spring-garden', reduced && 'spring-still', filled && 'spring-garden-filled'].filter(Boolean).join(' ')} aria-hidden="true">
    <svg viewBox="0 0 960 250" preserveAspectRatio="xMidYMid slice">
      <path fill="#F3EBCC" d="M0 0h960v250H0z" />
      <circle cx="712" cy="75" r="45" fill="#F8DA79" />
      <path d="M0 171Q155 71 330 166T690 150Q810 77 960 141V250H0Z" fill="#C7D6AD" />
      <path d="M0 204Q152 160 323 194T620 195T960 171V250H0Z" fill="#9DBB8B" />
      <path d="M0 226Q133 193 265 226T520 218T960 197V250H0Z" fill="#74976E" />
      <g className="garden-wind" fill="none" stroke="#526A46" strokeWidth="5" strokeLinecap="round">
        <path d="M158 242Q144 126 169 46M164 115Q125 81 105 82M160 138Q199 105 216 105" />
        <path d="M819 245Q841 126 820 44M829 126Q869 79 899 84M830 146Q784 92 759 95" />
        <g stroke="none" fill="#D994A6">
          {[[168,45],[105,81],[216,104],[821,46],[898,84],[759,94]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}>
            <circle cx="-13" cy="2" r="14" /><circle cx="0" cy="-10" r="15" /><circle cx="13" cy="2" r="14" />
            <circle cx="0" cy="7" r="8" fill="#F6DF98" />
          </g>)}
        </g>
      </g>
      <g stroke="#48684B" strokeWidth="2.5" className="garden-wind garden-wildflowers">
        {[36,83,117,220,271,319,580,633,688,753,874,924].map((x,i) => <g key={x} transform={`translate(${x} 234)`}>
          <path fill="none" d={`M0 0Q5 -18 0 -${22+i%4*8}`} />
          <circle cy={-(22+i%4*8)} r={7+i%3} fill={['#F4D16D','#F1B3BC','#FFF1D5','#B0A1CF'][i%4]} stroke="none" />
        </g>)}
      </g>
    </svg>
  </div>;
}

import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';
import type { Settings } from './model';

export const furs = {
  vanilla: ['#FFF4DB', '#DFC39B', '#FFF9E8', '#85604A'],
  caramel: ['#EBC18B', '#B77C53', '#FFF1D2', '#754B36'],
  grey: ['#E9E2E4', '#AC9BA2', '#FFF2ED', '#65545D'],
  cocoa: ['#C69577', '#815747', '#F5D8B7', '#593C36'],
} as const;

export function GoatEar({ fur, right }: { fur: Settings['fur']; right?: boolean }) {
  const [light, shade, , line] = furs[fur];
  return <Svg width="100%" height="100%" viewBox="0 0 60 43">
    <G transform={right ? 'translate(60 0) scale(-1 1)' : undefined}>
      <Path d="M57 10C39-1 23-1 5 5C-2 9 2 19 10 28C20 40 37 44 48 37C55 29 59 19 57 10Z"
        fill={light} stroke={line} strokeWidth="1.8" />
      <Path d="M49 14C35 7 21 5 10 10C10 18 21 29 34 32C43 33 49 24 49 14Z" fill="#E9A1A2" />
      <Path d="M15 13Q30 12 42 21" fill="none" stroke="#FFD1C3" strokeWidth="3" strokeLinecap="round" />
      <Path d="M30 39Q43 38 49 31" fill="none" stroke={shade} strokeWidth="3" strokeLinecap="round" />
    </G>
  </Svg>;
}

export function GoatArt({ fur, face, freckles, sleepy, chewing }: {
  fur: Settings['fur']; face: 'calm' | 'delighted' | 'curious'; freckles: boolean; sleepy: boolean; chewing: boolean;
}) {
  const key = useId().replace(/[^a-zA-Z0-9_-]/g, 'z');
  const [light, shade, muzzle, line] = furs[fur];
  const coat = key + '-coat';
  const horn = key + '-horn';
  const eye = key + '-eye';
  return <Svg width="100%" height="100%" viewBox="0 0 200 200">
    <Defs>
      <LinearGradient id={coat} x1="0%" y1="10%" x2="80%" y2="100%"><Stop stopColor={light} /><Stop offset="1" stopColor={shade} /></LinearGradient>
      <LinearGradient id={horn} x1="0%" y1="0%" x2="70%" y2="90%"><Stop stopColor="#F8DFAB" /><Stop offset="1" stopColor="#AE7958" /></LinearGradient>
      <LinearGradient id={eye} x1="0%" y1="0%" x2="0%" y2="100%"><Stop stopColor="#351F26" /><Stop offset="1" stopColor="#8A5148" /></LinearGradient>
    </Defs>
    <Ellipse cx="101" cy="183" rx="59" ry="9" fill="#745C51" opacity=".14" />
    <Path d="M130 155Q170 127 171 153Q173 171 145 177" fill={light} stroke={line} strokeWidth="2" />
    <Path d="M58 155C63 132 79 119 99 120C129 118 145 142 146 161C150 176 131 182 99 182C70 182 54 174 58 155Z" fill={`url(#${coat})`} stroke={line} strokeWidth="2.2" />
    <Ellipse cx="100" cy="159" rx="25" ry="18" fill={muzzle} opacity=".7" />
    <Path d="M66 163Q59 173 67 184Q79 189 88 182L86 166M133 163Q143 174 134 184Q124 189 114 182L115 166"
      fill={`url(#${coat})`} stroke={line} strokeWidth="2" strokeLinejoin="round" />
    <Path d="M65 177Q76 181 88 177L88 183Q77 189 67 184ZM114 177Q125 181 136 177L134 184Q124 189 115 183Z" fill="#6F5350" />
    <Path d="M58 58Q41 35 54 19Q65 9 68 13Q60 31 85 48M117 48Q139 30 132 12Q143 9 149 23Q161 38 141 59"
      fill={`url(#${horn})`} stroke={line} strokeWidth="2.1" strokeLinejoin="round" />
    <Path d="M52 31Q59 32 66 27M56 43Q65 44 72 38M133 27Q142 32 150 30M128 38Q139 44 148 42"
      fill="none" stroke="#AE7958" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    <Path d="M42 82Q46 57 68 48Q75 32 92 29L91 39Q108 24 119 38L116 42Q135 39 150 57Q165 75 163 102Q163 128 142 142Q126 154 100 153Q76 154 58 141Q34 126 37 101Z"
      fill={`url(#${coat})`} stroke={line} strokeWidth="2.4" strokeLinejoin="round" />
    <Path d="M48 87Q60 52 88 48Q102 43 116 49" fill="none" stroke={muzzle} opacity=".62" strokeWidth="4" strokeLinecap="round" />
    <Ellipse cx="100" cy="123" rx="37" ry="22" fill={muzzle} />
    <Ellipse cx="54" cy="108" rx="12" ry="7" fill="#E6878A" opacity=".58" transform="rotate(11 54 108)" />
    <Ellipse cx="146" cy="108" rx="12" ry="7" fill="#E6878A" opacity=".58" transform="rotate(-11 146 108)" />
    {[72,128].map((x, i) => <G key={x}>
      <Path d={`M${x-10} ${face === 'curious' && i === 1 ? 69 : 75}q10 -6 19 0`} fill="none" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
      {sleepy ? <Path d={`M${x-10} 93q10 12 20 0`} fill="none" stroke="#573138" strokeWidth="3" strokeLinecap="round" /> : <>
        <Ellipse cx={x} cy="92" rx={face === 'curious' && i === 1 ? 12 : 11} ry={face === 'delighted' ? 13 : 15} fill={`url(#${eye})`} stroke="#5C3F3E" strokeWidth="1.5" />
        <Ellipse cx={x+2} cy="99" rx="5.5" ry="4" fill="#CE8B66" opacity=".45" />
        <Circle cx={x-3.2} cy="86.7" r="4" fill="#FFFDF0" /><Circle cx={x+3.3} cy="94" r="1.7" fill="#FFF5D7" />
      </>}
    </G>)}
    <Path d="M91 117Q100 110 109 117Q108 123 100 125Q91 123 91 117Z" fill="#956266" />
    <Path d="M95 117Q99 115 103 116" stroke="#F4BBC0" strokeWidth="2.3" fill="none" strokeLinecap="round" />
    <Path d={chewing ? 'M94 130Q100 126 106 130Q106 138 100 139Q94 138 94 130Z'
      : face === 'delighted' ? 'M89 127Q100 135 111 127Q108 143 100 143Q92 143 89 127Z'
        : 'M100 124V128Q93 136 87 129M100 128Q108 136 114 129'}
      fill={chewing || face === 'delighted' ? '#66383D' : 'none'} stroke="#66383D" strokeWidth="2" strokeLinecap="round" />
    {(chewing || face === 'delighted') && <Ellipse cx="101" cy="137" rx="3.8" ry="2.2" fill="#E78B94" />}
    {freckles && [[48,105],[55,102],[60,108],[141,108],[146,102],[153,105]].map(([x,y]) =>
      <Circle key={x} cx={x} cy={y} r="1.6" fill={line} opacity=".7" />)}
  </Svg>;
}

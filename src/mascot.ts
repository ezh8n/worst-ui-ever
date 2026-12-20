// Original SVG. The courier changes its message and expression with the application.
export function courier(label: string, stage: number, won: boolean) {
  const blue = '#3966ff'
  const dark = '#141b2e'
  const sweat = stage > 5 && !won
  const dizzy = stage > 13 && !won
  return `<svg class="courier" viewBox="0 0 420 324" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">
    <ellipse cx="197" cy="304" rx="147" ry="9" fill="#e8edff"/>
    <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Two-tone glints and speed lines -->
    <path d="M53 39Q56 58 70 61Q55 64 53 82Q50 64 35 61Q50 58 53 39Z" fill="#ffcf42" stroke="${dark}" stroke-width="3"/>
    <path d="M369 179Q371 193 383 196Q371 198 369 214Q366 198 355 196Q367 193 369 179Z" fill="#ffce3c" stroke="${dark}" stroke-width="2.8"/>
    <path d="M121 33Q122 43 131 45Q122 47 121 57Q119 47 111 45Q119 43 121 33ZM324 228Q326 236 332 238Q325 239 324 247Q322 239 315 238Q322 236 324 228Z" fill="${blue}"/>
    <path d="M17 124l34 -6m-19 19 23-4M16 247l25-4m-34 20 31-5M209 39l-13-10m26-2-6-15" stroke="${blue}" stroke-width="4.3"/>
    <g stroke="${dark}">
    <!-- Rubber hose limbs -->
    <path d="M148 206Q143 264 94 255M208 200Q221 255 268 260M255 166Q325 165 323 100M93 151Q47 154 44 193" stroke-width="14"/>
    <g stroke-width="4">
    <!-- Back sneaker -->
    <g transform="rotate(23 94 256)">
      <path d="M94 247l16-4 2 23-19 3Z" fill="white"/>
      <path d="M90 242q-18-21-31-8t-6 44q3 17 19 13 14-6 24-26l-12-7Z" fill="white"/>
      <path d="M61 235q-4 28 15 52M85 250l-10-3m7 12-9-3" stroke-width="3.4"/>
      <rect x="88" y="236" width="15" height="37" rx="7" fill="${blue}" transform="rotate(12 95 254)"/>
    </g>
    <!-- Front sneaker -->
    <g transform="rotate(-24 279 264)">
      <path d="M240 244h31v21h-31Z" fill="white"/>
      <path d="M252 255q13 2 22-12c17-24 44-23 47 2q3 24-30 38l-25 9q-16 5-18-10Z" fill="white"/>
      <path d="M250 279q61-13 67-43M276 242l7 9m-14-3 7 10" stroke-width="3.4"/>
      <rect x="243" y="231" width="15" height="35" rx="7" fill="${blue}" transform="rotate(-15 250 248)"/>
    </g>
    <!-- Glove on the trailing arm -->
    <path d="M32 184c-15 0-24 19-15 32q3 6 9 3c2 7 10 8 15 4 7 4 13-1 12-10 7 1 14-7 9-15l-8-9Z" fill="white"/>
    <path d="M26 219v-8m15 12-1-9m13-1q-7-1-8-9" stroke-width="3.3"/>
    <rect x="27" y="177" width="36" height="15" rx="7.5" fill="white" transform="rotate(9 45 185)"/>
    <!-- Raised hand -->
    <path d="M300 107q-9-14 4-24l34 2q11 23-7 33l-23-1Z" fill="white"/>
    <rect x="302" y="111" width="40" height="16" rx="8" fill="white" transform="rotate(9 322 119)"/>
    <!-- Envelope folds -->
    <g transform="rotate(-10 174 157)">
      <rect x="75" y="89" width="201" height="135" rx="17" fill="#2850ed"/>
      <path d="M79 217l86-78q10-10 21 0l85 79q-4 6-15 6H93q-9 0-14-7Z" fill="${blue}"/>
      <path d="M76 104q2-15 17-15h165q15 0 17 15l-84 68q-16 12-32 0Z" fill="#527bff"/>
      <path d="M87 102q1-4 7-4h42" stroke="#a4bbff" stroke-width="4"/>
      <g class="face">
        ${
          dizzy
            ? `<path d="M154 122l22 28m0-28-22 28m45-28 22 28m0-28-22 28" stroke-width="7"/>`
            : `<g class="eyes">
          <ellipse cx="161" cy="139" rx="16" ry="25" fill="white" stroke-width="3.6"/>
          <ellipse cx="199" cy="139" rx="16" ry="25" fill="white" stroke-width="3.6"/>
          <g stroke="none" fill="${dark}"><ellipse cx="167" cy="140" rx="8.6" ry="14.8"/><ellipse cx="205" cy="140" rx="8.6" ry="14.8"/></g>
          <path d="M169 133h.3m37.7 0h.3" stroke="white" stroke-width="5.5"/>
        </g>`
        }
        ${
          sweat
            ? `<path d="M126 105q-20 22-6 25 17 0 6-25Z" fill="#b7e6ff" stroke-width="3"/><path d="M165 186q20-18 42 0"/>`
            : `<path d="M157 174q23 10 51-2c-5 31-37 35-51 2Z" fill="${dark}"/>
        <path d="M169 190q10-10 25 1-11 10-25-1Z" fill="#ff897f" stroke="none"/>
        <path d="M153 177l6-7m45 0 7 5" stroke-width="3.5"/>`
        }
        <path d="M133 166h8m82 0h8" stroke="#ffaca1" stroke-width="6"/>
      </g>
    </g>
    <!-- Perforated slip -->
    <g class="slip"><g transform="rotate(10 310 65)">
      <path d="M238 26h146q8 0 8 8v22a9 9 0 0 0 0 18v21q0 8-8 8H238q-8 0-8-8V74a9 9 0 0 0 0-18V34q0-8 8-8Z" fill="#fff"/>
      <path d="M250 31v66m122-66v66" stroke-dasharray="4 6" stroke-width="2.6" stroke="#cad1e1"/>
      <text x="311" y="79" font-size="${label.length > 4 ? 29 : 40}" font-family="Pretendard,Arial,sans-serif" font-weight="850" letter-spacing="1" fill="${dark}" text-anchor="middle" stroke="none">${label}</text>
    </g></g>
    <path d="M308 110c-1-9 13-20 20-14q8 6-3 14" fill="white"/>
    </g></g></g>
  </svg>`
}

export function IntroLoader() {
  return (
    <div className="overture-stage" aria-hidden="true">
      <div className="overture-horizon">
        <div className="overture-light" />
        <svg className="overture-coast" viewBox="0 0 1600 120" preserveAspectRatio="none">
          <path
            fill="#714433"
            d="M0 24 68 43 138 47 176 66 251 69 351 98 420 101 497 117H0ZM1600 42 1555 51 1501 78 1432 83 1362 108 1298 117H1600Z"
          />
          <path
            fill="#402b25"
            d="M0 10 76 52 127 58 158 77 225 84 278 103 369 118H0ZM1600 52 1552 70 1504 91 1438 96 1378 118H1600Z"
          />
          <path
            fill="#1a1916"
            d="M0 53 49 72 96 76 135 93 169 94 225 112 283 120H0ZM1600 79 1554 95 1501 104 1465 116 1413 120H1600Z"
          />
        </svg>
        <div className="overture-sun" />
        <svg className="overture-birds" viewBox="0 0 120 64" fill="currentColor">
          {["translate(1 6)", "translate(51 30) scale(.85)", "translate(91 10) scale(.64)"].map(
            (position) => (
              <g key={position} transform={position}>
                <path d="M21 17Q13 9 0 7Q12 5 21 12Z" />
                <path d="M20 12Q26 2 41 0Q27 6 21 17Z" />
              </g>
            ),
          )}
        </svg>
        <svg className="overture-water" viewBox="0 0 320 180" fill="currentColor">
          <path d="M105 2H216L205 4 223 6 139 7 148 5 99 4ZM74 10 206 9 168 12ZM126 14 254 13 173 16 104 16ZM116 19 186 19 204 21 90 22Z" />
          <path d="M58 27 143 24 234 26 143 28ZM127 32 205 30 190 34 238 35 95 36ZM80 40 165 39 187 42 127 43ZM154 48 275 46 208 49Z" />
          <path d="M28 56 159 53 226 55 118 58ZM111 62 205 61 194 65 246 66 156 67ZM39 76 201 73 116 78ZM157 83 283 81 209 86Z" />
          <path d="M80 95 211 91 173 97ZM113 110 246 105 155 112ZM20 127 128 124 179 128ZM156 140 296 136 202 143ZM67 164 214 160 139 166Z" />
        </svg>
      </div>
    </div>
  );
}

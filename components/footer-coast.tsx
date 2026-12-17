export function FooterCoast() {
  return (
    <svg className="footer-panorama" viewBox="0 0 1600 360" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="coast-sea" x2="0" y2="1">
          <stop stopColor="#ffb063" />
          <stop offset=".24" stopColor="#ef7e4e" />
          <stop offset=".58" stopColor="#9a432f" />
          <stop offset="1" stopColor="#412622" />
        </linearGradient>
        <linearGradient
          id="coast-shine"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="212"
          x2="0"
          y2="340"
        >
          <stop stopColor="#fff5c8" />
          <stop offset="1" stopColor="#ffb360" />
        </linearGradient>
        <linearGradient id="coast-lantern-beam" x1="1" y1="0.5" x2="0" y2="0.5">
          <stop stopColor="#fff7cf" stopOpacity=".52" />
          <stop offset=".45" stopColor="#ffd18b" stopOpacity=".18" />
          <stop offset="1" stopColor="#ffb063" stopOpacity="0" />
        </linearGradient>

        {/* The palms share a serrated leaf, each crown has its own silhouette. */}
        <path
          id="coast-leaf"
          d="M0 0Q34-30 83 4Q75 0 68 0L79 6L64 1L71 6L59 1L65 7L54 1L59 7L49 2L52 7L43 1L46 7L39 2L41 8L34 2L35 8L29 2L28 7L24 2L23 8L19 3L17 7L14 3L11 7L8 3L4 6Z"
        />
        <g id="coast-crown">
          <use href="#coast-leaf" transform="rotate(-28) scale(.78 .9)" />
          <use href="#coast-leaf" transform="rotate(4) scale(1.05 1)" />
          <use href="#coast-leaf" transform="rotate(26)" />
          <use href="#coast-leaf" transform="rotate(52) scale(.76 1.2)" />
          <use href="#coast-leaf" transform="rotate(79) scale(.52 .85)" />
          <use href="#coast-leaf" transform="scale(-1 1) rotate(54) scale(.66 1)" />
          <use href="#coast-leaf" transform="scale(-1 1) rotate(23) scale(.87 1.2)" />
          <use href="#coast-leaf" transform="scale(-1 1) rotate(-7) scale(1 .92)" />
          <use href="#coast-leaf" transform="scale(-1 1) rotate(-40) scale(.65 .78)" />
          <use href="#coast-leaf" transform="rotate(-67) scale(.43 .56)" />
          <circle r="10" cy="7" />
        </g>
        <g id="coast-palm">
          <path d="M-7 3C-49 48 -62 119 -86 202L-67 202C-53 129 -43 55 4 4Z" />
          <use href="#coast-crown" />
        </g>
        <g id="coast-trees">
          <use href="#coast-palm" transform="translate(0 10) scale(.27)" />
          <use href="#coast-palm" transform="translate(22 21) scale(-.22 .21)" />
          <use href="#coast-palm" transform="translate(66 3) scale(.3) rotate(-10)" />
          <use href="#coast-palm" transform="translate(89 17) scale(.22)" />
          <use href="#coast-palm" transform="translate(107 27) scale(-.21 .19)" />
          <use href="#coast-palm" transform="translate(144 14) scale(.26)" />
        </g>
      </defs>

      {/* Plane 1: High sky wind streaks */}
      <path
        className="coast-wind"
        fill="#ffdeaa"
        opacity=".58"
        d="M0 68L330 80L116 83L449 93L0 90ZM320 115L593 119L450 122ZM836 148L1114 138L1082 144L1460 124L1258 148ZM957 87L1578 50L1396 78ZM557 167L790 175L630 175ZM180 134L475 150L338 149Z"
      />

      {/* Plane 2: Distant atmospheric headlands */}
      <path
        className="coast-headlands-far"
        fill="#d26846"
        opacity=".6"
        d="M0 125L280 152L324 161L384 158L485 181L514 181L548 190L608 196L674 215H0ZM1600 120L1366 157L1280 143L1178 165L1089 157L1032 178L961 183L927 196L877 201L799 215H1600Z"
      />

      {/* Plane 3: Mid headlands */}
      <path
        className="coast-headlands-mid"
        fill="#b35137"
        d="M0 133L304 161L371 181L444 182L511 202L573 208L584 215H0ZM1600 137L1330 139L1181 187L1139 181L1082 188L1036 201L938 211L914 216H1600Z"
      />

      {/* Plane 4: Near headlands and distant ridge palms */}
      <g className="coast-headlands-near">
        <path
          fill="#803b2c"
          d="M0 115L136 135L223 176L317 182L367 199L406 201L458 215H0ZM1600 131L1403 160L1298 186L1171 198L1099 215H1600Z"
        />
        <g fill="#803b2c">
          <use href="#coast-trees" transform="translate(242 166) scale(.38)" />
          <use href="#coast-trees" transform="translate(302 174) scale(.27)" />
          <use href="#coast-trees" transform="translate(364 191) scale(.19)" />
          <use href="#coast-trees" transform="translate(1184 183) scale(.24)" />
        </g>
      </g>

      {/* Plane 5: Sea, broken sun-path reflections and fishing boat */}
      <g className="coast-sea-group">
        <path fill="url(#coast-sea)" d="M0 212H1600V360H0Z" />
        <g className="coast-shimmer" fill="url(#coast-shine)">
          <path d="M619 212H764L741 215L765 217L685 219L719 221L613 222L659 220L637 218L660 216ZM652 224L789 223L730 227L751 228L631 231L665 228L600 227Z" />
          <path d="M622 237L687 233L739 234L713 237L748 239L634 241L669 238ZM594 248L677 244L766 245L723 248L788 250L681 251L721 248Z" />
          <path d="M629 254L739 255L624 258ZM613 265L700 261L768 264L673 266L755 269L577 270Z" />
          <path d="M630 280L765 275L725 280L807 282L665 284L693 281ZM589 294L732 289L793 295L650 292L675 296Z" />
          <path d="M653 305L770 303L742 307L823 311L668 309ZM527 322L685 319L768 322L704 325ZM609 334L805 337L715 340Z" />
        </g>
        <path
          className="coast-ripples"
          fill="#ffbd77"
          d="M231 219L557 218L418 222ZM395 226L602 224L556 227ZM835 219L1274 215L1064 220ZM775 225L925 224L868 227ZM297 237L513 232L468 238L608 239L390 240ZM773 236L925 231L863 235L1006 235L834 238ZM901 241L1202 238L1054 244ZM287 261L531 252L493 257L612 255L544 261ZM792 256L963 253L864 257L928 260L820 259ZM356 273L498 268L590 272ZM776 274L953 268L1014 271ZM788 290L866 283L919 286ZM467 291L604 287L571 291L627 295ZM539 308L639 304L608 309Z"
        />
        <path
          className="coast-troughs"
          fill="#78372b"
          d="M19 218L375 220L303 224L459 225L319 228ZM162 240L414 245L370 248L544 249L444 253ZM928 229L1254 220L1058 228L1090 230ZM819 251L1236 243L1020 250L1052 252ZM933 264L1167 254L1080 274ZM212 277L431 264L364 270L555 275L498 278L651 280L370 284ZM776 299L1014 282L985 288L1052 291L888 300ZM147 301L445 289L537 302L448 302L655 313L361 314ZM510 328L724 329L653 334L763 339L521 337ZM813 319L947 300L1069 318Z"
        />
        <g className="coast-boat" transform="translate(876 194)" fill="#402620">
          <g className="coast-boat-drift">
            <g className="coast-hull">
              <path d="M0 34Q37 40 63 32L52 41H11ZM30 33V-13H32V33Z" />
              <path fill="#ffe0ac" d="M28-9L5 30L28 32ZM35 3L52 29L35 31Z" />
            </g>
            <g className="coast-wake">
              <path
                opacity=".56"
                d="M3 42H61L43 45L56 47L13 46L26 44ZM12 49H48L31 52ZM21 55H39L26 56Z"
              />
              <path
                fill="#ffcf85"
                d="M-22 42L16 40L28 42ZM39 42L65 39L84 40ZM-9 47L25 46L9 48ZM33 49L72 45L53 49Z"
              />
            </g>
          </g>
        </g>
      </g>

      {/* Plane 6: Rocky foreground promontories, palms & Dondra Head lighthouse */}
      <g className="coast-foreground">
        <path
          fill="#4c2b23"
          d="M0 191L196 192L279 206L333 227L442 233L463 244L325 240L445 255L476 280L603 284L566 293L496 296L528 311L666 318L629 326L805 350L933 300L990 290L1016 260L1100 243L1137 229L1339 177L1600 163V360H0Z"
        />
        <g fill="#1e1d1a">
          <g className="coast-west">
            <g className="coast-west-parallax">
              <use href="#coast-palm" transform="translate(26 76) rotate(-16) scale(.8)" />
              <g className="coast-palms">
                <use href="#coast-palm" transform="translate(151 50) rotate(4) scale(1.1)" />
                <use href="#coast-palm" transform="translate(244 119) rotate(15) scale(.74)" />
                <use href="#coast-palm" transform="translate(150 143) scale(-.55 .53)" />
              </g>
              <use href="#coast-trees" transform="translate(18 128) scale(.9)" />
              <path d="M-320 148L28 150L56 165L74 162L81 174L98 170L134 179L159 176L175 192L192 188L213 196L227 193L271 211L280 225L304 227L338 241L351 251L382 253L441 274L456 291L356 303L292 338H-320Z" />
              <path
                fill="#673628"
                d="M193 203L235 212L255 232ZM288 239L337 249L344 260ZM353 257L429 276L442 289L398 278L414 287Z"
              />
            </g>
          </g>

          <g className="coast-east">
            <g className="coast-east-parallax">
              <use href="#coast-trees" transform="translate(1197 143) scale(.72)" />
              <use href="#coast-trees" transform="translate(1432 103) scale(.95)" />
              <g className="coast-palms">
                <use href="#coast-palm" transform="translate(1505 79) scale(-.57 .55) rotate(5)" />
                <use href="#coast-palm" transform="translate(1577 54) scale(.85)" />
              </g>
              {/* Lantern, sweeping dusk beam, gallery and tapered tower */}
              <g transform="translate(1360 0)">
                <polygon
                  className="coast-beam"
                  fill="url(#coast-lantern-beam)"
                  points="-4,36 -540,-18 -540,94"
                />
                <path d="M-21 164L-12 55L-19 49V44H19V49L12 55L21 164ZM-10 45V28H10V45ZM-14 28L-5 20L-1 19V8H1V19L5 20L14 28Z" />
                <path fill="#ffdfa8" d="M-8 30H8V42H-8ZM-10 57H3L7 155H-17Z" />
                <path fill="#cc7654" d="M3 57H9L17 155H7Z" />
                <path d="M-6 66H-2V74H-6ZM-7 91H-3V99H-7ZM-8 116H-4V124H-8Z" />
                <path
                  fill="none"
                  stroke="#1e1d1a"
                  strokeWidth="1.5"
                  d="M-18 45V36H18V45M-13 36V45M13 36V45M-3 28V44M3 28V44"
                />
                <circle className="coast-lantern" cy="36" r="4" fill="#fff9d6" />
                <path d="M-71 165V142L-58 129H-30L-17 142V164ZM14 162V135L27 124H47L58 135V161Z" />
                <path
                  fill="#f1ae7e"
                  d="M-67 157V142L-58 133L-49 142V157ZM-44 146H-38V152H-44ZM25 139H31V146H25Z"
                />
              </g>
              <path d="M1020 260L1061 234L1105 222L1116 213L1163 207L1188 185L1222 182L1238 171L1262 169L1306 152L1345 154L1359 146L1419 149L1448 135L1473 137L1519 123L1533 126L1578 109L1860 92V323H1160L1110 288Z" />
              <path
                fill="#643729"
                d="M1061 240L1135 217L1112 234ZM1156 232L1193 194L1228 187L1209 197L1177 229ZM1231 206L1250 177L1324 160L1284 176L1271 196L1281 179L1250 196Z"
              />
            </g>
          </g>

          <path d="M0 247L288 253L397 277L419 296L457 300L502 315L586 320L621 333L715 341L825 330L907 307L936 282L987 275L1019 255L1149 238L1216 252L1600 190V364H0Z" />
          <path d="M735 317L750 311L761 311L770 306L803 309L833 318ZM544 301L567 298L588 302ZM788 271L806 265L822 267L828 271ZM503 257L512 253L530 257Z" />
        </g>
      </g>
    </svg>
  );
}

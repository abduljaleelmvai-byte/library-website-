export function LibraryMascot() {
  return (
    <svg
      className="hero__ello"
      viewBox="0 0 460 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Pleasing boy and girl from DHOHSS NSS Unit 301 welcoming neighbours with Namaste"
    >
      {/* Warm ground shadow */}
      <ellipse cx="230" cy="404" rx="175" ry="18" fill="#EAD7B1" />

      {/* Decorative floating open book above/between */}
      <g transform="translate(194, 24)">
        <path
          d="M4 16 Q34 4 36 20 Q38 4 68 16 L68 50 Q38 38 36 52 Q34 38 4 50 Z"
          fill="#FBF3E1"
          stroke="#2A1D18"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <line x1="36" y1="20" x2="36" y2="52" stroke="#B3302C" strokeWidth="2.5" />
        <line x1="12" y1="26" x2="28" y2="23" stroke="#76604F" strokeWidth="2" strokeLinecap="round" />
        <line x1="12" y1="35" x2="28" y2="32" stroke="#76604F" strokeWidth="2" strokeLinecap="round" />
        <line x1="44" y1="23" x2="60" y2="26" stroke="#76604F" strokeWidth="2" strokeLinecap="round" />
        <line x1="44" y1="32" x2="60" y2="35" stroke="#76604F" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* ==================== BOY (LEFT) SAYING NAMASTE ==================== */}
      <g id="namaste-boy">
        {/* Hair back */}
        <path
          d="M84 152 C80 105 112 78 148 80 C184 78 214 106 208 152 Z"
          fill="#2A1D18"
        />
        {/* Shoulders / Shirt */}
        <path
          d="M84 244 C78 308 82 372 90 398 L198 398 C206 372 208 308 202 244 C182 232 104 232 84 244 Z"
          fill="#F4E7CB"
          stroke="#2A1D18"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* NSS Red Sash / Collar */}
        <path
          d="M108 236 L143 272 L178 236 L166 226 L143 248 L120 226 Z"
          fill="#B3302C"
          stroke="#2A1D18"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* NSS 301 badge */}
        <circle cx="176" cy="276" r="11" fill="#276B6F" stroke="#2A1D18" strokeWidth="2.5" />
        <text
          x="176"
          y="279"
          textAnchor="middle"
          fill="#FBF3E1"
          fontFamily="DM Mono, monospace"
          fontSize="7.5"
          fontWeight="700"
        >
          NSS
        </text>

        {/* Neck */}
        <rect
          x="130"
          y="214"
          width="26"
          height="24"
          rx="10"
          fill="#D8A97C"
          stroke="#2A1D18"
          strokeWidth="3.5"
        />

        {/* Ears */}
        <circle cx="92" cy="172" r="10" fill="#D8A97C" stroke="#2A1D18" strokeWidth="3.5" />
        <circle cx="196" cy="172" r="10" fill="#D8A97C" stroke="#2A1D18" strokeWidth="3.5" />

        {/* Head */}
        <circle
          cx="144"
          cy="166"
          r="52"
          fill="#D8A97C"
          stroke="#2A1D18"
          strokeWidth="4"
        />
        {/* Hair front sweep */}
        <path
          d="M92 156 C96 116 122 104 152 106 C178 108 196 128 196 156 C182 134 158 128 134 134 C114 139 102 146 92 156 Z"
          fill="#2A1D18"
        />

        {/* Pleasing eyes + brows */}
        <path d="M116 154 Q124 148 132 154" stroke="#2A1D18" strokeWidth="3" strokeLinecap="round" />
        <path d="M156 154 Q164 148 172 154" stroke="#2A1D18" strokeWidth="3" strokeLinecap="round" />
        <circle cx="124" cy="166" r="4.5" fill="#2A1D18" />
        <circle cx="164" cy="166" r="4.5" fill="#2A1D18" />
        <circle cx="125.5" cy="164.5" r="1.5" fill="#FBF3E1" />
        <circle cx="165.5" cy="164.5" r="1.5" fill="#FBF3E1" />

        {/* Rosy cheeks */}
        <ellipse cx="112" cy="180" rx="8" ry="4.5" fill="#E7967F" opacity="0.85" />
        <ellipse cx="176" cy="180" rx="8" ry="4.5" fill="#E7967F" opacity="0.85" />

        {/* Warm smile */}
        <path
          d="M128 190 Q144 205 160 190"
          stroke="#2A1D18"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Arms coming together for Namaste */}
        <path
          d="M90 256 C78 292 98 320 136 306"
          stroke="#2A1D18"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M90 256 C78 292 98 320 136 306"
          stroke="#F4E7CB"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M196 256 C208 292 188 320 150 306"
          stroke="#2A1D18"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M196 256 C208 292 188 320 150 306"
          stroke="#F4E7CB"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Joined Namaste Hands */}
        <path
          d="M143 266 C135 280 133 300 137 314 L143 314 L143 266 Z"
          fill="#D8A97C"
          stroke="#2A1D18"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M143 266 C151 280 153 300 149 314 L143 314 L143 266 Z"
          fill="#C99768"
          stroke="#2A1D18"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </g>

      {/* ==================== GIRL (RIGHT) SAYING NAMASTE ==================== */}
      <g id="namaste-girl">
        {/* Long braided / flowing hair behind */}
        <path
          d="M258 148 C246 190 248 258 260 288 L374 288 C386 258 388 190 376 148 C362 96 272 96 258 148 Z"
          fill="#2A1D18"
        />

        {/* Top / Kurta */}
        <path
          d="M262 246 C256 308 260 372 268 398 L368 398 C376 372 380 308 374 246 C356 234 280 234 262 246 Z"
          fill="#276B6F"
          stroke="#2A1D18"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Cream & Red Dupatta / Shawl */}
        <path
          d="M280 238 L318 278 L356 238 L342 228 L318 254 L294 228 Z"
          fill="#FBF3E1"
          stroke="#2A1D18"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* NSS badge */}
        <circle cx="350" cy="276" r="11" fill="#B3302C" stroke="#2A1D18" strokeWidth="2.5" />
        <text
          x="350"
          y="279"
          textAnchor="middle"
          fill="#FBF3E1"
          fontFamily="DM Mono, monospace"
          fontSize="7.5"
          fontWeight="700"
        >
          301
        </text>

        {/* Neck */}
        <rect
          x="305"
          y="214"
          width="26"
          height="24"
          rx="10"
          fill="#D8A97C"
          stroke="#2A1D18"
          strokeWidth="3.5"
        />

        {/* Head */}
        <circle
          cx="318"
          cy="166"
          r="51"
          fill="#D8A97C"
          stroke="#2A1D18"
          strokeWidth="4"
        />
        {/* Parted hair + jasmine flower accent */}
        <path
          d="M266 158 C268 112 298 100 318 104 C342 100 370 114 370 158 C354 132 332 126 318 134 C304 126 282 132 266 158 Z"
          fill="#2A1D18"
        />
        {/* Jasmine / flower hair clip */}
        <circle cx="355" cy="128" r="7" fill="#FBF3E1" stroke="#2A1D18" strokeWidth="2.5" />
        <circle cx="364" cy="136" r="6" fill="#FBF3E1" stroke="#2A1D18" strokeWidth="2.5" />
        <circle cx="357" cy="134" r="3" fill="#B3302C" />

        {/* Small red bindi */}
        <circle cx="318" cy="150" r="3" fill="#B3302C" />

        {/* Pleasing eyes + brows */}
        <path d="M290 154 Q298 148 306 154" stroke="#2A1D18" strokeWidth="3" strokeLinecap="round" />
        <path d="M330 154 Q338 148 346 154" stroke="#2A1D18" strokeWidth="3" strokeLinecap="round" />
        <circle cx="298" cy="166" r="4.5" fill="#2A1D18" />
        <circle cx="338" cy="166" r="4.5" fill="#2A1D18" />
        <circle cx="299.5" cy="164.5" r="1.5" fill="#FBF3E1" />
        <circle cx="339.5" cy="164.5" r="1.5" fill="#FBF3E1" />

        {/* Rosy cheeks */}
        <ellipse cx="286" cy="180" rx="8" ry="4.5" fill="#E7967F" opacity="0.85" />
        <ellipse cx="350" cy="180" rx="8" ry="4.5" fill="#E7967F" opacity="0.85" />

        {/* Warm smile */}
        <path
          d="M302 190 Q318 205 334 190"
          stroke="#2A1D18"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Arms coming together for Namaste */}
        <path
          d="M266 256 C254 292 274 320 311 306"
          stroke="#2A1D18"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M266 256 C254 292 274 320 311 306"
          stroke="#276B6F"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M370 256 C382 292 362 320 325 306"
          stroke="#2A1D18"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M370 256 C382 292 362 320 325 306"
          stroke="#276B6F"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Joined Namaste Hands */}
        <path
          d="M318 266 C310 280 308 300 312 314 L318 314 L318 266 Z"
          fill="#D8A97C"
          stroke="#2A1D18"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M318 266 C326 280 328 300 324 314 L318 314 L318 266 Z"
          fill="#C99768"
          stroke="#2A1D18"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Small stack of library books at feet */}
      <g transform="translate(175, 366)">
        <rect x="0" y="18" width="110" height="18" rx="4" fill="#B3302C" stroke="#2A1D18" strokeWidth="3" />
        <rect x="10" y="2" width="90" height="16" rx="4" fill="#C49A6C" stroke="#2A1D18" strokeWidth="3" />
        <line x1="22" y1="27" x2="88" y2="27" stroke="#FBF3E1" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

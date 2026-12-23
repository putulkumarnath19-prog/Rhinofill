interface RhinoLogoProps {
  className?: string;
}

/**
 * Clean geometric emblem of the iconic Assam One-Horned Rhino (Kaziranga).
 */
export function RhinoMark({ className = 'h-7 w-7' }: RhinoLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Armored body silhouette with signature neck fold & single horn */}
      <path
        d="M8.5 39.5C8.5 30.8 14.2 24.4 22.8 23.6C27.2 23.2 31.8 23.8 35.8 24.2C38.6 24.5 40.9 23.4 42.6 20.6C43.5 19.2 44.5 18.8 45.6 19.5C46.5 20 46.7 21.1 46.4 22.4L47.9 23.6C49.9 21.4 51.8 17.8 52.8 14.4C53.2 13.1 54.4 13.1 54.8 14.4C55.9 18.5 55.6 22.6 54.6 25.5C56.7 26.8 58 29 58 31.6C58 35 55.6 37.6 52.2 37.8C50.6 37.9 49 37.4 47.6 36.6L46.4 46.2C46.3 47.2 45.4 48 44.4 48H39.6C38.6 48 37.8 47.2 37.6 46.2L36.8 41.2H25.2L24.2 46.2C24 47.2 23.2 48 22.2 48H17.4C16.3 48 15.4 47.2 15.4 46.1L14.8 40.4C12.7 41.4 10.6 41.4 9.2 40.6C8.7 40.3 8.5 39.9 8.5 39.5Z"
        fill="currentColor"
      />
      {/* Kaziranga armor fold lines */}
      <path
        d="M23 26.5C24.8 29.8 24.8 34.4 23.4 37.6M36.5 26.8C35.2 30.2 35.4 34.2 36.8 37.2"
        stroke="#214443"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      {/* Eye */}
      <circle cx="48.6" cy="28.8" r="1.7" fill="#214443" />
    </svg>
  );
}

/**
 * Hero right-side illustration echoing the reference photo's centered subject,
 * circular dark-teal aura ring, and subtle warm amber sparkles.
 */
export function RhinoHeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[440px] aspect-square flex items-center justify-center select-none">
      {/* Outer soft concentric rings */}
      <svg
        viewBox="0 0 460 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-label="RHINO Assam Kaziranga One-Horned Rhino emblem illustration"
      >
        <defs>
          <radialGradient id="rhinoGlow" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#356C69" stopOpacity="0.7" />
            <stop offset="68%" stopColor="#264D4B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#214443" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hornAmber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD275" />
            <stop offset="100%" stopColor="#E69A19" />
          </linearGradient>
          <linearGradient id="armorGrad" x1="20%" y1="10%" x2="80%" y2="95%">
            <stop offset="0%" stopColor="#F1F8F7" />
            <stop offset="55%" stopColor="#D7E8E7" />
            <stop offset="100%" stopColor="#A9C8C6" />
          </linearGradient>
          <linearGradient id="hillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2F625F" />
            <stop offset="100%" stopColor="#1B3938" />
          </linearGradient>
        </defs>

        {/* Ambient circular halo */}
        <circle cx="230" cy="230" r="205" fill="url(#rhinoGlow)" />
        <circle
          cx="230"
          cy="230"
          r="176"
          stroke="#FFFFFF"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <circle
          cx="230"
          cy="230"
          r="142"
          fill="#193534"
          fillOpacity="0.65"
          stroke="#F2AC29"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />

        {/* Golden sparkles matching reference photo */}
        <path
          d="M84 114L89.5 129.5L105 135L89.5 140.5L84 156L78.5 140.5L63 135L78.5 129.5L84 114Z"
          fill="url(#hornAmber)"
        />
        <path
          d="M368 100L371.5 110.5L382 114L371.5 117.5L368 128L364.5 117.5L354 114L364.5 110.5L368 100Z"
          fill="#F2AC29"
          fillOpacity="0.9"
        />
        <circle cx="116" cy="96" r="3.5" fill="#F2AC29" fillOpacity="0.55" />
        <circle cx="384" cy="284" r="4.5" fill="#F2AC29" fillOpacity="0.5" />
        <circle cx="76" cy="276" r="3" fill="#FFFFFF" fillOpacity="0.35" />

        {/* Subtle Assam sun behind Rhino */}
        <circle cx="290" cy="166" r="44" fill="#F2AC29" fillOpacity="0.2" />
        <circle cx="290" cy="166" r="31" fill="url(#hornAmber)" fillOpacity="0.88" />

        {/* Subtle Kaziranga grass & Brahmaputra horizon lines */}
        <path
          d="M100 282C138 258 188 256 232 272C276 288 324 274 360 256C364 316 306 364 230 364C154 364 98 322 100 282Z"
          fill="url(#hillGrad)"
        />

        {/* Stylized One-Horned Assam Rhino Centerpiece */}
        <g transform="translate(52, 82) scale(0.95)">
          {/* Shadow */}
          <ellipse cx="188" cy="226" rx="112" ry="12" fill="#102524" fillOpacity="0.55" />

          {/* Main Armored Silhouette */}
          <path
            d="M66 168C66 118 99 88 144 86C166 85 186 90 206 90C226 90 242 82 252 67C256 61 262 60 267 64C271 68 272 74 270 81L282 88C294 74 306 54 314 34C317 28 324 28 326 35C332 58 331 82 325 100C339 109 346 122 345 137C343 157 328 172 308 173C296 173 285 168 276 161L269 218C268 223 264 226 259 226H234C229 226 225 222 224 217L220 190H156L151 217C150 222 146 226 141 226H116C110 226 106 222 106 216L104 180C89 186 76 184 69 178C67 175 66 172 66 168Z"
            fill="url(#armorGrad)"
          />

          {/* Golden Highlight on the Signature One Horn */}
          <path
            d="M282 88C294 74 306 54 314 34C317 28 324 28 326 35C332 58 331 82 325 100C311 94 297 92 282 88Z"
            fill="url(#hornAmber)"
          />

          {/* Traditional Assamese Gamosa-inspired geometric collar ribbon accent */}
          <path
            d="M236 96C240 120 242 142 238 162"
            stroke="#DC2626"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />

          {/* Armor Plate Folds */}
          <path
            d="M140 94C152 116 154 146 144 172M218 96C210 122 211 148 222 170M176 94C181 118 180 144 174 166"
            stroke="#214443"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.4"
          />

          {/* Ear inner accent */}
          <path
            d="M254 71C258 67 262 67 265 71C267 74 267 78 264 81"
            stroke="#214443"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeOpacity="0.55"
          />

          {/* Confident Eye */}
          <circle cx="290" cy="116" r="5" fill="#162B2A" />
          <circle cx="291.5" cy="114.5" r="1.6" fill="#FFFFFF" />

          {/* Small friendly smile/nostril detail */}
          <path
            d="M328 134C325 137 321 138 317 137"
            stroke="#162B2A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </g>

        {/* Floating compact Assam identity label at bottom of circle */}
        <g transform="translate(132, 344)">
          <rect
            width="196"
            height="42"
            rx="21"
            fill="#142A29"
            fillOpacity="0.92"
            stroke="#F2AC29"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <text
            x="98"
            y="25.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="0.06em"
          >
            KAZIRANGA · ASSAM
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Tall vertical oval centerpiece for the "3 Simple Steps" section,
 * mirroring the reference layout's bordered oval portrait.
 */
export function RhinoStepOval() {
  return (
    <div className="relative mx-auto w-[260px] sm:w-[290px] h-[340px] sm:h-[380px] rounded-full border border-[#214443]/30 p-3 flex items-center justify-center">
      <div className="w-full h-full rounded-full bg-[#214443] relative overflow-hidden flex flex-col items-center justify-between py-8 px-6 text-center text-white">
        {/* Soft background curves */}
        <svg
          viewBox="0 0 260 360"
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="130" cy="140" r="110" stroke="#F2AC29" strokeWidth="1.2" />
          <path d="M0 245C65 215 195 275 260 235V360H0V245Z" fill="#2F625F" />
        </svg>

        <div className="relative z-10 space-y-1">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-[#F2AC29]">
            One-Time Setup
          </span>
          <p className="font-display text-lg font-bold leading-snug">
            Fill Faster Across Every Portal
          </p>
        </div>

        <div className="relative z-10 my-2">
          <div className="mx-auto h-32 w-32 rounded-full bg-[#183231] border border-[#F2AC29]/45 flex items-center justify-center text-[#F8FAFC]">
            <RhinoMark className="h-24 w-24 text-[#F8FAFC]" />
          </div>
        </div>

        <div className="relative z-10 space-y-1">
          <p className="text-xs font-mono text-[#F2AC29]">APSC · SLPRB · ADRE · NEET</p>
          <p className="text-[11px] text-white/75">100% On-Device · Zero Uploads</p>
        </div>
      </div>
    </div>
  );
}

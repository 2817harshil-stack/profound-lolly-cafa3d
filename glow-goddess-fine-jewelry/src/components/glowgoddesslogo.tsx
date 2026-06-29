interface GlowGoddessLogoProps {
  className?: string;
  watermarkMode?: boolean; // If true, renders a highly faded version for larger watermarks
  id?: string;
  genderMode?: "womens" | "mens";
}

export default function GlowGoddessLogo({ className = "w-12 h-12", watermarkMode = false, id, genderMode = "womens" }: GlowGoddessLogoProps) {
  const isMens = genderMode === "mens";
  // Rotate 28 times to build the intricate outer lace/filigree frame
  const laceSegments = Array.from({ length: 28 }, (_, i) => (i * 360) / 28);

  // Soft opacities when used in watermark background mode to maintain clean editorial feel
  const bgOpacity = watermarkMode ? 0.05 : 1;
  const mainOpacity = watermarkMode ? 0.15 : 1;
  const accentLight = watermarkMode ? "rgba(255, 255, 255, 0.05)" : "#ffffff";

  return (
    <svg
      id={id}
      viewBox="0 0 200 200"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "inline-block" }}
    >
      <defs>
        {/* Soft radial glow background for the central part */}
        <radialGradient id={`goldGlow-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isMens ? "#e2e8f0" : "#fffbeb"} stopOpacity={watermarkMode ? 0.02 : 0.85} />
          <stop offset="60%" stopColor={isMens ? "#0f172a" : "#faf9f6"} stopOpacity={watermarkMode ? 0.01 : 0.1} />
          <stop offset="100%" stopColor={isMens ? "#94a3b8" : "#dfb689"} stopOpacity={0} />
        </radialGradient>

        {/* Polished, highly reflective metallics and gold colors matching your rose gold / champagne gold logo */}
        <linearGradient id={`goldMetallic-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isMens ? "#ffffff" : "#fcdcbf"} stopOpacity={mainOpacity} />
          <stop offset="25%" stopColor={isMens ? "#cbd5e1" : "#dfb689"} stopOpacity={mainOpacity} />
          <stop offset="50%" stopColor={isMens ? "#94a3b8" : "#bfa075"} stopOpacity={mainOpacity} />
          <stop offset="75%" stopColor={isMens ? "#cbd5e1" : "#f7d4b4"} stopOpacity={mainOpacity} />
          <stop offset="100%" stopColor={isMens ? "#475569" : "#9a7146"} stopOpacity={mainOpacity} />
        </linearGradient>

        {/* Subtle secondary gold linear gradient for thin elements */}
        <linearGradient id={`goldThinGradient-${id}`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isMens ? "#f1f5f9" : "#f5e3ce"} stopOpacity={mainOpacity * 0.8} />
          <stop offset="50%" stopColor={isMens ? "#94a3b8" : "#dfb689"} stopOpacity={mainOpacity} />
          <stop offset="100%" stopColor={isMens ? "#475569" : "#c5a059"} stopOpacity={mainOpacity * 0.8} />
        </linearGradient>

        {/* Radial dark graphite-to-black backing representing the luxurious dark badge of your uploaded logo */}
        <radialGradient id={`darkBadgeBg-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a1a1a" stopOpacity={bgOpacity} />
          <stop offset="70%" stopColor="#0a0a0a" stopOpacity={bgOpacity} />
          <stop offset="100%" stopColor="#020202" stopOpacity={bgOpacity} />
        </radialGradient>

        {/* Drop shadow/glow filter for the floating diamonds to create a true spark aesthetic */}
        <filter id={`gemGlowFilter-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. OUTERMOST AMBIENT RADIAL GOLD GLOW */}
      {!watermarkMode && (
        <circle cx="100" cy="100" r="95" fill={`url(#goldGlow-${id})`} opacity="0.4" />
      )}

      {/* 2. OUTER LACE/FILIGREE DECORATION SEGMENTS RING (Starts at radius ~81 and extends to ~97) */}
      <g id="lace-border" opacity={watermarkMode ? 0.35 : 1}>
        {laceSegments.map((angle, idx) => (
          <g key={idx} transform={`rotate(${angle} 100 100)`}>
            {/* Elegant curves representing the luxurious woven rose-gold lattice */}
            <path
              d="M 100,5 C 93,12 87,22 100,28 C 113,22 107,12 100,5"
              fill="none"
              stroke={`url(#goldThinGradient-${id})`}
              strokeWidth="0.8"
              opacity="0.9"
            />
            {/* Wider interlocking curve linking up with adjacent elements */}
            <path
              d="M 100,5 C 83,10 79,24 100,28 C 121,24 117,10 100,5"
              fill="none"
              stroke={`url(#goldMetallic-${id})`}
              strokeWidth="0.4"
              opacity="0.4"
            />
            {/* Delicate inner teardrop filigree lace line */}
            <path
              d="M 100,10 C 96,15 94,18 100,23 C 106,18 104,15 100,10"
              fill="none"
              stroke={`url(#goldThinGradient-${id})`}
              strokeWidth="0.5"
              opacity="0.75"
            />
            {/* Micro Diamond beads set in gold tips & nodes exactly as in the photo */}
            <circle cx="100" cy="5" r="1.3" fill={accentLight} stroke={`url(#goldMetallic-${id})`} strokeWidth="0.3" />
            <circle cx="91" cy="16" r="0.7" fill={accentLight} opacity="0.9" />
            <circle cx="109" cy="16" r="0.7" fill={accentLight} opacity="0.9" />
            <circle cx="100" cy="24" r="1.0" fill={accentLight} stroke={`url(#goldMetallic-${id})`} strokeWidth="0.25" />
          </g>
        ))}
      </g>

      {/* 3. SOLID MAIN DARK CIRCULAR ARCHWAY CARD BODY (Matches your gorgeous dark round emblem) */}
      <circle
        cx="100"
        cy="100"
        r="77.5"
        fill={`url(#darkBadgeBg-${id})`}
        stroke={`url(#goldMetallic-${id})`}
        strokeWidth="0.6"
      />

      {/* 4. INNER LAYERED GOLDEN BORDERS */}
      {/* Outer thick glossy ring */}
      <circle
        cx="100"
        cy="100"
        r="75.5"
        fill="none"
        stroke={`url(#goldMetallic-${id})`}
        strokeWidth="3.2"
      />
      {/* Inner dark separating hair line */}
      <circle
        cx="100"
        cy="100"
        r="73.8"
        fill="none"
        stroke="#121212"
        strokeWidth="0.6"
      />
      {/* Inner fine gold fillet line */}
      <circle
        cx="100"
        cy="100"
        r="73.1"
        fill="none"
        stroke={`url(#goldThinGradient-${id})`}
        strokeWidth="0.7"
      />

      {/* 5. BRAND EMBOSS LETTERS: Glow Goddess by Simi */}
      {/* "Glow Goddess" - Set in the gorgeous uppercase Cinzel/Didot display face */}
      <text
        x="100"
        y="62"
        textAnchor="middle"
        fontFamily="Cinzel, Cormorant Garamond, serif"
        fontSize="14.2"
        letterSpacing="1.2"
        fontWeight="500"
        fill={`url(#goldMetallic-${id})`}
        opacity={watermarkMode ? 0.3 : 1}
      >
        {isMens ? "Glow Emperor" : "Glow Goddess"}
      </text>

      {/* "by Simi" - Elegant slanted, bespoke signature script */}
      <text
        x={isMens ? "114" : "118"}
        y="75"
        textAnchor="middle"
        fontFamily="'Great Vibes', 'Cormorant Garamond', cursive"
        fontSize="12.5"
        fontWeight="300"
        fontStyle="italic"
        fill={`url(#goldThinGradient-${id})`}
        opacity={watermarkMode ? 0.4 : 0.95}
      >
        by Simi
      </text>

      {/* 6. CENTRAL MAJESTIC DESIGN: GODDESS PROFILE LINE-ART & SWEEPING WAVE HAIR */}
      <g id="goddess-silhouette" transform="translate(100, 115) scale(0.85)">
        {/* Soft shadow layer behind facial outline to lift it from dark badge */}
        <path
          d="M -12,-38 C -19,-33 -24,-24 -24,-15 C -24,-11 -27,-6 -28,-2 L -35,6 L -28,10 C -31,13 -31,16 -27,18 C -30,21 -30,23 -25,24 C -29,28 -27,33 -19,34 C -13,35 -13,46 -6,52 C 2,60 14,64 22,64"
          fill="none"
          stroke="#000000"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Crisp Golden Profile Face Shape Line */}
        <path
          d="M -12,-38 C -19,-33 -24,-24 -24,-15 C -24,-11 -27,-6 -28,-2 L -35,6 L -28,10 C -31,13 -31,16 -27,18 C -30,21 -30,23 -25,24 C -29,28 -27,33 -19,34 C -13,35 -13,46 -6,52 C 2,60 14,64 22,64"
          fill="none"
          stroke={`url(#goldMetallic-${id})`}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 7. DYNAMIC GLOWING HAIR - LUXURY WIND-SWEPT WAVE STRANDS */}
        {/* Deep, thick baseline hair strands */}
        <g stroke={`url(#goldMetallic-${id})`} fill="none" strokeWidth="1.5" strokeLinecap="round" opacity="0.9">
          <path d="M -12,-38 Q 6,-42 22,-28 T 52,0 T 82.5,2 Q 95,5 106,-4" />
          <path d="M -22,-20 Q 0,-26 16,-12 T 48,15 T 80,18" strokeWidth="1.8" />
          <path d="M -24,-15 Q -10,-18 3,-6 T 35,22 T 68.5,23 Q 80,24 90,14" strokeWidth="1.2" />
        </g>

        {/* Soft, fine glowing secondary ambient hair strands */}
        <g stroke={`url(#goldThinGradient-${id})`} fill="none" strokeWidth="0.8" strokeLinecap="round" opacity="0.6">
          <path d="M -10,-39 C 2,-36 12,-24 22,-14 C 32,-4 42,8 52,10 C 62,12 72,5 82,7 C 92,9 100,0 108,-1" />
          <path d="M -18,-24 C -2,-28 10,-18 20,-8 C 30,2 40,14 50,15 C 60,16 70,8 80,10" />
          <path d="M -23,-13 C -10,-15 2,-7 12,3 T 32,23 T 52,24" />
          {/* Locks wrapping and framing the neck and lower collar */}
          <path d="M -19,34 C -10,36 0,44 10,48 C 20,52 32,54 44,48 C 56,42 66,30 76,26" strokeWidth="1" />
          <path d="M -6,52 C 2,54 12,58 22,58 C 32,58 42,50 52,43 C 62,36 71,28 81,25" />
          <path d="M -14,10 C -12,22 -2,35 6,42" />
        </g>

        {/* 8. LUXURIOUS JEWELRY INTEGRATION SETS */}
        {/* Elegant drop teardrop diamond earring hanging beautifully from the silhouette lobe */}
        <g id="earring" transform="translate(-11, 8)">
          {/* Earring Hook */}
          <path d="M 0,-4 Q -2,0 -2,2" fill="none" stroke={`url(#goldThinGradient-${id})`} strokeWidth="0.75" />
          {/* Anchor Gem */}
          <circle cx="-1.5" cy="3" r="1.3" fill={accentLight} />
          {/* Main Droplet Diamond */}
          <path d="M -1.5,3 L -4,8 Q -1.5,14 1,8 Z" fill={accentLight} stroke={`url(#goldMetallic-${id})`} strokeWidth="0.3" filter={watermarkMode ? "none" : `url(#gemGlowFilter-${id})`} />
          <circle cx="-1.5" cy="9.5" r="1" fill="#ffffff" />
        </g>

        {/* Exquisite layered diamond necklace gracefully cascading along her neck front */}
        <g id="cascade-necklace" transform="translate(-16, 42)">
          {/* String 1: Top close loop */}
          <path d="M 0,0 Q 8,8 18,1" fill="none" stroke={`url(#goldThinGradient-${id})`} strokeWidth="1" strokeDasharray="0.8,1.8" />
          {/* String 2: Center drop layer */}
          <path d="M -2,4 Q 8,16 22,5" fill="none" stroke={`url(#goldMetallic-${id})`} strokeWidth="1.4" strokeDasharray="1,2" />
          {/* String 3: Heavy bottom luxurious drape */}
          <path d="M -4,8 Q 8,24 26,9" fill="none" stroke={`url(#goldMetallic-${id})`} strokeWidth="1.8" strokeDasharray="1,2.8" />
          
          {/* Exquisite micro drop diamonds hanging down from the necklace loops */}
          <circle cx="5" cy="10.5" r="0.9" fill="#ffffff" />
          <polygon points="10,13 11.5,15 10,17 8.5,15" fill="#ffffff" stroke={`url(#goldThinGradient-${id})`} strokeWidth="0.2" />
          <circle cx="15.5" cy="11.5" r="0.9" fill="#ffffff" />
        </g>

        {/* 9. SPARKLING DIAMOND PARTICLES FLOATING AROUND HER HAIR (True magical glow goddess aesthetic) */}
        {!watermarkMode && (
          <g id="sparkles">
            {/* Little star particles */}
            <polygon points="40,-35 41,-32 44,-31 41,-30 40,-27 39,-30 36,-31 39,-32" fill="#ffffff" opacity="0.9" filter={`url(#gemGlowFilter-${id})`} />
            <polygon points="68,-10 69,-8 71,-7 69,-6 68,-4 67,-6 65,-7 67,-8" fill="#ffffff" opacity="0.8" />
            <polygon points="85,10 86,12 88,13 86,14 85,16 84,14 82,13 84,12" fill="#ffffff" opacity="0.95" filter={`url(#gemGlowFilter-${id})`} />
            <polygon points="58,35 59,37 61,38 59,39 58,41 57,39 55,38 57,37" fill="#ffffff" opacity="0.75" />

            {/* Glowing circular specs */}
            <circle cx="62" cy="-24" r="0.6" fill="#ffffff" opacity="0.7" />
            <circle cx="78.5" cy="-8" r="0.8" fill="#ffffff" opacity="0.9" />
            <circle cx="95" cy="4" r="0.7" fill="#ffffff" opacity="0.8" />
            <circle cx="106" cy="10" r="0.5" fill="#ffffff" opacity="0.6" />
            <circle cx="38" cy="22" r="0.7" fill="#ffffff" opacity="0.8" />
            <circle cx="48" cy="38" r="0.5" fill="#ffffff" opacity="0.7" />
          </g>
        )}
      </g>

      {/* 10. TAGLINE: WEAR YOUR GLOW */}
      <text
        x="100"
        y="160"
        textAnchor="middle"
        fontFamily="Cinzel, Cormorant Garamond, serif"
        fontSize="7.5"
        letterSpacing="3.5"
        fontWeight="600"
        fill={`url(#goldMetallic-${id})`}
        opacity={watermarkMode ? 0.35 : 0.95}
      >
        {isMens ? "FORGE YOUR GLOW" : "WEAR YOUR GLOW"}
      </text>
    </svg>
  );
}

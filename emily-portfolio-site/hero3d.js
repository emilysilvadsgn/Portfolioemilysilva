/**
 * Motor WebGL2 3D Real — Escultura "PORTFOLIO" em Cristal / Vidro Óptico Transparente
 * Emily Silva — Portfólio
 *
 * Raymarching SDF 3D analítico (zero textura SDF pixelada, zero degraus/nervuras):
 * - Geometria matemática C∞ suave para P O R T F O L I O
 * - Refração física exata da assinatura "Emily Silva" em Ultra-HD (2100×860 com mipmaps)
 * - Faces planas límpidas, laterais de cristal prata translúcido e dispersão prismática sutil
 * - Anti-aliasing 2×2 RGSS nas bordas/chanfros + DPR até 2.0 + zero duplicação fantasma
 */
(() => {
  /* --------------------------------------------------------------------------
   * Shaders GLSL 300 ES — Cristal / Diamante Óptico Transparente Analítico
   * -------------------------------------------------------------------------- */
  const VERT_SRC = `#version 300 es
    precision highp float;
    const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
    out vec2 vUv;
    void main() {
      vec2 p = POS[gl_VertexID];
      vUv = p * 0.5 + 0.5;
      gl_Position = vec4(p, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `#version 300 es
    precision highp float;

    in vec2 vUv;
    out vec4 fragColor;

    uniform sampler2D uNeonStaticTex;
    uniform sampler2D uNeonMaskTex;
    uniform vec4 uSvgRect;
    uniform float uNeonPulse;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform vec2 uCamAngles;
    uniform vec2 uMouseNorm;
    uniform float uZoom;

    const float MAX_RAY_DIST = 16.0;
    const float H = 0.275;   // meia-altura das letras
    const float SW = 0.058;  // meia-espessura da haste vertical
    const float BH = 0.049;  // meia-espessura da barra horizontal
    const float HALF_DEPTH = 0.23;
    const float BEVEL = 0.015;

    mat2 rot2(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c, -s, s, c);
    }

    // Interseção analítica raio × AABB para pular 100% do fundo preto sem raymarch
    vec2 intersectBox(vec3 ro, vec3 rd, vec3 halfSize) {
      vec3 inv = 1.0 / (rd + vec3(
        abs(rd.x) < 1e-6 ? 1e-6 : 0.0,
        abs(rd.y) < 1e-6 ? 1e-6 : 0.0,
        abs(rd.z) < 1e-6 ? 1e-6 : 0.0
      ));
      vec3 t0 = (-halfSize - ro) * inv;
      vec3 t1 = ( halfSize - ro) * inv;
      vec3 tmin = min(t0, t1);
      vec3 tmax = max(t0, t1);
      return vec2(max(max(tmin.x, tmin.y), tmin.z), min(min(tmax.x, tmax.y), tmax.z));
    }

    float sdBox(vec2 p, vec2 b) {
      vec2 d = abs(p) - b;
      return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    }

    // Caixa com cantos arredondados independentes (Inigo Quilez)
    float sdRoundBox(vec2 p, vec2 b, vec4 r) {
      r.xy = (p.x > 0.0) ? r.xy : r.zw;
      r.x  = (p.y > 0.0) ? r.x  : r.y;
      vec2 q = abs(p) - b + r.x;
      return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
    }

    // Elipse analítica suave C∞ sem ramificações (Inigo Quilez) — shader leve e instantâneo
    float sdEllipse(vec2 p, vec2 r) {
      float k0 = length(p / r);
      float k1 = length(p / (r * r));
      return k0 * (k0 - 1.0) / max(k1, 1e-5);
    }

    float sdOrientedBox(vec2 p, vec2 a, vec2 b, float th) {
      float l = length(b - a);
      vec2 d = (b - a) / max(l, 1e-6);
      vec2 q = (p - (a + b) * 0.5);
      q = mat2(d.x, -d.y, d.y, d.x) * q;
      q = abs(q) - vec2(l, th) * 0.5;
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    }

    float sdLetterP(vec2 p) {
      float w = 0.215;
      float stem = sdBox(p - vec2(-w + SW, 0.0), vec2(SW, H));
      float bowlH = 0.166;
      float bowlY = H - bowlH;
      float bowlOut = sdRoundBox(p - vec2(0.0, bowlY), vec2(w, bowlH), vec4(bowlH, bowlH, 0.0, 0.0));
      float holeH = bowlH - BH * 1.92;
      float holeW = (w - SW * 2.0 + 0.016) * 0.5;
      float holeCX = -w + SW * 2.0 + holeW - 0.018;
      float bowlHole = sdRoundBox(p - vec2(holeCX, bowlY), vec2(holeW + 0.010, holeH), vec4(holeH, holeH, 0.0, 0.0));
      return min(stem, max(bowlOut, -bowlHole));
    }

    float sdLetterO(vec2 p) {
      float dOut = sdEllipse(p, vec2(0.258, H + 0.008));
      float dIn  = sdEllipse(p, vec2(0.138, H - BH * 2.02));
      return max(dOut, -dIn);
    }

    float sdLetterR(vec2 p) {
      float w = 0.220;
      float stem = sdBox(p - vec2(-w + SW, 0.0), vec2(SW, H));
      float bowlH = 0.158;
      float bowlY = H - bowlH;
      float bowlOut = sdRoundBox(p - vec2(-0.004, bowlY), vec2(w - 0.004, bowlH), vec4(bowlH, bowlH, 0.0, 0.0));
      float holeH = bowlH - BH * 1.90;
      float holeW = (w - 0.008 - SW * 2.0 + 0.016) * 0.5;
      float holeCX = -w + SW * 2.0 + holeW - 0.018;
      float bowlHole = sdRoundBox(p - vec2(holeCX, bowlY), vec2(holeW + 0.010, holeH), vec4(holeH, holeH, 0.0, 0.0));
      float bowl = max(bowlOut, -bowlHole);
      float legRaw = sdOrientedBox(p, vec2(-0.005, bowlY - bowlH + 0.055), vec2(w - SW * 0.65, -H - 0.06), SW * 1.92);
      float leg = max(legRaw, abs(p.y) - H);
      return min(min(stem, bowl), leg);
    }

    float sdLetterT(vec2 p) {
      float w = 0.218;
      float topBar = sdBox(p - vec2(0.0, H - BH), vec2(w, BH));
      float stem = sdBox(p - vec2(0.0, -BH * 0.5), vec2(SW, H - BH * 0.5));
      return min(topBar, stem);
    }

    float sdLetterF(vec2 p) {
      float w = 0.195;
      float stem = sdBox(p - vec2(-w + SW, 0.0), vec2(SW, H));
      float topBar = sdBox(p - vec2(0.0, H - BH), vec2(w, BH));
      float midW = 0.170;
      float midBar = sdBox(p - vec2(-w + midW, -0.010), vec2(midW, BH * 0.94));
      return min(min(stem, topBar), midBar);
    }

    float sdLetterL(vec2 p) {
      float w = 0.190;
      float stem = sdBox(p - vec2(-w + SW, 0.0), vec2(SW, H));
      float botBar = sdBox(p - vec2(0.0, -H + BH), vec2(w, BH));
      return min(stem, botBar);
    }

    float sdLetterI(vec2 p) {
      return sdBox(p, vec2(SW, H));
    }

    // PORTFOLIO centralizado em x = 0 com culling por janela horizontal (rápido e exato)
    float sdPortfolio2D(vec2 p) {
      float d = 1e5;
      if (p.x < -1.35) {
        d = min(d, sdLetterP(p - vec2(-1.937, 0.0)));
      }
      if (p.x > -1.95 && p.x < -0.82) {
        d = min(d, sdLetterO(p - vec2(-1.392, 0.0)));
      }
      if (p.x > -1.42 && p.x < -0.25) {
        d = min(d, sdLetterR(p - vec2(-0.837, 0.0)));
      }
      if (p.x > -0.88 && p.x < 0.22) {
        d = min(d, sdLetterT(p - vec2(-0.337, 0.0)));
      }
      if (p.x > -0.40 && p.x < 0.68) {
        d = min(d, sdLetterF(p - vec2(0.138, 0.0)));
      }
      if (p.x > 0.10 && p.x < 1.24) {
        d = min(d, sdLetterO(p - vec2(0.663, 0.0)));
      }
      if (p.x > 0.64 && p.x < 1.72) {
        d = min(d, sdLetterL(p - vec2(1.183, 0.0)));
      }
      if (p.x > 1.02 && p.x < 1.98) {
        d = min(d, sdLetterI(p - vec2(1.503, 0.0)));
      }
      if (p.x > 1.30) {
        d = min(d, sdLetterO(p - vec2(1.893, 0.0)));
      }
      return d - 0.003;
    }

    float sdCrystal(vec3 p) {
      vec3 b = abs(p) - vec3(2.26, 0.36, 0.30);
      float boxDist = length(max(b, 0.0));
      if (boxDist > 0.12) return boxDist + 0.02;

      float d2d = sdPortfolio2D(p.xy);
      vec2 w = vec2(d2d + BEVEL * 0.45, abs(p.z) - HALF_DEPTH);
      return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - BEVEL;
    }

    vec3 calcNormal(vec3 p) {
      const float e = 0.0014;
      vec3 n = vec3(0.0);
      int zero = min(int(uTime * 0.0), 0);
      for (int i = zero; i < 4; i++) {
        vec3 k = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0);
        n += k * sdCrystal(p + k * e);
      }
      return normalize(n);
    }

    // Estúdio óptico de cristal/diamante: amplas zonas pretas espelhadas + faixas nítidas de luz prismática
    float sampleStudioTubes(vec3 dir, float spectralAngle) {
      vec3 d = normalize(dir);
      d.xz = rot2(uMouseNorm.x * 0.46 + spectralAngle) * d.xz;
      d.yz = rot2(uMouseNorm.y * 0.28 + spectralAngle * 0.32) * d.yz;

      float az = atan(d.z, d.x);
      float el = asin(clamp(d.y, -1.0, 1.0));

      float vPanels = smoothstep(0.86, 0.97, sin(az * 3.0 + 0.52)) * smoothstep(1.18, 0.16, abs(el));
      float dPanels = smoothstep(0.88, 0.98, sin(az * 2.0 + el * 3.1 - 0.62));
      float topBox  = smoothstep(0.78, 0.95, d.y) * smoothstep(0.42, 0.06, abs(d.x - 0.10));
      float botBox  = smoothstep(-0.78, -0.96, d.y) * smoothstep(0.44, 0.08, abs(d.x + 0.12));

      float spot1 = pow(max(dot(d, normalize(vec3( 0.84,  0.42,  0.34))), 0.0), 48.0);
      float spot2 = pow(max(dot(d, normalize(vec3(-0.82, -0.30,  0.48))), 0.0), 40.0);

      float light = vPanels * 1.45 + dPanels * 1.35 + topBox * 1.55 + botBox * 1.05 + spot1 * 2.8 + spot2 * 2.4;
      float backDarkMask = smoothstep(-0.88, -0.14, d.z);
      return light * (0.06 + 0.94 * backDarkMask);
    }

    // Dispersão prismática rica estilo diamante (rubi, âmbar, esmeralda, ciano, safira/violeta)
    vec3 sampleDiamondSpectrum(vec3 dir, float spread) {
      float iR = sampleStudioTubes(dir, -spread * 0.24);
      float iY = sampleStudioTubes(dir, -spread * 0.12);
      float iG = sampleStudioTubes(dir,  0.0);
      float iC = sampleStudioTubes(dir,  spread * 0.12);
      float iB = sampleStudioTubes(dir,  spread * 0.24);

      return
        vec3(0.82, 0.05, 0.12) * iR +
        vec3(0.42, 0.36, 0.02) * iY +
        vec3(0.03, 0.52, 0.22) * iG +
        vec3(0.02, 0.44, 0.72) * iC +
        vec3(0.32, 0.08, 0.86) * iB;
    }

    // Projeta exatamente o raio refratado de saída no plano do neon (z = -0.38)
    // e amostra a textura Ultra-HD 2100×860 com mipmaps + máscara dinâmica da escrita
    vec3 sampleNeonWorldRay(vec3 pExit, vec3 dirExit, vec3 ro, vec3 uu, vec3 vv, vec3 ww, float minDim) {
      float denom = min(dirExit.z, -0.10);
      float tPlane = clamp((-0.38 - pExit.z) / denom, 0.0, 2.0);
      vec3 pBack = pExit + dirExit * tPlane;

      vec3 rel = pBack - ro;
      float zCam = max(dot(rel, ww), 0.1);
      vec2 proj = vec2(dot(rel, uu), dot(rel, vv)) * (2.05 / zCam);
      vec2 uvTop = vec2(0.5 + proj.x * (minDim / uResolution.x), 0.5 - proj.y * (minDim / uResolution.y));

      vec2 local = (uvTop - uSvgRect.xy) / max(uSvgRect.zw, vec2(0.001));
      if (local.x < 0.0 || local.x > 1.0 || local.y < 0.0 || local.y > 1.0) return vec3(0.0);

      float mask = texture(uNeonMaskTex, local).r * uNeonPulse;
      if (mask <= 0.002) return vec3(0.0);
      return texture(uNeonStaticTex, local).rgb * mask;
    }

    // Amostra o neon com leve aberração cromática prismática apenas nos chanfros e paredes curvas
    vec3 sampleNeonDispersion(vec3 pExit, vec3 dirExit, float sideWeight, vec3 ro, vec3 uu, vec3 vv, vec3 ww, float minDim) {
      if (sideWeight < 0.08) {
        return sampleNeonWorldRay(pExit, dirExit, ro, uu, vv, ww, minDim);
      }
      vec3 tang = normalize(cross(dirExit, vec3(0.0, 1.0, 0.0)) + vec3(1e-4, 0.0, 0.0));
      float spread = 0.018 * sideWeight;
      vec3 dR = normalize(dirExit - tang * spread);
      vec3 dG = dirExit;
      vec3 dB = normalize(dirExit + tang * spread);
      return vec3(
        sampleNeonWorldRay(pExit, dR, ro, uu, vv, ww, minDim).r,
        sampleNeonWorldRay(pExit, dG, ro, uu, vv, ww, minDim).g,
        sampleNeonWorldRay(pExit, dB, ro, uu, vv, ww, minDim).b
      );
    }

    // Traça raio refratado dentro do bloco de cristal (1 passagem rápida de alta precisão)
    // Devolve separadamente: luz especular/prismática do cristal e neon vermelho transmitido em sRGB
    void traceCrystalGlass(
      vec3 pStart,
      vec3 rdIn,
      vec3 camDir,
      vec3 ro,
      vec3 uu,
      vec3 vv,
      vec3 ww,
      float minDim,
      out vec3 outCrystalLight,
      out vec3 outTransmittedNeon
    ) {
      vec3 p = pStart;
      vec3 dir = rdIn;
      outCrystalLight = vec3(0.0);
      outTransmittedNeon = vec3(0.0);

      float tIn = 0.012;
      bool hitWall = false;
      int zero = min(int(uTime * 0.0), 0);
      for (int i = zero; i < 24; i++) {
        vec3 q = p + dir * tIn;
        float dInside = -sdCrystal(q);
        if (dInside < 0.0018) {
          p = q + dir * dInside;
          hitWall = true;
          break;
        }
        tIn += max(dInside * 0.90, 0.014);
        if (tIn > 1.2) break;
      }

      if (!hitWall) {
        outTransmittedNeon = sampleNeonWorldRay(p, dir, ro, uu, vv, ww, minDim);
        return;
      }

      vec3 nIn = -calcNormal(p);
      float cosI = clamp(dot(-dir, nIn), 0.0, 1.0);
      float fresnelIn = 0.04 + 0.96 * pow(1.0 - cosI, 4.4);
      float isInternalSide = smoothstep(0.14, 0.78, 1.0 - abs(nIn.z));

      vec3 refrOut = refract(dir, nIn, 1.48);
      bool tir = (length(refrOut) < 0.001);

      if (tir) {
        vec3 reflDir = reflect(dir, nIn);
        outCrystalLight += sampleDiamondSpectrum(reflDir, 1.35) * (0.24 + 0.42 * isInternalSide);
        // Aresta interna prateada fina nas paredes laterais
        outCrystalLight += vec3(0.76, 0.85, 0.98) * isInternalSide * pow(1.0 - cosI, 2.8) * 0.28;
        // Fallback de transmissão direta para as laterais continuarem mostrando o neon vermelho
        vec3 fallbackDir = normalize(vec3(dir.xy * 0.5, -0.85));
        outTransmittedNeon = sampleNeonDispersion(p, fallbackDir, isInternalSide, ro, uu, vv, ww, minDim) * 0.72;
      } else {
        // Neon vermelho atravessando a face traseira / chanfro em nitidez HD
        float transmitW = (1.0 - fresnelIn * 0.42);
        outTransmittedNeon = sampleNeonDispersion(p, refrOut, isInternalSide, ro, uu, vv, ww, minDim) * transmitW;

        float bend = 1.0 - clamp(dot(refrOut, camDir), 0.0, 1.0);
        float prismMask = smoothstep(0.05, 0.34, bend) * 0.85 + isInternalSide * 0.85;
        vec3 envExit = sampleDiamondSpectrum(refrOut, 0.72 + isInternalSide * 0.95);
        outCrystalLight += envExit * clamp(prismMask, 0.0, 1.0) * (1.0 - fresnelIn * 0.48) * 0.52;

        // Contorno interno 3D de vidro lapidado visível através das letras frontais
        float backEdge = isInternalSide * pow(1.0 - cosI, 2.5);
        outCrystalLight += vec3(0.78, 0.86, 1.0) * backEdge * 0.44;
      }
    }

    vec4 shadePixel(vec2 fragCoord, vec3 ro, vec3 uu, vec3 vv, vec3 ww, float minDim) {
      vec2 p = (fragCoord - 0.5 * uResolution) / minDim;
      vec3 rd = normalize(p.x * uu + p.y * vv + 2.05 * ww);

      // Bounding box rápido: pula instantaneamente todo o fundo preto fora do bloco PORTFOLIO
      vec2 boxHit = intersectBox(ro, rd, vec3(2.26, 0.36, 0.30));
      if (boxHit.y < 0.0 || boxHit.x > boxHit.y) {
        return vec4(0.0);
      }

      float t = max(boxHit.x - 0.01, 0.0);
      float tEnd = min(boxHit.y + 0.02, MAX_RAY_DIST);
      float minDist = 10.0;
      bool hit = false;
      int zero = min(int(uTime * 0.0), 0);

      for (int i = zero; i < 40; i++) {
        vec3 pos = ro + rd * t;
        float d = sdCrystal(pos);
        if (d < minDist) minDist = d;
        if (d < 0.0012) {
          hit = true;
          break;
        }
        if (t > tEnd) break;
        t += max(d * 0.94, 0.0018);
      }

      if (!hit) {
        // Anti-aliasing analítico de 1 único raio na silhueta externa (zero custo extra!)
        float pxWorld = max(boxHit.x, 1.0) / (2.05 * minDim);
        if (minDist < pxWorld * 1.15) {
          float aa = smoothstep(pxWorld * 1.15, 0.0, minDist);
          return vec4(vec3(0.72, 0.78, 0.86) * aa * 0.55, aa * 0.55);
        }
        return vec4(0.0);
      }

      vec3 pos = ro + rd * t;
      vec3 N = calcNormal(pos);
      vec3 V = -rd;
      float NdotV = max(dot(N, V), 0.0);

      float fresnel = 0.045 + 0.955 * pow(1.0 - NdotV, 4.3);
      float sideBevel = smoothstep(0.08, 0.72, 1.0 - abs(N.z));

      // Reflexão externa de vidro escuro espelhado + dispersão arco-íris viva nas quinas/laterais
      vec3 R = reflect(rd, N);
      vec3 reflCol = sampleDiamondSpectrum(R, 0.28 + sideBevel * 0.52);

      // Refração física interna + projeção HD do neon "Emily Silva" atrás do cristal
      vec3 pIn = pos - N * 0.008;
      vec3 refrDir = refract(rd, N, 1.0 / 1.48);
      vec3 interiorLight;
      vec3 transmittedNeon;
      traceCrystalGlass(pIn, refrDir, rd, ro, uu, vv, ww, minDim, interiorLight, transmittedNeon);

      // Especulares finos de cristal polido
      vec3 L1 = normalize(vec3(uMouseNorm.x * 1.05 + 0.45, 0.82 - uMouseNorm.y * 0.35, 0.92));
      vec3 L2 = normalize(vec3(-uMouseNorm.x * 0.85 - 0.56, -0.44, 0.74));
      float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 220.0);
      float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 130.0);

      // Laterais de cristal fumê translúcido (valores em espaço linear real -> vidro escuro límpido!)
      vec3 sideTint = vec3(0.004, 0.006, 0.010) * sideBevel;
      vec3 crystalLight = interiorLight * (0.58 + 0.46 * sideBevel) * (1.0 - fresnel * 0.58)
                        + reflCol * fresnel * 0.62
                        + sideTint;
      crystalLight += vec3(1.85, 1.94, 2.08) * spec1;
      crystalLight += vec3(0.95, 1.08, 1.24) * spec2 * (0.22 + 0.78 * sideBevel);

      // Fio nítido branco-cristal nas quinas/bordas rasantes (recorta cada letra no fundo preto)
      float glassRim = pow(1.0 - NdotV, 5.4) * 0.68 + smoothstep(0.16, 0.60, sideBevel) * (1.0 - sideBevel) * 0.44;
      crystalLight += vec3(0.86, 0.92, 1.0) * glassRim;

      // Tone mapping ACES filmic apenas na luz refletida/prismática do vidro
      vec3 mappedGlass = (crystalLight * (2.51 * crystalLight + 0.02)) / (crystalLight * (2.43 * crystalLight + 0.58) + 0.14);
      mappedGlass = pow(clamp(mappedGlass, 0.0, 1.0), vec3(1.0 / 2.2));

      // Preserva o vermelho puro sRGB do neon transmitido através do cristal (inclusive pelas paredes laterais!)
      float glassClarity = mix(0.94, 0.76, sideBevel) * (1.0 - fresnel * 0.30);
      vec3 finalCol = clamp(transmittedNeon * glassClarity + mappedGlass, 0.0, 1.0);

      // Alpha premultiplicado 1.0 dentro do cristal -> substitui limpamente o SVG atrás (ZERO fantasma duplo!)
      return vec4(finalCol, 1.0);
    }

    void main() {
      vec2 fragCoord = vUv * uResolution;
      float minDim = min(uResolution.x, uResolution.y);
      float aspect = uResolution.x / max(uResolution.y, 1.0);
      bool isMobile = aspect < 0.95;

      float camDist = isMobile ? (6.4 / max(aspect, 0.44)) * 0.85 : 6.75;
      camDist *= uZoom;

      vec3 target = vec3(0.0, isMobile ? -0.48 : -0.10, 0.0);
      vec3 offset = vec3(0.0, 0.0, camDist);
      offset.yz = rot2(uCamAngles.y) * offset.yz;
      offset.xz = rot2(uCamAngles.x) * offset.xz;
      vec3 ro = target + offset;

      vec3 ww = normalize(target - ro);
      vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
      vec3 vv = cross(uu, ww);

      // 1 único raio por pixel (sem inlining 5× -> compilação instantânea e zero travamento na GPU!)
      fragColor = shadePixel(fragCoord, ro, uu, vv, ww, minDim);
    }
  `;

  function createShaderUnchecked(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  async function createProgramAsync(gl, vSrc, fSrc) {
    const vs = createShaderUnchecked(gl, gl.VERTEX_SHADER, vSrc);
    const fs = createShaderUnchecked(gl, gl.FRAGMENT_SHADER, fSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    const parallelExt = gl.getExtension('KHR_parallel_shader_compile');
    if (parallelExt) {
      await new Promise((resolve) => {
        const poll = () => {
          if (gl.getProgramParameter(prog, parallelExt.COMPLETION_STATUS_KHR)) {
            resolve();
          } else {
            requestAnimationFrame(poll);
          }
        };
        requestAnimationFrame(poll);
      });
    }

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const vLog = gl.getShaderInfoLog(vs) || '';
      const fLog = gl.getShaderInfoLog(fs) || '';
      const pLog = gl.getProgramInfoLog(prog) || '';
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      throw new Error(`GL link error: ${pLog} ${vLog} ${fLog}`.trim());
    }
    return { program: prog, parallelCompile: Boolean(parallelExt) };
  }

  /* --------------------------------------------------------------------------
   * Pré-renderiza o neon "Emily Silva" em HD (1800×737) com brilho rápido:
   * apenas 2 blurs leves em 525×215 sobre um único Path2D combinado (< 10 ms!)
   * -------------------------------------------------------------------------- */
  function buildNeonStaticCanvas(lettersData, sparksData, targetW, targetH) {
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx || !Array.isArray(lettersData)) return canvas;

    // Combina todos os 47 contornos em UM único Path2D (elimina 94 passes de blur!)
    const combinedPath = new Path2D();
    for (const letter of lettersData) {
      for (const d of letter.paths) {
        combinedPath.addPath(new Path2D(d));
      }
    }

    // Aura e glow renderizados em canvas reduzido (525×215) com apenas 2 strokes borrados
    const glowW = 525;
    const glowH = 215;
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowW;
    glowCanvas.height = glowH;
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      gctx.fillStyle = '#000000';
      gctx.fillRect(0, 0, glowW, glowH);
      gctx.save();
      gctx.scale(glowW / 2100, glowH / 860);
      gctx.lineCap = 'round';
      gctx.lineJoin = 'round';

      gctx.filter = 'blur(5px)';
      gctx.strokeStyle = 'rgba(230, 0, 0, 0.65)';
      gctx.lineWidth = 25;
      gctx.stroke(combinedPath);

      gctx.filter = 'blur(1.5px)';
      gctx.strokeStyle = 'rgba(255, 4, 4, 0.95)';
      gctx.lineWidth = 7.3;
      gctx.stroke(combinedPath);

      gctx.filter = 'none';
      gctx.restore();
    }

    // Fundo preto opaco + upscale suave da aura por hardware + traços nítidos em HD
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(glowCanvas, 0, 0, targetW, targetH);

    ctx.save();
    ctx.scale(targetW / 2100, targetH / 860);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.filter = 'none';

    // Pass 3: Tubo vermelho vivo nítido (duplo contorno) — 1 único stroke!
    ctx.strokeStyle = '#ff0404';
    ctx.lineWidth = 7.3;
    ctx.stroke(combinedPath);

    // Pass 4: Filamento escarlate incandescente — 1 único stroke!
    ctx.globalAlpha = 0.93;
    ctx.strokeStyle = '#ff3828';
    ctx.lineWidth = 2.3;
    ctx.stroke(combinedPath);
    ctx.globalAlpha = 1;

    // Pass 5: Partículas vermelhas sutis
    if (Array.isArray(sparksData)) {
      ctx.fillStyle = '#ff0c0c';
      for (const sp of sparksData) {
        ctx.globalAlpha = sp.a;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    return canvas;
  }

  async function initRealHero3D() {
    const hero = document.getElementById('hero-3d');
    const canvas = document.getElementById('hero-3d-canvas');
    const fallbackEl = document.getElementById('hero-3d-fallback');
    const hintEl = document.getElementById('hero-3d-hint');

    if (!hero || !canvas) return;

    // Deixa o navegador pintar o HTML/CSS imediatamente antes de compilar o WebGL2
    await new Promise((r) => requestAnimationFrame(r));
    const tInitStart = performance.now();

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    // Dispara a compilação/link em paralelo IMEDIATAMENTE (sem travar a thread principal!)
    const tLinkStart = performance.now();
    const programPromise = createProgramAsync(gl, VERT_SRC, FRAG_SRC);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    // TEXTURE0: Neon estático em HD (1800×737 com mipmaps — enviado UMA única vez no boot!)
    const tNeonStart = performance.now();
    const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    const STATIC_W = Math.min(1800, maxTexSize);
    const STATIC_H = Math.round(STATIC_W * (860 / 2100));
    const neonStaticCanvas = buildNeonStaticCanvas(
      window.EMILY_CAOS_OUTLINES,
      window.EMILY_CAOS_SPARKS,
      STATIC_W,
      STATIC_H
    );
    const neonBuildMs = +(performance.now() - tNeonStart).toFixed(1);

    const neonStaticTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, neonStaticTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, neonStaticCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);

    // TEXTURE1: Máscara dinâmica leve da escrita (525×215, atualizada só durante escrita/apagamento)
    const MASK_W = 525;
    const MASK_H = 215;
    const neonMaskCanvas = document.createElement('canvas');
    neonMaskCanvas.width = MASK_W;
    neonMaskCanvas.height = MASK_H;
    const mInit = neonMaskCanvas.getContext('2d');
    if (mInit) {
      mInit.fillStyle = '#000000';
      mInit.fillRect(0, 0, MASK_W, MASK_H);
    }

    const neonMaskTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, neonMaskTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MASK_W, MASK_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, neonMaskCanvas);

    let baseSvgNormRect = [0.02, 0.12, 0.96, 0.68];
    const updateSvgNormRect = () => {
      const svgEl = document.getElementById('hero-neon-svg');
      if (!svgEl) return;
      const cr = canvas.getBoundingClientRect();
      const sr = svgEl.getBoundingClientRect();
      if (cr.width > 0 && cr.height > 0 && sr.width > 0 && sr.height > 0) {
        // Usa offset/dimensões sem parallax transform para evitar deslocamento duplo
        const vbAspect = 2100 / 860;
        const elAspect = sr.width / sr.height;
        let rw = sr.width, rh = sr.height;
        let cx = sr.left + sr.width * 0.5;
        let cy = sr.top + sr.height * 0.5;
        // Compensa parallax aplicado atualmente em #hero-neon-bg
        const bgEl = document.getElementById('hero-neon-bg');
        if (bgEl && bgEl.style.transform) {
          const match = bgEl.style.transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
          if (match) {
            cx -= parseFloat(match[1]) || 0;
            cy -= parseFloat(match[2]) || 0;
          }
        }
        if (elAspect > vbAspect) {
          rw = sr.height * vbAspect;
        } else {
          rh = sr.width / vbAspect;
        }
        const rx = cx - rw * 0.5;
        const ry = cy - rh * 0.5;
        baseSvgNormRect = [
          (rx - cr.left) / cr.width,
          (ry - cr.top) / cr.height,
          rw / cr.width,
          rh / cr.height,
        ];
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      const w = Math.max(1, Math.floor(hero.clientWidth * dpr));
      const h = Math.max(1, Math.floor(hero.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      updateSvgNormRect();
    };
    resize();
    window.addEventListener('resize', resize);

    const state = {
      targetYaw: -0.14,
      targetPitch: -0.08,
      curYaw: -0.14,
      curPitch: -0.08,
      mouseX: 0.16,
      mouseY: -0.08,
      curMouseX: 0.16,
      curMouseY: -0.08,
      dragging: false,
      startX: 0,
      startY: 0,
      dragBaseYaw: 0,
      dragBasePitch: 0,
      pointerInside: false,
      interacted: false,
      freeOrbitOffset: 0,
      zoom: 1.0,
      targetZoom: 1.0,
      time: 0,
      neonMaskDirty: false,
      neonPulse: 0,
      svgParallaxX: 0,
      svgParallaxY: 0,
    };

    const markInteracted = () => {
      if (!state.interacted) {
        state.interacted = true;
        if (hintEl) hintEl.classList.add('is-interacted');
      }
    };

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      state.pointerInside = true;
      state.mouseX = nx;
      state.mouseY = ny;

      if (state.dragging) {
        const dx = (e.clientX - state.startX) / (rect.width * 0.32);
        const dy = (e.clientY - state.startY) / (rect.height * 0.42);
        state.targetYaw = state.dragBaseYaw - dx * 2.4;
        state.targetPitch = Math.max(-1.05, Math.min(1.05, state.dragBasePitch - dy * 1.15));
        markInteracted();
      } else {
        state.targetYaw = state.freeOrbitOffset - nx * 0.72;
        state.targetPitch = -ny * 0.44 - 0.08;
      }
    });

    hero.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      state.dragging = true;
      state.startX = e.clientX;
      state.startY = e.clientY;
      state.dragBaseYaw = state.curYaw;
      state.dragBasePitch = state.curPitch;
      state.targetZoom = 0.92;
      hero.classList.add('is-dragging');
      markInteracted();
    });

    const endDrag = () => {
      if (!state.dragging) return;
      state.dragging = false;
      state.freeOrbitOffset = state.targetYaw;
      state.targetZoom = 1.0;
      hero.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    hero.addEventListener('pointerleave', () => {
      state.pointerInside = false;
      endDrag();
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting !== false;
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    // Inicia o neon "Emily Silva" IMEDIATAMENTE enquanto o shader termina de compilar em background!
    window.__HERO_3D_STATE = state;
    window.__HERO_3D_READY = false;
    initHeroNeonBg(hero, state, reducedMotion, neonMaskCanvas, updateSvgNormRect);
    const mainThreadBlockMs = +(performance.now() - tInitStart).toFixed(1);

    let program;
    let parallelCompile = false;
    try {
      const compiled = await programPromise;
      program = compiled.program;
      parallelCompile = compiled.parallelCompile;
    } catch (err) {
      console.error(err);
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }
    const linkWallMs = +(performance.now() - tLinkStart).toFixed(1);

    window.__HERO_3D_PERF = {
      mainThreadBlockMs,
      linkWallMs,
      neonBuildMs,
      parallelCompile,
    };

    const locNeonStatic = gl.getUniformLocation(program, 'uNeonStaticTex');
    const locNeonMask = gl.getUniformLocation(program, 'uNeonMaskTex');
    const locSvgRect = gl.getUniformLocation(program, 'uSvgRect');
    const locNeonPulse = gl.getUniformLocation(program, 'uNeonPulse');
    const locRes = gl.getUniformLocation(program, 'uResolution');
    const locTime = gl.getUniformLocation(program, 'uTime');
    const locCam = gl.getUniformLocation(program, 'uCamAngles');
    const locMouse = gl.getUniformLocation(program, 'uMouseNorm');
    const locZoom = gl.getUniformLocation(program, 'uZoom');

    function renderFrame() {
      state.time += 0.016;

      if (!state.pointerInside && !state.dragging) {
        state.targetYaw = state.freeOrbitOffset + Math.sin(state.time * 0.48 - 0.4) * 0.34;
        state.targetPitch = Math.cos(state.time * 0.40) * 0.16 - 0.08;
        state.mouseX = Math.sin(state.time * 0.72) * 0.75;
        state.mouseY = Math.cos(state.time * 0.50) * 0.35;
      }

      state.curYaw += (state.targetYaw - state.curYaw) * 0.085;
      state.curPitch += (state.targetPitch - state.curPitch) * 0.085;
      state.curMouseX += (state.mouseX - state.curMouseX) * 0.09;
      state.curMouseY += (state.mouseY - state.curMouseY) * 0.09;
      state.zoom += (state.targetZoom - state.zoom) * 0.08;

      if (isVisible) {
        if (state.neonMaskDirty) {
          state.neonMaskDirty = false;
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, neonMaskTex);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MASK_W, MASK_H, gl.RGBA, gl.UNSIGNED_BYTE, neonMaskCanvas);
        }
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, neonStaticTex);
        gl.uniform1i(locNeonStatic, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, neonMaskTex);
        gl.uniform1i(locNeonMask, 1);
        gl.uniform4f(
          locSvgRect,
          baseSvgNormRect[0] + state.svgParallaxX,
          baseSvgNormRect[1] + state.svgParallaxY,
          baseSvgNormRect[2],
          baseSvgNormRect[3]
        );
        gl.uniform1f(locNeonPulse, state.neonPulse);
        gl.uniform2f(locRes, canvas.width, canvas.height);
        gl.uniform1f(locTime, state.time);
        gl.uniform2f(locCam, state.curYaw, state.curPitch);
        gl.uniform2f(locMouse, state.curMouseX, state.curMouseY);
        gl.uniform1f(locZoom, state.zoom);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      if (!window.__HERO_3D_READY) window.__HERO_3D_READY = true;

      if (!reducedMotion) {
        requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();
  }

  /* --------------------------------------------------------------------------
   * Animação gigante no fundo preto estilo caligrafia contínua LED Neon Vermelho:
   * Desenha naturalmente como uma única caneta da pontinha do "E" de "Emily"
   * até a cauda final do "a" de "Silva", em vermelho puro intenso + refração 3D.
   * -------------------------------------------------------------------------- */
  function initHeroNeonBg(hero, heroState, reducedMotion, neonMaskCanvas, updateSvgNormRect) {
    const wrap = document.getElementById('hero-neon-bg');
    const sparksG = document.getElementById('neon-caos-sparks');
    const maskG = document.getElementById('neon-write-mask-strokes');
    const auraG = document.getElementById('neon-caos-layer-aura');
    const tubeG = document.getElementById('neon-caos-layer-tube');
    const coreG = document.getElementById('neon-caos-layer-core');
    const lettersData = window.EMILY_CAOS_OUTLINES;
    const spineData = window.EMILY_WRITE_SPINE;
    const sparksData = Array.isArray(window.EMILY_CAOS_SPARKS) ? window.EMILY_CAOS_SPARKS : [];
    if (!wrap || !maskG || !auraG || !tubeG || !coreG || !Array.isArray(lettersData) || !Array.isArray(spineData)) return;

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const makePath = (d) => {
      const el = document.createElementNS(SVG_NS, 'path');
      el.setAttribute('d', d);
      return el;
    };

    // 1. Insere todos os contornos estáticos de alta definição nas camadas (revelados pela máscara de escrita)
    for (const letter of lettersData) {
      for (const d of letter.paths) {
        auraG.appendChild(makePath(d));
        tubeG.appendChild(makePath(d));
        coreG.appendChild(makePath(d));
      }
    }

    const maskCtx = neonMaskCanvas ? neonMaskCanvas.getContext('2d') : null;
    const maskScaleX = neonMaskCanvas ? neonMaskCanvas.width / 2100 : 0.25;
    const maskScaleY = neonMaskCanvas ? neonMaskCanvas.height / 860 : 0.25;

    // 2. Partículas vermelhas sutis sincronizadas com a passagem da escrita em cada palavra
    const sparkEls = sparksData.map((sp, idx) => {
      if (!sparksG) return null;
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', String(sp.x));
      c.setAttribute('cy', String(sp.y));
      c.setAttribute('r', String(sp.r));
      c.style.opacity = '0';
      sparksG.appendChild(c);
      const nx = sp.word === 'emily'
        ? Math.max(0, Math.min(1, (sp.x - 50) / 1020))
        : Math.max(0, Math.min(1, (sp.x - 965) / 1000));
      return { el: c, baseA: sp.a, word: sp.word, nx, phase: idx * 1.37 };
    }).filter(Boolean);

    // 3. Constrói os traços sequenciais da trilha de escrita contínua dentro de <mask id="neon-write-mask">
    const rawStrokes = spineData.map((s) => {
      const el = makePath(s.d);
      el.setAttribute('stroke-width', String(s.width));
      maskG.appendChild(el);
      const len = el.getTotalLength();
      const dashL = len + 14;
      const dashGap = dashL + s.width * 2.5 + 40;
      el.style.strokeDasharray = `${dashL.toFixed(1)} ${dashGap.toFixed(1)}`;
      el.style.strokeDashoffset = dashL.toFixed(1);
      el.style.opacity = '0';
      const path2d = (typeof Path2D === 'function') ? new Path2D(s.d) : null;
      return {
        id: s.id,
        word: s.word,
        width: s.width,
        el,
        len,
        effLen: Math.max(95, len),
        dashL,
        dashGap,
        path2d,
        curOffset: dashL,
        curOp: 0,
      };
    });

    // Agrupa as faixas normalizadas [0..1] dentro de cada palavra ("emily" e "silva") proporcionalmente ao comprimento
    const buildWordSegments = (wordName) => {
      const list = rawStrokes.filter((s) => s.word === wordName);
      const pause = 0.015;
      const totalPause = pause * Math.max(0, list.length - 1);
      const totalEff = list.reduce((acc, s) => acc + s.effLen, 0) || 1;
      const span = 1 - totalPause;
      let cursor = 0;
      return list.map((s, idx) => {
        if (idx > 0) cursor += pause;
        const share = (s.effLen / totalEff) * span;
        const seg = { stroke: s, w0: cursor, w1: cursor + share };
        cursor += share;
        return seg;
      });
    };
    const emilySegs = buildWordSegments('emily');
    const silvaSegs = buildWordSegments('silva');

    if (typeof updateSvgNormRect === 'function') updateSvgNormRect();

    // Curva caligráfica natural: início e pouso suaves nas pontas da palavra, fluxo contínuo constante no meio
    const calligWordEase = (x) => {
      const t = Math.max(0, Math.min(1, x));
      const smooth = t * t * (3 - 2 * t);
      return 0.34 * t + 0.66 * smooth;
    };

    // Linha do tempo contínua (ciclo de 14.0s):
    // 0.0 -> 1.4 : Pausa em preto puro (apenas o cristal 3D PORTFOLIO)
    // 1.4 -> 5.8 : Escrita manuscrita natural contínua (pontinha do "E" -> finalzinho do "a")
    // 5.8 -> 8.3 : Assinatura completa em vermelho puro brilhando atrás do cristal
    // 8.3 -> 12.5: Apagamento contínuo seguindo exatamente o mesmo fluxo da escrita (E -> a)
    // 12.5-> 14.0: Pausa limpa em preto puro antes de recomeçar
    const CYCLE = 14.0;
    const T_WRITE_START = 1.4;
    const T_WRITE_END = 5.8;
    const T_ERASE_START = 8.3;
    const T_ERASE_END = 12.5;

    // Dentro da janela de escrita/apagamento [0..1]:
    // 0.000 -> 0.485 : "Emily" | 0.485 -> 0.525 : leve levantamento natural da mão | 0.525 -> 1.000 : "Silva"
    const EMILY_END_U = 0.485;
    const SILVA_START_U = 0.525;

    const setStrokeState = (s, offset, op) => {
      s.curOffset = offset;
      s.curOp = op;
      s.el.style.strokeDashoffset = offset.toFixed(1);
      s.el.style.opacity = op > 0.001 ? '1' : '0';
    };

    const applyWordDraw = (segs, wProg) => {
      for (const seg of segs) {
        const s = seg.stroke;
        if (wProg <= seg.w0) {
          setStrokeState(s, s.dashL, 0);
        } else if (wProg >= seg.w1) {
          setStrokeState(s, 0, 1);
        } else {
          const local = (wProg - seg.w0) / Math.max(1e-5, seg.w1 - seg.w0);
          setStrokeState(s, s.dashL * (1 - local), local > 0.002 ? 1 : 0);
        }
      }
    };

    const applyWordErase = (segs, wErase) => {
      for (const seg of segs) {
        const s = seg.stroke;
        const eraseDist = s.dashL + s.width + 24;
        if (wErase <= seg.w0) {
          setStrokeState(s, 0, 1);
        } else if (wErase >= seg.w1) {
          setStrokeState(s, -eraseDist, 0);
        } else {
          const local = (wErase - seg.w0) / Math.max(1e-5, seg.w1 - seg.w0);
          setStrokeState(s, -eraseDist * local, local < 0.998 ? 1 : 0);
        }
      }
    };

    let lastMaskKey = '';
    const syncNeonRefractionTex = (globalOp, maskStateKey) => {
      if (!heroState) return;
      heroState.neonPulse = globalOp;
      if (!maskCtx || maskStateKey === lastMaskKey) return;
      lastMaskKey = maskStateKey;

      maskCtx.setTransform(1, 0, 0, 1, 0, 0);
      maskCtx.filter = 'none';
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, neonMaskCanvas.width, neonMaskCanvas.height);

      if (maskStateKey === 'empty') {
        heroState.neonMaskDirty = true;
        return;
      }

      maskCtx.scale(maskScaleX, maskScaleY);
      maskCtx.lineCap = 'round';
      maskCtx.lineJoin = 'round';
      maskCtx.strokeStyle = '#ffffff';
      // gl.LINEAR na textura 525×215 já suaviza a borda na GPU com 0 ms de CPU!
      maskCtx.filter = 'none';
      for (const s of rawStrokes) {
        if (s.curOp <= 0.001 || !s.path2d) continue;
        maskCtx.lineWidth = s.width;
        maskCtx.setLineDash([s.dashL, s.dashGap]);
        maskCtx.lineDashOffset = s.curOffset;
        maskCtx.stroke(s.path2d);
      }
      maskCtx.setLineDash([]);
      heroState.neonMaskDirty = true;
    };

    const applyPhase = (sec, nowMs) => {
      const t = ((sec % CYCLE) + CYCLE) % CYCLE;

      // Paralaxe suave sincronizada com uSvgRect para alinhamento sub-pixel através do cristal
      const px = heroState ? -heroState.curMouseX * 14 : 0;
      const py = heroState ? -heroState.curMouseY * 6 : 0;
      wrap.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      if (heroState) {
        heroState.svgParallaxX = px / Math.max(1, hero.clientWidth);
        heroState.svgParallaxY = py / Math.max(1, hero.clientHeight);
      }

      if (t < T_WRITE_START || t >= T_ERASE_END) {
        wrap.style.opacity = '0';
        for (const s of rawStrokes) setStrokeState(s, s.dashL, 0);
        for (const sp of sparkEls) sp.el.style.opacity = '0';
        syncNeonRefractionTex(0, 'empty');
        return;
      }

      // Respiração orgânica discreta mantendo o vermelho LED intenso e vivo
      const pulse = 0.95 + 0.035 * Math.sin(nowMs * 0.0055) + 0.015 * Math.sin(nowMs * 0.017);
      wrap.style.opacity = pulse.toFixed(3);

      let emilyDraw = 0, silvaDraw = 0;
      let emilyErase = 0, silvaErase = 0;
      let maskKey = '';

      if (t < T_WRITE_END) {
        const u = (t - T_WRITE_START) / (T_WRITE_END - T_WRITE_START);
        emilyDraw = calligWordEase(u / EMILY_END_U);
        silvaDraw = calligWordEase((u - SILVA_START_U) / (1 - SILVA_START_U));
        applyWordDraw(emilySegs, emilyDraw);
        applyWordDraw(silvaSegs, silvaDraw);
        maskKey = `w:${emilyDraw.toFixed(3)}:${silvaDraw.toFixed(3)}`;
      } else if (t < T_ERASE_START) {
        emilyDraw = 1;
        silvaDraw = 1;
        for (const s of rawStrokes) setStrokeState(s, 0, 1);
        maskKey = 'full';
      } else {
        emilyDraw = 1;
        silvaDraw = 1;
        const u = (t - T_ERASE_START) / (T_ERASE_END - T_ERASE_START);
        emilyErase = calligWordEase(u / EMILY_END_U);
        silvaErase = calligWordEase((u - SILVA_START_U) / (1 - SILVA_START_U));
        applyWordErase(emilySegs, emilyErase);
        applyWordErase(silvaSegs, silvaErase);
        maskKey = `e:${emilyErase.toFixed(3)}:${silvaErase.toFixed(3)}`;
      }

      for (const sp of sparkEls) {
        const wD = sp.word === 'emily' ? emilyDraw : silvaDraw;
        const wE = sp.word === 'emily' ? emilyErase : silvaErase;
        const appear = Math.max(0, Math.min(1, (wD - sp.nx * 0.88) / 0.16));
        const vanish = Math.max(0, Math.min(1, (wE - sp.nx * 0.88) / 0.16));
        const vis = appear * (1 - vanish);
        const twinkle = 0.80 + 0.20 * Math.sin(nowMs * 0.004 + sp.phase);
        sp.el.style.opacity = (sp.baseA * vis * twinkle).toFixed(3);
      }

      syncNeonRefractionTex(pulse, maskKey);
    };

    if (reducedMotion) {
      applyPhase(0, 0);
      return;
    }

    // Inicia próximo do começo da escrita (~0.25s após abrir já começa na pontinha do "E")
    let elapsed = 1.15;
    let lastTs = performance.now();
    let forcedPhase = null;
    let visible = true;

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => { visible = entries[0]?.isIntersecting !== false; },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    window.__HERO_NEON_AT = (sec) => {
      forcedPhase = sec;
      if (sec !== null && sec !== undefined) applyPhase(sec, performance.now());
    };

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTs) * 0.001);
      lastTs = now;
      if (visible && forcedPhase === null) {
        elapsed = (elapsed + dt) % CYCLE;
        applyPhase(elapsed, now);
      }
      requestAnimationFrame(tick);
    }

    applyPhase(elapsed, lastTs);
    requestAnimationFrame(tick);
  }

  window.initRealHero3D = initRealHero3D;
})();

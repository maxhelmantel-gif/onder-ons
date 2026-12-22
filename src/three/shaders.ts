/** Alle shaders rekenen direct in schermkleur, met één gedeeld avondlicht. */
export const MAX_SPILL = 20

const common = /* glsl */ `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
vec3 skyColor(vec3 d){
  float h = d.y;
  vec3 top = vec3(.0, .055, .33), mid = vec3(.09, .19, .56), low = vec3(.47, .50, .76), warm = vec3(.93, .70, .56);
  vec3 c = mix(mid, top, smoothstep(.08, .5, h));
  c = mix(low, c, smoothstep(-.02, .2, h));
  float west = smoothstep(-.9, .7, -d.x * .8 - d.z * .2);
  return mix(c, warm, (1. - smoothstep(-.04, .11, h)) * .62 * west);
}
const vec3 HAZE = vec3(.40, .43, .70);
`

export const skyVert = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }
`
export const skyFrag = /* glsl */ `
${common}
uniform float uTime;
varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  vec2 g = vec2(atan(d.x, d.z) * 46., d.y * 60.);
  vec2 id = floor(g); float s = hash(id);
  vec2 q = fract(g) - .5 - (vec2(hash(id + 3.), hash(id + 7.)) - .5) * .7;
  float star = step(.93, s) * smoothstep(.07, .0, length(q)) * smoothstep(.12, .4, d.y);
  c += star * (.55 + .35 * sin(uTime * 1.3 + s * 90.));
  float cloud = smoothstep(.52, .85, noise(vec2(g.x * .16 + uTime * .012, d.y * 26.))) * (1. - smoothstep(.05, .32, d.y));
  c = mix(c, vec3(.78, .66, .78), cloud * .13);
  gl_FragColor = vec4(c, 1.);
}
`

/** Alles wat steen, zink, beton of blad is zit in één geometrie; \`kind\` kiest het materiaal. */
export const solidVert = /* glsl */ `
attribute float kind;
varying vec3 vPos, vNormal, vCam;
varying float vKind;
void main(){
  vPos = position; vNormal = normal; vKind = kind;
  vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
`
export const solidFrag = /* glsl */ `
${common}
uniform vec4 uSpill[${MAX_SPILL}];
varying vec3 vPos, vNormal, vCam;
varying float vKind;
vec3 brick(vec2 uv){
  vec2 size = vec2(.44, .15);
  vec2 g = uv / size; g.x += .5 * mod(floor(g.y), 2.);
  vec2 id = floor(g), f = fract(g), w = fwidth(g);
  float detail = 1. - smoothstep(.25, .8, max(w.x, w.y));
  float joint = min(smoothstep(.0, .05 + w.x, min(f.x, 1. - f.x)), smoothstep(.0, .14 + w.y, min(f.y, 1. - f.y)));
  float tone = hash(id);
  vec3 a = mix(vec3(.47, .25, .20), vec3(.62, .36, .27), tone);
  a = mix(a, vec3(.36, .17, .20), step(.86, tone));
  vec3 flat_ = vec3(.52, .29, .23);
  vec3 c = mix(vec3(.45, .33, .33), a, joint);
  return mix(flat_, c, detail) * (.9 + .2 * noise(uv * .5));
}
void main(){
  vec3 n = normalize(vNormal), v = normalize(vCam - vPos);
  vec2 uv = abs(n.x) > .6 ? vPos.zy : vPos.xy;
  vec3 a; float gloss = 0.;
  if (vKind < .5) a = brick(uv);
  else if (vKind < 1.5) {
    float s = abs(fract(vPos.x / .55) - .5) * .55, w = fwidth(vPos.x);
    a = vec3(.27, .32, .50) * (1. - .28 * (1. - smoothstep(.0, .03 + w, .275 - s)) * (1. - smoothstep(.1, .4, w)));
    a *= .9 + .2 * noise(vPos.xy * vec2(1.8, .4)); gloss = .55;
  }
  else if (vKind < 2.5) { a = vec3(.12, .15, .30); gloss = .3; }
  else if (vKind < 3.5) a = vec3(.62, .63, .70) * (.92 + .12 * noise(uv * 3.));
  else if (vKind < 4.5) a = mix(vec3(.10, .20, .27), vec3(.20, .34, .34), noise(vPos.xy * 2.2 + vPos.z));
  else if (vKind < 5.5) a = vec3(.21, .26, .47);
  else if (vKind < 6.5) {
    // blauw golfplaat: ribbels vangen aan één kant licht, van ver wordt het egaal
    float x = uv.x / .3, w = fwidth(x), near = 1. - smoothstep(.35, .9, w);
    a = vec3(.17, .29, .47) * (1. + .30 * sin(x * 6.2832) * near) * (.88 + .24 * noise(uv * vec2(.6, .25)));
    gloss = .22;
  }
  else { a = vec3(.42, .52, .74); gloss = .8; }
  vec3 dusk = normalize(vec3(-.75, .32, .58));
  float sun = max(dot(n, dusk), 0.);
  vec3 light = mix(vec3(.24, .27, .46), vec3(.50, .58, .95), n.y * .5 + .5) + vec3(.92, .60, .48) * sun * .82;
  light *= mix(.55, 1., smoothstep(-.2, 3.2, vPos.y));
  vec3 c = a * light;
  vec3 r = reflect(-v, n);
  float fres = pow(1. - max(dot(n, v), 0.), 3.);
  c += gloss * skyColor(vec3(r.x, abs(r.y), r.z)) * (.12 + .6 * fres);
  // licht uit de ramen strijkt langs de gevel
  vec3 glow = vec3(0.);
  for (int i = 0; i < ${MAX_SPILL}; i++) {
    vec3 d = uSpill[i].xyz - vPos;
    glow += uSpill[i].w * exp(-dot(d * vec3(1., .8, 1.1), d) * .34);
  }
  c += (a * 1.5 + .05) * glow * vec3(1., .66, .24);
  c = mix(HAZE, c, exp(-max(length(vCam - vPos) - 95., 0.) * .008));
  gl_FragColor = vec4(c, 1.);
}
`

/** Ramen met echte diepte: per pixel wordt de kamer erachter uitgerekend (interior mapping). */
export const glassVert = /* glsl */ `
attribute vec4 info; // soort, zaadje, jouw kamer, lichtsterkte
varying vec2 vP, vSize;
varying vec3 vPos, vCam;
varying vec4 vInfo;
void main(){
  vec4 p = instanceMatrix * vec4(position, 1.);
  vSize = vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
  vP = position.xy * vSize; vPos = p.xyz; vInfo = info;
  vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * p;
}
`
export const glassFrag = /* glsl */ `
${common}
uniform float uTime;
varying vec2 vP, vSize;
varying vec3 vPos, vCam;
varying vec4 vInfo;
float bar(float x, float at, float w){ float a = fwidth(x); return 1. - smoothstep(w, w + a, abs(x - at)); }
void main(){
  float kind = vInfo.x, seed = vInfo.y, mine = vInfo.z, lit = vInfo.w;
  vec3 rd = normalize(vPos - vCam);
  vec2 lo = vec2(-vSize.x * .5 - .35, -vSize.y * .5 - .7), hi = vec2(vSize.x * .5 + .35, vSize.y * .5 + .45);
  float depth = kind > 1.5 ? 6. : 3.6;
  vec3 far_ = vec3(rd.x > 0. ? hi.x : lo.x, rd.y > 0. ? hi.y : lo.y, -depth);
  vec3 tt = (far_ - vec3(vP, 0.)) / rd;
  float t = min(tt.x, min(tt.y, tt.z));
  vec3 q = vec3(vP, 0.) + rd * t;
  vec3 wall = mix(vec3(1., .86, .62), mix(vec3(.93, .80, .74), vec3(.80, .86, .92), step(.5, fract(seed * 7.))), .55);
  vec3 room = wall;
  if (t == tt.y) room = rd.y < 0. ? vec3(.62, .40, .25) : vec3(1., .95, .85);
  else if (t == tt.z) {
    vec2 b = q.xy - vec2(mix(lo.x, hi.x, .25 + .5 * fract(seed * 3.)), .1);
    float frame = step(abs(b.x), .42) * step(abs(b.y), .32);
    room = mix(room, mix(vec3(.18, .27, .62), vec3(.80, .42, .34), fract(seed * 13.)), frame);
    float shelf = step(q.y, lo.y + 1.05) * step(fract(seed * 5.), .7);
    room = mix(room, vec3(.45, .28, .20), shelf);
  }
  vec3 lamp = vec3(mix(-.3, .3, fract(seed * 11.)), hi.y - .35, -1.7);
  float ld = length(q - lamp);
  float lampGlow = .82 + 1.7 / (1. + ld * ld * 1.1);
  vec3 warm = room * lampGlow * vec3(1.16, .84, .40);
  // de lamp zelf en een buur bij het raam
  vec3 toLamp = lamp - vec3(vP, 0.);
  float lampHit = length(cross(toLamp, rd));
  warm += vec3(1., .8, .42) * (smoothstep(.17, .13, lampHit) + .30 * exp(-lampHit * lampHit * 7.));
  if (kind < .5) {
    vec2 s = (vec3(vP, 0.) + rd * (1.1 / max(-rd.z, .05))).xy;
    s -= vec2(mix(-.45, .45, fract(seed * 17.)) + .05 * sin(uTime * .5 + seed * 40.), -vSize.y * .5 + .52 + .012 * sin(uTime * 1.4 + seed * 9.));
    float body = min(length(s - vec2(0., .24)) - .15, max(length((s + vec2(0., .32)) * vec2(1., .82)) - .33, s.y - .1));
    warm = mix(warm, vec3(.20, .13, .22), smoothstep(.02, -.01, body) * .88);
  }
  vec3 dark = room * vec3(.10, .13, .27) + vec3(.02, .035, .11);
  if (kind > .5 && kind < 1.5) { dark = room * vec3(.30, .33, .48); }          // trappenhuis: flauw licht
  if (kind > 1.5 && kind < 2.5) { dark = room * vec3(.22, .29, .50) + .02; }     // winkelplint: koel
  if (kind > 3.5) { warm = vec3(.96, .97, 1.) * (1.05 - .25 * abs(vP.y)); lit = 1.; } // liftcabine
  vec3 c = mix(dark, warm, lit);
  // gordijnen
  float side = fract(seed * 23.);
  float edge = side < .5 ? vP.x + vSize.x * .5 : vSize.x * .5 - vP.x;
  float width_ = vSize.x * (.14 + .14 * fract(seed * 31.));
  float curtain = kind < .5 && fract(seed * 29.) < .62 ? 1. - smoothstep(width_, width_ + .03, edge) : 0.;
  float fold = .78 + .22 * sin(vP.x * 34. + seed * 20.);
  c = mix(c, mix(vec3(.20, .24, .44), vec3(1., .80, .47), lit) * fold, curtain);
  // spiegeling van de avondlucht
  vec3 n = vec3(0., 0., 1.);
  float fres = .05 + .75 * pow(1. - max(-rd.z, 0.), 3.);
  vec3 r = reflect(rd, n); r.xy += (vec2(noise(vPos.xy * .7), noise(vPos.yx * .7 + 9.)) - .5) * .06;
  c = mix(c, skyColor(vec3(r.x, abs(r.y) + .02, r.z)), clamp(fres + .16 * (1. - lit), 0., .8) * (kind > 3.5 ? .15 : 1.));
  // kozijn
  vec2 h = vSize * .5 - abs(vP);
  float f = 1. - smoothstep(.07, .07 + fwidth(vP.x), min(h.x, h.y));
  if (kind < .5) { f = max(f, bar(vP.x, vSize.x > 2. ? vSize.x * .17 : 0., .035)); if (vSize.x > 2.) f = max(f, bar(vP.x, -vSize.x * .2, .035)); f = max(f, bar(vP.y, vSize.y * .2, .03)); }
  else if (kind < 1.5) f = max(max(f, bar(abs(vP.x), vSize.x / 6., .05)), bar(vP.y, vSize.y * .12, .04));
  else if (kind < 3.5) f = max(f, 1. - smoothstep(.04, .05 + fwidth(vP.x), (.5 - abs(fract(vP.x / 1.6) - .5)) * 1.6));
  c = mix(c, vec3(.13, .17, .33), f * (kind > 3.5 ? 0. : 1.));
  float me = mine * (1. - smoothstep(.10, .10 + fwidth(vP.x), min(h.x, h.y)));
  c = mix(c, vec3(1.), me);
  gl_FragColor = vec4(c, 1.);
}
`

/** Zachte gloed om een brandend raam, in plaats van zware nabewerking. */
export const haloVert = /* glsl */ `
attribute vec4 info;
varying vec2 vQ; varying float vLit;
void main(){
  vec4 c = instanceMatrix * vec4(0., 0., 0., 1.);
  vec2 s = vec2(instanceMatrix[0][0], instanceMatrix[1][1]) + 4.2;
  vQ = position.xy * 2.; vLit = info.x > 3.5 ? .35 : info.w;
  c.xy += position.xy * s; c.z += .55;
  gl_Position = vLit < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * c;
}
`
export const haloFrag = /* glsl */ `
varying vec2 vQ; varying float vLit;
void main(){ float r = max(1. - length(vQ), 0.); gl_FragColor = vec4(vec3(1., .70, .26) * r * r * .62 * vLit, 1.); }
`

/** Natte klinkers. Plassen laten het gespiegelde gebouw door. */
export const groundVert = /* glsl */ `
varying vec3 vPos;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`
export const groundFrag = /* glsl */ `
${common}
uniform vec4 uSpill[${MAX_SPILL}];
varying vec3 vPos;
void main(){
  vec2 p = vPos.xz;
  vec2 g = p / vec2(.9, .45); g.x += .5 * mod(floor(g.y), 2.);
  vec2 f = fract(g), w = fwidth(g);
  float joint = min(smoothstep(0., .06 + w.x, min(f.x, 1. - f.x)), smoothstep(0., .12 + w.y, min(f.y, 1. - f.y)));
  float detail = 1. - smoothstep(.2, .9, max(w.x, w.y));
  vec3 a = vec3(.15, .19, .41) * mix(1., (.78 + .3 * hash(floor(g))) * mix(.72, 1., joint), detail);
  float wet = smoothstep(.36, .66, noise(p * .16 + 3.) * .7 + noise(p * .5) * .3);
  vec3 glow = vec3(0.);
  for (int i = 0; i < ${MAX_SPILL}; i++) { vec2 d = uSpill[i].xz + vec2(0., 2.2) - p; glow += uSpill[i].w * exp(-dot(d, d) * .06) * (1. - uSpill[i].y * .045); }
  a += glow * vec3(1., .64, .26) * .17;
  float dist = length(cameraPosition - vPos);
  float fade = exp(-max(dist - 78., 0.) * .022);
  float fres = pow(1. - normalize(cameraPosition - vPos).y, 5.);
  gl_FragColor = vec4(mix(HAZE, a, fade), mix(1., mix(.95, .60, wet) - fres * .14, fade));
}
`

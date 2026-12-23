#version 300 es
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;
out vec4 pixel;

// Each cross-section is an ellipse sheared in depth. Its front surface
// and screen derivatives give the normal without a ray-marching loop.
vec3 glass(vec2 p, vec3 n, float phase) {
  vec3 r = reflect(vec3(0., 0., -1.), n);
  float fresnel = pow(1. - clamp(n.z, 0., 1.), 3.);
  float hue = p.x * .94 + phase + .48 * sin(time * .47) + n.x * 1.45 - n.y * .85;
  vec3 blue = vec3(.075, .29, .98);
  vec3 violet = vec3(.56, .28, .99);
  vec3 pool = vec3(.06, .88, .96);
  vec3 tint = mix(blue, violet, smoothstep(-.6, .85, sin(hue)));
  tint = mix(tint, pool, smoothstep(.16, 1., cos(hue + 1.65)));
  tint = mix(tint, vec3(1., .52, .88), .78 * smoothstep(.52, 1., sin(hue - .92)));

  // Reflected studio lights and the darker, refracted back edge.
  float band = r.y + .48 * sin(r.x * 3.1 + time * .38 + p.x * .6) + .14 * r.z;
  float bend = n.y + .34 * sin(n.x * 4. - p.x * 1.2 + time * .56);
  vec3 col = mix(tint, vec3(.86, .96, 1.), .37 + .32 * sin(4.4 * bend));
  col *= .9 + .15 * r.z + .10 * r.x;
  col = mix(col, .28 * tint + vec3(.026, .06, .26), .52 * exp(-24. * pow(abs(band + .48), 2.)));
  col += vec3(.34, .38, .46) * exp(-9. * pow(abs(band - .42), 2.));
  col = mix(col, vec3(1.), .93 * exp(-280. * pow(abs(band - .68), 2.)));
  col += vec3(.47, .62, .65) * exp(-620. * pow(abs(bend + .78), 2.));
  col += vec3(.83, .92, 1.) * pow(max(0., dot(r, normalize(vec3(-.52, .74, .44)))), 22.);
  return mix(col, vec3(.97, .99, 1.), fresnel);
}

vec4 stream(vec2 p, float layer) {
  float x = p.x;
  float t = time * .55;
  float a = .92 * x + 2.55 + .38 * sin(t) + layer * 1.5;
  float y = -.50 + .72 * sin(a) + .13 * sin(2.1 * x - t) - layer * .12;
  float radius = (.5 + .14 * cos(1.93 * x + t) + .08 * sin(3.1 * x - t)) * (1. - layer * .36);
  // Differentiate the surface analytically, including the curved rim.
  // Screen-space derivatives of the square root alias where the glass tapers.
  float offset = p.y - y;
  float depth = sqrt(max(.00001, radius*radius - offset*offset));
  float slope = .72 * .92 * cos(a) + .13 * 2.1 * cos(2.1 * x - t);
  float dr = (-.14 * 1.93 * sin(1.93 * x + t) + .08 * 3.1 * cos(3.1 * x - t)) * (1. - layer * .36);
  float shear = .72 * sin(x * 1.48 + t);
  float ripple = .06 * cos(4. * x + 3. * p.y - t);
  float dx = (radius * dr + offset * slope) / depth - slope * shear
    + offset * .72 * 1.48 * cos(x * 1.48 + t) + .21 * 1.45 * cos(1.45 * x - t + layer) + 4. * ripple;
  float dy = -offset / depth + shear + 3. * ripple;
  vec3 n = normalize(vec3(-dx, -dy, 1.));
  float edge = radius - abs(offset);
  float aa = max(fwidth(edge), 2. / resolution.y);
  float mask = smoothstep(-aa, aa, edge);
  return vec4(glass(p, n, layer * 1.9), mask);
}

vec3 droplet(vec3 base, vec2 p, vec2 center, float size, float offset) {
  center += vec2(.095 * cos(time * .47 + offset), .13 * sin(time * .69 + offset));
  vec2 d = (p - center) / size;
  float r = length(d);
  float mask = 1. - smoothstep(1. - 2. / resolution.y / size, 1., r);
  vec3 n = normalize(vec3(d, sqrt(max(0., 1. - r*r))));
  vec3 col = mix(glass(p, n, offset), vec3(.72, .92, 1.), .3);
  col += vec3(.34, .44, .43) * exp(-170. * pow(abs(r - .82), 2.)) * max(0., -n.y);
  col += .9 * exp(-70. * dot(d - vec2(-.34, .49), d - vec2(-.34, .49)));
  return mix(base, col, mask);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 p = vec2((uv.x - .585) * min(aspect * 2., 18.), 2. * uv.y - 1.);
  p += vec2(-.38, .24) * pointer;
  vec3 col = mix(vec3(.85, .95, 1.), vec3(.91, .86, 1.), uv.x);
  col += .073 * sin(2.5 * uv.x + uv.y * 1.7);
  vec4 back = stream(p, 1.);
  vec4 front = stream(p, 0.);
  col = mix(col, back.rgb, .87 * back.a);
  col = mix(col, front.rgb, front.a);
  col = droplet(col, p, vec2(-3.46, .51), .177, .3);
  col = droplet(col, p, vec2(-2.92, .67), .071, 2.4);
  col = droplet(col, p, vec2(.83, .47), .225, 5.7);
  col = droplet(col, p, vec2(1.3, .04), .084, 1.6);
  col = droplet(col, p, vec2(2.02, .66), .11, 3.6);
  pixel = vec4(col, 1.);
}

import * as T from 'three'

// The specular environment is evaluated analytically in the material. No HDR fetch.
export function lightStudio(renderer: T.WebGLRenderer, scene: T.Scene) {
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.76
  const key = new T.DirectionalLight(0xfffcf6, 0.46)
  key.position.set(-3, 6, 4)
  scene.add(key)
  return key
}

// Local coordinates keep the brushed grain glued to the metal through the entire arc.
function metal(color: number, roughness: number, wall = false) {
  const mat = new T.MeshStandardMaterial({ color, metalness: 0.966, roughness, side: T.DoubleSide })
  mat.customProgramCacheKey = () => (wall ? 'wall' : 'spun')
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 localP;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n localP=position;')
    s.fragmentShader =
      `varying vec3 localP;
    float strip(float x,float center,float spread,float soft){
      float v = abs(mod(x-center+3.141593,6.283185)-3.141593);
      return (1.-smoothstep(spread*.14,spread+soft,v))*spread/(spread+soft);
    }
    vec3 reflector(vec3 r,float rough) {
      float angle=atan(r.x,r.z)+.12*r.y;
      float soft=rough*rough*1.4;
      float light=.014 + .023*(1.+r.y)
        + strip(angle,-1.20,.65,soft)*2.55
        + strip(angle,-.48,.042,soft)*1.5
        + strip(angle,.04,.42,soft)*.37
        + strip(angle,.70,.23,soft)*1.36
        + strip(angle,1.28,.18,soft)*3.8
        + strip(angle,1.73,.23,soft)*.38
        + strip(angle,2.56,.43,soft)*2.0
        + strip(angle,-2.84,.24,soft)*.64
        + strip(angle,-2.13,.105,soft)*2.5;
      light=mix(light, .32+1.72*smoothstep(-.42,.5,r.x), smoothstep(.8,1.,abs(r.y)));
      // Broad bounce from the silver sweep fills the gaps between strip lights.
      light = .085 + .86 * light;
      return light*vec3(.975,1.,1.046) + vec3(.07,.052,.029)*smoothstep(.18,.8,-r.y);
    }
    float dust(vec2 p) {
      vec3 a=fract(p.xyx * vec3(.1031,.1030,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }\n` +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
    #include <roughnessmap_fragment>
    float axial = ${wall ? 'localP.y' : 'length(localP.xz)'};
    float grain = dust(floor(vec2(axial * 985.,localP.x * 8.+localP.z*3.))) - .5;
    float fleck = dust(floor((localP.xy+localP.z*.77)*1150.)) - .5;
    roughnessFactor += .027*grain+.013*fleck;
    diffuseColor.rgb *= 1.+grain*.095+fleck*.045;
    ${
      wall
        ? `
      float seam = (1.-smoothstep(.003,.009,abs(localP.z+.16))) * step(.88,localP.x);
      diffuseColor.rgb *= 1.-seam*.52;
      diffuseColor.rgb *= .75+.25*smoothstep(0.,.10,1.06-abs(axial));
      if(!gl_FrontFacing) diffuseColor.rgb*=.23+.4*pow(abs(axial),3.);
    `
        : ''
    }
    `,
        )
        .replace(
          '#include <lights_physical_fragment>',
          T.ShaderChunk.lights_physical_fragment.replace(
            '+= geometryRoughness',
            wall ? '+= geometryRoughness * .31' : '+= geometryRoughness * .16',
          ),
        )
        .replace(
          '#include <lights_fragment_maps>',
          `
        vec3 refl = reflect(-geometryViewDir,geometryNormal);
        vec3 studio = reflector(refl, material.roughness);
        ${wall ? `
          // Rolled steel spreads highlights along the brush direction.
          studio = studio*.72 + vec3(.136,.14,.148) * (.92+.24*refl.y);
          studio *= .88+.12*smoothstep(-1.,.62,localP.y);
        ` : ''}
        radiance += studio;
      `,
        )
  }
  return mat
}
export function surfaces() {
  return {
    steel: metal(0xe6e6e5, 0.405, true),
    bright: metal(0xf3f3f2, 0.235),
    satin: metal(0xdededd, 0.36),
    champagne: metal(0xffe5aa, 0.29),
    brass: metal(0xeac678, 0.24),
    dark: metal(0x625d51, 0.33),
    foil: metal(0xeeeeef, 0.4),
    shadow: new T.MeshBasicMaterial({
      color: 0x201915,
      transparent: true,
      opacity: 0.33,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  }
}
export type Paint = ReturnType<typeof surfaces>

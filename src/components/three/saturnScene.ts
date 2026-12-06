import {
  ACESFilmicToneMapping,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  OrthographicCamera,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

const frameInterval = 1000 / 30;
const viewRadius = 2.47;

const saturnVertex = /* glsl */ `
  varying vec3 vPoint;

  void main() {
    vPoint = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringLighting = /* glsl */ `
  uniform vec3 uSun;
  uniform mat4 uRingToPlanet;
  uniform mat4 uPlanetToRing;

  float ringBand(float r, float inner, float outer) {
    return smoothstep(inner, inner + 0.009, r) * (1.0 - smoothstep(outer - 0.009, outer, r));
  }

  float ringDensity(float r) {
    float dust = 0.23 * ringBand(r, 1.22, 1.51);
    float bright = 0.94 * ringBand(r, 1.51, 1.948);
    float outer = 0.76 * ringBand(r, 2.018, 2.271);
    float thread = 0.27 * ringBand(r, 2.280, 2.301);
    return dust + bright + outer + thread;
  }
`;

const atmosphereFragment = /* glsl */ `
  varying vec3 vPoint;
  uniform vec3 uView;

  ${ringLighting}

  float cloudGrain(vec3 p) {
    return sin(p.x * 11.3 + sin(p.z * 8.7) + p.y * 25.0)
      * sin(p.z * 13.5 + cos(p.x * 9.3) + p.y * 41.0);
  }

  void main() {
    vec3 globe = normalize(vPoint * vec3(1.0, 1.093, 1.0));
    vec3 normal = normalize(vPoint * vec3(1.0, 1.195, 1.0));
    float latitude = asin(clamp(globe.y, -1.0, 1.0));
    float drift = latitude + 0.009 * cloudGrain(globe);
    float belts = sin(drift * 22.0 + 1.1 * sin(drift * 7.0));
    float fineBands = sin(drift * 89.0 + 1.7 * sin(drift * 29.0));
    float equatorDistance = (latitude + 0.07) / 0.23;
    float equator = exp(-equatorDistance * equatorDistance);
    float poles = smoothstep(0.68, 1.42, abs(latitude));
    vec3 cream = vec3(0.66, 0.51, 0.33);
    vec3 ochre = vec3(0.40, 0.294, 0.181);
    vec3 clouds = mix(ochre, cream, clamp(0.47 + 0.18 * belts + 0.065 * fineBands + 0.26 * equator, 0.0, 1.0));
    clouds = mix(clouds, vec3(0.265, 0.24, 0.20), poles * 0.58);

    // Trace towards the sun through the ring plane to cast its shadow on the clouds.
    vec3 ringPoint = (uPlanetToRing * vec4(vPoint, 1.0)).xyz;
    vec3 ringSun = (uPlanetToRing * vec4(uSun, 0.0)).xyz;
    float distanceToRing = -ringPoint.y / ringSun.y;
    float ringRadius = length((ringPoint + ringSun * distanceToRing).xz);
    float ringShadow = 1.0 - 0.35 * ringDensity(ringRadius) * smoothstep(0.0, 0.10, distanceToRing);

    float sunlit = max(dot(normal, uSun), 0.0);
    float daylight = pow(sunlit, 0.72);
    float rim = pow(max(1.0 - dot(normal, uView), 0.0), 2.9);
    vec3 light = clouds * (0.042 + 1.24 * daylight * ringShadow);
    light = mix(light, vec3(0.30, 0.283, 0.25), rim * (0.08 + 0.12 * sunlit));

    gl_FragColor = vec4(light, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const ringsFragment = /* glsl */ `
  varying vec3 vPoint;
  uniform vec3 uView;
  ${ringLighting}

  void main() {
    float radius = length(vPoint.xz);
    float density = ringDensity(radius);

    // Resolve fine radial structure only while it is larger than a pixel.
    float fineVisibility = 1.0 - smoothstep(0.32, 1.25, fwidth(radius) * 145.0);
    float layers = 0.82 + 0.11 * sin(radius * 71.0 + 1.7 * sin(radius * 24.0));
    layers += 0.068 * sin(radius * 149.0) * fineVisibility;
    // The particles and highlights travel along the ellipse; its plane is fixed.
    float azimuth = atan(vPoint.z, vPoint.x);
    float streaks = sin(19.0 * azimuth + radius * 37.0)
      * sin(11.0 * azimuth - radius * 53.0);
    float drift = 0.79 + 0.15 * cos(azimuth + radius * 4.5)
      + 0.10 * sin(3.0 * azimuth + radius * 12.0) + 0.065 * streaks;
    // Compact reflective patches make the rotation visible even in a cropped arc.
    float reflectionLobe = max(cos(4.0 * azimuth + radius * 4.6), 0.0);
    float glint = reflectionLobe * reflectionLobe * reflectionLobe * reflectionLobe;
    drift += 0.30 * glint * smoothstep(0.41, 0.83, 0.5 + 0.5 * sin(radius * 57.0));

    // Trace the disk's light ray in the globe's frame for its eclipse shadow.
    vec3 point = (uRingToPlanet * vec4(vPoint, 1.0)).xyz * vec3(1.0, 1.093, 1.0);
    vec3 direction = normalize(uSun * vec3(1.0, 1.093, 1.0));
    vec3 closest = point + direction * max(0.0, -dot(point, direction));
    float lit = smoothstep(0.964, 1.025, dot(closest, closest));
    vec3 dust = mix(vec3(0.32, 0.281, 0.22), vec3(0.62, 0.517, 0.371),
      clamp(0.66 + 0.29 * sin(radius * 12.0 + 0.4), 0.0, 1.0));
    vec3 view = normalize(uView * vec3(1.0, 1.093, 1.0));
    float depth = dot(point, view);
    vec3 projected = point - view * depth;
    float overGlobe = (1.0 - smoothstep(0.94, 1.02, dot(projected, projected)))
      * smoothstep(0.0, 0.18, depth);
    float foregroundDust = ringBand(radius, 1.22, 1.51) * overGlobe;
    vec3 light = dust * (0.075 + 1.07 * lit) * layers * drift;
    light *= 1.0 - 0.72 * foregroundDust;
    density += 0.41 * foregroundDust;

    gl_FragColor = vec4(light, density * (0.84 + 0.16 * layers));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createSaturn() {
  const root = new Group();
  const globeFrame = new Group();
  globeFrame.rotation.set(0.36, 0, -0.98, "ZXY");
  const inverseTilt = globeFrame.quaternion.clone().invert();
  const uniforms = {
    uSun: { value: new Vector3(-0.42, 0.48, 0.77).normalize().applyQuaternion(inverseTilt) },
    uView: { value: new Vector3(0, 0, 1).applyQuaternion(inverseTilt) },
    uRingToPlanet: { value: new Matrix4() },
    uPlanetToRing: { value: new Matrix4() },
  };

  const globe = new Mesh(
    new SphereGeometry(1, 72, 48).scale(1, 0.915, 1),
    new ShaderMaterial({
      uniforms,
      vertexShader: saturnVertex,
      fragmentShader: atmosphereFragment,
    }),
  );

  const rings = new Mesh(
    new RingGeometry(1.216, 2.304, 240, 1).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms,
      vertexShader: saturnVertex,
      fragmentShader: ringsFragment,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    }),
  );

  const ringFrame = new Group();
  ringFrame.rotation.set(0.53, 0, -0.55, "ZXY");
  ringFrame.scale.setScalar(1.08);
  ringFrame.updateMatrix();
  globeFrame.updateMatrix();

  const ringPlaneToPlanet = globeFrame.matrix.clone().invert().multiply(ringFrame.matrix);
  uniforms.uRingToPlanet.value.copy(ringPlaneToPlanet);
  uniforms.uPlanetToRing.value.copy(ringPlaneToPlanet).invert();

  ringFrame.add(rings);
  globeFrame.add(globe);
  root.add(globeFrame, ringFrame);

  return {
    root,
    update(time: number) {
      // Spin only around the annulus normal. The center and orbital plane stay fixed.
      rings.rotation.y = -(time * 0.55) % (Math.PI * 2);
      rings.updateMatrix();
      uniforms.uRingToPlanet.value.multiplyMatrices(ringPlaneToPlanet, rings.matrix);
    },
    dispose() {
      globe.geometry.dispose();
      globe.material.dispose();
      rings.geometry.dispose();
      rings.material.dispose();
    },
  };
}

export interface SaturnRenderer {
  setActive(active: boolean): void;
  dispose(): void;
}

export function createSaturnRenderer(
  container: HTMLDivElement,
  onReady: (ready: boolean) => void,
): SaturnRenderer {
  const canvas = document.createElement("canvas");
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;

  const scene = new Scene();
  const camera = new OrthographicCamera(-viewRadius, viewRadius, viewRadius, -viewRadius, 0.1, 20);
  camera.position.z = 8;

  const saturn = createSaturn();
  scene.add(saturn.root);

  let active = false;
  let contextLost = false;
  let frameId = 0;
  let lastFrame: number | undefined;
  let elapsed = 0;

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height || contextLost) return;
    // The canvas intentionally extends past the viewport. Cap the drawing buffer
    // so displaying part of the planet doesn't allocate a larger mobile surface.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35, 1440 / Math.max(width, height)));
    renderer.setSize(width, height, false);
    camera.left = -viewRadius * width / height;
    camera.right = viewRadius * width / height;
    camera.updateProjectionMatrix();
  }

  function draw(now: number) {
    frameId = 0;
    if (!active || contextLost) return;

    const delta = lastFrame === undefined ? frameInterval : now - lastFrame;
    if (delta >= frameInterval - 1) {
      if (lastFrame !== undefined) elapsed += Math.min(delta, 120) / 1000;
      lastFrame = now;
      saturn.update(elapsed);
      renderer.render(scene, camera);
      if (!container.hasAttribute("data-webgl-ready")) onReady(true);
    }

    frameId = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = undefined;
  }

  function setActive(shouldRun: boolean) {
    active = shouldRun;
    if (!active) stop();
    else if (!frameId && !contextLost) frameId = requestAnimationFrame(draw);
  }

  function handleContextLost(event: Event) {
    event.preventDefault();
    contextLost = true;
    stop();
    onReady(false);
  }

  function handleContextRestored() {
    contextLost = false;
    resize();
    setActive(active);
  }

  const observer = new ResizeObserver(resize);
  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);
  container.append(canvas);
  observer.observe(container);
  resize();

  return {
    setActive,
    dispose() {
      stop();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      saturn.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

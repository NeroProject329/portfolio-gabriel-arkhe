import {
  Group,
  Line,
  LineDashedMaterial,
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

export function mountManifestoOrbit(host: HTMLDivElement) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0.5, -0.5, 0.1, 4);
  camera.position.z = 2;
  const center = new Group();
  scene.add(center);

  const sphere = new SphereGeometry(1, 40, 28);
  const silver = new ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
        float softbox = smoothstep(0.77, 0.995, dot(r, normalize(vec3(-0.60, 0.68, 0.52))));
        float bounce = smoothstep(0.33, 0.97, dot(r, normalize(vec3(0.7, -0.4, -0.1))));
        float facing = max(dot(n, normalize(vec3(-0.47, 0.49, 0.72))), 0.0);
        float shade = 0.017 + 0.48 * facing * facing + 0.52 * softbox + 0.12 * bounce;
        gl_FragColor = vec4(vec3(shade), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const core = new Mesh(sphere, silver);
  core.scale.setScalar(0.132);
  center.add(core);

  const orbitDefinitions = [
    { radius: 0.392, tilt: 1.32, roll: 0.21, color: 0x686868, phase: 3.75, speed: 0.21 },
    { radius: 0.367, tilt: -1.28, roll: -0.15, color: 0xacacac, phase: 0.68, speed: -0.17 },
  ];
  const orbits = orbitDefinitions.map(({ radius, tilt, roll, color, phase, speed }) => {
    const axis = new Group();
    axis.rotation.set(tilt, 0, roll, "ZXY");
    const ring = new Mesh(
      new TorusGeometry(radius, 0.002, 4, 120),
      new MeshBasicMaterial({ color, transparent: true, opacity: 0.88 }),
    );
    const satellite = new Mesh(sphere, silver);
    satellite.scale.setScalar(0.021);
    axis.add(ring, satellite);
    center.add(axis);
    return { ring, satellite, radius, phase, speed };
  });

  const guideGeometry = new BufferGeometry().setFromPoints(
    Array.from({ length: 121 }, (_, i) => {
      const angle = i * Math.PI / 60;
      return new Vector3(Math.cos(angle) * 0.278, Math.sin(angle) * 0.278, -0.19);
    }),
  );
  const guideMaterial = new LineDashedMaterial({
    color: 0x787878, transparent: true, opacity: 0.62, dashSize: 0.003, gapSize: 0.004,
  });
  const guide = new Line(guideGeometry, guideMaterial);
  guide.computeLineDistances();
  center.add(guide);

  let active = false;
  let frame = 0;
  let elapsed = 0;
  let last = 0;
  let lost = false;
  const canvas = renderer.domElement;
  host.append(canvas);

  function resize() {
    if (lost || !host.clientWidth || !host.clientHeight) return;
    const ratio = host.clientHeight / host.clientWidth;
    camera.top = ratio / 2;
    camera.bottom = -ratio / 2;
    camera.updateProjectionMatrix();
    center.position.set(0.42, ratio * 0.06, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
  }

  function draw(now: number) {
    if (last === 0 || now - last >= 32) {
      if (last) elapsed += Math.min(now - last, 100) / 1000;
      last = now;

      for (const { satellite, radius, phase, speed } of orbits) {
        const angle = phase + elapsed * speed;
        satellite.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      }
      renderer.render(scene, camera);
      host.setAttribute("data-ready", "");
    }
    frame = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }

  function setActive(value: boolean) {
    active = value;
    if (!active) stop();
    else if (!frame && !lost) frame = requestAnimationFrame(draw);
  }

  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    stop();
    host.removeAttribute("data-ready");
  }

  function contextRestored() {
    lost = false;
    resize();
    setActive(active);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);

  return {
    setActive,
    dispose() {
      stop();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      for (const { ring } of orbits) {
        ring.geometry.dispose();
        ring.material.dispose();
      }
      sphere.dispose();
      silver.dispose();
      guideGeometry.dispose();
      guideMaterial.dispose();
      renderer.dispose();
      canvas.remove();
      host.removeAttribute("data-ready");
    },
  };
}

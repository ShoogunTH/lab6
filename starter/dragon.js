AFRAME.registerComponent('summon-dragon', {
  init() {
    const T = AFRAME.THREE;
    const dragon = new T.Group();
    const scales = new T.MeshStandardMaterial({ color: '#345f92', roughness: 0.65 });
    const belly = new T.MeshStandardMaterial({ color: '#8ad2de' });
    const membrane = new T.MeshStandardMaterial({ color: '#5963aa', side: T.DoubleSide });
    const horn = new T.MeshStandardMaterial({ color: '#e9dbc0' });
    const eye = new T.MeshBasicMaterial({ color: '#9ffcff' });

    function sphere(parent, material, x, y, z, width, height, depth) {
      const mesh = new T.Mesh(new T.SphereGeometry(1, 16, 12), material);
      mesh.position.set(x, y, z);
      mesh.scale.set(width, height, depth);
      parent.add(mesh);
    }

    function spine(points, radius, material) {
      const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
      dragon.add(new T.Mesh(new T.TubeGeometry(curve, 20, radius, 8, false), material));
    }

    sphere(dragon, scales, 0, 0, 0, 0.11, 0.17, 0.1);
    sphere(dragon, belly, 0, -0.015, 0.056, 0.082, 0.125, 0.055);
    sphere(dragon, scales, 0, 0.16, 0.03, 0.077, 0.13, 0.075);
    sphere(dragon, scales, 0, 0.265, 0.072, 0.102, 0.077, 0.09);
    sphere(dragon, belly, 0, 0.228, 0.135, 0.075, 0.038, 0.081);
    spine([[0, -0.1, -0.04], [-0.035, -0.21, -0.075], [-0.15, -0.25, -0.065],
      [-0.25, -0.19, 0.01], [-0.29, -0.11, 0.04]], 0.026, scales);

    const outline = new T.Shape();
    outline.moveTo(0, 0);
    outline.quadraticCurveTo(0.18, 0.23, 0.38, 0.17);
    outline.lineTo(0.49, -0.015);
    outline.quadraticCurveTo(0.36, 0.058, 0.32, -0.10);
    outline.quadraticCurveTo(0.23, -0.023, 0.17, -0.15);
    outline.quadraticCurveTo(0.10, -0.075, 0, -0.12);
    outline.closePath();
    this.wings = [-1, 1].map(side => {
      sphere(dragon, eye, side * 0.069, 0.276, 0.131, 0.018, 0.013, 0.012);
      const tip = new T.Mesh(new T.ConeGeometry(0.023, 0.13, 8), horn);
      tip.position.set(side * 0.067, 0.346, 0.035);
      tip.rotation.set(-0.48, 0, -side * 0.28);
      dragon.add(tip);
      sphere(dragon, scales, side * 0.081, 0.04, 0.078, 0.028, 0.08, 0.032);
      sphere(dragon, scales, side * 0.077, -0.13, 0.05, 0.045, 0.056, 0.062);

      const wing = new T.Group();
      wing.position.set(side * 0.075, 0.09, -0.03);
      const skin = new T.Mesh(new T.ShapeGeometry(outline), membrane);
      skin.scale.x = side;
      wing.add(skin);
      dragon.add(wing);
      return wing;
    });
    dragon.rotation.y = -0.22;
    this.el.setObject3D('dragon', dragon);
    this.summon = () => this.el.emit('summon', {}, false);
    this.el.parentEl.addEventListener('targetFound', this.summon);
  },

  tick(time) {
    if (!this.el.parentEl.object3D.visible) return;
    const flap = Math.sin(time / 180) * 0.42;
    this.wings[0].rotation.y = flap;
    this.wings[1].rotation.y = -flap;
    this.el.getObject3D('dragon').position.y = Math.sin(time / 480) * 0.025;
  },

  remove() {
    this.el.parentEl?.removeEventListener('targetFound', this.summon);
  }
});

AFRAME.registerComponent('magic-circle', {
  init() {
    const T = AFRAME.THREE;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.translate(256, 256);
    ctx.strokeStyle = '#b9f5ff';
    ctx.shadowColor = '#499dff';
    ctx.shadowBlur = 15;
    ctx.lineWidth = 3;
    for (const radius of [230, 212, 179, 141, 77]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI / 12);
      ctx.strokeRect(-4, -226, 8, 9);
      ctx.beginPath();
      ctx.moveTo(-6, -201);
      ctx.lineTo(0, -185);
      ctx.lineTo(7, -199);
      ctx.lineTo(-5, -194);
      ctx.stroke();
      ctx.restore();
    }
    for (const angle of [0, Math.PI]) {
      ctx.beginPath();
      for (let vertex = 0; vertex < 3; vertex++) {
        const a = angle + vertex * 2 * Math.PI / 3;
        ctx.lineTo(175 * Math.sin(a), 175 * Math.cos(a));
      }
      ctx.closePath();
      ctx.stroke();
    }

    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshBasicMaterial({
      map: texture, transparent: true, depthWrite: false, side: T.DoubleSide
    });
    this.el.setObject3D('circle', new T.Mesh(new T.PlaneGeometry(1, 1), material));
  }
});

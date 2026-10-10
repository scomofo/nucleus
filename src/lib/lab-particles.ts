/** Simple capped particle pool for lab visuals. */
export type LabParticle = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind?: string;
};

export function createParticlePool(cap = 48) {
  let nextId = 1;
  let items: LabParticle[] = [];

  return {
    get all() {
      return items;
    },
    spawn(partial: Omit<LabParticle, "id">) {
      const p: LabParticle = { id: nextId++, ...partial };
      items.push(p);
      if (items.length > cap) items = items.slice(-cap);
      return p;
    },
    spawnMany(count: number, factory: (i: number) => Omit<LabParticle, "id">) {
      const n = Math.min(count, cap);
      for (let i = 0; i < n; i++) this.spawn(factory(i));
    },
    step(dt: number) {
      items = items
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dt,
          y: p.y + p.vy * dt,
          life: p.life - dt,
        }))
        .filter((p) => p.life > 0);
    },
    clear() {
      items = [];
    },
    get length() {
      return items.length;
    },
  };
}

export type ParticlePool = ReturnType<typeof createParticlePool>;

## 3D garage
- Car catalogue lives in src/lib/cars.ts (plain data); the 3D scene in src/components/Garage.tsx only draws it. Why: add cars without touching 3D code.
- Garage is lazy-loaded inside <ClientOnly> on /. Why: three.js cannot render on the server.
- Car models are CC0 Kenney Starter-Kit-Racing GLBs self-hosted in public/models.

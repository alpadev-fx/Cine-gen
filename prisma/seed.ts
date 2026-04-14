import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

import "dotenv/config";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const PROVIDERS = [
  { value: "google", label: "Google Veo", description: "Gemini API video generation", sortOrder: 0 },
  { value: "wan",    label: "Alibaba Wan", description: "DashScope text-to-video", sortOrder: 1 },
  { value: "runway", label: "Runway",      description: "Gen-4 cinematic video", sortOrder: 2 },
  { value: "luma",   label: "Luma AI",     description: "Dream Machine video generation", sortOrder: 3 },
  { value: "zsky",   label: "ZSky AI",     description: "Free 1080p video with audio", sortOrder: 4 },
];

const MODELS: Record<string, { value: string; label: string; description: string; sortOrder: number }[]> = {
  google: [
    { value: "veo-3.0-generate-001",         label: "Veo 3",        description: "Best quality",                sortOrder: 0 },
    { value: "veo-3.1-generate-preview",      label: "Veo 3.1",     description: "4K resolution + native audio", sortOrder: 1 },
    { value: "veo-3.1-fast-generate-preview", label: "Veo 3.1 Fast", description: "Speed optimized",             sortOrder: 2 },
    { value: "veo-3.1-lite-generate-preview", label: "Veo 3.1 Lite", description: "Most affordable, high volume", sortOrder: 3 },
    { value: "veo-2.0-generate-001",          label: "Veo 2",        description: "Stable & reliable",           sortOrder: 4 },
  ],
  wan: [
    { value: "wan2.1-t2v-turbo", label: "T2V Turbo", description: "Fast text-to-video",           sortOrder: 0 },
    { value: "wan2.1-t2v-plus",  label: "T2V Plus",  description: "Higher quality text-to-video",  sortOrder: 1 },
    { value: "wan2.6-t2v",       label: "T2V 2.6",   description: "Latest text-to-video",          sortOrder: 2 },
  ],
  runway: [
    { value: "gen4_turbo", label: "Gen-4 Turbo", description: "Fast cinematic video", sortOrder: 0 },
  ],
  luma: [
    { value: "ray-2",       label: "Ray 2",       description: "Full quality video",      sortOrder: 0 },
    { value: "ray-flash-2", label: "Ray Flash 2", description: "Fast video generation",   sortOrder: 1 },
  ],
  zsky: [
    { value: "zsky-default", label: "ZSky 1080p", description: "1080p video with audio", sortOrder: 0 },
  ],
};

async function main() {
  console.log("Seeding providers and models...");

  for (const p of PROVIDERS) {
    const provider = await prisma.provider.upsert({
      where: { value: p.value },
      update: { label: p.label, description: p.description, sortOrder: p.sortOrder },
      create: p,
    });

    const models = MODELS[p.value] ?? [];
    for (const m of models) {
      await prisma.model.upsert({
        where: { providerId_value: { providerId: provider.id, value: m.value } },
        update: { label: m.label, description: m.description, sortOrder: m.sortOrder },
        create: { ...m, providerId: provider.id },
      });
    }

    console.log(`  ✓ ${p.label} (${models.length} models)`);
  }

  // Create a default project if none exists
  const count = await prisma.project.count();
  if (count === 0) {
    const project = await prisma.project.create({
      data: {
        name: "Untitled Project",
        scenes: {
          create: [{ name: "scene-01", sortOrder: 0 }],
        },
      },
    });
    console.log(`  ✓ Default project "${project.name}" with 1 scene`);
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

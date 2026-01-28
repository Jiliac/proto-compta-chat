import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import matter from "gray-matter";
import { z } from "zod";
import type { Skill, SkillMetadata } from "./types";

const SKILLS_DIR = join(process.cwd(), "src/lib/skills");

// Cache for loaded skills
const skillsCache = new Map<string, Skill>();

// Validation schemas
const skillMetadataSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
});

// Validate skill name: alphanumeric, hyphens, underscores only
const VALID_SKILL_NAME_REGEX = /^[a-zA-Z0-9_-]+$/;

export function listSkills(): SkillMetadata[] {
  try {
    const files = readdirSync(SKILLS_DIR).filter((f) => f.endsWith(".md"));
    return files
      .map((file) => {
        try {
          const content = readFileSync(join(SKILLS_DIR, file), "utf-8");
          const { data } = matter(content);
          const parsed = skillMetadataSchema.safeParse(data);
          if (!parsed.success) {
            console.warn(
              `Invalid skill metadata in ${file}:`,
              parsed.error.message,
            );
            return null;
          }
          return parsed.data;
        } catch (err) {
          console.error(`Failed to read skill file ${file}:`, err);
          return null;
        }
      })
      .filter((s): s is SkillMetadata => s !== null);
  } catch (err) {
    console.error("Failed to read skills directory:", err);
    return [];
  }
}

export function getSkill(name: string): Skill | null {
  // Validate skill name to prevent injection attacks
  if (!VALID_SKILL_NAME_REGEX.test(name)) {
    return null;
  }

  if (skillsCache.has(name)) return skillsCache.get(name)!;

  try {
    const files = readdirSync(SKILLS_DIR).filter((f) => f.endsWith(".md"));
    for (const file of files) {
      try {
        const raw = readFileSync(join(SKILLS_DIR, file), "utf-8");
        const { data, content } = matter(raw);
        const parsed = skillMetadataSchema.safeParse(data);
        if (!parsed.success) continue;

        if (parsed.data.name === name) {
          const skill: Skill = {
            name: parsed.data.name,
            description: parsed.data.description,
            content,
          };
          skillsCache.set(name, skill);
          return skill;
        }
      } catch (err) {
        console.error(`Failed to read skill file ${file}:`, err);
        continue;
      }
    }
  } catch (err) {
    console.error("Failed to read skills directory:", err);
  }
  return null;
}

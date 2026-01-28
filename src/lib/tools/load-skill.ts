import { tool } from "ai";
import { z } from "zod";
import { listSkills, getSkill } from "@/lib/skills";

function getToolDescription(): string {
  try {
    const skills = listSkills();
    if (skills.length === 0) {
      return "Charge un skill pour obtenir des instructions détaillées sur un domaine spécifique.";
    }
    return `Charge un skill pour obtenir des instructions détaillées sur un domaine spécifique.
Skills disponibles:
${skills.map((s) => `- ${s.name}: ${s.description}`).join("\n")}

Utilise cet outil au début d'une conversation sur la création d'entreprise.`;
  } catch (err) {
    console.error("Failed to load skills for tool description:", err);
    return "Charge un skill pour obtenir des instructions détaillées.";
  }
}

export const loadSkillTool = tool({
  description: getToolDescription(),
  inputSchema: z.object({
    skillName: z.string().describe("Le nom du skill à charger"),
  }),
  execute: async ({ skillName }) => {
    const skill = getSkill(skillName);
    if (!skill) {
      return { error: `Skill "${skillName}" non trouvé` };
    }
    return {
      loaded: true,
      skill: skill.name,
      instructions: skill.content,
    };
  },
});

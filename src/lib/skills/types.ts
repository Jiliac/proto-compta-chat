export interface SkillMetadata {
  name: string;
  description: string;
}

export interface Skill extends SkillMetadata {
  content: string;
}

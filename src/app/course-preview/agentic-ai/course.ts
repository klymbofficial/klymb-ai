import { sections as module1 } from "@/data/agentic-ai/module-1";
import { sections as module2 } from "@/data/agentic-ai/module-2";
import { sections as module3 } from "@/data/agentic-ai/module-3";
import { sections as module4 } from "@/data/agentic-ai/module-4";
import { sections as module5 } from "@/data/agentic-ai/module-5";
import { sections as module6 } from "@/data/agentic-ai/module-6";

import { AGENTIC, courseInfo } from "@/data/genai-rag/catalog";

export const { title: courseTitle, preview: home } = courseInfo[AGENTIC];
const sections = [module1, module2, module3, module4, module5, module6];
export const modules = courseInfo[AGENTIC].modules.map(({ no, ...info }) => ({
  id: String(no), ...info, sections: sections[no - 1],
}));

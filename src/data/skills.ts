/**
 * Skills, grouped as in the 2026 resume. `used` lists project ids whose own README or resume entry
 * shows that skill in use; leave it empty rather than guess.
 */
export interface Skill { name: string; used?: string[] }
export interface SkillGroup { id: string; title: string; note: string; skills: Skill[] }

export const skillGroups: SkillGroup[] = [
  {
    id: 'llm', title: 'AI systems, RAG & LLMs', note: 'where most of my building happens',
    skills: [
      { name: 'Large Language Models', used: ['cvora', 'radar', 'quptan', 'cogniadvisor'] },
      { name: 'RAG', used: ['cogniadvisor'] },
      { name: 'AI Agents', used: ['quptan'] },
      { name: 'Tool / Function Calling', used: ['quptan'] },
      { name: 'Prompt Engineering', used: ['cvora', 'radar'] },
      { name: 'Generative AI', used: ['cvora', 'cogniadvisor'] },
      { name: 'LangChain', used: ['cogniadvisor'] },
      { name: 'LangGraph' },
      { name: 'Vector Databases', used: ['cogniadvisor'] },
      { name: 'Workflow Orchestration' },
    ],
  },
  {
    id: 'ml', title: 'Machine learning & statistical modeling', note: 'the fundamentals I lean on',
    skills: [
      { name: 'Machine Learning', used: ['radar'] },
      { name: 'Statistical Modeling' },
      { name: 'Feature Engineering', used: ['radar'] },
      { name: 'Model Evaluation & Optimization', used: ['radar'] },
      { name: 'Scikit-learn', used: ['radar'] },
    ],
  },
  {
    id: 'dl', title: 'Deep learning & NLP', note: 'models that read and predict',
    skills: [
      { name: 'Deep Learning' },
      { name: 'NLP', used: ['radar', 'cogniadvisor'] },
      { name: 'PyTorch' },
      { name: 'TensorFlow' },
      { name: 'Hugging Face', used: ['cogniadvisor'] },
    ],
  },
  {
    id: 'data', title: 'Data processing & analysis', note: 'turning raw data into signal',
    skills: [
      { name: 'NumPy', used: ['quptan'] },
      { name: 'Pandas' },
      { name: 'Data Preprocessing' },
      { name: 'Exploratory Data Analysis' },
      { name: 'Data Visualization' },
      { name: 'Data Processing Pipelines' },
    ],
  },
  {
    id: 'deploy', title: 'Deployment, APIs & cloud', note: 'getting it out of the notebook',
    skills: [
      { name: 'FastAPI', used: ['radar'] },
      { name: 'Flask' },
      { name: 'REST APIs', used: ['radar'] },
      { name: 'Docker', used: ['radar', 'cogniadvisor'] },
      { name: 'Databases', used: ['radar'] },
      { name: 'Vercel' },
      { name: 'AWS (Cloud Fundamentals)' },
      { name: 'Cloud Computing & Storage' },
    ],
  },
  {
    id: 'cs', title: 'Programming, CS & math', note: 'the ground everything stands on',
    skills: [
      { name: 'Python', used: ['cvora', 'quptan', 'cogniadvisor'] },
      { name: 'C++' },
      { name: 'Data Structures & Algorithms', used: ['cogniadvisor'] },
      { name: 'OOP' },
      { name: 'Design Patterns' },
      { name: 'Problem Solving' },
      { name: 'Linear Algebra' },
      { name: 'Probability & Statistics' },
      { name: 'Calculus' },
      { name: 'Optimization' },
      { name: 'Git & GitHub' },
    ],
  },
];

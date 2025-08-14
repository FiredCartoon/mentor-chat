export type AgentId = 'gemini' | 'codex' | 'qwen';
export interface AgentConfig { 
    id: AgentId; 
    display: string; 
    cmd: string; 
    defaultArgs?: string[]; 
    env?: Record<string, string>; 
}
export const AGENTS: Record<AgentId, AgentConfig> = {
    gemini: { id: 'gemini', display: 'Gemini CLI', cmd: 'node', defaultArgs: ['mock-agent.js'] },
    codex: { id: 'codex', display: 'Codex CLI', cmd: 'node', defaultArgs: ['mock-agent.js'] },
    qwen: { id: 'qwen', display: 'Qwen-Code', cmd: 'qwen', defaultArgs: ['--prompt'] }
};
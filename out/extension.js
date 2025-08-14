"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = require("vscode");
const agents_1 = require("./agents");
const child_process_1 = require("child_process");
let currentAgent = 'qwen';
function activate(context) {
    console.log('Mentor Chat extension is now active!');
    // Read configuration
    const config = vscode.workspace.getConfiguration('mentor.agents');
    console.log('Agent configurations:', {
        gemini: config.get('gemini.path'),
        codex: config.get('codex.path'),
        qwen: config.get('qwen.path')
    });
    // Register the chat participant
    const provider = vscode.chat.createChatParticipant('mentor.chat', async (request, chatContext, stream, token) => {
        if (request.command) {
            switch (request.command) {
                case 'useGemini':
                    currentAgent = 'gemini';
                    stream.markdown(`Switched to **${agents_1.AGENTS.gemini.display}** agent.`);
                    return;
                case 'useCodex':
                    currentAgent = 'codex';
                    stream.markdown(`Switched to **${agents_1.AGENTS.codex.display}** agent.`);
                    return;
                case 'useQwen':
                    currentAgent = 'qwen';
                    stream.markdown(`Switched to **${agents_1.AGENTS.qwen.display}** agent.`);
                    return;
            }
        }
        // Get the agent config
        const agent = agents_1.AGENTS[currentAgent];
        // Use the configured path or default command
        let cmd = agent.cmd;
        if (agent.id === 'qwen') {
            cmd = config.get('qwen.path', 'qwen');
        }
        else if (agent.id === 'gemini') {
            cmd = config.get('gemini.path', 'node');
        }
        else if (agent.id === 'codex') {
            cmd = config.get('codex.path', 'node');
        }
        // Prepare arguments
        const args = [...(agent.defaultArgs || []), `"${request.prompt}"`];
        // Run the agent
        await runAgent(cmd, args, context, stream, token);
    });
    // Register a command to select agent via QuickPick
    const selectAgentCommand = vscode.commands.registerCommand('mentor.selectAgent', async () => {
        const agents = Object.values(agents_1.AGENTS);
        const agentItems = agents.map(agent => ({
            label: agent.display,
            description: agent.id,
            id: agent.id
        }));
        const selected = await vscode.window.showQuickPick(agentItems, {
            placeHolder: 'Select an agent to use'
        });
        if (selected) {
            currentAgent = selected.id;
            vscode.window.showInformationMessage(`Mentor: Switched to ${selected.label}`);
        }
    });
    context.subscriptions.push(provider);
    context.subscriptions.push(selectAgentCommand);
}
exports.activate = activate;
async function runAgent(cmd, args, context, stream, token) {
    // Spawn the process
    const proc = (0, child_process_1.spawn)(cmd, args, {
        env: { ...process.env },
        shell: true
    });
    // Create a promise to track when the process completes
    return new Promise((resolve) => {
        // Handle cancellation
        token.onCancellationRequested(() => {
            proc.kill();
            resolve();
        });
        // Stream stdout
        proc.stdout?.on('data', (chunk) => {
            try {
                const text = chunk.toString();
                // Simple typo correction for Qwen responses
                const correctedText = text.replace(/infromation/g, 'information');
                stream.markdown(correctedText);
            }
            catch (error) {
                console.error('Error streaming stdout:', error);
            }
        });
        // Stream stderr
        proc.stderr?.on('data', (chunk) => {
            try {
                stream.markdown(`**stderr:** ${chunk.toString()}`);
            }
            catch (error) {
                console.error('Error streaming stderr:', error);
            }
        });
        // Handle process close
        proc.on('close', (code) => {
            try {
                stream.markdown(`

*(Agent exited with code ${code})*`);
            }
            catch (error) {
                console.error('Error streaming close message:', error);
            }
            resolve();
        });
        // Handle process error
        proc.on('error', (error) => {
            try {
                stream.markdown(`**Error:** ${error.message}

`);
                if (error.message.includes('ENOENT')) {
                    stream.markdown(`The command \`${cmd}\` was not found. Please make sure it's installed and available in your PATH.`);
                }
            }
            catch (streamError) {
                console.error('Error streaming process error:', streamError);
            }
            resolve();
        });
    });
}
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map
import fetchReivewsTool from "../tools/db.tool";
import {MemorySaver} from "@langchain/langgraph";
import {createAgent} from "langchain";
import {initGigaChat} from "../client";

const tools = [fetchReivewsTool, ]
const agentCheckpointer = new MemorySaver();

async function createAgentApp () {
    const llm = await initGigaChat();
    return createAgent({
        model: await initGigaChat(),
        tools: tools,
        checkpointer: agentCheckpointer
    });
}

export {createAgentApp};
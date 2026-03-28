import * as readline from "node:readline/promises";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import fetchReviewsTool from "./tools/db.tool";
import {MemorySaver} from "@langchain/langgraph";
import {createAgent} from "langchain";
import {model} from "./client";
import {querySteamApiTool} from "./tools/query.steamapi.tool";


async function main() {
    const tools = [fetchReviewsTool, querySteamApiTool ]
    const checkpointer = new MemorySaver();
    const agent = createAgent({
            model: model,
            tools: tools,
            checkpointer: checkpointer,
        }
    )
    const config = {
        configurable: {thread_id: "user"}
    }
    const rl = readline.createInterface(
        {
            input: process.stdin,
            output: process.stdout
        }
    );

    while (true)
    {
        const userInput = await rl.question("\nВы:");
        if (userInput == "exit") break;
        const inputState = {
            messages: [new HumanMessage(userInput)]
        }
        const result = await agent.invoke(inputState, config);
        const lastMessage = result.messages.at(-1);


        console.log("\nGemini:", lastMessage?.content ?? "Ошибка ответа");
        console.log()
    }
}

main().catch(console.error);
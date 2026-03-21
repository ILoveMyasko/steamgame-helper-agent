import {HumanMessage} from "@langchain/core/messages";
import {createAgentApp} from "./agent/agent";


async function main()
{
    const app = await createAgentApp();
    const config = {
        configurable: {thread_id : "user"}
    }
   const input = {
        messages: [new HumanMessage("Привет! Найди отзывы по игре Dota 2 и скажи, что о ней думают люди?")]
    };

  const stream = await app.stream(input, config);
  console.log("--- Начинаю работу ---");

  for await (const chunk of stream) {
    if (chunk.agent && chunk.agent.messages[0] && chunk.agent.messages.length > 0) {
      console.log("Агент думает/отвечает:", chunk.agent.messages[0].content);
    }
    else if (chunk.tools && chunk.tools.messages[0] && chunk.tools.messages.length > 0) {
      console.log("Вызван инструмент:", chunk.tools.messages[0].content);
    }
  }
}

main().catch(console.error);
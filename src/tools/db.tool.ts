import {prisma} from "../client";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
const fetchReviewsTool = tool(
    async ({gameName}) => {
        console.log(`\n[🛠 ИНСТРУМЕНТ] Модель вызвала поиск БД! Ищем игру: "${gameName}"\n`);
        const reviews = await prisma.reviews.findMany({
        select: {
                    review_text : true},
        where : { app_name: gameName},
        take : 5,
         });
        return JSON.stringify({ items: reviews });
},
    {
        name: "fetchReviewsTool",
        description: "Получает текст пяти отзывов steam о конкретной игре." +
            "Использовать, когда пользователь просит хочет узнать отзывы об игре",
        schema: z.object({
            gameName: z.string().describe("Текстовое название игры, например, 'Dota 2'. "),
        })
    }
)
export default fetchReviewsTool

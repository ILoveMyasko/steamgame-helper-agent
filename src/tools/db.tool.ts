import {prisma} from "../client";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
const fetchReivewsTool = tool(
    async ({gameName}) => {
        const reviews = await prisma.reviews.findMany({
        select: { review_text : true},
        where : { app_name : gameName},
        take : 5,
         });
        return JSON.stringify(reviews);
        //already json?
},
    {
        name: "fetch_reviews",
        description: "Получает текст пяти отзывов steam о конкретной игре",
        schema: z.object({
            gameName: z.string().describe("Точное название игры"),
        })
    }
)
export default fetchReivewsTool

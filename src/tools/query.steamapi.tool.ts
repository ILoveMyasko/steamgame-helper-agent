import {boolean, number, string, z} from "zod";
import {tool} from "@langchain/core/tools";

const SupportedPlatformsSchema = z.object({
    windows: boolean(),
    mac: boolean(),
    linux: boolean(),
});
const ReleaseDateSchema = z.object({
    coming_soon: boolean(),
    date: string(),
});
const GameSupportInfoSchema = z.object({
    url: string().optional(),
    email: string().optional(),
})
const GameCategorySchema = z.object({
    id: number(),
    description:string(),
}).optional()
const PcRequirementsWindowsSchema = z.object({
    minimum:string().optional(),
    recommended: string().optional(),
})
const GameDetailsSchema = z.object({
    name : string(),
    is_free: boolean(),
    dlc: z.array(z.number()),
    short_description: string(),
    supported_languages : z.string(),
    developers: z.array(z.string()),
    platforms: SupportedPlatformsSchema,
    release_date: ReleaseDateSchema,
    categories: z.array(GameCategorySchema),
    support_info: GameSupportInfoSchema.optional(),
    pc_requirements: PcRequirementsWindowsSchema.optional(),
});

const ResponseResultSchema = z.discriminatedUnion("success",
    [
        z.object({
            success: z.literal(true),
            data: GameDetailsSchema,
        }),
        z.object({
            success: z.literal(false),
        }),
    ]);

const SteamApiResponseSchema = z.record(
    z.string(), //appId
    ResponseResultSchema,
).nullable();

type GameData = z.infer<typeof GameDetailsSchema>;
type AllowedField = keyof GameData;


async function fetchSteamGameInfo (gameId: number, fields: AllowedField[]): Promise<string> {

    console.log("Fetch instrument called \n");
    if (!fields) {
        fields = ["name","is_free","short_description"];
    }
    const url = `https://store.steampowered.com/api/appdetails?appids=${gameId}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            return `System Error: Steam API is unavailable right now (HTTP ${response.status}).
             Please tell the user to try again later.`;
        }
        const rawData = await response.json();
        const parsedResponse = SteamApiResponseSchema.safeParse(rawData);

        if (!parsedResponse.success) {
            return  "Error: Invalid response format " + `${parsedResponse.error}`;
           // `Error: returned empty response (null). Possible Game ID was malformed or missing.`
        }
        const fullData = parsedResponse.data;
        if (fullData === null) {
            return "Error: Steam returned null. Game ID was malformed.";
        }
        const gameEntry = fullData[String(gameId)];
        if (!gameEntry) {
            return `Error: Game ID ${gameId} not found in response`;
        }
        if (!gameEntry.success) {
            return `Error: Steam API could not find data for game ID ${gameId}.`;
        }
        const gameDetails = gameEntry.data;


        const filtered : Record<string,any> = {};
        for (const field of fields){
            if (field in gameDetails) {
            filtered[field] = gameDetails[field];
            }
        }


        return JSON.stringify(filtered);

    } catch (error)
    {
        return `Failed to request SteamAPI: ${error instanceof Error? error.message : String(error)}`;
    }
}



const querySteamApiTool =  tool(
    async ({gameId, fields}) => fetchSteamGameInfo(gameId,fields),
    {
        name: "fetchSteamGameInfo",
        description: "Делает запрос к SteamAPI для получения детализированных данных о конкретной игре. ",
        schema: z.object({
            gameId: z.number().describe("ID игры в Steam"),
            fields: z.array(GameDetailsSchema.keyof()).describe("Список доступных полей в ответе на запрос из SteamAPI."
                + "Выбирай ТОЛЬКО те поля, которые необходимы для ответа пользователю.")
        })
    }
)

export {querySteamApiTool, fetchSteamGameInfo};
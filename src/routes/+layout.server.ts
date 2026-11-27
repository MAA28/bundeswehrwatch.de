import type {PageServerLoad} from './$types';
import {connectToMongoDB} from "#lib/server/db.ts";
import {error} from "@sveltejs/kit";
import type {BundeswehrEvent} from "#lib/events/bundeswehrEvent.ts";
import {parseEvent} from "#lib/events/parser.ts";

export const load: PageServerLoad = async () => {
    const client = await connectToMongoDB();
    if (!client) {
        error(503, "Failed to connect to db");
    }
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const result = await client.db("bundeswehrwatch").collection("events").aggregate([
        {
            $addFields: {
                _von: { $dateFromString: { dateString: "$Zeitraum von", onError: null, onNull: null } },
                _bis: { $dateFromString: { dateString: "$Zeitraum bis", onError: null, onNull: null } }
            }
        },
        {
            $match: {
                $expr: {
                    $and: [
                        { $lte: [{ $ifNull: ["$_von", "$_bis"] }, endOfDay] },
                        { $gte: [{ $ifNull: ["$_bis", "$_von"] }, startOfDay] }
                    ]
                }
            }
        },
        { $count: "count" }
    ]).toArray();

    const eventCount = result[0]?.count ?? 0;

    return { eventCount };
};
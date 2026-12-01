import type {PageServerLoad} from './$types';
import {getDb} from "#lib/server/db.ts";

export const load: PageServerLoad = async () => {

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const db = await getDb();
    const result = await db.collection("events").aggregate([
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
import {MongoClient} from 'mongodb';
import {MONGODB_USER, MONGODB_PASSWORD, MONGODB_DB} from "$app/env/private";

const client = new MongoClient(`mongodb+srv://${MONGODB_USER}:${MONGODB_PASSWORD}@cluster0.te4ubvi.mongodb.net/`);

// Reuse one connection promise (also survives HMR in dev)
const globalForMongo = globalThis as unknown as { _mongo?: Promise<MongoClient> };
const clientPromise = (globalForMongo._mongo ??= client.connect());

export async function getDb() {
    return (await clientPromise).db(MONGODB_DB);
}
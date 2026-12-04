import type {BundeswehrEvent} from "#lib/events/bundeswehrEvent.ts";

export function eventToLink(event: BundeswehrEvent)  {
    return `/db?type=${event["Art der Veranstaltung"]}&region=plz&plz=${event.PLZ}&radius=0&from=${event["Zeitraum von"]}&to=${event["Zeitraum bis"]}`;
}
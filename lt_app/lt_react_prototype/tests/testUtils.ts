export default async function* streamer(chunkArray: string[]) {
    for (let i = 0; i < chunkArray.length; i++) {
        yield chunkArray[i]
    }
}
import DeepGraphClient from "./DeepGraphClient";

export default async function DeepGraph({params}: {params: {id: string}}) {
    console.log(params.id);
    return <>
        <div>Deep Graph</div>
        <DeepGraphClient/>
    </>
}
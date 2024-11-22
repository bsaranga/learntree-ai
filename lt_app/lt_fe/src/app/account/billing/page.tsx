import { neoFetch } from "@/helpers/extensions"

export default async function Billing() {
    const { total_usage } = await (await neoFetch('/usage')).json();
    const formattedUsage = Number(total_usage).toFixed(3);
    return (
        <div>
            <div>Current Usage</div>
            <div className="font-semibold text-3xl">$ {formattedUsage}</div>
        </div>
    )
}
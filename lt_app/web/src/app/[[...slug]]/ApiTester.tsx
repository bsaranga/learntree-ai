'use client'

import { getOpenApiFetchClient } from "@/__lib/fetcher";
import { MouseEvent, useEffect, useState } from "react"

export default function ApiTester() {

    async function testApi(event: MouseEvent): Promise<void> {
        const client = await getOpenApiFetchClient();
        const { response, data, error } = await client.GET("/test_message");
        console.log(data);
    }

    return <>
        <button onClick={testApi} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300">Test Proxied API</button>
    </>
}
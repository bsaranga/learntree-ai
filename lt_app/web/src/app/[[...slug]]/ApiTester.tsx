'use client'

import { neoFetchClient } from "@/__lib/fetcher";
import { MouseEvent, useEffect, useState } from "react"

export default function ApiTester() {

    function testApi(event: MouseEvent): void {
        neoFetchClient('/ltllms/cmapmetadata/test', {headers: {"foo-x-bar": "kdshfksjdfsdk"}}).then(data => {
            data.json().then(data => {
                console.log(data);
            })
        })
    }

    return <>
        <button onClick={testApi} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300">Test Proxied API</button>
    </>
}
'use client'

import { useLTStore } from "@/state/provider";
import { useLayoutEffect } from "react";

export default function PageTitle({ title }: { title: string }) {
    const { setPageTitle } = useLTStore(state => state);
    useLayoutEffect(() => (setPageTitle(title)), [setPageTitle, title]);
    return null;
}
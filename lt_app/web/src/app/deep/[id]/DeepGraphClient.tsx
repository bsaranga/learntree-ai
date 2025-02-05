'use client'
import { useSidebar } from "@/components/ui/sidebar";
import { useEffect } from "react";

export default function DeepGraphClient() {
    const { setOpen } = useSidebar();
    useEffect(() => {
        setOpen(false);
    }, []);
    return null;
}
'use client';

import { GraphPrompter } from "@/components/prompters/GraphPrompter";
import { HomePrompter, PrompterLocation } from "@/components/prompters/HomePrompter";

export default function PrompterFactory({ location }: { location: PrompterLocation}) {
    switch (location) {
        case 'home':
            return <HomePrompter />;
        case 'graph':
            return <GraphPrompter />;
    }
}
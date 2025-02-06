import MainEntryPoint from "@/app/[[...slug]]/MainEntryPoint";

export default function InfoPanel() {
    return <div className="h-full flex flex-col">
        <div className="flex pl-4 pt-2 pr-2 pb-2">
            <div className="mt-2.5">
                <div className="text-xs">Particle Physics</div>
                <div className="text-2xl font-black">History of the Higgs Boson</div>
            </div>
        </div>
        <div className="flex flex-1 pl-4 pt-2 pr-2 pb-2">
            <div className="text-sm">Lorem ipsum dolor sit amet consectetur adipisicing elit. Debitis unde sunt, id quod iusto vel. Cum libero placeat quod, minima quidem nisi reiciendis, consectetur nemo explicabo quo eveniet qui maiores.</div>
        </div>
        <div className="pl-4 pt-2 pr-2 pb-2">
            <MainEntryPoint placeholder="Ask further..." />
        </div>
    </div>
}
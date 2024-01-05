import Buttton from "../UtilComponents/Button";

export default function DesignSystem() {
    return (
        <div className="p-4 h-screen">
            <h1 className="font-semibold text-2xl">Design System</h1>
            <div className="border-l-2 ml-2 mt-2">
                <div className="ml-2">
                    <div className="text-lg mb-2">Buttons</div>
                    <Buttton foo="sjhdksf" bar="jhdfk">Primary Button</Buttton>
                </div>
            </div>
        </div>
    )
}
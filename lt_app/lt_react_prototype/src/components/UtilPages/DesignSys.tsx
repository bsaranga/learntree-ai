import Buttton from "../UtilComponents/Button";
import ColorPalette from "../UtilComponents/ColorPalette";

export default function DesignSystem() {
	return (
		<div className="p-4 h-screen">
			<h1 className="font-semibold text-2xl">Design System</h1>
			<div className="border-l-2 ml-2 mt-2 flex flex-col gap-6">
				<div className="ml-2">
					<div className="mb-2 text-lg">Colors</div>
					<ColorPalette paletteName="Main Palette" palette={[
                        {colorName: "Coral Pink", colorHex: "E99886",},
                        {colorName: "Bittersweet", colorHex: "F26466",},
                        {colorName: "Folly", colorHex: "F1485F",},
                        {colorName: "Amaranth", colorHex: "B41756",},
                        {colorName: "Violet", colorHex: "511A42",}
                    ]} />
                    <ColorPalette paletteName="Main Palette" palette={[
                        {colorName: "Coral Pink", colorHex: "E99886",},
                        {colorName: "Bittersweet", colorHex: "F26466",},
                        {colorName: "Folly", colorHex: "F1485F",},
                        {colorName: "Amaranth", colorHex: "B41756",},
                        {colorName: "Violet", colorHex: "511A42",}
                    ]} />
				</div>
				<div className="ml-2">
					<div className="mb-2 text-lg">Buttons</div>
					<Buttton>Primary Button</Buttton>
				</div>
			</div>
		</div>
	);
}

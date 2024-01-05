import Buttton from "../UtilComponents/Button";
import ColorSwatch from "../UtilComponents/ColorSwatch";

export default function DesignSystem() {
	return (
		<div className="p-4 h-screen">
			<h1 className="font-semibold text-2xl">Design System</h1>
			<div className="border-l-2 ml-2 mt-2 flex flex-col gap-6">
				<div className="ml-2">
					<div className="mb-2">Colors</div>
					<ColorSwatch colorName="Coral Pink" colorHex="#E99886" />
				</div>
				<div className="ml-2">
					<div className="mb-2">Buttons</div>
					<Buttton>Primary Button</Buttton>
				</div>
			</div>
		</div>
	);
}

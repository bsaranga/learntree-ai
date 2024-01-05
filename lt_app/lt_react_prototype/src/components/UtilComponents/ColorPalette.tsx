import ColorSwatch, { IColorSwatch } from "./ColorSwatch";

export default function ColorPalette({
	palette,
	paletteName,
}: {
	palette: IColorSwatch[];
	paletteName: string;
}) {
	return (
		<div className="mb-4">
            <div className="font-semibold">{paletteName}</div>
			<div className="flex">
				{palette.map((swatch, index) => (
					<ColorSwatch
						key={`${index}_${swatch.colorHex}`}
						colorName={swatch.colorName}
						colorHex={swatch.colorHex}
					/>
				))}
			</div>
		</div>
	);
}

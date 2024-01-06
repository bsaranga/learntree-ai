import ColorSwatch, { IColorSwatch } from "./ColorSwatch";

export default function ColorPalette({
	palette,
	paletteName,
	height
}: {
	palette: IColorSwatch[];
	paletteName: string;
	height?: 'thin'
}) {
	return (
		<div className="mb-4">
            <div className={`font-semibold ${height != 'thin' && 'mb-2'}`}>{paletteName}</div>
			<div className="flex">
				{palette.map((swatch, index) => (
					<ColorSwatch
						key={`${index}_${swatch.colorHex}`}
						colorName={swatch.colorName}
						colorHex={swatch.colorHex}
						height={height}
					/>
				))}
			</div>
		</div>
	);
}

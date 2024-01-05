interface IColorSwatch {
    colorName: string;
    colorHex: string;
}

export default function ColorSwatch(props: IColorSwatch) {

    function copyToClipboard() {
        navigator.clipboard.writeText(props.colorHex)
        .then(() => {
            console.log(`${props.colorHex} copied to clipboard`)
        })
        .catch(err => {
            console.error('Unable to copy text to clipboard', err);
        });
    }

	return (
		<button style={{backgroundColor: props.colorHex}} className="w-24 h-24 text-white text-sm py-2 hover:opacity-90 active:ring-1" onClick={copyToClipboard}>
			<p className="font-semibold">{props.colorName}</p>
			<p>{props.colorHex}</p>
		</button>
	);
}

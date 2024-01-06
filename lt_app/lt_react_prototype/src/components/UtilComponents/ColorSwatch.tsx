export interface IColorSwatch {
    colorName: string;
    colorHex: string;
}

export default function ColorSwatch(props: IColorSwatch & { height?: 'thin' }) {

    function copyToClipboard() {
        navigator.clipboard.writeText(props.colorHex.includes('#') ? props.colorHex : `#${props.colorHex}`)
        .then(() => {
            console.log(`${props.colorHex.includes('#') ? props.colorHex : `#${props.colorHex}`} copied to clipboard`)
        })
        .catch(err => {
            console.error('Unable to copy text to clipboard', err);
        });
    }

	return (
        <div>
            <button style={{backgroundColor: props.colorHex.includes('#') ? props.colorHex : `#${props.colorHex}`}} className={'w-24 text-white text-sm py-2 hover:opacity-90 active:ring-1 ' + ( props.height === 'thin' ? 'h-18' : 'h-24')} onClick={copyToClipboard}>
                { props.height != 'thin' &&
                    <>
                        <p className="font-medium opacity-75">{props.colorName}</p> 
                        <p className="opacity-75">{props.colorHex.includes('#') ? props.colorHex : `#${props.colorHex}`}</p>
                    </>
                }
            </button>
            {
                props.height == 'thin' &&
                <div className="mt-1">
                    <div className="text-sm text-slate-500">{props.colorName}</div> 
                    <div className="text-sm text-slate-500">{props.colorHex.includes('#') ? props.colorHex : `#${props.colorHex}`}</div>
                </div>
            }
        </div>
	);
}

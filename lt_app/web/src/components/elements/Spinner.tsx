export default function Spinner({color, size}: {color?: string, size?: number}) {
    return (
        <div style={{
            width: size ?? '20px', 
            height: size ?? '20px',
            borderBottomColor: color ?? 'oklch(0.707 0.165 254.624)',
            borderLeftColor: color ?? 'oklch(0.707 0.165 254.624)',
            borderRightColor: color ?? 'oklch(0.707 0.165 254.624)',
            borderTopColor: 'transparent',
            borderWidth: size ? size / 4.566 : '4px'
        }} className="rounded-full animate-spin"></div>
    )
}
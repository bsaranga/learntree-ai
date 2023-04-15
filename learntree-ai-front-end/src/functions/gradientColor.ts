export default function interpolateColor(color1: string, color2: string, percentage: number) {
	// Convert colors to RGB arrays
	const c1 = hexToRgb(color1);
	const c2 = hexToRgb(color2);
  
	// Interpolate each RGB component
	const r = Math.round(c1.r + (c2.r - c1.r) * percentage);
	const g = Math.round(c1.g + (c2.g - c1.g) * percentage);
	const b = Math.round(c1.b + (c2.b - c1.b) * percentage);
  
	// Convert back to hex string
	return rgbToHex(r, g, b);
}
  
// Helper functions to convert between hex and RGB
function hexToRgb(hex: string) {
	const r = parseInt(hex.substring(1,3), 16);
	const g = parseInt(hex.substring(3,5), 16);
	const b = parseInt(hex.substring(5,7), 16);
	return {r:r, g:g, b:b};
}
  
function rgbToHex(r: number, g: number, b: number) {
	const hexR = r.toString(16).padStart(2, "0");
	const hexG = g.toString(16).padStart(2, "0");
	const hexB = b.toString(16).padStart(2, "0");
	return "#" + hexR + hexG + hexB;
}
  
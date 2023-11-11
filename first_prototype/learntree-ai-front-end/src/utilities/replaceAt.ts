export default function replaceAt<T>(array: T[], index: number, value: T) {
	const copy = array.splice(0);
	copy[index] = value;
	return copy;
}
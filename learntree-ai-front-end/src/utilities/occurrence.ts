export default function getOccurrences(arr: (string|number)[]) {
	// create an empty object to store the frequency of each element
	const freqObj: {[key: string]: number} = {};
  
	// iterate over the array and update the frequency count for each element
	for (let i = 0; i < arr.length; i++) {
		const elem = arr[i];
		freqObj[elem] = (freqObj[elem] || 0) + 1;
	}
  
	// create an array of objects in the format [{ name: string, occurrence: number }]
	const resultArr = [];
	for (const elem in freqObj) {
		resultArr.push({ name: elem, occurrence: freqObj[elem] });
	}
  
	// return the array of objects
	return resultArr;
}
  
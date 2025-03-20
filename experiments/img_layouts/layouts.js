const layout = require('image-layout/layouts/fixed-partition');
var elements = [
	{width: 400, height: 300},
	{width: 200, height: 100}
];

const result = layout(elements, {
    containerWidth: 800,
    columnCount: 3,
    spacing: 0
});

console.log(result);
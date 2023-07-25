let regex = new RegExp("the");
let result = regex.exec("hello the world, the storm is coming"); // matches the first occurrence of the pattern, in this case 'the'

// Meta characters
// 1. Full stop

regex = new RegExp(".ar"); // full stop matches any character except line break
result = regex.exec("The car parked in the garage");

regex = new RegExp("[.]"); // literally matches a period.
result = regex.exec("Hello World. Today.");

// 2. Character sets
regex = new RegExp("[tT]he"); // matches either a 't' or 'T' followed by 'he'
result = regex.exec("The car parked in the garage");

// 3. Negated character sets
regex = new RegExp("[^c]ar"); // matches any character except 'c' followed by the letter 'a' and 'r'
result = regex.exec("The car is parked in the garage");

// 4. Repetitions - Star
regex = new RegExp("[a-z]*");
result = regex.exec("The car is parked in the garage");

regex = new RegExp("\s*cat\s*");
result = regex.exec("The fat cat sat on the concatenation");

// 5. Repetitions - Plus
regex = new RegExp("c.+t");
result = regex.exec("The fat cat sat on the mat");

// 6. Optional matches
regex = new RegExp("[T]?he");
result = regex.exec("The fat cat of the nation");

// 7. Braces (quantifiers)
regex = new RegExp("[0-5]{2,3}") // match atleast 2 but not more than 3 occurrences of numbers 0 to 9
result = regex.exec("We had 0.45555g of plutonium, but 445g of uranium");

// 8. Capturing Groups
regex = new RegExp(/(c|g|p)ar/g);

for (const match of "The car is parked in the garage".matchAll(regex)) {
    console.log(match);
}
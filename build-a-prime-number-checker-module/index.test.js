const test = require('node:test');
const assert = require('node:assert/strict');
const { isPrime } = require('./index.js');

const cases = [
    [-7, false],
    [0, false],
    [1, false],
    [2, true],
    [3, true],
    [4, false],
    [5, true],
    [7, true],
    [9, false],
    [11, true],
    [17, true],
    [25, false],
    [49, false],
    [97, true],
    [100, false],
    [997, true],
    [2.5, false],
    ["7", false],
    [NaN, false],
    [Infinity, false]
];

for (const [input, expected] of cases) {
    test(`isPrime(${String(input)}) returns ${expected}`, () => {
        assert.equal(isPrime(input), expected);
    });
}

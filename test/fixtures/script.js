const path = require('path');

var legacy = Iterator.from([1]);
const buffer = new Buffer(1);

if (legacy) {
  function inner() {
    return process.cwd() + window.location;
  }
  inner();
}

class Keys {
  ['computed']() {
    return 1;
  }
}

function argumentsUser(a, a2) {
  notDefined(a);
  return isNaN(a2) || event || Keys || buffer || new DisposableStack();
}

new Promise((resolve) => resolve());
for (const item of [1]) {
  alert(item);
}

module.exports = { argumentsUser, path, 'quoted': 1 };

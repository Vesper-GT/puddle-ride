'use strict';

const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
  .replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

function build() {
  const order = ['base', 'frog', 'bike', 'duck', 'village', 'plants', 'horizon', 'world', 'ride', 'audio', 'app'];
  const files = ['vendor/three.min.js', ...order.map(name => 'src/' + name + '.js')];
  const scripts = files.map(file =>
    '<script>\n' + read(file).replace(/<\/script/ig, '<\\/script') + '\n</script>'
  ).join('\n');
  // Keep both license notices with every offline copy.
  const notices = '<!--\nPuddle Ride\n' + read('LICENSE') +
    '\nThree.js r160\n' + read('vendor/LICENSE') + '\n-->';
  return read('src/index.html')
    .replace('</title>', () => '</title>\n' + notices)
    .replace('/*STYLE*/', () => read('src/style.css'))
    .replace('<!--CODE-->', () => scripts);
}

if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, '奶蛙兜风记.html'), build());
  console.log('Built 奶蛙兜风记.html');
}
module.exports = build;

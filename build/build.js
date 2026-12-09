var fs = require('fs');
var rollup = require('rollup');
var uglify = require('uglify-js');
var buble = require('@rollup/plugin-buble');
var package = require('../package.json');
var banner =
    "/*!\n" +
    " * vue-social-auth v" + package.version + "\n" +
    " * https://github.com/diadal/vue-social-auth\n" +
    " * Released under the MIT License.\n" +
    " */\n";

async function build() {
  var bundle = await rollup.rollup({
    input: 'src/index.js',
    plugins: [buble()]
  });

  try {
    var umd = await bundle.generate({
      format: 'umd',
      banner: banner,
      name: 'VueSocialauth'
    });
    var umdCode = umd.output[0].code;
    await write('dist/vue-social-auth.js', umdCode);

    var minified = uglify.minify(umdCode, { compress: true, mangle: true });
    if (minified.error) {
      throw minified.error;
    }
    await write('dist/vue-social-auth.min.js', banner + '\n' + minified.code);

    var es2017 = await bundle.generate({
      format: 'es',
      banner: banner,
      footer: 'export { VueSocialauth };'
    });
    await write('dist/vue-social-auth.es2017.js', es2017.output[0].code);

    var common = await bundle.generate({
      format: 'cjs',
      banner: banner
    });
    await write('dist/vue-social-auth.common.js', common.output[0].code);
  } finally {
    await bundle.close();
  }
}

build().catch(logError);

function write(dest, code) {
  return new Promise(function (resolve, reject) {
    fs.writeFile(dest, code, function (err) {
      if (err) return reject(err);
      console.log(blue(dest) + ' ' + getSize(code));
      resolve();
    });
  });
}

function getSize(code) {
  return (code.length / 1024).toFixed(2) + 'kb';
}

function logError(e) {
  console.log(e);
  process.exitCode = 1;
}

function blue(str) {
  return '\x1b[1m\x1b[34m' + str + '\x1b[39m\x1b[22m';
}

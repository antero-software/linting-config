/**
 * Loads the plugin behind an opt-in entry, which the project installs itself.
 *
 * The plugins are deliberately not listed as optional peer dependencies. GitHub
 * Packages drops `peerDependenciesMeta` from the metadata it serves, so npm
 * would treat them as required and install them for every project.
 */
module.exports = (plugin, entry, id = plugin) => {
  let file;
  try {
    // The project's own directory is for package managers that keep undeclared
    // packages out of reach of this one, such as pnpm
    file = require.resolve(id, { paths: [__dirname, process.cwd()] });
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    // The version this package is tested with
    const { devDependencies } = require('../package.json');
    throw new Error(
      `@antero-software/linting-config/${entry} needs ${plugin}, which is not installed. ` +
        `Run: npm install --save-dev "${plugin}@${devDependencies[plugin]}"`,
      { cause: error },
    );
  }
  return require(file);
};

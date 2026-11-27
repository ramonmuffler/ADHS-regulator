const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const ignoreLocalTools = /[/\\]\.android-build[/\\]/;
config.resolver.blockList = [config.resolver.blockList ?? [], ignoreLocalTools].flat();

module.exports = config;

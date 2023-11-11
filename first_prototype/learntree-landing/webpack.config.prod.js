const path = require('path');

module.exports = {
  entry: './Views/App.tsx',
  mode: "production",
  output: {
    filename: 'main.js',
    path: path.resolve(__dirname, 'wwwroot/js'),
  },
  module: {
    rules: [
      {
        test: /\.(?:ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ["@babel/preset-typescript", {
                isTsx: true,
              }],
              ['@babel/preset-env', { targets: "defaults" }],
              ['@babel/preset-react']
            ]
          }
        }
      }
    ]
  }
};
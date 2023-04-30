const path = require('path');

module.exports = {
  entry: './Views/Components/index.jsx',
  mode: "development",
  output: {
    filename: 'main.js',
    path: path.resolve(__dirname, 'wwwroot/js'),
  },
  module: {
    rules: [
      {
        test: /\.(?:js|mjs|cjs|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', { targets: "defaults" }],
              ['@babel/preset-react']
            ]
          }
        }
      }
    ]
  }
};
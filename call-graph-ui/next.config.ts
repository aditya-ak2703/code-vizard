import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: false,
  compress: false,
  productionBrowserSourceMaps: true,
  
  webpack: (config, { dev, isServer }) => {
    // Use inline source maps for VS Code webview compatibility
    config.devtool = 'inline-source-map';
    
    // Disable minification for easier debugging
    if (config.optimization) {
      config.optimization.minimize = false;
    }
    
    // Ensure source map files are accessible
    config.output = {
      ...config.output,
      devtoolModuleFilenameTemplate: '[absolute-resource-path]',
    };
    
    return config;
  },
};

export default nextConfig;

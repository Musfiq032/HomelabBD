module.exports = {
    apps: [
      {
        name: "homelab-frontend",
        script: "server.js",
        instances: 1,
        exec_mode: "fork",
        watch: false,
        env: {
          NODE_ENV: "production",
          PORT: 3001,
          NODE_OPTIONS: "--max-old-space-size=4096"
        },
      },
    ],
  };
  
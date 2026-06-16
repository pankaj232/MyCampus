const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

const copyEnvIfMissing = (dir) => {
  const example = path.join(root, dir, '.env.example');
  const env = path.join(root, dir, '.env');
  if (!fs.existsSync(env) && fs.existsSync(example)) {
    fs.copyFileSync(example, env);
    console.log(`Created ${dir}/.env from .env.example`);
  }
};

copyEnvIfMissing('server');
copyEnvIfMissing('client');

console.log('Installing dependencies...');
execSync('npm run install:all', { cwd: root, stdio: 'inherit' });
console.log('Setup complete. Run "npm run dev" to start the app.');

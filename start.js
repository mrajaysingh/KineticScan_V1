const { spawn } = require('child_process');

console.log('\n🚀 Starting Skyber Security Scanner Platform...\n');

// Keep track of child processes to kill them on exit
const children = [];

function runCommand(command, args, name, colorCode) {
  const child = spawn(command, args, { shell: true, stdio: 'pipe', cwd: __dirname });
  children.push(child);

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m`;

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.trim()) console.log(`${prefix} ${line}`);
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.trim()) console.error(`${prefix} \x1b[31m${line}\x1b[0m`);
    });
  });

  child.on('close', (code) => {
    console.log(`${prefix} Process exited with code ${code}`);
  });

  return child;
}

// 1. Start Database & Redis (Docker)
console.log('📦 Starting Database & Redis Containers...');
const dbProcess = spawn('npm', ['run', 'dev:db'], { shell: true, stdio: 'inherit', cwd: __dirname });

dbProcess.on('close', (code) => {
  if (code !== 0) {
    console.error('❌ Failed to start Docker containers. Ensure Docker Desktop is running.');
    process.exit(1);
  }

  console.log('✅ Services are up! Starting Web App and Scanner Worker...\n');

  // 2. Start Next.js Web App (Cyan)
  runCommand('npm', ['run', 'dev:web'], 'WEB', '36');

  // 3. Start BullMQ Scanner Worker (Magenta)
  runCommand('npm', ['run', 'dev:worker'], 'WORKER', '35');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down processes...');
  children.forEach(child => {
    if (!child.killed) {
      child.kill('SIGINT');
    }
  });
  process.exit();
});

import { spawnSync } from 'node:child_process';
import {
  copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, statSync
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../portal/projects.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const scratch = join(root, '.tmp');
const lock = join(scratch, 'build.lock');
const output = join(root, 'dist');
const portalFiles = ['index.html', 'styles.css', 'projects.mjs', 'render.mjs'];

function buildApp(id) {
  const app = join(root, 'apps', id);
  const npm = process.env.npm_execpath;
  const command = npm ? process.execPath : 'npm';
  const args = npm ? [npm, 'run', 'build'] : ['run', 'build'];
  const result = spawnSync(command, args, { cwd: app, stdio: 'inherit' });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${id} 构建失败（${result.signal ?? result.status}）`);
  }

  const dist = join(app, 'dist');
  if (!statSync(join(dist, 'index.html'), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`${id} 构建缺少 dist/index.html`);
  }
  return dist;
}

function assemble(ids) {
  const appOutputs = ids.map(id => [id, buildApp(id)]);
  const temp = mkdtempSync(join(scratch, 'build-'));
  const next = join(temp, 'dist');
  const previous = join(temp, 'previous');
  let preserveBackup = false;

  try {
    mkdirSync(next);
    for (const file of portalFiles) {
      copyFileSync(join(root, 'portal', file), join(next, file));
    }
    for (const [id, dist] of appOutputs) {
      cpSync(dist, join(next, id), { recursive: true });
    }

    if (existsSync(output)) renameSync(output, previous);
    try {
      renameSync(next, output);
    } catch (error) {
      if (existsSync(previous)) {
        try {
          renameSync(previous, output);
        } catch (restoreError) {
          preserveBackup = true;
          throw new Error(`无法恢复上一份产物，请从 ${previous} 取回。`, { cause: restoreError });
        }
      }
      throw error;
    }
  } finally {
    if (!preserveBackup) rmSync(temp, { recursive: true, force: true });
  }
}

try {
  const ids = projects.map(({ id }) => id);
  if (!ids.length || new Set(ids).size !== ids.length || ids.some(id => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) {
    throw new Error('首页清单需要至少一个应用，每个应用标识必须唯一且采用小写字母、数字和连字符。');
  }

  mkdirSync(scratch, { recursive: true });
  try {
    mkdirSync(lock);
  } catch (error) {
    if (error.code === 'EEXIST') {
      throw new Error(`汇总构建已加锁（${lock}）。确认没有构建在运行后，可移除该空目录再重试。`);
    }
    throw error;
  }
  try {
    assemble(ids);
    console.log(`汇总产物已生成于 ${output}`);
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import { randomUUID } from 'node:crypto';
import {
  closeSync, constants, fstatSync, fsyncSync, ftruncateSync, mkdirSync, openSync,
  readFileSync, readSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const { O_APPEND, O_CREAT, O_NOFOLLOW, O_NONBLOCK, O_RDONLY, O_RDWR } = constants;

function resolveThroughExistingParent(path) {
  try {
    return realpathSync(path);
  } catch (error) {
    if (error.code !== 'ENOENT' || path === dirname(path)) throw error;
    return join(resolveThroughExistingParent(dirname(path)), basename(path));
  }
}

function ensurePrivateDirectory(path) {
  const dir = resolveThroughExistingParent(resolve(path));
  const fromProject = relative(projectDir, dir);
  if (fromProject === '' || (!isAbsolute(fromProject) && fromProject !== '..' && !fromProject.startsWith(`..${sep}`))) {
    throw new Error('State directory must be outside the project');
  }
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const stat = statSync(dir);
  if (!stat.isDirectory() || (stat.mode & 0o077) !== 0) {
    throw new Error('State directory must be private');
  }
  return dir;
}

function checkPrivateFile(file) {
  const stat = fstatSync(file);
  if (!stat.isFile() || (stat.mode & 0o777) !== 0o600 || stat.nlink !== 1) {
    throw new Error('State file must be a private regular file');
  }
  return stat.size;
}

function syncDirectory(dir) {
  const file = openSync(dir, O_RDONLY);
  try {
    fsyncSync(file);
  } finally {
    closeSync(file);
  }
}

function emptyCounts(day) {
  return { day, assistant: 0, research: 0 };
}

function readCounts(path, day) {
  let file;
  try {
    file = openSync(path, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
  } catch (error) {
    if (error.code === 'ENOENT') return emptyCounts(day);
    throw error;
  }
  try {
    if (checkPrivateFile(file) > 1_024) throw new Error('Invalid daily quota state');
    const state = JSON.parse(readFileSync(file, 'utf8'));
    const count = (value) => Number.isSafeInteger(value) && value >= 0;
    if (!state || !count(state.day) || state.day > day || !count(state.assistant) || !count(state.research)) {
      throw new Error('Invalid daily quota state');
    }
    return state.day < day ? emptyCounts(day) : { day, assistant: state.assistant, research: state.research };
  } finally {
    closeSync(file);
  }
}

function writeCounts(dir, path, counts) {
  const temporary = join(dir, `quota-${randomUUID()}.tmp`);
  let created = false;
  let renamed = false;
  try {
    const file = openSync(temporary, 'wx', 0o600);
    created = true;
    try {
      writeFileSync(file, `${JSON.stringify(counts)}\n`);
      fsyncSync(file);
    } finally {
      closeSync(file);
    }
    renameSync(temporary, path);
    renamed = true;
    syncDirectory(dir);
  } finally {
    if (created && !renamed) {
      try { unlinkSync(temporary); } catch {}
    }
  }
}

export function createAssistantState(stateDir) {
  return {
    reserve(kind, day, limit) {
      const dir = ensurePrivateDirectory(stateDir);
      const path = join(dir, 'quota.json');
      const counts = readCounts(path, day);
      if (counts[kind] >= limit) return false;
      counts[kind] += 1;
      writeCounts(dir, path, counts);
      return true;
    },

    appendIdea(idea) {
      const dir = ensurePrivateDirectory(stateDir);
      const file = openSync(join(dir, 'research-ideas.jsonl'), O_RDWR | O_CREAT | O_APPEND | O_NOFOLLOW | O_NONBLOCK, 0o600);
      try {
        const priorSize = checkPrivateFile(file);
        if (priorSize > 0) {
          const lastByte = Buffer.alloc(1);
          if (readSync(file, lastByte, 0, 1, priorSize - 1) !== 1 || lastByte[0] !== 10) {
            throw new Error('Incomplete research ideas file');
          }
        }
        try {
          writeFileSync(file, `${JSON.stringify(idea)}\n`);
          fsyncSync(file);
        } catch (error) {
          try { ftruncateSync(file, priorSize); } catch {}
          throw error;
        }
      } finally {
        closeSync(file);
      }
      syncDirectory(dir);
    },
  };
}

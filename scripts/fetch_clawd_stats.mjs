import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT_PATH = path.resolve(__dirname, '../public/clawd-stats.json');

const CLAWD_REPO = 'rullerzhou-afk/clawd-on-desk';
const XERJ_REPO = 'xerj-org/xerj';
const AUTHOR = 'YOIMIYA66';

function resolveToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  try {
    return execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

async function ghJson(url, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'yoimiya-portfolio-stats-sync'
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchAllReleases(repo, token) {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const items = await ghJson(
      `https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`,
      token
    );
    if (!Array.isArray(items) || items.length === 0) break;
    all.push(...items);
    if (items.length < 100) break;
  }
  return all;
}

async function main() {
  const strict = process.argv.includes('--strict');
  const token = resolveToken();

  try {
    const [clawdMeta, prSearch, releases, xerjMeta] = await Promise.all([
      ghJson(`https://api.github.com/repos/${CLAWD_REPO}`, token),
      ghJson(
        `https://api.github.com/search/issues?q=${encodeURIComponent(`repo:${CLAWD_REPO} is:pr is:merged author:${AUTHOR}`)}&per_page=1`,
        token
      ),
      fetchAllReleases(CLAWD_REPO, token),
      ghJson(`https://api.github.com/repos/${XERJ_REPO}`, token)
    ]);

    let releaseDownloads = 0;
    for (const rel of releases) {
      if (!Array.isArray(rel.assets)) continue;
      for (const asset of rel.assets) {
        releaseDownloads += Number(asset.download_count || 0);
      }
    }

    const payload = {
      updatedAt: new Date().toISOString().slice(0, 10),
      clawd: {
        repo: CLAWD_REPO,
        stars: Number(clawdMeta.stargazers_count),
        mergedPrs: Number(prSearch.total_count),
        releases: releases.length,
        releaseDownloads
      },
      xerj: {
        repo: XERJ_REPO,
        stars: Number(xerjMeta.stargazers_count)
      }
    };

    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    console.log('Synced GitHub stats ->', OUT_PATH);
    console.log(JSON.stringify(payload, null, 2));
  } catch (err) {
    console.warn('Warning: failed to sync live GitHub stats:', err.message);
    if (strict || !fs.existsSync(OUT_PATH)) {
      process.exit(1);
    }
    console.warn('Keeping existing snapshot at', OUT_PATH);
  }
}

main();

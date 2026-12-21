// Resolve this once at build time. A cached page must identify its own build.
import {readFileSync} from 'node:fs';

const {version} = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export function getBuildInfo(env = process.env) {
  const release = 'v' + version;
  if (env.GITHUB_ACTIONS !== 'true') return {release, label: 'Local build'};

  const {GITHUB_RUN_NUMBER: number, GITHUB_RUN_ATTEMPT: attempt,
    GITHUB_RUN_ID: id, GITHUB_SHA: sha, GITHUB_REPOSITORY: repo} = env;
  if (![number, attempt, id].every(value => /^[1-9]\d*$/.test(value)) ||
      !/^[0-9a-f]{40}$/i.test(sha) || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    throw new Error('Incomplete GitHub Actions build metadata. Check the run, repository and commit variables.');
  }
  const origin = 'https://github.com/' + repo;
  return {
    release,
    label: 'Build #' + number + (attempt === '1' ? '' : '.' + attempt),
    shortSha: sha.slice(0, 7),
    runUrl: origin + '/actions/runs/' + id + '/attempts/' + attempt,
    commitUrl: origin + '/commit/' + sha,
  };
}

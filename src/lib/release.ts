/**
 * The site build's release (error-forwarding plan ER1): one name per build, carried by every page's error reports and
 * marked on the error server when the build is done, so an error points at the build that caused it.
 * - `SITE_RELEASE` names it (a commit, a version); left unset, each build makes its own from the time it started, so
 *   the site runner's rebuilds each get one.
 * - When the build is done, `markBuild` tells SHADE (`POST /api/packages/error-forwarding/builds`, with the site's build
 *   token); the error-forwarding plugin passes it on to the error server site errors go to. A SHADE without the plugin,
 *   or one that refuses, never fails the build.
 */

/** What SHADE takes as a release (`SiteErrorInput.release` in core). */
export const RELEASE = /^[A-Za-z0-9][A-Za-z0-9._@+-]{0,99}$/

/** `SITE_RELEASE` when it is set, checked; else `site@<UTC date>.<time>` of `now` (`site@20261117.101500`). */
export function siteRelease(env: NodeJS.ProcessEnv, now: Date): string {
  const given = env.SITE_RELEASE?.trim()
  if (given) {
    if (!RELEASE.test(given)) throw new Error(`SITE_RELEASE "${given}" is not a release: letters, digits and ._@+-, at most 100`)
    return given
  }
  const stamp = now.toISOString().replace(/[-:]/g, '').replace('T', '.').slice(0, 15)
  return `site@${stamp}`
}

export interface MarkBuildOptions {
  apiUrl: string | undefined
  token: string | undefined
  release: string
  startedAt: Date
  finishedAt: Date
  fetch?: typeof fetch
}

/**
 * What became of the marker: marked on the error server, taken by SHADE but not passed on (the plugin's settings send
 * nothing there), not tried (no API or token), or refused with SHADE's status.
 */
export type MarkBuildResult = 'sent' | 'not marked' | 'skipped' | `refused ${number}` | 'unreachable'

/** Tells SHADE the build is done, with its release. Never throws: the build is done whatever SHADE answers. */
export async function markBuild(options: MarkBuildOptions): Promise<MarkBuildResult> {
  if (!options.apiUrl || !options.token) return 'skipped'
  try {
    const response = await (options.fetch ?? fetch)(`${options.apiUrl.replace(/\/+$/, '')}/api/packages/error-forwarding/builds`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${options.token}` },
      body: JSON.stringify({ release: options.release, startedAt: options.startedAt.toISOString(), finishedAt: options.finishedAt.toISOString() }),
      signal: AbortSignal.timeout(15_000)
    })
    if (!response.ok) return `refused ${response.status}`
    const answer = await response.json() as { marked?: unknown }
    return answer.marked === true ? 'sent' : 'not marked'
  } catch {
    return 'unreachable'
  }
}

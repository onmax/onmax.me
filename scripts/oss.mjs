import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

const owners = ['onmax', 'vite-hub', 'words-with-agents', 'handfast-studio']
const day = 86400000
const { end } = await npm('https://api.npmjs.org/downloads/point/last-day/npm')
const start = Date.parse(end) - 83 * day
const range = `${new Date(start).toISOString().slice(0, 10)}:${end}`

function github(query, variables) {
  const args = Object.entries(variables).flatMap(([key, value]) => value ? ['-f', `${key}=${value}`] : [])
  return JSON.parse(execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`, ...args])).data
}

// GitHub shows an Actions token how many stars other repositories have, but not when they came. So the daily job passes the
// last snapshot and dates the stars added since then today. Without a snapshot, a personal login reads the real dates.
const [, , output, previousFile] = process.argv
const previous = previousFile && new Map(JSON.parse(readFileSync(previousFile, 'utf8')).projects.map(repo => [repo.key, repo]))
const today = new Date().toISOString().slice(0, 10)

function countedDates(total, last = { total: 0, starDates: [] }, date) {
  const added = total - last.total
  return added < 0 ? last.starDates.slice(0, added) : [...last.starDates, ...Array(added).fill(date)]
}

function githubDates(owner, name) {
  const dates = []
  let after
  while (true) {
    const { edges, pageInfo } = github(`query ($owner: String!, $name: String!, $after: String) {
      repository(owner: $owner, name: $name) {
        stargazers(first: 100, after: $after, orderBy: {field: STARRED_AT, direction: DESC}) {
          edges { starredAt }
          pageInfo { hasNextPage endCursor }
        }
      }
    }`, { owner, name, after }).repository.stargazers
    dates.unshift(...edges.map(edge => edge.starredAt.slice(0, 10)).reverse())
    if (!pageInfo.hasNextPage || Date.parse(dates[0]) < start) return dates
    after = pageInfo.endCursor
  }
}

const repos = new Map()
const totals = {}
for (const owner of owners) {
  let cursor
  totals[owner] = 0
  do {
    const { nodes, pageInfo } = github(`query ($owner: String!, $cursor: String) {
      repositoryOwner(login: $owner) {
        repositories(first: 50, after: $cursor, privacy: PUBLIC, isFork: false, ownerAffiliations: [OWNER]) {
          nodes { name stargazerCount }
          pageInfo { hasNextPage endCursor }
        }
      }
    }`, { owner, cursor }).repositoryOwner.repositories
    totals[owner] += nodes.length
    for (const { name, stargazerCount: total } of nodes) {
      const key = `${owner}/${name}`
      const dates = previous ? countedDates(total, previous.get(key), today) : total ? githubDates(owner, name) : []
      const starDates = dates.filter(date => Date.parse(date) >= start)
      const stars = Array(12).fill(0)
      for (const date of starDates) {
        const week = Math.floor((Date.parse(date) - start) / (7 * day))
        if (week < 12) stars[week]++
      }
      repos.set(key, { key, total, stars, starDates, packages: {} })
    }
    cursor = pageInfo.hasNextPage && pageInfo.endCursor
  } while (cursor)
}

async function npm(url, allowMissing = false) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url)
    if (allowMissing && response.status === 404) return null
    if (response.ok) return response.json()
    if (response.status !== 429 || attempt === 3) throw new Error(`${response.status} fetching ${url}`)
    await wait(60000)
  }
}

// Some published packages omit the repository, and some monorepos have a differently named entry point.
const sources = { everyplace: 'words-with-agents/everyplace' }
const main = { 'vitehub': 'vite-hub', 'nimiq-ui': 'nimiq-css', 'tiny': 'tinyaml', 'tailwindcss-nimiq': 'nimiq-tailwindcss' }
const packages = new Map()
for (let from = 0; ; from += 250) {
  const { objects, total } = await npm(`https://registry.npmjs.org/-/v1/search?text=maintainer:onmax_&size=250&from=${from}`)
  for (const { package: { name, links } } of objects) {
    const source = links.repository?.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?$/)?.[1]
    const repo = repos.get(source ?? sources[name] ?? `onmax/${name}`)
    if (repo) packages.set(name, repo)
  }
  if (from + objects.length >= total) break
}

const names = [...packages.keys()].sort((a, b) => Number(b.startsWith('@')) - Number(a.startsWith('@')) || a.localeCompare(b))
while (names.length) {
  // npm's bulk endpoint accepts only unscoped names.
  const batch = names.splice(0, names[0].startsWith('@') ? 1 : 25)
  const data = await npm(`https://api.npmjs.org/downloads/range/${range}/${batch.map(encodeURIComponent).join(',')}`, batch.length === 1)
  for (const name of batch) {
    const result = batch.length === 1 ? data : data[name]
    if (!result) {
      // The registry lists new packages before npm has a complete day of downloads.
      const { time } = await npm(`https://registry.npmjs.org/${encodeURIComponent(name)}`)
      if (time.created.slice(0, 10) > end) continue
    }
    if (result?.package !== name || result.downloads.length !== 84)
      throw new Error(`Incomplete npm range for ${name}`)
    const counts = Array(12).fill(0)
    for (const [i, { day: date, downloads }] of result.downloads.entries()) {
      if (Date.parse(date) !== start + i * day || !Number.isInteger(downloads)) throw new Error(`Invalid npm data for ${name}: ${date}`)
      counts[Math.floor(i / 7)] += downloads
    }
    packages.get(name).packages[name] = counts
  }
  await wait(2500)
}

const projects = [...repos.values()].filter(repo => repo.total || Object.keys(repo.packages).length)
for (const repo of projects) {
  const names = Object.keys(repo.packages)
  const name = repo.key.split('/')[1]
  repo.main = names.length > 1 ? main[name] ?? name : names[0]
  if (repo.main && !repo.packages[repo.main]) throw new Error(`Choose a main package for ${repo.key}`)
}
console.log(end, totals, projects.length, 'projects with stars or packages')
writeFileSync(output, JSON.stringify({ end, totals, projects }) + '\n')

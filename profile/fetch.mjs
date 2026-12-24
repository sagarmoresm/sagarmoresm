import { readFile, mkdir, writeFile } from 'node:fs/promises'
process.chdir(import.meta.dirname)
const token = process.env.GITHUB_TOKEN
if (!token) {
  console.log('No GITHUB_TOKEN. Keeping cached data or using labeled samples.')
  process.exit(0)
}
const { username } = JSON.parse(await readFile('config.json'))
const query = `query($login:String!, $after:String, $first:Boolean!) {
  user(login:$login) {
    followers @include(if:$first) {totalCount}
    contributionsCollection @include(if:$first) {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar {weeks {contributionDays {date contributionCount}}}
    }
    repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER],isFork:false) {
      totalCount pageInfo {endCursor hasNextPage}
      nodes {stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}) {
        edges {size node {name}} pageInfo {hasNextPage}
      }}
    }
  }
}`
let after = null,
  result
const languages = new Map()
do {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: { login: username, after, first: !after },
    }),
  })
  if (!response.ok) throw Error('GitHub HTTP ' + response.status)
  const { data, errors } = await response.json()
  if (errors || !data?.user)
    throw Error(JSON.stringify(errors || 'Unknown user'))
  const { repositories: r, followers, contributionsCollection: c } = data.user
  if (!after)
    result = {
      username,
      followers: followers.totalCount,
      stats: [
        c.totalCommitContributions,
        c.totalPullRequestContributions,
        c.totalIssueContributions,
        0,
        r.totalCount,
      ],
      days: c.contributionCalendar.weeks.flatMap((w) =>
        w.contributionDays.map((d) => [d.date, d.contributionCount]),
      ),
    }
  for (const repo of r.nodes) {
    result.stats[3] += repo.stargazerCount
    if (repo.languages.pageInfo.hasNextPage)
      throw Error('Language list truncated')
    for (const { node, size } of repo.languages.edges)
      languages.set(node.name, (languages.get(node.name) || 0) + size)
  }
  after = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null
} while (after)
result.languages = Object.fromEntries(languages)
await mkdir('data', { recursive: true })
await writeFile('data/github.json', JSON.stringify(result, null, 2))

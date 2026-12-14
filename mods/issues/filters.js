export const facets = { author: "Author", label: "Label", assignee: "Assignee" };

function values(issue, kind) {
  if (kind === "author") return [issue.author?.login];
  if (kind === "label") return (issue.labels ?? []).map(label => label.name);
  return (issue.assignees ?? []).map(person => person.login);
}

export function choices(issues, kind) {
  return [...new Set(issues.flatMap(issue => values(issue, kind)).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
}

export function matchingIssues(issues, { query, state, mine, me, filters }) {
  const q = query.trim().toLowerCase();
  const active = Object.entries(filters ?? {});
  return issues.filter(issue => issue.state === state
    && (!mine || (me && values(issue, "assignee").includes(me)))
    && (!q || `#${issue.number} ${issue.title}`.toLowerCase().includes(q))
    && active.every(([kind, value]) => values(issue, kind).includes(value)));
}

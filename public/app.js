const form = document.getElementById('roadmap-form');
const list = document.getElementById('roadmap-list');
const summary = document.getElementById('summary');
const resetButton = document.getElementById('reset-button');

const STORAGE_KEY = 'roadmapperEntries';
const demoEntries = [
  {
    title: 'Modern billing platform rollout',
    workItemType: 'Epic',
    azureOrg: 'contoso',
    azureProject: 'Payments',
    workItemId: 24510,
    owner: 'Alex',
    startDate: '2025-01-20',
    targetDate: '2025-03-15',
    status: 'In Progress',
    notes: 'Feature split into regional milestones.'
  },
  {
    title: 'Self-service refunds',
    workItemType: 'Feature',
    azureOrg: 'contoso',
    azureProject: 'Payments',
    workItemId: 24702,
    owner: 'Priya',
    startDate: '2025-02-01',
    targetDate: '2025-02-28',
    status: 'Planned',
    notes: 'Depends on billing platform rollout.'
  }
];

function loadEntries() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoEntries));
    return [...demoEntries];
  }
  try {
    return JSON.parse(saved);
  } catch (err) {
    console.error('Could not parse saved roadmap entries', err);
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function azureLink(org, project, id) {
  const safeOrg = encodeURIComponent(org.trim());
  const safeProject = encodeURIComponent(project.trim());
  return `https://dev.azure.com/${safeOrg}/${safeProject}/_workitems/edit/${id}`;
}

function formatDateRange(start, end) {
  const formatter = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return '—';
  return `${formatter.format(startDate)} → ${formatter.format(endDate)}`;
}

function renderSummary(entries) {
  if (!entries.length) {
    summary.textContent = 'No entries yet';
    return;
  }
  const epics = entries.filter(e => e.workItemType === 'Epic').length;
  const features = entries.filter(e => e.workItemType === 'Feature').length;
  summary.textContent = `${entries.length} items • ${epics} Epics • ${features} Features`;
}

function render(entries) {
  list.innerHTML = '';
  const sorted = [...entries].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  sorted.forEach(entry => {
    const row = document.createElement('div');
    row.className = 'roadmap-row';

    const link = azureLink(entry.azureOrg, entry.azureProject, entry.workItemId);

    row.innerHTML = `
      <div>
        <div class="title">${entry.title}</div>
        <div class="muted">${entry.notes || 'No notes yet'}</div>
      </div>
      <div class="muted">${entry.workItemType}</div>
      <div class="muted">${entry.owner || 'Unassigned'}</div>
      <div class="date-range">${formatDateRange(entry.startDate, entry.targetDate)}</div>
      <div><span class="status" data-status="${entry.status}">${entry.status}</span></div>
      <div><a class="link" href="${link}" target="_blank" rel="noreferrer">Open</a></div>
    `;

    list.appendChild(row);
  });
  renderSummary(entries);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(form);
  const entry = Object.fromEntries(formData.entries());
  entry.workItemId = Number(entry.workItemId);

  const requiredFields = ['title', 'azureOrg', 'azureProject', 'startDate', 'targetDate'];
  const missing = requiredFields.filter(field => !entry[field]);
  if (missing.length) {
    alert(`Missing fields: ${missing.join(', ')}`);
    return;
  }

  const entries = loadEntries();
  entries.push(entry);
  saveEntries(entries);
  form.reset();
  render(entries);
});

resetButton.addEventListener('click', () => {
  const confirmed = confirm('Reset all items back to the demo data?');
  if (!confirmed) return;
  saveEntries(demoEntries);
  render(demoEntries);
});

const initialEntries = loadEntries();
render(initialEntries);

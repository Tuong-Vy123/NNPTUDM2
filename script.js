
let originalData = [];
let filteredData = [];
let sortState = { key: '', asc: true };

// Fetch data from db.json and render as a table
fetch('db.json')
  .then(response => response.json())
  .then(data => {
    if (Array.isArray(data)) {
      originalData = data;
    } else if (typeof data === 'object') {
      // Nếu là object chứa các mảng
      originalData = Object.values(data).flat();
    }
    filteredData = [...originalData];
    renderTable(filteredData, document.getElementById('data-container'));
  })
  .catch(err => {
    document.getElementById('data-container').textContent = 'Error loading data: ' + err;
  });

function onChanged() {
  const searchValue = document.getElementById('searchInput').value.trim().toLowerCase();
  filteredData = originalData.filter(item =>
    item.title && item.title.toLowerCase().includes(searchValue)
  );
  applySort();
  renderTable(filteredData, document.getElementById('data-container'));
}

function sortBy(key) {
  if (sortState.key === key) {
    sortState.asc = !sortState.asc;
  } else {
    sortState.key = key;
    sortState.asc = true;
  }
  applySort();
  renderTable(filteredData, document.getElementById('data-container'));
  updateSortIcons();
}

function applySort() {
  if (!sortState.key) return;
  filteredData.sort((a, b) => {
    let v1 = a[sortState.key], v2 = b[sortState.key];
    if (typeof v1 === 'string') v1 = v1.toLowerCase();
    if (typeof v2 === 'string') v2 = v2.toLowerCase();
    if (v1 < v2) return sortState.asc ? -1 : 1;
    if (v1 > v2) return sortState.asc ? 1 : -1;
    return 0;
  });
}

function updateSortIcons() {
  document.getElementById('sortTitleIcon').textContent = sortState.key === 'title' ? (sortState.asc ? '▲' : '▼') : '';
  document.getElementById('sortPriceIcon').textContent = sortState.key === 'price' ? (sortState.asc ? '▲' : '▼') : '';
}

function renderTable(data, container) {
  if (!data.length) {
    container.innerHTML = '<div class="alert alert-warning">Không có dữ liệu.</div>';
    return;
  }
  container.innerHTML = renderTableString(data);
}

function renderTableString(data) {
  if (!data.length) return '<div class="alert alert-warning">Không có dữ liệu.</div>';
  const keys = Object.keys(data[0]);
  let html = '<table class="table table-bordered table-hover align-middle">';
  html += '<thead class="table-light"><tr>';
  html += keys.map(k => `<th>${k}</th>`).join('');
  html += '</tr></thead><tbody>';
  html += data.map(row => '<tr>' + keys.map(k => {
    let value = row[k];
    if (k === 'images' && Array.isArray(value) && value.length > 0) {
      return `<td><img src="${value[0]}" alt="image" style="max-width:100px;max-height:100px"></td>`;
    }
    if (k === 'image' && typeof value === 'string') {
      return `<td><img src="${value}" alt="image" style="max-width:100px;max-height:100px"></td>`;
    }
    if (k === 'category' && value && typeof value === 'object' && value.name) {
      return `<td>${value.name}</td>`;
    }
    if (typeof value === 'object' && value !== null) {
      return `<td>${JSON.stringify(value)}</td>`;
    }
    return `<td>${value}</td>`;
  }).join('') + '</tr>').join('');
  html += '</tbody></table>';
  return html;
}

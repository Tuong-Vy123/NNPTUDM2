// Fetch data from db.json and render as a table
fetch('db.json')
  .then(response => response.json())
  .then(data => {
    const container = document.getElementById('data-container');
    if (Array.isArray(data)) {
      renderTable(data, container);
    } else if (typeof data === 'object') {
      // If db.json is an object with arrays as properties
      let html = '';
      for (const key in data) {
        html += `<h2>${key}</h2>`;
        html += renderTableString(data[key]);
      }
      container.innerHTML = html;
    } else {
      container.textContent = 'Unsupported data format.';
    }
  })
  .catch(err => {
    document.getElementById('data-container').textContent = 'Error loading data: ' + err;
  });

function renderTable(data, container) {
  if (!data.length) {
    container.textContent = 'No data available.';
    return;
  }
  container.innerHTML = renderTableString(data);
}

function renderTableString(data) {
  if (!data.length) return '<p>No data available.</p>';
    // Lọc bỏ các cột creationAt, updatedAt
    const keys = Object.keys(data[0]).filter(k => k !== 'creationAt' && k !== 'updatedAt');
  let html = '<table><thead><tr>';
  html += keys.map(k => `<th>${k}</th>`).join('');
  html += '</tr></thead><tbody>';
  html += data.map(row => '<tr>' + keys.map(k => {
    let value = row[k];
    // Nếu là trường images (mảng), lấy ảnh đầu tiên
    if (k === 'images' && Array.isArray(value) && value.length > 0) {
      return `<td><img src="${value[0]}" alt="image" style="max-width:100px;max-height:100px"></td>`;
    }
    // Nếu là trường image (chuỗi)
    if (k === 'image' && typeof value === 'string') {
      return `<td><img src="${value}" alt="image" style="max-width:100px;max-height:100px"></td>`;
    }
      // Nếu là category (object), chỉ lấy tên
      if (k === 'category' && value && typeof value === 'object' && value.name) {
        return `<td>${value.name}</td>`;
      }
      // Nếu là object khác, stringify đơn giản
      if (typeof value === 'object' && value !== null) {
        return `<td>${JSON.stringify(value)}</td>`;
    }
    return `<td>${value}</td>`;
  }).join('') + '</tr>').join('');
  html += '</tbody></table>';
  return html;
}
